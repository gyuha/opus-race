import { expect, test } from 'vitest';
import type { MutableVehicleState } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { drive, newCar, slideAngle } from './testDrive';
import { GRAVITY } from './vehiclePhysics';

const KMH = 1 / 3.6;
const DEG = Math.PI / 180;
const MODELS = Object.keys(VEHICLE_SPECS) as VehicleModelId[];

function maxOf(read: () => number): { track: () => void; value: () => number } {
  let max = 0;
  return { track: () => void (max = Math.max(max, read())), value: () => max };
}

test.each([
  ['creta', 11.5, 13.8],
  // 공개 기록은 5.3초. 젖은 노면이라 앞바퀴 접지력이 모자라 더 걸린다.
  ['elantran', 5.3, 6.4],
  ['ioniq5n', 3.2, 4.0],
  ['ioniq6', 4.8, 5.4],
  ['kona', 7.4, 8.2],
] as const)('%s 0-100 km/h 가속이 알려진 실차 기록에 가깝다', (model, min, max) => {
  const car = newCar(model);
  const time = drive(car, { throttle: 1 }, 20, undefined, () => car.speed >= 100 * KMH);
  console.log(`${model} 0-100 km/h ${time.toFixed(2)}초`);
  expect(time).toBeGreaterThan(min);
  expect(time).toBeLessThan(max);
});

test.each(MODELS)('%s 100-0 km/h 제동거리는 젖은 노면 수준이고 똑바로 멈춘다', (model) => {
  const car = newCar(model, 100 * KMH);
  drive(car, { brake: 1 }, 10, undefined, () => car.speed < 0.2);
  console.log(`${model} 100-0 km/h ${(-car.position.z).toFixed(1)}m`);
  expect(-car.position.z).toBeGreaterThan(45);
  expect(-car.position.z).toBeLessThan(58);
  expect(Math.abs(car.position.x - 2000)).toBeLessThan(0.1);
});

test.each(MODELS)('%s 가속하며 끝까지 꺾어도 스핀하지 않고 접지력 한계 근처로 돈다', (model) => {
  for (const speed of [60, 100, 150]) {
    const car = newCar(model, speed * KMH);
    const lateral = maxOf(() => car.accelLeft / GRAVITY);
    const slide = maxOf(() => slideAngle(car));
    drive(car, { throttle: 0.4, steer: 1 }, 3, undefined, () => (lateral.track(), slide.track()));
    console.log(`${model} ${speed} km/h 최대 횡가속도 ${lateral.value().toFixed(2)}g, 옆미끄럼 ${(slide.value() / DEG).toFixed(0)}도`);
    expect(lateral.value()).toBeGreaterThan(0.75);
    expect(lateral.value()).toBeLessThan(0.95);
    expect(slide.value()).toBeLessThan(15 * DEG);
  }
});

test('조향 입력이 양수면 왼쪽으로 돈다', () => {
  const car = newCar('ioniq5n', 15);
  drive(car, { steer: 1, throttle: 0.3 }, 1);
  expect(car.yawRate).toBeGreaterThan(0);
  expect(car.position.x).toBeLessThan(2000);
});

test('하중 이동: 가속하면 뒤로, 제동하면 앞으로 쏠리는 가속도가 기록된다', () => {
  const car = newCar('ioniq5n', 15);
  drive(car, { throttle: 1 }, 0.5);
  expect(car.accelForward).toBeGreaterThan(4);
  drive(car, { brake: 1 }, 0.5);
  expect(car.accelForward).toBeLessThan(-5);
});

/** 드리프트를 시작한 뒤 최대 옆미끄럼각과, 조향을 놓고 가속했을 때 남은 각도(도). */
function drift(model: VehicleModelId, start: (car: MutableVehicleState) => void) {
  const car = newCar(model, 90 * KMH);
  const slide = maxOf(() => slideAngle(car) / DEG);
  start(car);
  drive(car, { throttle: 1 }, 1.5, undefined, slide.track);
  return { max: slide.value(), left: slideAngle(car) / DEG, speed: car.speed / KMH };
}

test.each(MODELS)('%s 사이드브레이크와 제동 드리프트가 되고, 조향을 놓으면 회복한다', (model) => {
  const handbrake = drift(model, (car) => drive(car, { steer: 1, handbrake: true }, 0.7));
  const brake = drift(model, (car) => drive(car, { steer: 1, brake: 1 }, 0.9));
  console.log(`${model} 드리프트 최대각: 사이드브레이크 ${handbrake.max.toFixed(0)}도, 제동 ${brake.max.toFixed(0)}도`);
  for (const result of [handbrake, brake]) {
    expect(result.max).toBeGreaterThan(14);
    expect(result.max).toBeLessThan(50);
    expect(result.left).toBeLessThan(3);
    expect(result.speed).toBeGreaterThan(50);
  }
});

test('가속으로 드리프트를 이어 가는 시간은 네 바퀴를 굴리는 차가 전륜구동보다 길다', () => {
  const held = MODELS.map((model) => {
    const car = newCar(model, 50 * KMH);
    drive(car, { steer: 1, handbrake: true }, 0.7);
    let ticks = 0;
    drive(car, { steer: 1, throttle: 1 }, 3, undefined, () => void (ticks += slideAngle(car) > 10 * DEG ? 1 : 0));
    return [model, ticks / 120] as const;
  });
  console.log(`드리프트 유지: ${held.map(([model, seconds]) => `${model} ${seconds.toFixed(2)}초`).join(', ')}`);
  const longest = (fourWheel: boolean) =>
    Math.max(...held.filter(([model]) => VEHICLE_SPECS[model].frontDriveRatio < 1 === fourWheel).map(([, seconds]) => seconds));
  expect(longest(true)).toBeGreaterThan(longest(false) * 1.15);
});

test('멈춘 뒤 제동을 계속하면 후진하고, 가속을 밟으면 다시 전진한다', () => {
  const car = newCar('creta', 5);
  drive(car, { brake: 1 }, 4);
  expect(car.reversing).toBe(true);
  expect(car.speed).toBeLessThan(-3);
  expect(car.brake).toBe(0);
  drive(car, { throttle: 1 }, 3);
  expect(car.reversing).toBe(false);
  expect(car.speed).toBeGreaterThan(3);
});

test('입력이 없으면 제자리에 서 있다', () => {
  const car = newCar('ioniq5n');
  drive(car, {}, 5);
  expect(car.position).toEqual({ x: 2000, y: 0, z: 0 });
});
