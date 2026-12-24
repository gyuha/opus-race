import { expect, test } from 'vitest';
import { quatFromYaw } from '../core/conventions';
import type { BoundaryPoint, CourseData } from '../core/course';
import { createRng } from '../core/rng';
import type { VehicleModelId } from '../core/vehicle';
import { penetratesWall } from '../gameplay/raceTestKit';
import { createSyntheticCourse } from '../gameplay/syntheticCourse';
import { drive, newCar, placeCar } from './testDrive';
import { Track } from './track';

/** 모퉁이가 직각으로 꺾여 벽 모서리가 도로 쪽으로 튀어나온 정사각형 코스(폭 12m). */
function squareCourse(): CourseData {
  const ring = (half: number) => {
    const points: BoundaryPoint[] = [];
    const corners = [[-half, half], [-half, -half], [half, -half], [half, half]];
    corners.forEach(([x, z], i) => {
      const [nx, nz] = corners[(i + 1) % 4];
      for (let k = 0; k < 10; k++) {
        points.push({ x: x + ((nx - x) * k) / 10, y: 0, z: z + ((nz - z) * k) / 10, s: i * 80 + k * 8 });
      }
    });
    return points;
  };
  return {
    ...createSyntheticCourse(),
    length: 320,
    centerline: ring(40).map((p) => ({ ...p, widthLeft: 6, widthRight: 6 })),
    boundary: { left: ring(46), right: ring(34) },
  };
}

test.each([
  ['합성 코스', createSyntheticCourse()],
  ['직각 코스', squareCourse()],
])('%s: 어떤 속도와 각도로 부딪혀도 벽을 넘지 않는다', (name, course) => {
  const track = new Track(course);
  const rng = createRng(1, name);
  const runs = 1000;
  let hits = 0;
  let penetrations = 0;
  let below = 0;
  for (let i = 0; i < runs; i++) {
    const model: VehicleModelId = i % 2 ? 'creta' : 'ioniq5n';
    const car = newCar(model);
    const s = rng() * course.length;
    const start = track.pointAt(s);
    placeCar(car, start.x, start.z, rng() * Math.PI * 2, s);
    // 진행 방향은 차가 향한 방향과 무관하다. 한 틱에 벽을 넘을 수 있는 속력(최대 약 1000 m/s)도 섞는다.
    const heading = rng() * Math.PI * 2;
    const speed = i % 5 === 0 ? 200 + rng() * 800 : 5 + rng() * 65;
    car.velocity = { x: Math.cos(heading) * speed, y: 0, z: Math.sin(heading) * speed };
    car.yawRate = (rng() - 0.5) * 10;
    const input = { throttle: rng(), steer: rng() * 2 - 1 };
    let hit = false;
    let bad = false;
    drive(car, input, 0.75, track, (impact) => {
      if (impact) hit = true;
      if (penetratesWall(course, car)) bad = true;
      const ground = track.pointAt(track.project(car.position.x, car.position.z, track.wrap(car.progress))).y;
      if (car.position.y < ground - 0.05) below++;
    });
    if (hit) hits++;
    if (bad) penetrations++;
  }
  console.log(`${name}: ${runs}회 발사, 충돌 ${hits}회, 관통 ${penetrations}회, 노면 아래 ${below}회`);
  expect(hits).toBeGreaterThan(runs * 0.6);
  expect(penetrations).toBe(0);
  expect(below).toBe(0);
}, 30_000);

test.each([5, 10, 20])('벽을 %i도로 스치면 멈추지 않고 미끄러져 나간다', (degrees) => {
  const course = createSyntheticCourse();
  const track = new Track(course);
  for (const side of [1, -1]) {
    const car = newCar('ioniq5n');
    // 첫 직선(북쪽 방향)의 출발선에서 벽을 향해 비스듬히 달린다.
    placeCar(car, 0, 0, (degrees * Math.PI * side) / 180, 0);
    car.velocity = { x: -Math.sin((degrees * Math.PI * side) / 180) * 25, y: 0, z: -Math.cos((degrees * Math.PI) / 180) * 25 };
    let hit = false;
    drive(car, { throttle: 0.3 }, 5, track, (impact) => {
      if (impact) hit = true;
      return -car.position.z > 200;
    });
    console.log(`${degrees}도 스침(${side > 0 ? '왼쪽' : '오른쪽'}): 25.0 → ${car.speed.toFixed(1)} m/s`);
    expect(hit).toBe(true);
    expect(car.speed).toBeGreaterThan(17);
    expect(-car.position.z).toBeGreaterThan(60);
  }
});

test('벽을 정면으로 들이받은 뒤 후진으로 빠져나올 수 있다', () => {
  const track = new Track(createSyntheticCourse());
  const car = newCar('creta');
  placeCar(car, 0, 0, Math.PI / 2, 0);
  drive(car, { throttle: 1 }, 3, track);
  const stuck = car.position.x;
  expect(Math.abs(car.speed)).toBeLessThan(1);
  drive(car, { brake: 1 }, 1.5, track);
  expect(car.position.x).toBeGreaterThan(stuck + 2);
});

test('경사로에서 노면 높이와 기울기를 따른다', () => {
  const course = createSyntheticCourse();
  const track = new Track(course);
  const s = 150;
  const p = track.pointAt(s);
  const car = newCar('ioniq5n');
  car.orientation = quatFromYaw(0);
  placeCar(car, p.x, p.z, 0, s);
  drive(car, { throttle: 0.5 }, 0.5, track);
  const here = track.project(car.position.x, car.position.z, s);
  const slope = (track.pointAt(here + 2).y - track.pointAt(here - 2).y) / 4;
  const pitch = 2 * (car.orientation.w * car.orientation.x - car.orientation.y * car.orientation.z);
  expect(slope).toBeGreaterThan(0.005);
  expect(car.position.y).toBeCloseTo(track.pointAt(here).y, 1);
  expect(pitch).toBeCloseTo(slope, 2);
});
