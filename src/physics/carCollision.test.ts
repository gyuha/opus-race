import { expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import { NEUTRAL_INPUT, type ControlInput } from '../core/input';
import type { MutableVehicleState } from '../core/race';
import { createRng } from '../core/rng';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { carOverlap, penetratesWall } from '../gameplay/raceTestKit';
import { createSyntheticCourse } from '../gameplay/syntheticCourse';
import { CAR_OVERLAP_TOLERANCE, poseOf, separateCars } from './carCollision';
import { yawInertia } from './collision';
import { newCar, openTrack, placeCar } from './testDrive';
import { Track } from './track';
import { stepVehicle } from './vehiclePhysics';

/** 측정용 둘레 점이 모서리에 놓일 때의 반올림 오차를 더한 허용 겹침(m). */
const ALLOWED = CAR_OVERLAP_TOLERANCE + 0.001;

function stepAll(cars: MutableVehicleState[], inputs: Partial<ControlInput>[], track: Track) {
  const before = cars.map(poseOf);
  cars.forEach((car, i) => stepVehicle(car, VEHICLE_SPECS[car.model], { ...NEUTRAL_INPUT, ...inputs[i] }, track));
  return separateCars(cars, before, track);
}

const speedOf = (car: MutableVehicleState) => Math.hypot(car.velocity.x, car.velocity.z);
/** 충돌 계산과 같은 관성 모멘트(실제의 2배)로 잰 운동 에너지. */
const energy = (cars: MutableVehicleState[]) =>
  cars.reduce((sum, car) => {
    const spec = VEHICLE_SPECS[car.model];
    return sum + (spec.mass * speedOf(car) ** 2 + 2 * yawInertia(spec) * car.yawRate ** 2) / 2;
  }, 0);

function worstOverlap(cars: MutableVehicleState[]): number {
  let worst = 0;
  cars.forEach((a, i) => cars.slice(i + 1).forEach((b) => (worst = Math.max(worst, carOverlap(a, b)))));
  return worst;
}

test('두 차를 온갖 각도와 속력으로 부딪혀도 관통하거나 튀어 날아가지 않는다', () => {
  const rng = createRng(3, 'pairs');
  const runs = 1500;
  let hits = 0;
  let worst = 0;
  let maxGain = 0;
  let maxSpin = 0;
  for (let i = 0; i < runs; i++) {
    const cars = [newCar('ioniq5n'), newCar(i % 2 ? 'creta' : 'ioniq5n')];
    cars[1].index = 1;
    // 두 차가 한 점으로 모이도록 출발시킨다. 상대 속력은 최대 약 140 m/s.
    const meet = 0.15 + rng() * 0.3;
    for (const car of cars) {
      const heading = rng() * Math.PI * 2;
      const speed = 5 + rng() * 65;
      const x = 2000 - Math.cos(heading) * speed * meet + (rng() - 0.5) * 2;
      const z = -Math.sin(heading) * speed * meet + (rng() - 0.5) * 2;
      placeCar(car, x, z, rng() * Math.PI * 2, 0);
      car.velocity = { x: Math.cos(heading) * speed, y: 0, z: Math.sin(heading) * speed };
    }
    if (worstOverlap(cars) > 0) continue;
    const start = Math.max(...cars.map(speedOf));
    let hit = false;
    for (let t = 0; t < 90; t++) {
      const before = energy(cars);
      if (stepAll(cars, [{}, {}], openTrack).length > 0) {
        hit = true;
        maxGain = Math.max(maxGain, energy(cars) / before);
      }
      worst = Math.max(worst, worstOverlap(cars));
      maxSpin = Math.max(maxSpin, ...cars.map((car) => Math.abs(car.yawRate)));
    }
    if (hit) hits++;
    expect(Math.max(...cars.map(speedOf))).toBeLessThan(start + 1);
  }
  console.log(
    `두 차 ${runs}회: 충돌 ${hits}회, 최대 겹침 ${(worst * 1000).toFixed(1)}mm, 충돌 틱의 에너지 비율 최대 ${maxGain.toFixed(3)}, 최대 회전 ${maxSpin.toFixed(1)} rad/s`,
  );
  expect(hits).toBeGreaterThan(runs * 0.4);
  expect(worst).toBeLessThan(ALLOWED);
  expect(maxGain).toBeLessThan(1.01);
  expect(maxSpin).toBeLessThan(6);
}, 30_000);

test('옆구리로 밀어 벽과 차 사이에 끼워도 벽과 차를 뚫지 않고, 풀어 주면 빠져나온다', () => {
  const course = createSyntheticCourse({ narrow: true });
  const track = new Track(course);
  let worst = 0;
  let runs = 0;
  for (const speed of [0, 10, 25, 50]) {
    for (const angle of [20, 45, 70, 90]) {
      for (const lead of [-2, 0, 2]) {
        // 첫 직선의 왼쪽 벽(x = −5)에 붙어 선 차를 다른 차가 비스듬히 들이받고 계속 민다.
        const victim = newCar('creta');
        placeCar(victim, -5 + VEHICLE_SPECS.creta.width / 2 + 0.02, 0, 0, 0);
        const pusher = newCar('ioniq5n');
        pusher.index = 1;
        const yaw = (angle * Math.PI) / 180;
        placeCar(pusher, 1.2, lead + 1.5 / Math.tan(yaw), yaw, 0);
        pusher.velocity = { x: -Math.sin(yaw) * speed, y: 0, z: -Math.cos(yaw) * speed };
        const cars = [victim, pusher];
        if (worstOverlap(cars) > 0 || penetratesWall(course, pusher)) continue;
        runs++;
        const check = () => {
          worst = Math.max(worst, worstOverlap(cars));
          expect(cars.some((car) => penetratesWall(course, car))).toBe(false);
          expect(Math.max(...cars.map(speedOf))).toBeLessThan(Math.max(speed, 12) + 15);
        };
        for (let t = 0; t < 240; t++) {
          stepAll(cars, [{ throttle: 1 }, { throttle: 1 }], track);
          check();
        }
        // 미는 차가 물러나면 갇혔던 차가 전진이나 후진으로 빠져나올 수 있어야 한다.
        const from = { ...victim.position };
        let escaped = 0;
        for (let t = 0; t < 900; t++) {
          stepAll(cars, [t < 300 ? { throttle: 1, steer: -1 } : { brake: 1 }, { brake: t < 180 ? 1 : 0 }], track);
          check();
          escaped = Math.max(escaped, Math.hypot(victim.position.x - from.x, victim.position.z - from.z));
        }
        expect(escaped).toBeGreaterThan(3);
      }
    }
  }
  console.log(`벽과 차 사이 끼임 ${runs}가지: 벽 관통 0회, 최대 겹침 ${(worst * 1000).toFixed(1)}mm`);
  expect(worst).toBeLessThan(ALLOWED);
}, 30_000);

test('여섯 대가 좁은 곳에서 뒤엉켜 서로 밀어도 겹침과 벽 관통이 없다', () => {
  const course: CourseData = createSyntheticCourse({ narrow: true });
  const track = new Track(course);
  let worst = 0;
  let walls = 0;
  let contacts = 0;
  const rounds = 40;
  for (let round = 0; round < rounds; round++) {
    const rng = createRng(round, 'pile');
    const s = rng() * course.length;
    const cars = Array.from({ length: 6 }, (_, i) => {
      const car = newCar(i % 2 ? 'creta' : 'ioniq5n');
      car.index = i;
      const at = track.wrap(s + i * 8);
      const p = track.pointAt(at);
      const d = track.directionAt(at);
      // 앞의 세 대와 뒤의 세 대가 마주 보고 달려든다.
      const toward = i < 3 ? 1 : -1;
      placeCar(car, p.x, p.z, Math.atan2(-d.x * toward, -d.z * toward) + (rng() - 0.5) * 0.6, at);
      const speed = 10 + rng() * 40;
      car.velocity = { x: d.x * toward * speed, y: 0, z: d.z * toward * speed };
      return car;
    });
    if (worstOverlap(cars) > 0) continue;
    const steer = cars.map(() => rng() * 2 - 1);
    for (let t = 0; t < 360; t++) {
      contacts += stepAll(cars, steer.map((v) => ({ throttle: 1, steer: v })), track).length;
      worst = Math.max(worst, worstOverlap(cars));
      if (t % 4 === 0) walls += cars.filter((car) => penetratesWall(course, car)).length;
    }
  }
  console.log(`6대 뒤엉킴 ${rounds}판: 접촉 ${contacts}회, 벽 관통 ${walls}회, 최대 겹침 ${(worst * 1000).toFixed(1)}mm`);
  expect(contacts).toBeGreaterThan(1000);
  expect(walls).toBe(0);
  expect(worst).toBeLessThan(ALLOWED);
}, 30_000);
