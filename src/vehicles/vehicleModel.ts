import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { graphics } from '../core/graphics';
import type { VehicleState } from '../core/race';
import { VEHICLE_NODES, WHEEL_NODES, type VehicleModelId } from '../core/vehicle';

/** LOD0, 1, 2가 시작되는 카메라 거리(m). 추격 카메라(5~8m)는 항상 LOD0이다. */
const LOD_DISTANCES = [0, 20, 60];
/** 경계에서 LOD가 번갈아 바뀌지 않도록 되돌아올 때 적용하는 여유 비율. */
const LOD_HYSTERESIS = 0.1;

const HEADLIGHT_ON = 4;
const TAILLIGHT_OFF = 0.02;
const TAILLIGHT_RUNNING = 1.3;
const TAILLIGHT_BRAKE = 7;

/** 가속도 1m/s²에 기우는 각도와 그 한계(rad). 제동과 회전의 하중 이동으로 서스펜션이 눌리는 만큼이다. */
const PITCH = { gain: 0.0026, limit: 0.026 }, ROLL = { gain: 0.0046, limit: 0.05 };
/** 차체가 기우는 축의 높이(m)와, 따라오는 빠르기(rad/s). 임계 감쇠라 넘치거나 떨리지 않는다. */
const ROLL_CENTER = 0.35, SUSPENSION = 13;

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<VehicleModelId, Promise<THREE.Group[]>>();

function loadLods(model: VehicleModelId): Promise<THREE.Group[]> {
  let lods = cache.get(model);
  if (!lods) {
    lods = Promise.all(
      LOD_DISTANCES.map(async (_, level) => {
        const { scene } = await loader.loadAsync(`${import.meta.env.BASE_URL}models/${model}_lod${Math.max(level, graphics.highPoly ? 0 : 1)}.glb`);
        for (const name of VEHICLE_NODES) {
          if (!scene.getObjectByName(name)) throw new Error(`${model} LOD${level}에 노드 ${name}이 없습니다`);
        }
        return scene;
      }),
    );
    cache.set(model, lods);
    // 실패한 읽기를 남겨 두면 다시 시도해도 계속 실패한다.
    lods.catch(() => cache.delete(model));
  }
  return lods;
}

/** 차량 한 대의 모습. 지오메트리와 텍스처는 같은 차종끼리 공유하고 도장·등화 재질만 따로 가진다. */
export class VehicleModel {
  readonly object = new THREE.LOD();
  private readonly paint: THREE.MeshStandardMaterial[] = [];
  private readonly headlights: THREE.MeshStandardMaterial[] = [];
  private readonly taillights: THREE.MeshStandardMaterial[] = [];
  /** WHEEL_NODES 순서. LOD마다 노드가 하나씩 있다. */
  private readonly wheels: THREE.Object3D[][] = WHEEL_NODES.map(() => []);
  /** 앞 캘리퍼. 조향만 하고 돌지 않는다. */
  private readonly calipers: THREE.Object3D[] = [];
  private headlightsOn = true;
  /** 바퀴와 캘리퍼를 뺀 차체. */
  private readonly bodies: THREE.Object3D[] = [];
  /** 앞뒤와 좌우로 기운 각도와 그 빠르기, 마지막으로 바꾼 시각(ms). */
  private readonly lean = { pitch: 0, roll: 0, pitchRate: 0, rollRate: 0, at: -1 };

  static async load(model: VehicleModelId, color: THREE.ColorRepresentation): Promise<VehicleModel> {
    const vehicle = new VehicleModel(await loadLods(model));
    vehicle.setColor(color);
    vehicle.setHeadlights(true);
    vehicle.setBrake(0);
    return vehicle;
  }

