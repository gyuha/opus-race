import * as THREE from 'three';
import type { RaceState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { MAX_CARS } from '../world/night';

/** 셔터가 열려 있는 시간(초). 화면 주사율과 무관하게 같은 길이로 번진다. */
const SHUTTER = 0.008;

/**
 * 카메라와 차의 움직임으로 화소가 지나온 길을 구해 그 길을 따라 번지게 한다. HUD는 DOM이라 닿지 않는다.
 * 자리는 깊이로 되찾고, 움직임은 이전 프레임이 아니라 시뮬레이션의 속도로 구해 정지 화면도 재현된다. 플레이어 차는 카메라와 함께 움직이므로 또렷하다.
 */
export const MOTION_GLSL = /* glsl */ `
uniform mat4 uToWorld, uBefore, uCarLocal[${MAX_CARS}], uCarClip[${MAX_CARS}];
/** 셔터 동안 움직인 거리(xyz)와 바퀴가 돈 각도(w). 플레이어 차는 거리가 없다. */
uniform vec4 uCarMove[${MAX_CARS}];
/** 축간거리, 윤거, 길이, 폭의 절반. 길이가 0이면 차가 없다. */
uniform vec4 uCarSize[${MAX_CARS}];
uniform float uCarWheel[${MAX_CARS}];
uniform vec3 uEye;
uniform int uPlayer;
vec4 blurred(sampler2D scene, vec2 at, float jitter) {
  vec4 here = max(texture2D(scene, at), 0.);
  float z = texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r, far = metres(z);
  vec4 h = uToWorld * vec4(vec3(at, z) * 2. - 1., 1.);
  vec3 p = h.xyz / h.w, was = p, spoke = vec3(0.);
  int car = -1;
  if (far < 90.) for (int i = 0; i < ${MAX_CARS}; i++) {
    vec4 size = uCarSize[i];
    if (size.z == 0.) continue;
    vec3 local = (uCarLocal[i] * vec4(p, 1.)).xyz;
    if (abs(local.x) > size.w + .15 || abs(local.z) > size.z + .15 || local.y < .03 || local.y > 1.8) continue;
    if (i == uPlayer) car = -2; else was = p - uCarMove[i].xyz;
    // 옆에서 보이는 바퀴의 면은 축을 중심으로 돈다
    vec2 q = vec2(local.y - uCarWheel[i], abs(local.z) - size.x);
    if (length(q) < uCarWheel[i] * .93 && abs(local.x) > size.y - .16 && sign(local.x) * (uCarLocal[i] * vec4(uEye, 1.)).x > size.w) { spoke = local; car = i; }
    break;
  }
  vec4 before = uBefore * vec4(was, 1.);
  vec2 path = car == -2 || car == uPlayer ? vec2(0.) : at - (before.xy / before.w * .5 + .5);
  path *= min(1., .045 / max(length(path), 1e-5));
  if (length(path * vec2(textureSize(uDepth, 0))) < 1. && car < 0) return here;
  float total = 1.;
  for (int k = 0; k < 6; k++) {
    float t = (float(k) + jitter) / 6. - .5;
    vec2 from = at + path * t;
    if (car >= 0) {
      float turn = uCarMove[car].w * t, s = sin(turn), c = cos(turn), axle = sign(spoke.z) * uCarSize[car].x;
      vec2 q = vec2(spoke.y - uCarWheel[car], spoke.z - axle);
      vec4 clip = uCarClip[car] * vec4(spoke.x, uCarWheel[car] + q.x * c - q.y * s, axle + q.x * s + q.y * c, 1.);
      from = clip.xy / clip.w * .5 + .5 + path * t;
    } else if (metres(textureLod(uDepth, from, 0.).r) < far * .85 - .4) continue; // 앞에 있는 차의 색이 배경으로 새지 않는다
    here += max(textureLod(scene, from, 0.), 0.);
    total++;
  }
  return here / total;
}
`;

export class Motion {
  readonly uniforms = {
    uToWorld: { value: new THREE.Matrix4() }, uBefore: { value: new THREE.Matrix4() },
    uCarLocal: { value: Array.from({ length: MAX_CARS }, () => new THREE.Matrix4()) }, uCarClip: { value: Array.from({ length: MAX_CARS }, () => new THREE.Matrix4()) },
    uCarMove: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4()) }, uCarSize: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4()) },
    uCarWheel: { value: new Float32Array(MAX_CARS) }, uEye: { value: new THREE.Vector3() }, uPlayer: { value: 0 },
  };

  /** cars는 장면에 있는 차의 모습이다. 시뮬레이션의 마지막 틱이 아니라 지금 그린 자리를 쓴다. still이면 번지지 않는다. */
  update(camera: THREE.PerspectiveCamera, state: RaceState, cars: readonly THREE.Object3D[], still: boolean): void {
    const { uniforms: u } = this, time = still ? 0 : SHUTTER, player = state.vehicles[state.playerIndex];
    const view = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    u.uToWorld.value.copy(view).invert();
    u.uEye.value.copy(camera.position);
    u.uPlayer.value = state.playerIndex;
    // 셔터가 열릴 때의 카메라: 플레이어 차와 한 덩어리로 옮기고 돌린 것
    const { position: p, velocity: v } = player;
    u.uBefore.value.copy(view).multiply(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)).multiply(new THREE.Matrix4().makeRotationY(player.yawRate * time)).multiply(new THREE.Matrix4().makeTranslation(v.x * time - p.x, v.y * time - p.y, v.z * time - p.z));
    for (let i = 0; i < MAX_CARS; i++) {
      const car = state.vehicles[i];
      const body = car && cars.find(({ position: at }) => Math.hypot(at.x - car.position.x, at.z - car.position.z) < 1.5);
      u.uCarSize.value[i].z = 0;
      if (!body) continue;
      const { wheelbase, trackWidth, length, width, wheelRadius } = VEHICLE_SPECS[car.model];
      u.uCarSize.value[i].set(wheelbase / 2, trackWidth / 2, length / 2, width / 2);
      u.uCarWheel.value[i] = wheelRadius;
      u.uCarMove.value[i].set(car.velocity.x * time, car.velocity.y * time, car.velocity.z * time, Math.min((Math.abs(car.speed) / wheelRadius) * time, 1.4));
      u.uCarLocal.value[i].copy(body.matrixWorld).invert();
      u.uCarClip.value[i].multiplyMatrices(view, body.matrixWorld);
    }
  }
}
