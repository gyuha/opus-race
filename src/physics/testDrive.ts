/** 물리 테스트 전용 도구. 게임 코드에서는 쓰지 않는다. */
import { quatFromYaw } from '../core/conventions';
import type { CourseData } from '../core/course';
import { NEUTRAL_INPUT, type ControlInput } from '../core/input';
import type { MutableVehicleState } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { createVehicle } from '../gameplay/race';
import type { Impact } from './collision';
import { Track } from './track';
import { stepVehicle } from './vehiclePhysics';

/** 벽이 멀리 있는 평지. 반지름 2km 원형 코스의 폭 1km 도로이며 (2000, 0)에서 북쪽으로 출발한다. */
function openGround(): CourseData {
  const n = 720;
  const ring = (radius: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return { x: radius * Math.cos(a), y: 0, z: -radius * Math.sin(a), s: (a * 2000) };
    });
  return {
    version: 1,
    length: Math.PI * 2 * 2000,
    centerline: ring(2000).map((p) => ({ ...p, widthLeft: 500, widthRight: 500 })),
    boundary: { left: ring(1500), right: ring(2500) },
    checkpoints: [{ s: 0 }],
    startGrid: [{ position: { x: 2000, y: 0, z: 0 }, yaw: 0 }],
    streets: [{ s: 0, name: '', nameKo: '' }],
  };
}

const course = openGround();
export const openTrack = new Track(course);

export function newCar(model: VehicleModelId, forwardSpeed = 0): MutableVehicleState {
  const car = createVehicle(course, openTrack, { model, color: '#ffffff' }, 0, course.startGrid[0]);
  car.speed = forwardSpeed;
  car.velocity.z = -forwardSpeed;
  return car;
}

export function placeCar(car: MutableVehicleState, x: number, z: number, yaw: number, progress: number): void {
  car.position = { x, y: 0, z };
  car.orientation = quatFromYaw(yaw);
  car.progress = progress;
}

export function drive(
  car: MutableVehicleState,
  input: Partial<ControlInput>,
  seconds: number,
  track = openTrack,
  each?: (impact: Impact | null) => boolean | void,
): number {
  const ticks = Math.round(seconds * 120);
  for (let i = 1; i <= ticks; i++) {
    const impact = stepVehicle(car, VEHICLE_SPECS[car.model], { ...NEUTRAL_INPUT, ...input }, track);
    if (each?.(impact)) return i / 120;
  }
  return seconds;
}

/** 차가 향한 방향과 진행 방향의 차이(rad). */
export function slideAngle(car: MutableVehicleState): number {
  const total = Math.hypot(car.velocity.x, car.velocity.z);
  return total < 1 ? 0 : Math.acos(Math.min(1, Math.max(-1, car.speed / total)));
}
