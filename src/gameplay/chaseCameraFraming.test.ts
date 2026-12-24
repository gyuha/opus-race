import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import type { ControlInput } from '../core/input';
import type { MutableVehicleState } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { stepVehicle } from '../physics/vehiclePhysics';
import { CAMERA_CLEARANCE, ChaseCamera, type CameraPose } from './chaseCamera';
import { createVehicle } from './race';
import { createSyntheticCourse } from './syntheticCourse';

const files = import.meta.glob<string>('/public/data/course.json', { query: '?raw', import: 'default', eager: true });
const courses: [string, CourseData][] = [
  ['합성 코스', createSyntheticCourse()],
  ['폭 10m 코스', createSyntheticCourse({ narrow: true })],
  ...Object.values(files).map((text): [string, CourseData] => ['실제 코스', JSON.parse(text)]),
];
const input = (partial: Partial<ControlInput>): ControlInput => ({ throttle: 0, brake: 0, steer: 0, handbrake: false, ...partial });

/** 차 경계 상자의 모서리 중 화면 중심에서 가장 먼 것. 1이면 화면 가장자리, 카메라 뒤에 있으면 Infinity. */
function farthestCorner(car: MutableVehicleState, pose: CameraPose, aspect: number): number {
  const camera = new PerspectiveCamera(pose.fov, aspect, 0.1, 3000);
  camera.position.copy(pose.position);
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
  camera.updateMatrixWorld();
  const { length, width, height } = VEHICLE_SPECS[car.model];
  const rotation = new Quaternion().copy(car.orientation);
  let farthest = 0;
  for (const x of [-width / 2, width / 2]) {
    for (const y of [0, height]) {
      for (const z of [-length / 2, length / 2]) {
        const p = new Vector3(x, y, z).applyQuaternion(rotation).add(car.position).applyMatrix4(camera.matrixWorldInverse);
        if (p.z > -0.1) return Infinity;
        p.applyMatrix4(camera.projectionMatrix);
        farthest = Math.max(farthest, Math.abs(p.x), Math.abs(p.y));
      }
    }
  }
  return farthest;
}

function wallGap(track: Track, { x, z }: { x: number; z: number }): number {
  let nearest = Infinity;
  for (const wall of track.wallsNear(x, z, 3)) {
    const wx = wall.bx - wall.ax;
    const wz = wall.bz - wall.az;
    const t = Math.min(1, Math.max(0, ((x - wall.ax) * wx + (z - wall.az) * wz) / (wx * wx + wz * wz)));
    nearest = Math.min(nearest, Math.hypot(x - wall.ax - wx * t, z - wall.az - wz * t));
  }
  return nearest;
}

