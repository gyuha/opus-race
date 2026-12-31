import * as THREE from 'three';
import { yawFromQuat } from '../core/conventions';
import type { CourseData } from '../core/course';
import type { EventSource, GameEvents } from '../core/events';
import type { RaceState, VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { boxAgainstWall } from '../physics/collision';
import { Track } from '../physics/track';
import { mood } from '../world/dusk';
import { MAX_CARS, night } from '../world/night';
import { LIT_WATER } from './rain';

/** 물보라를 그리는 차의 수. 플레이어와 카메라에서 가까운 차들이다. */
const CARS = 3;
/** 차 한 대의 물방울 줄과 안개 덩이의 수. */
const DROPS = 130, MIST = 72;
/** 충돌이 남기는 알갱이의 최대 수. 넘치면 오래된 것부터 지운다. */
const SPARKS = 640;
/** 엔진 차 한 대의 배기 덩이 수. */
const EXHAUST = 28;
/** 리타이어한 차의 비상등 자리. 차마다 앞뒤 좌우 넷이다. */
const BLINKERS = MAX_CARS * 4;
/** 비상등이 켜졌다 꺼지는 주기(초). 앞의 절반 동안 켜진다. */
const BLINK = 0.7;
/** 리타이어한 차의 보닛에서 1초에 피어오르는 연기 덩이의 수. */
const SMOKE_RATE = 14;
const [DROP, FOG, SPARK, SPLASH, PUFF, FLASH, CHIP, BLINKER, SMOKE, FUME] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * 젖은 노면에서 뒷바퀴가 튀기는 물보라와, 엔진 차의 배기와, 충돌한 자리의 불꽃과 튄 물, 리타이어한 차의 파편과 연기와 비상등.
 * 물보라는 차의 지금 상태와 시각만으로, 충돌은 태어난 시각과 속도만으로 자리가 정해져 화면이 재현된다.
 */
export function createSpray(course: CourseData, state: RaceState, events?: EventSource<GameEvents>): { mesh: THREE.Mesh; update(camera: THREE.PerspectiveCamera, height: number): void } {
  const random = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const wheels = CARS * (DROPS + MIST), blinkers = wheels + SPARKS, fumes = blinkers + BLINKERS, count = fumes + CARS * EXHAUST;
  /** 물보라: 난수 넷. 충돌: 태어난 자리와 시각. */
  const from = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  /** 물보라: 쓰지 않음. 충돌: 처음 속도와 수명. */
  const go = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  /** 종류, 차의 순서 또는 세기, 노면의 높이. */
  const kind = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  for (let i = 0; i < wheels; i++) {
    from.setXYZW(i, random(i, 1), random(i, 2), random(i, 3), random(i, 4));
    kind.setXYZ(i, i % (DROPS + MIST) < DROPS ? DROP : FOG, Math.floor(i / (DROPS + MIST)), 0);
  }
  for (let i = wheels; i < fumes; i++) {
    from.setW(i, -1e6);
    kind.setX(i, SPARK); // 0(물방울)으로 두면 아직 쓰지 않은 수백 개가 한 자리에 겹쳐 흰 점이 된다
  }
  for (let i = fumes; i < count; i++) {
    from.setXYZW(i, random(i, 1), random(i, 2), random(i, 3), random(i, 4));
    kind.setXYZ(i, FUME, Math.floor((i - fumes) / EXHAUST), 0);
  }

  const quad = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute('position', quad.getAttribute('position'));
  geometry.setAttribute('aFrom', from);
  geometry.setAttribute('aGo', go);
  geometry.setAttribute('aKind', kind);
  geometry.instanceCount = count;
  const vectors = () => Array.from({ length: CARS }, () => new THREE.Vector4());
  const uniforms = {
    ...night, uEye: { value: new THREE.Vector3() }, uVelocity: { value: new THREE.Vector3() }, uPixel: { value: 0.001 },
    /** 바닥 중앙과 세기, 전방과 축간거리의 절반, 속도와 윤거의 절반. */
    uAt: { value: vectors() }, uAhead: { value: vectors() }, uMoving: { value: vectors() },
    /** 배기의 세기와, 바닥 중앙에서 뒷범퍼까지의 거리(m). 전기차는 0이다. */
    uExhaust: { value: Array.from({ length: CARS }, () => new THREE.Vector2()) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aFrom, aGo;
      attribute vec3 aKind;
      uniform vec4 uAt[${CARS}], uAhead[${CARS}], uMoving[${CARS}];
      uniform vec2 uExhaust[${CARS}];
      uniform vec3 uEye, uVelocity;
      uniform float uTime, uPixel;
      varying vec2 vPart;
      varying vec4 vColor;
      flat varying vec2 vShape;
      ${LIT_WATER}
      void main() {
        vPart = position.xy * 2.;
        gl_Position = vec4(0., 0., -2., 1.);
        vColor = vec4(0.);
        vShape = vec2(0.);
        vec3 p, run = vec3(0.);
        float t, level, width = .007, size = 0.;
        bool soft = false;
        if (aKind.x < 1.5) {
          int car = int(aKind.y);
          vec4 at = uAt[car], ahead = uAhead[car], moving = uMoving[car];
          if (at.w < .02) return;
          soft = aKind.x > .5;
          float life = soft ? .85 : .55, turn = uTime / life + aFrom.x, age = fract(turn) * life, speed = length(moving.xyz);
          t = fract(turn);
          vec3 r = hash(vec3(aFrom.yz * 97., floor(turn))), s = hash(vec3(aFrom.zw * 71., floor(turn) + 5.));
          vec3 right = normalize(vec3(-ahead.z, 0., ahead.x));
          // 바퀴를 떠난 물은 차를 따라오다 공기에 붙들린다. 안개는 금세, 방울은 더 멀리 끌려온다
          float drag = soft ? 1.1 : 1.7, gone = (1. - exp(-age * drag)) / drag, carried = soft ? .72 + .2 * r.x : .45 + .4 * r.x;
          float side = (aFrom.w < .5 ? -1. : 1.) * moving.w + (r.y - .5) * .28, out_ = (s.x - .5) * (soft ? 1.1 : 1.9) * (.5 + speed * .03) + sign(side) * .35;
          vec3 start = moving.xyz * carried + right * out_ + vec3(0., (soft ? .35 + .5 * r.z : .8 + 2.6 * r.z * r.z) * at.w, 0.);
          p = at.xyz - ahead.xyz * (ahead.w + .28) + right * side + vec3(0., .07, 0.) - moving.xyz * age + start * gone;
          if (!soft) p.y = max(p.y - 4.2 * age * age, at.y + .02);
          run = (start * exp(-age * drag) - vec3(0., soft ? 0. : 8.4 * age, 0.) - uVelocity * .85) * .013;
          size = .55 + 2.2 * age * (1. + .6 * s.y);
          level = at.w * (soft ? smoothstep(0., .12, t) * (1. - t) * (1. - t) * .16 : (1. - t) * (.35 + .65 * s.z));
        } else if (aKind.x > 8.5) {
          // 배기: 찬 비에 하얗게 식은 김. 달리면 뒤로 끌리며 금세 흩어지고, 서 있으면 뭉게뭉게 오른다
          int car = int(aKind.y);
          vec4 at = uAt[car], ahead = uAhead[car], moving = uMoving[car];
          vec2 pipe = uExhaust[car];
          if (pipe.x < .01) return;
          soft = true;
          float turn = uTime / .9 + aFrom.x, age = fract(turn) * .9, speed = length(moving.xyz), gone = (1. - exp(-age * 1.6)) / 1.6;
          t = fract(turn);
          vec3 r = hash(vec3(aFrom.yz * 97., floor(turn))), right = normalize(vec3(-ahead.z, 0., ahead.x));
          vec3 start = moving.xyz * .55 - ahead.xyz * (.7 + 1.8 * pipe.x) + right * (r.x - .5) * .5 + vec3(0., .22 + .35 * r.y, 0.);
          p = at.xyz - ahead.xyz * pipe.y + right * (aFrom.w < .5 ? -.62 : .62) * moving.w + vec3(0., .30, 0.) - moving.xyz * age + start * gone;
          size = .24 + (1.05 + .02 * speed) * t;
          level = pipe.x * smoothstep(0., .25, t) * (1. - t) * (1. - t) * .08;
        } else if (aKind.x > 5.5) {
          float age = uTime - aFrom.w, seed = fract(aKind.y * 97.);
          level = 0.;
          if (age < 0. || age > aGo.w) return;
          t = age / aGo.w;
          p = aFrom.xyz;
          soft = true;
          if (aKind.x < 6.5) {
            // 파편: 떨어져 한 번 튀고 눕는다
            float fall = (aGo.y + sqrt(aGo.y * aGo.y + 19.6 * max(aFrom.y - aKind.z, 0.))) / 9.8, up = .35 * (9.8 * fall - aGo.y), after = min(age - fall, up / 4.9);
            p.xz += aGo.xz * (1. - exp(-age * 1.4)) / 1.4;
            p.y = after < 0. ? p.y + aGo.y * age - 4.9 * age * age : aKind.z + up * after - 4.9 * after * after;
            p.y += .03;
            size = .07 + .13 * seed;
            run.x = seed * 6.3 + min(age, fall + up / 4.9) * (9. + 13. * seed);
          } else if (aKind.x < 7.5) {
            vColor = vec4(vec3(1., .36, .03) * 5. * aKind.y * smoothstep(-.1, .5, dot(aGo.xyz, normalize(uEye - p))), 0.);
            if (vColor.r == 0.) return;
            p += normalize(uEye - p) * .15;
            size = .42;
          } else {
            p += vec3(aGo.x, 0., aGo.z) * age + vec3(0., aGo.y * (1. - exp(-age * .9)) / .9, 0.);
            size = .35 + 1.25 * sqrt(t);
            level = aKind.y * smoothstep(0., .15, t) * (1. - t);
          }
        } else {
          float age = uTime - aFrom.w;
          if (age < 0. || age > aGo.w) return;
          t = age / aGo.w;
          bool spark = aKind.x < 2.5;
          float drag = spark ? 1.6 : aKind.x < 3.5 ? 1.2 : 3.;
          p = aFrom.xyz + aGo.xyz * (1. - exp(-age * drag)) / drag;
          soft = aKind.x > 3.5;
          if (!soft) {
            p.y -= 4.9 * age * age;
            float below = aKind.z + .02 - p.y;                        // 바닥에 닿으면 한 번 튄다
            if (below > 0.) p.y += below * (spark ? 1.35 : 1.);
          }
          run = (aGo.xyz * exp(-age * drag) - vec3(0., 9.8 * age, 0.) - uVelocity * .7) * (spark ? .020 : .014);
          size = aKind.x > 4.5 ? .30 + .5 * aKind.y : .30 + 1.5 * sqrt(t);
          level = soft ? aKind.y * (1. - t) * (1. - t) : aKind.y * (1. - t * t);
          if (spark) {
            // 흰빛에 가까운 노랑에서 식으며 붉어진다
            vColor = vec4(mix(vec3(1., .16, .02), vec3(1., .72, .34), (1. - t) * (1. - t)) * 7. * level, 0.);
            width = .010;
          } else if (aKind.x > 4.5) vColor = vec4(vec3(1., .62, .30) * 2.6 * level, 0.);
        }
        vec3 to = p - uEye;
        float far = length(to);
        vec3 ray = to / far, chipLight = vec3(0.);
        if (vColor.r == 0.) {
          // 물은 제 색이 없다. 거리의 불빛과 후미등, 뒤차의 전조등을 받아 보인다
          vec3 lit = street(p.xz).rgb, light = lit / (1. + dot(lit, vec3(.3, .5, .2)) * .30) * .42 + ${mood.dusk ? 'vec3(.17, .20, .26)' : 'vec3(.055, .055, .085)'} + min(carLights(p, ray), vec3(1.6)) * vec3(.13, .12, .12) * (aKind.x > 8.5 ? .4 : 1.);
          chipLight = light;
          vColor = soft ? vec4(light * level, level * .55) : vec4(light * level * .8, 0.);
        }
        vec3 aside, along;
        if (aKind.x > 5.5 && aKind.x < 6.5) {
          float turn = run.x, tilt = turn * .7 + 1.;
          aside = vec3(cos(turn), sin(turn), 0.) * size;
          along = vec3(-sin(turn) * cos(tilt), cos(turn) * cos(tilt), sin(tilt)) * size * .7;
          vShape = vec2(3., 0.);
          vColor = vec4(chipLight * mix(.12, .9, fract(aKind.y * 31.)), 1.) * smoothstep(1., .8, t);
        } else if (soft) {
          // 안개는 바닥에 낮게 깔린다: 폭의 셋에 하나 높이
          float tall = aKind.x > 4.5 ? size : aKind.x > 3.5 ? size * .7 : size * .42;
          aside = normalize(vec3(-ray.z, 0., ray.x)) * size;
          along = aKind.x > 7.5 ? cross(ray, aside) : vec3(0., tall, 0.);          // 연기는 위에서 내려다봐도 둥글다
          p.y = max(p.y, aKind.x > 1.5 ? p.y : p.y + tall * .30);
          vShape = vec2(aKind.x > 4.5 && aKind.x < 7.5 ? 2. : 1., aFrom.y * 37. + aFrom.z);
          vColor *= smoothstep(1.6, 5., far);                          // 카메라 바로 앞을 지나는 덩이는 화면을 덮는다
        } else {
          float shown = max(width, uPixel * far * 1.2);
          vColor *= min(width / shown, 1.) * smoothstep(.4, 1.4, far) * min(1., .22 / length(run) + .35);
          aside = normalize(cross(run, ray) + 1e-6) * shown * 1.7;
          along = run;
        }
        gl_Position = projectionMatrix * viewMatrix * vec4(p + aside * position.x + along * position.y, 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vPart;
      varying vec4 vColor;
      flat varying vec2 vShape;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        float shape;
        if (vShape.x < .5) shape = (1. - abs(vPart.x)) * (1. - vPart.y * vPart.y);
        else if (vShape.x > 2.5) shape = step(max(abs(vPart.x + .3 * vPart.y), abs(vPart.y - .4 * vPart.x)), .75); // 모난 조각
        else {
          float r = length(vPart), edge = max(1. - r * r, 0.);
          vec2 q = vPart * vec2(1.5, .8) + vShape.y;
          shape = vShape.x > 1.5 ? edge * edge * edge : edge * edge * (.35 + 1.1 * noise(q));
        }
        gl_FragColor = vColor * shape;
      }`,
    // 알파에는 블룸이 쓰는 빛의 세기가 실려 있으므로 건드리지 않는다
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'spray';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;

  // ── 충돌 ──
  let next = 0, born = 0;
  /** 다음 자리에 알갱이 하나를 적는다. speed는 (x, y, z). */
  const put = (code: number, at: { x: number; y: number; z: number }, speed: [number, number, number], life: number, level: number, ground: number) => {
    const i = wheels + next;
    next = (next + 1) % SPARKS;
    from.setXYZW(i, at.x, at.y, at.z, state.time);
    go.setXYZW(i, ...speed, life);
    kind.setXYZ(i, code, level, ground);
    from.needsUpdate = go.needsUpdate = kind.needsUpdate = true;
    return i;
  };
  /** 접촉점에서 차가 미끄러지는 쪽으로 흩뿌린다. burst(m/s)만큼 사방으로 더 세게 튄다. */
  const scatter = (code: number, amount: number, at: { x: number; y: number; z: number }, car: VehicleState, level: number, burst = 0) => {
    const { x: vx, z: vz } = car.velocity, fast = Math.hypot(vx, vz), ground = car.position.y;
    for (let k = 0; k < amount; k++) {
      const n = born++, r = (j: number) => random(n, j) - 0.5, keep = 0.35 + 0.6 * random(n, 4);
      if (code === SPARK) put(code, at, [vx * keep + r(1) * (3 + fast * 0.22 + burst), 0.6 + (random(n, 2) ** 2) * (2.5 + 4 * level) + burst * 0.4 * random(n, 9), vz * keep + r(3) * (3 + fast * 0.22 + burst)], 0.18 + 0.55 * random(n, 5) * (0.5 + level), (0.35 + 0.65 * random(n, 6)) * (0.4 + 0.6 * level), ground);
      else if (code === SPLASH) put(code, { x: at.x + r(7) * 0.8, y: ground + 0.05, z: at.z + r(8) * 0.8 }, [vx * keep * 0.7 + r(1) * 5, 1.2 + 4.5 * random(n, 2) * level, vz * keep * 0.7 + r(3) * 5], 0.35 + 0.4 * random(n, 5), 0.6 + 0.8 * level, ground);
      else put(code, { x: at.x + r(7) * 0.7, y: ground + 0.3, z: at.z + r(8) * 0.7 }, [vx * keep * 0.8 + r(1) * 2, 0.5 + random(n, 2), vz * keep * 0.8 + r(3) * 2], 0.45 + 0.35 * random(n, 5), 0.10 + 0.16 * level, ground);
    }
  };
  const eye = uniforms.uEye.value;
  events?.on('collision', ({ vehicle, impactSpeed, position }) => {
    const car = state.vehicles[vehicle], player = state.vehicles[state.playerIndex];
    if (Math.hypot(position.x - player.position.x, position.z - player.position.z) > 90) return;
    const level = THREE.MathUtils.smoothstep(impactSpeed, 1.5, 15);
    scatter(SPARK, Math.round(110 * level), position, car, level);
    scatter(SPLASH, Math.round(60 * level), position, car, level);
    scatter(PUFF, Math.round(9 * level), position, car, level);
    if (level > 0.15) put(FLASH, position, [car.velocity.x * 0.8, 0, car.velocity.z * 0.8], 0.09, level, car.position.y);
  });

  // ── 리타이어 ──
  /** 리타이어한 차: 부딪힌 시각, 지금까지 낸 연기의 수, 그 연기들의 [자리, 태어난 시각]. respawn에서 걷는다. */
  const wrecks = new Map<number, { at: number; puffs: number; smoke: [number, number][] }>();
  events?.on('wreck', ({ vehicle, position }) => {
    wrecks.set(vehicle, { at: state.time, puffs: 0, smoke: [] });
    const car = state.vehicles[vehicle], player = state.vehicles[state.playerIndex];
    if (Math.hypot(position.x - player.position.x, position.z - player.position.z) > 90) return;
    // 차는 이 순간 이미 느려졌으므로 부딪힌 힘은 burst로 준다
    scatter(SPARK, 190, position, car, 1.3, 13);
    scatter(SPLASH, 90, position, car, 1.5);
    scatter(PUFF, 10, position, car, 1.2);
    put(FLASH, position, [car.velocity.x * 0.8, 0, car.velocity.z * 0.8], 0.14, 1.8, car.position.y);
    for (let k = 0; k < 14; k++) {
      const n = born++, r = (j: number) => random(n, j) - 0.5;
      put(CHIP, position, [car.velocity.x * 0.8 + r(1) * 7, 1.5 + 3.5 * random(n, 2), car.velocity.z * 0.8 + r(3) * 7], 0.9 + 0.5 * random(n, 4), random(n, 5), car.position.y);
    }
  });
  const clear = (vehicle: number) => {
    for (const [i, time] of wrecks.get(vehicle)?.smoke ?? []) if (from.getW(i) === time) from.setW(i, -1e6);
    for (let k = 0; k < 4; k++) from.setW(blinkers + vehicle * 4 + k, -1e6);
    from.needsUpdate = true;
    wrecks.delete(vehicle);
  };
  events?.on('respawn', ({ vehicle }) => clear(vehicle));
  events?.on('phase', ({ phase }) => {
    if (phase === 'menu' || phase === 'countdown') for (const vehicle of wrecks.keys()) clear(vehicle);
  });
  const smoulder = () => {
    for (const [vehicle, wreck] of wrecks) {
      const car = state.vehicles[vehicle];
      if (car.wreckTime === 0) { // 완주해서 되돌리지 않는 차
        clear(vehicle);
        continue;
      }
      const spec = VEHICLE_SPECS[car.model], age = state.time - wreck.at;
      const place = (across: number, up: number, ahead: number) => new THREE.Vector3(across, up, -ahead).applyQuaternion(turn.copy(car.orientation)).add(car.position as THREE.Vector3);
      // 건너뛴 시각의 연기도 태어난 시각대로 놓아, 고정한 시각의 화면이 재현된다
      for (; wreck.puffs < age * SMOKE_RATE; wreck.puffs++) {
        const n = wreck.puffs + vehicle * 100, r = (j: number) => random(n, j) - 0.5;
        const i = put(SMOKE, place(r(1) * spec.width * 0.5, spec.height * 0.62, spec.length * (0.34 + 0.08 * r(2))), [r(3) * 0.5, 0.9 + 0.6 * random(n, 4), r(5) * 0.5], 1.5, 0.26, car.position.y);
        const time = Math.fround(wreck.at + wreck.puffs / SMOKE_RATE);
        from.setW(i, time);
        wreck.smoke.push([i, time]);
      }
      for (let k = 0; k < 4; k++) {
        const i = blinkers + vehicle * 4 + k, side = k % 2 ? 1 : -1, front = k < 2 ? 1 : -1;
        const at = place(side * spec.width * 0.37, spec.height * 0.56, front * spec.length * 0.48), out = place(side * 0.3, 0, front).sub(car.position as THREE.Vector3).normalize();
        from.setXYZW(i, at.x, at.y, at.z, state.time);
        go.setXYZW(i, out.x, out.y, out.z, 1);
        kind.setXYZ(i, BLINKER, (age / BLINK) % 1 < 0.5 ? 1 : 0, 0);
      }
      from.needsUpdate = go.needsUpdate = kind.needsUpdate = true;
    }
  };

  // ── 벽을 긁는 동안 ──
  const track = new Track(course);
  let last = 0;
  const scrape = () => {
    const passed = state.time - last;
    const since = last;
    last = state.time;
    if (passed <= 0 || passed > 0.1) return; // 멈춘 화면이나 건너뛴 시각에서는 뿌리지 않는다
    for (const car of state.vehicles) {
      const speed = Math.abs(car.speed);
      if (speed < 6 || Math.hypot(car.position.x - eye.x, car.position.z - eye.z) > 60) continue;
      const spec = VEHICLE_SPECS[car.model], pose = { x: car.position.x, z: car.position.z, yaw: yawFromQuat(car.orientation) };
      // 물리는 겹침을 밀어내므로 차체를 조금 키워 판정한다
      const near = { ...spec, length: spec.length + 0.12, width: spec.width + 0.12 };
      for (const wall of track.wallsNear(pose.x, pose.z, near.length)) {
        const contact = boxAgainstWall(pose, near, wall);
        if (!contact) continue;
        const level = Math.min(speed / 38, 1), rate = 45 + 110 * level;
        scatter(SPARK, Math.floor(state.time * rate) - Math.floor(since * rate), { x: pose.x + contact.rx, y: car.position.y + 0.42, z: pose.z + contact.rz }, car, 0.25 + 0.5 * level);
        break;
      }
    }
  };

  const forward = new THREE.Vector3(), turn = new THREE.Quaternion();
  return {
    mesh,
    update(camera, height) {
      eye.copy(camera.position);
      scrape();
      smoulder();
      const player = state.vehicles[state.playerIndex];
      uniforms.uVelocity.value.set(player.velocity.x, player.velocity.y, player.velocity.z);
      uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / height;
      const away = (car: VehicleState) => (car === player ? -1 : Math.hypot(car.position.x - eye.x, car.position.z - eye.z));
      const near = [...state.vehicles].sort((a, b) => away(a) - away(b));
      for (let i = 0; i < CARS; i++) {
        const car = near[i];
        if (!car || away(car) > 45) {
          uniforms.uAt.value[i].w = uniforms.uExhaust.value[i].x = 0;
          continue;
        }
        const spec = VEHICLE_SPECS[car.model];
        const strength = Math.min(THREE.MathUtils.smoothstep(Math.hypot(car.velocity.x, car.velocity.z), 6, 34) + car.slip * 0.4, 1.2);
        forward.set(0, 0, -1).applyQuaternion(turn.copy(car.orientation));
        uniforms.uAt.value[i].set(car.position.x, car.position.y, car.position.z, strength);
        uniforms.uAhead.value[i].set(forward.x, forward.y, forward.z, spec.wheelbase / 2);
        // 가속할수록 짙고, 빨리 달리면 바람에 묽어진다
        const exhaust = spec.powertrain === 'combustion' ? (0.3 + 0.7 * car.throttle) * (1 - 0.6 * THREE.MathUtils.smoothstep(Math.abs(car.speed), 8, 45)) : 0;
        uniforms.uExhaust.value[i].set(exhaust, spec.length / 2);
        uniforms.uMoving.value[i].set(car.velocity.x, car.velocity.y, car.velocity.z, spec.trackWidth / 2);
      }
    },
  };
}
