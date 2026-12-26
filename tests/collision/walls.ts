/** 코스 전체의 양쪽 경계에 여러 속도·각도로 들이받아 관통과 낙하를 센다. 게임의 stepVehicle을 그대로 쓴다. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { quatFromYaw } from '../../src/core/conventions';
import { coursePath, type CourseData, type CourseId } from '../../src/core/course';
import { NEUTRAL_INPUT } from '../../src/core/input';
import type { VehicleModelId } from '../../src/core/vehicle';
import { VEHICLE_SPECS } from '../../src/core/vehicleSpecs';
import { createVehicle } from '../../src/gameplay/race';
import { boxAgainstWall } from '../../src/physics/collision';
import { Track } from '../../src/physics/track';
import { placeOnGround, stepVehicle } from '../../src/physics/vehiclePhysics';
import { roadArea } from './road';

const SPACING = 5;
const SPEEDS = [10, 25, 45];
const ANGLES = [15, 45, 90];
const SECONDS = 2;
/** 모서리가 경계를 이만큼(m) 넘으면 관통으로 센다. */
const TOLERANCE = 0.05;

export function collisionCheck(courseId: CourseId, model: VehicleModelId): void {
  test(`${courseId} ${model}: 경계 관통 0건, 노면 아래 낙하 0건`, () => {
    const course = JSON.parse(readFileSync(`public/${coursePath(courseId, 'course.json')}`, 'utf8')) as CourseData;
    const fault = process.env.QA_FAULT;
    // 고장 주입: 물리에만 3m 바깥으로 밀어낸 벽을 준다. 판정은 원래 경계로 한다.
    const physics = fault === 'weak-walls' ? { ...course, boundary: widen(course) } : course;
    const track = new Track(physics);
    const road = roadArea(course);
    const spec = VEHICLE_SPECS[model];
    const reach = Math.hypot(spec.length, spec.width) / 2 + 0.1;

    const penetrations: object[] = [];
    const falls: object[] = [];
    let trials = 0;
    let skipped = 0;
    let hits = 0;
    for (let s = 0; s < course.length; s += SPACING) {
      const p = track.pointAt(s);
      const d = track.directionAt(s);
      const i = course.centerline.findLastIndex((c) => c.s <= s);
      const { widthLeft, widthRight } = course.centerline[i];
      for (const side of [1, -1]) {
        for (const speed of SPEEDS) {
          for (const angle of ANGLES) {
            const yaw = Math.atan2(-d.x, -d.z) + (side * angle * Math.PI) / 180;
            const offset = side * Math.max(0, (side > 0 ? widthLeft : widthRight) - reach);
            const x = p.x + d.z * offset;
            const z = p.z - d.x * offset;
            const pose = { x, z, yaw };
            if (!road.contains(x, z) || [...track.wallsNear(x, z, reach)].some((w) => (boxAgainstWall(pose, spec, w)?.depth ?? 0) > 0)) {
              skipped++;
              continue;
            }
            const car = createVehicle(course, track, { model, color: '#ffffff' }, 0, { position: { x, y: p.y, z }, yaw });
            car.progress = s;
            car.orientation = quatFromYaw(yaw);
            placeOnGround(car, spec, track, pose);
            car.velocity = { x: -Math.sin(yaw) * speed, y: 0, z: -Math.cos(yaw) * speed };
            car.speed = speed;
            trials++;
            let hit = false;
            const at = { s: +s.toFixed(0), side: side > 0 ? '왼쪽' : '오른쪽', speed, angle };
            for (let tick = 0; tick < SECONDS * 120; tick++) {
              if (stepVehicle(car, spec, { ...NEUTRAL_INPUT, throttle: 1 }, track)) hit = true;
              const depth = outside(road, car, spec.length / 2, spec.width / 2);
              if (depth > TOLERANCE) {
                penetrations.push({ ...at, tick, depth: depth === Infinity ? '8m 초과' : +depth.toFixed(2) });
                break;
              }
              const ground = track.pointAt(track.project(car.position.x, car.position.z, track.wrap(car.progress))).y;
              if (car.position.y < ground - 0.3 || !Number.isFinite(car.position.y)) {
                falls.push({ ...at, tick, y: car.position.y, ground });
                break;
              }
            }
            if (hit) hits++;
          }
        }
      }
    }

    const result = {
      course: courseId, model, fault: fault ?? null, trials, skipped, hits,
      penetrations: penetrations.length, falls: falls.length,
      samples: { penetrations: penetrations.slice(0, 20), falls: falls.slice(0, 20) },
    };
    mkdirSync('tests/results', { recursive: true });
    writeFileSync(`tests/results/collision-${courseId}-${model}.json`, JSON.stringify(result, null, 2));
    console.log(`${courseId} ${model}: 시도 ${trials}, 건너뜀 ${skipped}, 벽에 닿음 ${hits}, 관통 ${penetrations.length}, 낙하 ${falls.length}`);
    // 시작 자세를 못 잡았거나 벽에 닿지 않는 시도가 많으면 검사가 빈 것이다.
    expect(penetrations.length, '관통').toBe(0);
    expect(falls.length, '낙하').toBe(0);
    expect(skipped / (trials + skipped), '건너뛴 비율').toBeLessThan(0.05);
    expect(hits / trials, '벽에 닿은 비율').toBeGreaterThan(0.9);
  });
}

/** 차체 네 모서리와 중심이 노면 밖으로 나간 가장 큰 거리. */
function outside(
  road: ReturnType<typeof roadArea>,
  car: { position: { x: number; z: number }; orientation: { x: number; y: number; z: number; w: number } },
  halfLength: number,
  halfWidth: number,
): number {
  const q = car.orientation;
  const yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  let worst = road.contains(car.position.x, car.position.z) ? 0 : Infinity;
  for (const [f, r] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = car.position.x + fx * f * halfLength - fz * r * halfWidth;
    const z = car.position.z + fz * f * halfLength + fx * r * halfWidth;
    if (!road.contains(x, z)) worst = Math.max(worst, road.edgeDistance(x, z));
  }
  return worst;
}

/** 양쪽 경계를 도로 바깥으로 3m 민다. */
function widen(course: CourseData): CourseData['boundary'] {
  const road = roadArea(course);
  const push = (ring: CourseData['boundary']['left']) =>
    ring.map((p, i) => {
      const a = ring.at(i - 1)!;
      const b = ring[(i + 1) % ring.length];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      let nx = -(b.z - a.z) / length;
      let nz = (b.x - a.x) / length;
      if (road.contains(p.x + nx * 0.5, p.z + nz * 0.5)) [nx, nz] = [-nx, -nz];
      return { ...p, x: p.x + nx * 3, z: p.z + nz * 3 };
    });
  return { left: push(course.boundary.left), right: push(course.boundary.right) };
}
