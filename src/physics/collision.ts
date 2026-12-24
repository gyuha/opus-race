import type { MutableVehicleState } from '../core/race';
import type { VehicleSpec } from '../core/vehicle';
import { clamp, type Track, type Wall } from './track';

const RESTITUTION = 0.15;
const WALL_FRICTION = 0.12;
/** 한 번에 움직이는 최대 거리(m). 차폭보다 훨씬 작아서 벽을 건너뛸 수 없다. */
const MAX_MOVE = 0.4;
const MAX_ITERATIONS = 12;
/** 벽에서 밀어낼 때 남기는 여유(m). */
const SKIN = 0.001;

/** 충돌이 만들 수 있는 최대 회전 속도(rad/s). */
export const MAX_SPIN = 5;

/** 이번 틱에서 가장 센 벽 충돌. */
export interface Impact {
  /** 충돌면 법선 방향 속력(m/s). */
  speed: number;
  x: number;
  z: number;
}

export interface Pose {
  x: number;
  z: number;
  yaw: number;
}

interface Contact {
  /** 차를 밀어낼 단위 방향과 거리. */
  dx: number;
  dz: number;
  depth: number;
  /** 차 중심에서 접촉점까지. */
  rx: number;
  rz: number;
}

/** 요 관성 모멘트(kg·m²). 균일한 직육면체로 본다. */
export function yawInertia(spec: VehicleSpec): number {
  return (spec.mass * (spec.length ** 2 + spec.width ** 2)) / 12;
}

/**
 * 차체 사각형을 dt만큼 움직이며 경계와의 겹침을 푼다.
 *
 * 짧은 이동마다 겹치지 않는 자세인지 확인하고, 밀어내기로 풀리지 않으면 직전 자세로 되돌린다.
 * 따라서 겹치지 않은 자세에서 시작하면 속도와 각도에 관계없이 벽을 넘지 않는다.
 * car.velocity와 car.yawRate에는 충돌 반응이 반영된다.
 */
export function moveWithWalls(
  car: MutableVehicleState,
  yaw: number,
  spec: VehicleSpec,
  track: Track,
  dt: number,
): { pose: Pose; impact: Impact | null } {
  const pose: Pose = { x: car.position.x, z: car.position.z, yaw };
  const reach = Math.hypot(spec.length, spec.width) / 2;
  let impact: Impact | null = null;
  let remaining = dt;

  while (remaining > 1e-9) {
    const rate = Math.hypot(car.velocity.x, car.velocity.z) + Math.abs(car.yawRate) * reach;
    const step = rate * remaining > MAX_MOVE ? MAX_MOVE / rate : remaining;
    remaining -= step;
    const previous = { ...pose };
    pose.x += car.velocity.x * step;
    pose.z += car.velocity.z * step;
    pose.yaw += car.yawRate * step;

    const walls = track.wallsNear(pose.x, pose.z, reach + MAX_MOVE * 2);
    let contact = deepestContact(pose, spec, walls);
    for (let i = 0; contact && i < MAX_ITERATIONS; i++) {
      pose.x += contact.dx * (contact.depth + SKIN);
      pose.z += contact.dz * (contact.depth + SKIN);
      const speed = bounce(car, spec, contact);
      if (speed > (impact?.speed ?? 0)) {
        impact = { speed, x: pose.x + contact.rx, z: pose.z + contact.rz };
      }
      contact = deepestContact(pose, spec, walls);
    }
    const pushed = Math.hypot(pose.x - previous.x, pose.z - previous.z);
    if (contact || pushed > MAX_MOVE * 2) {
      Object.assign(pose, previous);
      car.velocity.x = 0;
      car.velocity.z = 0;
      car.yawRate = 0;
      break;
    }
  }
  return { pose, impact };
}

/** 자세를 옮긴 뒤 벽과의 겹침을 푼다. 풀 수 없으면 원래 자세를 돌려준다. */
export function shiftPose(pose: Pose, dx: number, dz: number, spec: VehicleSpec, track: Track): Pose {
  const moved = { x: pose.x + dx, z: pose.z + dz, yaw: pose.yaw };
  const walls = track.wallsNear(moved.x, moved.z, Math.hypot(spec.length, spec.width) / 2 + MAX_MOVE * 2);
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const contact = deepestContact(moved, spec, walls);
    if (!contact) return Math.hypot(moved.x - pose.x, moved.z - pose.z) < MAX_MOVE * 2 ? moved : pose;
    moved.x += contact.dx * (contact.depth + SKIN);
    moved.z += contact.dz * (contact.depth + SKIN);
  }
  return pose;
}

function deepestContact(pose: Pose, spec: VehicleSpec, walls: Iterable<Wall>): Contact | null {
  let deepest: Contact | null = null;
  for (const wall of walls) {
    const contact = boxAgainstWall(pose, spec, wall);
    if (contact && contact.depth > (deepest?.depth ?? 0)) deepest = contact;
  }
  return deepest;
}

