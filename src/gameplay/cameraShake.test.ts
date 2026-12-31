import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { expect, test } from 'vitest';
import type { VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { CameraShake } from './cameraShake';
import { ChaseCamera, type CameraPose } from './chaseCamera';
import { createHarness, randomDriver } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const POSE: CameraPose = { position: { x: 3, y: 2.5, z: 7.4 }, target: { x: 3, y: 1.1, z: -3 }, fov: 60 };
const DEGREE = 180 / Math.PI;

function angle(a: CameraPose, b: CameraPose): number {
  const direction = (p: CameraPose) => new Vector3().copy(p.target).sub(p.position);
  return direction(a).angleTo(direction(b)) * DEGREE;
}
const at = (speed: number, progress = 0) => ({ speed, progress });
/** 부딪힌 뒤 seconds 동안 시선이 돌아간 각도(도). */
function swing(shake: CameraShake, seconds = 1): number[] {
  return Array.from({ length: seconds * 120 }, () => {
    shake.update();
    return angle(POSE, shake.apply(POSE, at(0)));
  });
}

test('부딪히지 않고 서 있으면 시선이 그대로다', () => {
  const { position, target, fov } = new CameraShake().apply(POSE, at(0));
  expect({ position, fov }).toEqual({ position: POSE.position, fov: POSE.fov });
  for (const axis of ['x', 'y', 'z'] as const) expect(target[axis]).toBeCloseTo(POSE.target[axis], 9);
});

test('셀수록 크게 떨다가 0.6초 안에 가라앉는다', () => {
  const peak = (impactSpeed: number) => {
    const shake = new CameraShake();
    shake.hit(impactSpeed);
    const angles = swing(shake);
    // 화면 높이 1080에서 1화소는 약 0.06도다.
    expect(Math.max(...angles.slice(72))).toBeLessThan(0.02);
    return Math.max(...angles);
  };
  expect(peak(2)).toBeLessThan(1e-5);
  expect(peak(5)).toBeGreaterThan(0.1);
  expect(peak(10)).toBeGreaterThan(peak(5));
  expect(peak(15)).toBeGreaterThan(0.6);
  expect(peak(15)).toBeLessThan(1.1);
  expect(peak(40)).toBe(peak(15));
});

test('매 틱 부딪혀도 한 번 부딪힌 한도를 넘지 않는다', () => {
  const shake = new CameraShake();
  let widest = 0;
  for (let i = 0; i < 600; i++) {
    shake.hit(20);
    shake.update();
    widest = Math.max(widest, angle(POSE, shake.apply(POSE, at(0))));
  }
  expect(widest).toBeLessThan(1.1);
});

test('노면 떨림은 저속에서 없다시피 하고 고속에서도 1화소 안팎이다', () => {
  const widest = (speed: number) =>
    Math.max(...Array.from({ length: 2000 }, (_, i) => angle(POSE, new CameraShake().apply(POSE, at(speed, i * 0.1)))));
  expect(widest(10)).toBeLessThan(0.005);
  expect(widest(45)).toBeGreaterThan(0.03);
  expect(widest(80)).toBeLessThan(0.07);
});

test('마구 부딪히며 달려도 카메라 자리와 시야각은 그대로고 차가 화면에 남으며, 같은 입력이면 같은 카메라다', () => {
  const run = (seed: number) => {
    const { race, track, commands, events } = createHarness(createSyntheticCourse({ narrow: seed % 2 === 1 }), { seed, playerInput: randomDriver(seed) });
    const shake = new CameraShake();
    events.on('collision', ({ vehicle, impactSpeed }) => vehicle === 0 && shake.hit(impactSpeed));
    commands.emit('start');
    const car = race.state.vehicles[0];
    const chase = new ChaseCamera(car, track);
    const poses: CameraPose[] = [];
    let moved = 0;
    let lost = 0;
    let widest = 0;
    let sharpest = 0;
    let before = 0;
    for (let i = 0; i < 4800; i++) {
      race.step();
      const plain = chase.update(car, track, true);
      shake.update();
      const pose = shake.apply(plain, car);
      if (pose.position !== plain.position || pose.fov !== plain.fov) moved++;
      const turned = angle(plain, pose);
      widest = Math.max(widest, turned);
      sharpest = Math.max(sharpest, Math.abs(turned - before));
      before = turned;
      // 원래 다 보이던 차가 흔들림 때문에 잘리는지 본다. 바짝 붙는 순간은 기존 규칙이 0.3초까지 허용한다.
      if (inFrame(car, plain, 0.97) && !inFrame(car, pose, 1)) lost++;
      poses.push(pose);
    }
    return { poses, moved, lost, widest, sharpest };
  };
  for (const seed of [1, 2, 3, 4]) {
    const first = run(seed);
    expect(first.widest).toBeGreaterThan(0.3);
    expect(first.widest).toBeLessThan(1.2);
    expect(first.sharpest).toBeLessThan(1);
    expect({ moved: first.moved, lost: first.lost }).toEqual({ moved: 0, lost: 0 });
    expect(run(seed).poses).toEqual(first.poses);
  }
}, 60_000);

/** 차 경계 상자의 모서리가 모두 화면 중심에서 limit(1이면 가장자리) 안에 있다. */
function inFrame(car: VehicleState, pose: CameraPose, limit: number): boolean {
  const camera = new PerspectiveCamera(pose.fov, 4 / 3, 0.1, 3000);
  camera.position.copy(pose.position);
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
  camera.updateMatrixWorld();
  const { length, width, height } = VEHICLE_SPECS[car.model];
  const rotation = new Quaternion().copy(car.orientation);
  return [-width / 2, width / 2].every((x) =>
    [0, height].every((y) =>
      [-length / 2, length / 2].every((z) => {
        const p = new Vector3(x, y, z).applyQuaternion(rotation).add(car.position).applyMatrix4(camera.matrixWorldInverse);
        if (p.z > -0.1) return false;
        p.applyMatrix4(camera.projectionMatrix);
        return Math.max(Math.abs(p.x), Math.abs(p.y)) < limit;
      }),
    ),
  );
}
