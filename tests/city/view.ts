/**
 * check:city의 가시성 측정 페이지. 게임의 stage(도시와 장면)와 추격 카메라를 그대로 쓰고,
 * 각 삼각형을 OSM 윤곽으로 분류해 색 번호(ID)로 다시 그린다. city.json의 랜드마크 목록은 쓰지 않는다.
 */
import * as THREE from 'three';
import type { CourseData } from '../../src/core/course';
import { EventBus, type GameCommands, type GameEvents } from '../../src/core/events';
import { ChaseCamera } from '../../src/gameplay/chaseCamera';
import { createVehicle, Race } from '../../src/gameplay/race';
import { Track } from '../../src/physics/track';
import { VehicleModel } from '../../src/vehicles/vehicleModel';
import { loadCourse } from '../../src/world/city';
import { createStage } from '../../src/world/stage';
import { VEHICLE_SPECS } from '../../src/core/vehicleSpecs.ts';
import type { VehicleModelId } from '../../src/core/vehicle.ts';

/** 가시성은 차종과 무관하므로 첫 차종을 쓴다. */
const CAR = Object.keys(VEHICLE_SPECS)[0] as VehicleModelId;

export interface Regions {
  /** 스크램블 교차로 횡단보도(OSM footway=crossing)의 선. */
  crossings: [number, number][][];
  /** 건물 윤곽. */
  shibuya109: [number, number][][];
  station: [number, number][][];
  /** JR 고가(OSM railway=rail, bridge)의 선. */
  viaduct: [number, number][][];
  omotesando: [number, number][][];
}

export const CLASSES = ['sky', 'other', 'crosswalk', 'shibuya109', 'stationBuilding', 'viaduct', 'omotesandoTree', 'omotesandoBuilding'] as const;

const WIDTH = 960;
const HEIGHT = 540;
/** 화면을 만드는 주행 속력(m/s). 카메라 거리와 시야각이 속력에 따라 달라진다. */
const SPEED = 25;
const GROUND = /^(road|carriageway|sidewalk|curb|ground|far_ground|marking|barrier)$/;

function lineDistance(lines: [number, number][][], x: number, z: number): number {
  let best = Infinity;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1];
      const dx = line[i][0] - ax;
      const dz = line[i][1] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
  }
  return best;
}

function inside(rings: [number, number][][], x: number, z: number, margin: number): boolean {
  return rings.some((ring) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i];
      const [bx, bz] = ring[j];
      if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) hit = !hit;
    }
    return hit;
  }) || lineDistance(rings, x, z) <= margin;
}