/** 분리축 검사. 겹치면 주행 가능한 쪽으로 밀어내는 가장 짧은 방법을 돌려준다. */
export function boxAgainstWall(pose: Pose, spec: VehicleSpec, wall: Wall): Contact | null {
  const halfLength = spec.length / 2;
  const halfWidth = spec.width / 2;
  const fx = -Math.sin(pose.yaw);
  const fz = -Math.cos(pose.yaw);
  const rx = -fz;
  const rz = fx;
  const ax = wall.ax - pose.x;
  const az = wall.az - pose.z;
  const bx = wall.bx - pose.x;
  const bz = wall.bz - pose.z;

  // 차체 기준 좌표로 본 벽 양 끝점.
  const aForward = ax * fx + az * fz;
  const bForward = bx * fx + bz * fz;
  const aRight = ax * rx + az * rz;
  const bRight = bx * rx + bz * rz;
  const minForward = Math.min(aForward, bForward);
  const maxForward = Math.max(aForward, bForward);
  const minRight = Math.min(aRight, bRight);
  const maxRight = Math.max(aRight, bRight);
  if (minForward >= halfLength || maxForward <= -halfLength) return null;
  if (minRight >= halfWidth || maxRight <= -halfWidth) return null;

  const nForward = wall.nx * fx + wall.nz * fz;
  const nRight = wall.nx * rx + wall.nz * rz;
  const extent = halfLength * Math.abs(nForward) + halfWidth * Math.abs(nRight);
  const distance = -(ax * wall.nx + az * wall.nz);
  if (distance >= extent || distance <= -extent) return null;

  // 기본은 벽의 법선 방향. 접촉점은 가장 깊은 모서리이고, 면이 나란할수록 면의 가운데로 옮긴다.
  const cornerForward = -clamp(nForward * 10, -1, 1) * halfLength;
  const cornerRight = -clamp(nRight * 10, -1, 1) * halfWidth;
  const contact: Contact = {
    dx: wall.nx,
    dz: wall.nz,
    depth: extent - distance,
    rx: fx * cornerForward + rx * cornerRight,
    rz: fz * cornerForward + rz * cornerRight,
  };

  // 도로 쪽으로 튀어나온 벽 모서리에 닿으면 차체 축 방향이 더 짧다. 벽과 거의 나란한 방향은
  // 이어진 선분의 경계에 걸리는 원인이 되므로 제외한다.
  const candidate = (sign: number, alignment: number, depth: number, alongForward: boolean) => {
    if (alignment * sign < 0.5 || depth >= contact.depth) return;
    const forward = alongForward ? -sign * halfLength : clamp((minForward + maxForward) / 2, -halfLength, halfLength);
    const right = alongForward ? clamp((minRight + maxRight) / 2, -halfWidth, halfWidth) : -sign * halfWidth;
    contact.dx = (alongForward ? fx : rx) * sign;
    contact.dz = (alongForward ? fz : rz) * sign;
    contact.depth = depth;
    contact.rx = fx * forward + rx * right;
    contact.rz = fz * forward + rz * right;
  };
  candidate(1, nForward, maxForward + halfLength, true);
  candidate(-1, nForward, halfLength - minForward, true);
  candidate(1, nRight, maxRight + halfWidth, false);
  candidate(-1, nRight, halfWidth - minRight, false);
  return contact;
}

/** 접촉점에 충격량을 준다. 벽으로 다가가던 속력을 돌려준다. */
function bounce(car: MutableVehicleState, spec: VehicleSpec, c: Contact): number {
  // yaw가 양수(왼쪽)일 때 접촉점 r의 속도는 yawRate × (rz, −rx)다.
  const vx = car.velocity.x + car.yawRate * c.rz;
  const vz = car.velocity.z - car.yawRate * c.rx;
  const approach = -(vx * c.dx + vz * c.dz);
  if (approach <= 0) return 0;

  // 모서리로 들이받아도 팽이처럼 돌지 않도록 충돌에서는 관성 모멘트를 키운다.
  const inertia = yawInertia(spec) * 2;
  const apply = (dx: number, dz: number, impulse: number) => {
    car.velocity.x += (dx * impulse) / spec.mass;
    car.velocity.z += (dz * impulse) / spec.mass;
    car.yawRate += ((c.rz * dx - c.rx * dz) * impulse) / inertia;
  };
  const effectiveMass = (dx: number, dz: number) =>
    1 / (1 / spec.mass + (c.rz * dx - c.rx * dz) ** 2 / inertia);

  const impulse = approach * (1 + RESTITUTION) * effectiveMass(c.dx, c.dz);
  apply(c.dx, c.dz, impulse);
  const tx = -c.dz;
  const tz = c.dx;
  const slide = vx * tx + vz * tz;
  apply(tx, tz, clamp(-slide * effectiveMass(tx, tz), -impulse * WALL_FRICTION, impulse * WALL_FRICTION));
  car.yawRate = clamp(car.yawRate, -MAX_SPIN, MAX_SPIN);
  return approach;
}