describe.each(courses)('%s', (name, course) => {
  const track = new Track(course);
  const places = Array.from({ length: 24 }, (_, i) => ((i + 0.5) / 24) * course.length);
  // 결함이 보고된 지점.
  if (name === '실제 코스') places.push(470, 600, 720, 860);

  test.each(['ioniq5', 'nexo'] as VehicleModelId[])('%s: 양쪽 벽에 부딪히고 후진으로 뒤를 붙여도 차 전체가 화면 안에 있다', (model) => {
    const spec = VEHICLE_SPECS[model];
    let settled = 0;
    let where = '';
    let clipped = 0;
    let zoom = 0;
    let nearest = Infinity;
    let highest = 0;
    let widest = 0;
    let sharpest = 0;
    for (const s of places) {
      const position = track.pointAt(s);
      const d = track.directionAt(s);
      const along = Math.atan2(-d.x, -d.z);
      const run = (label: string, turn: number, speed: number, inputs: [seconds: number, input: ControlInput][]) => {
        const yaw = along + turn;
        const car = createVehicle(course, track, { model, color: '#c8ccd0' }, 0, { position, yaw });
        car.velocity = { x: -Math.sin(yaw) * speed, y: 0, z: -Math.cos(yaw) * speed };
        car.speed = speed;
        const camera = new ChaseCamera(car, track);
        let before = camera.pose;
        let outside = 0;
        let corner = 0;
        for (const [seconds, control] of inputs) {
          for (let i = 0; i < seconds * 120; i++) {
            stepVehicle(car, spec, control, track);
            const pose = camera.update(car, track);
            corner = Math.max(farthestCorner(car, pose, 1920 / 1080), farthestCorner(car, pose, 4 / 3));
            outside = corner > 1 ? outside + 1 : 0;
            clipped = Math.max(clipped, outside / 120);
            nearest = Math.min(nearest, wallGap(track, pose.position));
            highest = Math.max(highest, pose.position.y - car.position.y);
            widest = Math.max(widest, pose.fov);
            sharpest = Math.max(sharpest, viewAngle(before, pose));
            zoom = Math.max(zoom, Math.abs(pose.fov - before.fov));
            before = pose;
          }
        }
        if (corner > settled) [settled, where] = [corner, `s=${s.toFixed(0)} ${label}`];
      };
      for (const steer of [1, -1]) {
        const side = steer > 0 ? '왼쪽' : '오른쪽';
        // qa의 재현 절차: 달리다가 꺾어 들이받고, 같은 쪽으로 꺾은 채 후진한다.
        run(`${side} 충돌 후 후진`, 0, 12, [[2.5, input({ throttle: 1, steer })], [2.5, input({ brake: 1, steer })]]);
        // 차 뒤를 벽 쪽으로 돌려 세우고 그대로 후진한다.
        for (const turn of [0.5, 1, Math.PI / 2, 2.2]) run(`${side} 뒤 ${turn.toFixed(1)}`, -turn * steer, 0, [[4, input({ brake: 1 })]]);
      }
    }
    console.log(
      `${name} ${model}: 끝난 뒤 가장 먼 모서리 ${settled.toFixed(2)}(${where}), 잘린 시간 최대 ${clipped.toFixed(2)}초, 벽 간격 ${nearest.toFixed(2)}m, ` +
        `차 바닥에서 최대 높이 ${highest.toFixed(2)}m, 최대 시야각 ${widest.toFixed(0)}도, 한 틱 최대 변화 시선 ${sharpest.toFixed(1)}도·시야각 ${zoom.toFixed(1)}도`,
    );
    expect(settled).toBeLessThan(1);
    // 카메라가 갑자기 당겨져도 화면이 덜컥거리지 않게 따라가며, 그동안만 차가 잘릴 수 있다.
    expect(clipped).toBeLessThanOrEqual(0.3);
    expect(sharpest).toBeLessThanOrEqual(4);
    expect(zoom).toBeLessThanOrEqual(4);
    expect(nearest).toBeGreaterThan(CAMERA_CLEARANCE - 0.01);
    // 고가 아랫면은 노면에서 5.2m다.
    expect(highest).toBeLessThan(4.8);
  }, 30_000);
});

function viewAngle(a: CameraPose, b: CameraPose): number {
  const direction = (p: CameraPose) => new Vector3().copy(p.target).sub(p.position);
  return (direction(a).angleTo(direction(b)) * 180) / Math.PI;
}

test('뒤가 트여 있으면 평소 구도 그대로다', () => {
  const [, course] = courses.at(-1)!;
  const track = new Track(course);
  for (const model of ['ioniq5', 'nexo'] as VehicleModelId[]) {
    for (let s = 0; s < course.length; s += 20) {
      const d = track.directionAt(s);
      const car = createVehicle(course, track, { model, color: '#c8ccd0' }, 0, { position: track.pointAt(s), yaw: Math.atan2(-d.x, -d.z) });
      const { position, target, fov } = new ChaseCamera(car, track).pose;
      const distance = Math.hypot(position.x - car.position.x, position.z - car.position.z);
      expect(distance).toBeCloseTo(7.4, 5);
      expect(target.x).toBeCloseTo(car.position.x + d.x * 3, 5);
      expect(target.y).toBeCloseTo(car.position.y + 1.1, 5);
      expect(target.z).toBeCloseTo(car.position.z + d.z * 3, 5);
      expect(fov).toBeCloseTo(58, 5);
    }
  }
});