  private constructor(lods: THREE.Group[]) {
    lods.forEach((source, level) => {
      const scene = source.clone();
      this.object.addLevel(scene, LOD_DISTANCES[level], LOD_HYSTERESIS);
      const own = new Map<THREE.Material, THREE.Material>();
      scene.traverse((node) => {
        const wheel = (WHEEL_NODES as readonly string[]).indexOf(node.name);
        if (wheel >= 0) this.wheels[wheel].push(node);
        if (node.name.startsWith('caliper_')) this.calipers.push(node);
        if (['body', 'glass', 'headlight', 'taillight'].includes(node.name)) this.bodies.push(node);
        if (!(node instanceof THREE.Mesh)) return;
        node.castShadow = true;
        node.receiveShadow = true;
        const list = { paint: this.paint, headlight: this.headlights, taillight: this.taillights }[
          (node.material as THREE.Material).name
        ];
        if (!list) return;
        let material = own.get(node.material);
        if (!material) {
          material = (node.material as THREE.MeshStandardMaterial).clone();
          own.set(node.material, material);
          list.push(material as THREE.MeshStandardMaterial);
        }
        node.material = material;
      });
    });
    for (const node of [...this.wheels.flat(), ...this.calipers]) node.rotation.order = 'YXZ';
  }

  setColor(color: THREE.ColorRepresentation): void {
    for (const m of this.paint) m.color.set(color);
  }

  setHeadlights(on: boolean): void {
    this.headlightsOn = on;
    for (const m of this.headlights) m.emissiveIntensity = on ? HEADLIGHT_ON : 0;
  }

  /** 제동 입력 0..1. 조금이라도 밟으면 제동등이 켜진다. */
  setBrake(brake: number): void {
    const running = this.headlightsOn ? TAILLIGHT_RUNNING : TAILLIGHT_OFF;
    for (const m of this.taillights) m.emissiveIntensity = brake > 0.01 ? TAILLIGHT_BRAKE : running;
  }

  /** 시뮬레이션 상태를 화면에 반영한다. LOD는 렌더러가 카메라 거리로 고른다. */
  update(state: Pick<VehicleState, 'position' | 'orientation' | 'steerAngle' | 'wheelSpin' | 'brake' | 'accelForward' | 'accelLeft'>): void {
    this.object.position.copy(state.position);
    this.object.quaternion.copy(state.orientation);
    this.wheels.forEach((nodes, i) => {
      const steer = i < 2 ? state.steerAngle : 0;
      for (const node of nodes) node.rotation.set(-state.wheelSpin[i], steer, 0);
    });
    for (const node of this.calipers) node.rotation.y = state.steerAngle;
    this.setBrake(state.brake);
    this.leanBody(state.accelForward, state.accelLeft);
  }

  /** 밟으면 앞이 숙고, 돌면 바깥쪽으로 기운다. 처음 그릴 때는 바로 맞추고 멈춘 상태에서는 한 값으로 모이므로, 시각을 고정한 화면은 재현된다. */
  private leanBody(accelForward: number, accelLeft: number): void {
    const { lean } = this, now = performance.now(), dt = lean.at < 0 ? Infinity : Math.min((now - lean.at) / 1000, 0.1);
    const pitch = THREE.MathUtils.clamp(accelForward * PITCH.gain, -PITCH.limit, PITCH.limit), roll = THREE.MathUtils.clamp(-accelLeft * ROLL.gain, -ROLL.limit, ROLL.limit);
    lean.at = now;
    if (dt === Infinity) [lean.pitch, lean.roll] = [pitch, roll];
    else {
      const decay = Math.exp(-SUSPENSION * dt), follow = (value: number, rate: number, target: number) => {
        const off = value - target, push = (rate + SUSPENSION * off) * dt;
        return [target + (off + push) * decay, (rate - SUSPENSION * push) * decay];
      };
      [lean.pitch, lean.pitchRate] = follow(lean.pitch, lean.pitchRate, pitch);
      [lean.roll, lean.rollRate] = follow(lean.roll, lean.rollRate, roll);
    }
    for (const node of this.bodies) {
      node.rotation.set(lean.pitch, 0, lean.roll);
      node.position.set(0, -ROLL_CENTER, 0).applyEuler(node.rotation).y += ROLL_CENTER;
    }
  }

  /** 이 차량만 쓰는 재질을 해제한다. 공유 지오메트리와 텍스처는 남긴다. */
  dispose(): void {
    for (const m of [...this.paint, ...this.headlights, ...this.taillights]) m.dispose();
  }
}