async function init(regions: Regions, occluded: boolean) {
  const course: CourseData = await loadCourse();
  const track = new Track(course);
  const events = new EventBus<GameEvents>();
  const commands = new EventBus<GameCommands>();
  const { state } = new Race({ course, track, seed: 1, selection: { model: CAR, color: '#c8ccd0' }, events, commands, playerInput: null });
  const player = state.vehicles[state.playerIndex];
  const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>('#view')!, antialias: true });
  const camera = new THREE.PerspectiveCamera(60, WIDTH / HEIGHT, 0.1, 3000);
  const stage = await createStage({ renderer, camera, courseId: 'shibuya', course, state, onProgress: () => {} });
  const car = await VehicleModel.load(CAR, player.color);
  stage.scene.add(car.object);
  stage.resize(WIDTH, HEIGHT);

  function pose(s: number) {
    const d = track.directionAt(s);
    Object.assign(player, createVehicle(course, track, { model: CAR, color: player.color }, player.index, { position: track.pointAt(s), yaw: Math.atan2(-d.x, -d.z) }));
    player.speed = SPEED;
    player.velocity = { x: d.x * SPEED, y: 0, z: d.z * SPEED };
    const chase = new ChaseCamera(player, track);
    for (let i = 0; i < 480; i++) chase.update(player, track);
    const { position, target, fov } = chase.pose;
    camera.position.copy(position);
    camera.lookAt(target.x, target.y, target.z);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    car.update(player);
    stage.render(0);
    return position;
  }

  const roadY = (x: number, z: number) => {
    let best = course.centerline[0];
    for (const c of course.centerline) if ((c.x - x) ** 2 + (c.z - z) ** 2 < (best.x - x) ** 2 + (best.z - z) ** 2) best = c;
    return best.y;
  };

  function classify(surface: string, p: THREE.Vector3, tree: boolean): number {
    const { x, y, z } = p;
    if (surface === 'marking') return lineDistance(regions.crossings, x, z) <= 5 ? 2 : 1;
    if (GROUND.test(surface)) return 1;
    if (inside(regions.shibuya109, x, z, 3)) return 3;
    if (inside(regions.station, x, z, 2)) return 4;
    const building = /^(building|far)_/.test(surface);
    if (!building && Math.hypot(x, z) < 350 && lineDistance(regions.viaduct, x, z) <= 12 && y > roadY(x, z) + 3) return 5;
    if (tree) return lineDistance(regions.omotesando, x, z) <= 20 ? 6 : 1;
    if (building && lineDistance(regions.omotesando, x, z) <= 30) return 7;
    return 1;
  }

  // ID 장면 준비. 원래 재질·형상을 기억해 두었다가 측정 때만 바꿔 끼운다.
  interface Swap { object: THREE.Mesh; geometry: THREE.BufferGeometry; material: THREE.Material | THREE.Material[]; id: { geometry: THREE.BufferGeometry; material: THREE.Material }; color: THREE.InstancedBufferAttribute | null; original: THREE.InstancedBufferAttribute | null }
  const swaps: Swap[] = [];
  const hidden: THREE.Object3D[] = [];
  const counts = CLASSES.map(() => 0);
  const color = (id: number) => new THREE.Color().setRGB((id * 20) / 255, 0, 0, THREE.LinearSRGBColorSpace);
  pose(0);
  stage.scene.updateMatrixWorld(true);
  const carParts = new Set<THREE.Object3D>();
  car.object.traverse((o) => carParts.add(o));
  stage.scene.traverse((object) => {
    if (object instanceof THREE.Points || object instanceof THREE.Line || object instanceof THREE.Sprite) hidden.push(object);
    if (!(object instanceof THREE.Mesh)) return;
    const material = (Array.isArray(object.material) ? object.material[0] : object.material) as THREE.Material;
    // 빛 번짐·비처럼 뒤를 가리지 않는 것은 뺀다.
    if (material.transparent && !material.depthWrite) return void hidden.push(object);
    const id = new THREE.MeshBasicMaterial({ side: material.side, fog: false, toneMapped: false });
    const p = new THREE.Vector3();
    let geometry: THREE.BufferGeometry = object.geometry;
    let instanceColor: THREE.InstancedBufferAttribute | null = null;
    if (object instanceof THREE.InstancedMesh) {
      const matrix = new THREE.Matrix4();
      const colors = new Float32Array(object.count * 3);
      for (let i = 0; i < object.count; i++) {
        object.getMatrixAt(i, matrix);
        p.setFromMatrixPosition(matrix.premultiply(object.matrixWorld));
        const c = carParts.has(object) ? 1 : classify(material.name, p, object.name === 'trees');
        counts[c]++;
        color(c).toArray(colors, i * 3);
      }
      instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    } else {
      geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
      const position = geometry.getAttribute('position');
      const colors = new Float32Array(position.count * 3);
      const v = new THREE.Vector3();
      for (let i = 0; i + 2 < position.count; i += 3) {
        p.set(0, 0, 0);
        for (let k = 0; k < 3; k++) p.add(v.fromBufferAttribute(position, i + k).applyMatrix4(object.matrixWorld));
        p.divideScalar(3);
        const c = carParts.has(object) ? 1 : classify(material.name, p, false);
        counts[c]++;
        for (let k = 0; k < 3; k++) color(c).toArray(colors, (i + k) * 3);
      }
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      id.vertexColors = true;
    }
    swaps.push({ object, geometry: object.geometry, material: object.material, id: { geometry, material: id }, color: instanceColor, original: object instanceof THREE.InstancedMesh ? object.instanceColor : null });
  });

  // 고장 주입: 카메라 바로 앞을 판으로 가린다.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: color(1) }));
  const target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT);
  const pixels = new Uint8Array(WIDTH * HEIGHT * 4);

  function measure(s: number) {
    const eye = pose(s);
    const background = stage.scene.background;
    stage.scene.background = null;
    const visible = hidden.map((o) => o.visible);
    hidden.forEach((o) => (o.visible = false));
    for (const swap of swaps) {
      swap.object.geometry = swap.id.geometry;
      swap.object.material = swap.id.material;
      if (swap.object instanceof THREE.InstancedMesh) swap.object.instanceColor = swap.color;
    }
    if (occluded) {
      camera.getWorldDirection(wall.position).multiplyScalar(2).add(camera.position);
      wall.quaternion.copy(camera.quaternion);
      stage.scene.add(wall);
    }
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 1);
    renderer.render(stage.scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, WIDTH, HEIGHT, pixels);
    renderer.setRenderTarget(null);
    for (const swap of swaps) {
      swap.object.geometry = swap.geometry;
      swap.object.material = swap.material;
      if (swap.object instanceof THREE.InstancedMesh) swap.object.instanceColor = swap.original;
    }
    hidden.forEach((o, i) => (o.visible = visible[i]));
    stage.scene.background = background;
    const fractions = CLASSES.map(() => 0);
    for (let i = 0; i < pixels.length; i += 4) fractions[Math.round(pixels[i] / 20)] += 1 / (WIDTH * HEIGHT);
    return { fractions, x: eye.x, z: eye.z };
  }

  /** 사람이 확인할 수 있는 화면. ids로 센 픽셀을 빨갛게 덧칠한다. */
  const shot = (s: number, ids: number[]) => {
    measure(s);
    stage.render(0);
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
    const context = canvas.getContext('2d')!;
    context.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
    const image = context.getImageData(0, 0, WIDTH, HEIGHT);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        // 렌더 타깃은 아래 줄부터 읽힌다.
        if (!ids.includes(Math.round(pixels[((HEIGHT - 1 - y) * WIDTH + x) * 4] / 20))) continue;
        const i = (y * WIDTH + x) * 4;
        image.data.set([(image.data[i] + 510) / 3, image.data[i + 1] / 3, image.data[i + 2] / 3], i);
      }
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  };
  return { length: course.length, triangles: Object.fromEntries(CLASSES.map((name, i) => [name, counts[i]])), measure, shot };
}

declare global {
  interface Window {
    __cityInit: typeof init;
    __city: Awaited<ReturnType<typeof init>>;
  }
}
window.__cityInit = init;
