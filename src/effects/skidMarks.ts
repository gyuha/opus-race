import * as THREE from 'three';
import type { EventSource, GameEvents } from '../core/events';
import type { RaceState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { night } from '../world/night';

/** 자국 조각의 최대 수. 넘치면 오래된 것부터 지운다. */
const PIECES = 1400;
/** 조각 하나의 길이(m)와 폭의 절반(m). */
const STEP = 0.4;
const HALF = 0.1;
/** 자국이 남기 시작하는 미끄러짐과 속력(m/s). */
const SLIP = 0.3;
const SPEED = 4;
/** 자국이 다 사라지는 데 걸리는 시간(초). */
const LIFE = 16;

/**
 * 미끄러진 타이어의 자국. 물이 밀려나 반사가 끊긴 줄이 먼저 메워지고, 문질러 묻은 고무가 그 뒤로 서서히 사라진다.
 * 정점에는 태어난 시각과 진하기만 적고 나머지는 셰이더가 시각으로 정하므로, 같은 상태면 같은 그림이다.
 */
export function createSkidMarks(state: RaceState, events?: EventSource<GameEvents>): { mesh: THREE.Mesh; update(): void } {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(PIECES * 12), 3);
  /** 태어난 시각, 진하기, 줄의 가로 자리(−1~1), 줄을 따라 잰 거리(m). */
  const mark = new THREE.BufferAttribute(new Float32Array(PIECES * 16).fill(-1e6), 4);
  const index = new Uint16Array(PIECES * 6);
  for (let i = 0; i < PIECES; i++) index.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
  geometry.setAttribute('position', position);
  geometry.setAttribute('aMark', mark);
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms: { uTime: night.uTime },
    vertexShader: /* glsl */ `
      attribute vec4 aMark;
      uniform float uTime;
      varying vec4 vMark;
      void main() {
        float age = uTime - aMark.x;
        vec4 at = viewMatrix * vec4(position, 1.);
        // 밀려난 물은 2초쯤이면 다시 덮이고, 고무는 빗물에 천천히 씻긴다
        float seen = age < 0. ? 0. : aMark.y * (.34 * exp(-age / 1.6) + .46 * smoothstep(${LIFE.toFixed(1)}, 3., age)) * smoothstep(130., 60., -at.z);
        vMark = vec4(aMark.z, aMark.w, seen, 0.);
        gl_Position = seen > 0. ? projectionMatrix * at : vec4(0., 0., -2., 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vMark;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        // 트레드의 홈을 따라 난 줄. 가장자리가 가장 짙고, 골재의 꼭대기에만 묻어 군데군데 끊긴다
        float near = clamp(1.4 - fwidth(vMark.x) * 3., 0., 1.), across = abs(vMark.x);
        float rib = mix(.75, .55 + .45 * smoothstep(-.3, .5, cos(vMark.x * 15.7)), near), grain = mix(.72, .45 + .55 * noise(vec2(vMark.x * 5., vMark.y * 9.)), near);
        gl_FragColor = vec4(vec3(.004), vMark.z * smoothstep(1., .82, across) * mix(.8, 1., across) * rib * grain);
      }`,
    // 알파에는 후처리가 쓰는 값이 실려 있으므로 건드리지 않는다
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40,
  }));
  mesh.name = 'skid_marks';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;

  /** 바퀴마다 마지막으로 이은 자리. 자국이 끊긴 바퀴는 없다. */
  interface End { at: THREE.Vector3; left: THREE.Vector3; right: THREE.Vector3; run: number; level: number }
  const ends = new Map<number, End>();
  let next = 0;
  const wheel = new THREE.Vector3(), ahead = new THREE.Vector3(), aside = new THREE.Vector3(), turn = new THREE.Quaternion(), up = new THREE.Vector3();
  events?.on('phase', ({ phase }) => {
    if (phase !== 'menu' && phase !== 'countdown') return;
    ends.clear();
    mark.array.fill(-1e6);
    mark.needsUpdate = true;
  });
  return {
    mesh,
    update() {
      for (const car of state.vehicles) {
        const { wheelbase, trackWidth } = VEHICLE_SPECS[car.model], slips = car.slip > SLIP && Math.hypot(car.velocity.x, car.velocity.z) > SPEED;
        turn.copy(car.orientation);
        for (let k = 0; k < 4; k++) {
          const key = car.index * 4 + k, front = k < 2;
          // 뒷바퀴는 구동과 미끄러짐에, 앞바퀴는 세게 밟은 제동에만 자국을 남긴다
          if (!slips || (front && car.brake < 0.5)) {
            ends.delete(key);
            continue;
          }
          up.set(0, 1, 0).applyQuaternion(turn);
          wheel.set(((k % 2 ? 1 : -1) * trackWidth) / 2, 0.012, ((front ? -1 : 1) * wheelbase) / 2).applyQuaternion(turn).add(car.position as THREE.Vector3);
          const level = Math.min((car.slip - SLIP) / 0.35, 1), end = ends.get(key);
          const gone = end ? wheel.distanceTo(end.at) : 0;
          if (end && gone < STEP) continue;
          ahead.copy(wheel).sub(end ? end.at : wheel);
          if (!end) ahead.copy(car.velocity as THREE.Vector3);
          aside.crossVectors(ahead, up).setLength(HALF);
          const left = wheel.clone().sub(aside), right = wheel.clone().add(aside);
          // 되돌려 놓인 차처럼 훌쩍 옮겨간 자리는 잇지 않는다
          if (end && gone < 6) {
            const i = next * 4;
            next = (next + 1) % PIECES;
            [end.left, end.right, left, right].forEach((p, j) => {
              position.setXYZ(i + j, p.x, p.y, p.z);
              mark.setXYZW(i + j, state.time, j < 2 ? end.level : level, j % 2 ? 1 : -1, end.run + (j < 2 ? 0 : gone));
            });
            position.needsUpdate = mark.needsUpdate = true;
          }
          ends.set(key, { at: wheel.clone(), left, right, run: (end?.run ?? 0) + gone, level: end ? level : 0 });
        }
      }
    },
  };
}
