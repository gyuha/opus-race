import { expect, test } from 'vitest';
import { quatFromYaw, yawFromQuat, type Vec3 } from '../core/conventions';
import type { CourseData } from '../core/course';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { blocksView, CAMERA_CLEARANCE, ChaseCamera } from './chaseCamera';
import { createHarness, randomDriver } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();
const track = new Track(course);
const TICKS = 3600;

test.each([false, true])('추격 카메라는 마구 부딪히며 달려도 벽과 간격을 두고, 차와 카메라 사이에 벽이 없다(가속 지연 %s)', (lag) => {
  let ticks = 0;
  let blocked = 0;
  let badView = 0;
  let nearest = Infinity;
  let farthest = 0;
  for (let seed = 0; seed < 8; seed++) {
    const { race, commands } = createHarness(course, { seed, model: seed % 2 ? 'creta' : 'ioniq5n', playerInput: randomDriver(seed) });
    commands.emit('start');
    const car = race.state.vehicles[0];
    const camera = new ChaseCamera(car, track);
    for (let i = 0; i < TICKS; i++, ticks++) {
      race.step();
      const { position, target, fov } = camera.update(car, track, lag);
      for (const wall of track.wallsNear(position.x, position.z, 10)) {
        const wx = wall.bx - wall.ax;
        const wz = wall.bz - wall.az;
        const t = Math.min(1, Math.max(0, ((position.x - wall.ax) * wx + (position.z - wall.az) * wz) / (wx * wx + wz * wz)));
        nearest = Math.min(nearest, Math.hypot(position.x - wall.ax - wx * t, position.z - wall.az - wz * t));
        if (crosses(car.position, position, wall)) blocked++;
      }
      farthest = Math.max(farthest, Math.hypot(position.x - car.position.x, position.z - car.position.z));
      if (position.y < car.position.y + 1.5 || target.y > position.y || fov < 58 || fov > 70) badView++;
    }
  }
  console.log(`카메라 ${ticks}틱: 벽과의 최소 간격 ${nearest.toFixed(2)}m, 차와의 최대 거리 ${farthest.toFixed(2)}m`);
  expect({ blocked, badView }).toEqual({ blocked: 0, badView: 0 });
  expect(nearest).toBeGreaterThan(CAMERA_CLEARANCE - 0.01);
  expect(farthest).toBeLessThanOrEqual(8.8);
}, 30_000);

test('급가속하면 조금 처지고 급제동하면 조금 다가오며, 힘이 빠지면 평소 거리로 돌아온다', () => {
  const { race } = createHarness(course);
  const distances = (accelForward: number, lag: boolean) => {
    const car = { ...race.state.vehicles[0], accelForward };
    const camera = new ChaseCamera(car, track);
    const measure = () => {
      for (let i = 0; i < 240; i++) camera.update(car, track, lag);
      return Math.hypot(camera.pose.position.x - car.position.x, camera.pose.position.z - car.position.z);
    };
    const pushed = measure();
    car.accelForward = 0;
    return [pushed, measure()];
  };
  const [accelerating, settled] = distances(8, true);
  expect(accelerating).toBeCloseTo(7.4 + 0.4, 2);
  expect(settled).toBeCloseTo(7.4, 2);
  expect(distances(-8, true)[0]).toBeCloseTo(7.4 - 0.4, 2);
  // 끄면 가속도를 보지 않는다.
  expect(distances(8, false)[0]).toBe(distances(0, false)[0]);
});

test('카메라와 플레이어 사이에 낀 차만 비친다', () => {
  // 북쪽(−Z)을 보는 플레이어와 8m 뒤의 카메라.
  const blocks = (x: number, z: number, yaw = 0) =>
    blocksView({ x: 0, y: 2.5, z: 8 }, { x: 0, y: 0, z: 0 }, { model: 'creta', position: { x, y: 0, z }, orientation: quatFromYaw(yaw) });
  expect(blocks(0, 5)).toBe(1); // 바로 뒤
  expect(blocks(1.2, 6)).toBe(1); // 조금 비켜 바로 뒤
  expect(blocks(2, 5, Math.PI / 2)).toBe(1); // 뒤에 가로로 선 차
  expect(blocks(3, 5)).toBe(0); // 옆 차로 뒤
  expect(blocks(2.2, 0)).toBe(0); // 나란히
  expect(blocks(0, -5)).toBe(0); // 앞
  expect(blocks(0, 12)).toBe(0); // 카메라 뒤
});

const files = import.meta.glob<string>('/public/data/course.json', { query: '?raw', import: 'default', eager: true });
const city = Object.values(files).map((text) => JSON.parse(text) as CourseData)[0];

test.skipIf(!city)('실제 레이스에서 플레이어를 가리는 뒤차는 늘 비치고, 갑자기 사라지거나 나타나지 않는다', () => {
  const { race, commands, track: cityTrack } = createHarness(city, { seed: 1, model: 'elantran' });
  const { state } = race;
  commands.emit('start');
  const [player, ...others] = state.vehicles;
  const chase = new ChaseCamera(player, cityTrack);
  const before = others.map(() => 0);
  let covered = 0;
  let missed = 0;
  let fastest = 0;
  while (state.phase !== 'finished') {
    race.step();
    const { position } = chase.update(player, cityTrack);
    others.forEach((car, i) => {
      const value = blocksView(position, player.position, car);
      fastest = Math.max(fastest, Math.abs(value - before[i]));
      before[i] = value;
      // 카메라에서 플레이어 차로 그은 선이 차체를 1m 넘게 지나면 가린 것이다.
      if (lengthInside(position, player.position, car) < 1) return;
      covered++;
      if (value < 0.4) missed++;
    });
  }
  console.log(`가려진 시간 ${(covered / 120).toFixed(1)}초, 못 비친 틱 ${missed}, 0에서 1까지 가장 빠르게 ${(1 / fastest / 120).toFixed(2)}초`);
  expect(covered).toBeGreaterThan(120);
  expect(missed).toBe(0);
  expect(fastest).toBeLessThan(1 / 15);
}, 30_000);

/** 카메라 p에서 플레이어 q의 바닥을 보는 선이 차체를 지나는 수평 길이(m). */
function lengthInside(p: Vec3, q: Vec3, car: Parameters<typeof blocksView>[2]): number {
  const yaw = yawFromQuat(car.orientation);
  const { length, width, height } = VEHICLE_SPECS[car.model];
  let inside = 0;
  for (let i = 0; i < 100; i++) {
    const x = p.x + ((q.x - p.x) * i) / 100 - car.position.x;
    const z = p.z + ((q.z - p.z) * i) / 100 - car.position.z;
    const forward = Math.abs(x * Math.sin(yaw) + z * Math.cos(yaw));
    const side = Math.abs(x * Math.cos(yaw) - z * Math.sin(yaw));
    const above = p.y + ((q.y - p.y) * i) / 100 - car.position.y;
    if (forward < length / 2 && side < width / 2 && above < height) inside++;
  }
  return (inside / 100) * Math.hypot(q.x - p.x, q.z - p.z);
}

type Point = { x: number; z: number };

function crosses(p: Point, q: Point, wall: { ax: number; az: number; bx: number; bz: number }): boolean {
  const side = (a: Point, b: Point, c: Point) => Math.sign((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x));
  const a = { x: wall.ax, z: wall.az };
  const b = { x: wall.bx, z: wall.bz };
  return side(p, q, a) !== side(p, q, b) && side(a, b, p) !== side(a, b, q);
}
