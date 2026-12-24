import { yawFromQuat } from '../core/conventions';
import type { MutableVehicleState } from '../core/race';
import type { VehicleSpec } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { MAX_SPIN, shiftPose, yawInertia, type Pose } from './collision';
import { clamp, type Track } from './track';
import { placeOnGround } from './vehiclePhysics';

const RESTITUTION = 0.1;
const FRICTION = 0.25;
const ITERATIONS = 8;
/** 이만큼까지의 겹침은 접촉으로 보고 남겨 둔다(m). */
export const CAR_OVERLAP_TOLERANCE = 0.01;

export interface CarImpact {
  a: number;
  b: number;
  /** 서로 다가가던 속력(m/s). */
  speed: number;
  x: number;
  z: number;
}

interface Body {
  car: MutableVehicleState;
  spec: VehicleSpec;
  pose: Pose;
  before: Pose;
}

export function poseOf(car: MutableVehicleState): Pose {
  return { x: car.position.x, z: car.position.z, yaw: yawFromQuat(car.orientation) };
}

/**
 * 모든 차가 한 틱 움직인 뒤 차끼리의 겹침을 푼다. before는 움직이기 전 자세다.
 *
 * 밀어낼 때마다 벽을 다시 확인하므로 차에 밀려 벽을 넘지 않는다. 벽과 차 사이에 끼어 끝내
 * 풀리지 않는 차들은 움직이기 전 자세로 되돌린다. 그 자세끼리는 겹치지 않으므로 항상 끝난다.
 */
export function separateCars(cars: MutableVehicleState[], before: Pose[], track: Track): CarImpact[] {
  const bodies = cars.map((car, i): Body => ({
    car, spec: VEHICLE_SPECS[car.model], pose: poseOf(car), before: before[i],
  }));
  const impacts = new Map<string, CarImpact>();
  const touched = new Set<Body>();

  const forOverlaps = (tolerance: number, handle: (a: Body, b: Body, c: Overlap) => void): boolean => {
    let any = false;
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const overlap = boxOverlap(bodies[i].pose, bodies[i].spec, bodies[j].pose, bodies[j].spec);
        if (!overlap || overlap.depth <= tolerance) continue;
        any = true;
        handle(bodies[i], bodies[j], overlap);
      }
    }
    return any;
  };

  for (let k = 0; k < ITERATIONS; k++) {
    const any = forOverlaps(0, (a, b, c) => {
      touched.add(a).add(b);
      const speed = bounce(a, b, c);
      const key = `${a.car.index},${b.car.index}`;
      if (speed > (impacts.get(key)?.speed ?? 0)) {
        impacts.set(key, { a: a.car.index, b: b.car.index, speed, x: c.x, z: c.z });
      }
      // b를 먼저 절반 밀고, 벽에 막혀 덜 움직인 만큼 a가 더 물러난다.
      const depth = c.depth + 0.001;
      const start = b.pose;
      b.pose = shiftPose(b.pose, (c.dx * depth) / 2, (c.dz * depth) / 2, b.spec, track);
      const moved = (b.pose.x - start.x) * c.dx + (b.pose.z - start.z) * c.dz;
      const rest = Math.max(depth - moved, 0);
      a.pose = shiftPose(a.pose, -c.dx * rest, -c.dz * rest, a.spec, track);
    });
    if (!any) break;
  }

  // 되돌린 차가 또 다른 차와 겹칠 수 있으므로 그 차까지 차례로 되돌린다.
  for (let k = 0; k < bodies.length; k++) {
    const any = forOverlaps(CAR_OVERLAP_TOLERANCE, (a, b) => {
      // 서로 밀어붙이던 힘을 없애고 함께 움직이게 한다.
      const mass = a.spec.mass + b.spec.mass;
      const vx = (a.car.velocity.x * a.spec.mass + b.car.velocity.x * b.spec.mass) / mass;
      const vz = (a.car.velocity.z * a.spec.mass + b.car.velocity.z * b.spec.mass) / mass;
      for (const body of [a, b]) {
        touched.add(body);
        body.pose = body.before;
        body.car.velocity.x = vx;
        body.car.velocity.z = vz;
        body.car.yawRate = 0;
      }
    });
    if (!any) break;
  }

  for (const { car, spec, pose } of touched) {
    const vertical = car.velocity.y;
    placeOnGround(car, spec, track, pose);
    car.velocity.y = vertical;
    car.speed = -car.velocity.x * Math.sin(pose.yaw) - car.velocity.z * Math.cos(pose.yaw);
  }
  return [...impacts.values()];
}

export interface Overlap {
  /** a에서 b로 향하는 단위 벡터. 이 방향으로 depth만큼 벌리면 떨어진다. */
  dx: number;
  dz: number;
  depth: number;
  /** 접촉점의 월드 좌표. */
  x: number;
  z: number;
}

/** 두 차체 사각형의 분리축 검사. */
export function boxOverlap(a: Pose, specA: VehicleSpec, b: Pose, specB: VehicleSpec): Overlap | null {
  const cx = b.x - a.x;
  const cz = b.z - a.z;
  const reach = Math.hypot(specA.length, specA.width) / 2 + Math.hypot(specB.length, specB.width) / 2;
  if (cx * cx + cz * cz >= reach * reach) return null;

  const boxA = halfAxes(a, specA);
  const boxB = halfAxes(b, specB);
  let depth = Infinity;
  let dx = 0;
  let dz = 0;
  for (const [ux, uz, half] of [...boxA, ...boxB]) {
    const x = ux / half;
    const z = uz / half;
    const distance = cx * x + cz * z;
    const extent = [...boxA, ...boxB].reduce((sum, [ex, ez]) => sum + Math.abs(ex * x + ez * z), 0);
    const overlap = extent - Math.abs(distance);
    if (overlap <= 0) return null;
    if (overlap < depth) {
      depth = overlap;
      const sign = distance < 0 ? -1 : 1;
      dx = x * sign;
      dz = z * sign;
    }
  }

  // 접촉점은 상대 안에 들어간 모서리들의 평균. 없으면 두 중심의 가운데.
  const inside = [...cornersInside(a, boxA, b, boxB), ...cornersInside(b, boxB, a, boxA)];
  const n = inside.length;
  return {
    dx, dz, depth,
    x: n ? inside.reduce((sum, p) => sum + p.x, 0) / n : a.x + cx / 2,
    z: n ? inside.reduce((sum, p) => sum + p.z, 0) / n : a.z + cz / 2,
  };
}

/** 차체 중심에서 앞면과 옆면까지의 벡터와 그 길이. */
type HalfAxes = [x: number, z: number, length: number][];

function halfAxes({ yaw }: Pose, spec: VehicleSpec): HalfAxes {
  const l = spec.length / 2;
  const w = spec.width / 2;
  return [
    [-Math.sin(yaw) * l, -Math.cos(yaw) * l, l],
    [Math.cos(yaw) * w, -Math.sin(yaw) * w, w],
  ];
}

function cornersInside(p: Pose, box: HalfAxes, q: Pose, other: HalfAxes): { x: number; z: number }[] {
  const [f, r] = box;
  return [[1, 1], [1, -1], [-1, 1], [-1, -1]]
    .map(([i, j]) => ({ x: p.x + f[0] * i + r[0] * j, z: p.z + f[1] * i + r[1] * j }))
    .filter((c) => other.every(([x, z, half]) => Math.abs((c.x - q.x) * x + (c.z - q.z) * z) <= half * half));
}

/** 접촉점에 충격량을 준다. 서로 다가가던 속력을 돌려준다. */
function bounce(a: Body, b: Body, c: Overlap): number {
  // 옆구리를 받혀도 팽이처럼 돌지 않도록 벽 충돌과 같이 관성 모멘트를 키운다.
  const inertiaA = yawInertia(a.spec) * 2;
  const inertiaB = yawInertia(b.spec) * 2;
  const ax = c.x - a.pose.x;
  const az = c.z - a.pose.z;
  const bx = c.x - b.pose.x;
  const bz = c.z - b.pose.z;
  const va = a.car.velocity;
  const vb = b.car.velocity;
  // yaw가 양수(왼쪽)일 때 접촉점 r의 속도는 yawRate × (rz, −rx)다.
  const vx = vb.x + b.car.yawRate * bz - va.x - a.car.yawRate * az;
  const vz = vb.z - b.car.yawRate * bx - va.z + a.car.yawRate * ax;
  const approach = -(vx * c.dx + vz * c.dz);
  if (approach <= 0) return 0;

  const effectiveMass = (dx: number, dz: number) =>
    1 / (1 / a.spec.mass + 1 / b.spec.mass + (az * dx - ax * dz) ** 2 / inertiaA + (bz * dx - bx * dz) ** 2 / inertiaB);
  const apply = (dx: number, dz: number, impulse: number) => {
    va.x -= (dx * impulse) / a.spec.mass;
    va.z -= (dz * impulse) / a.spec.mass;
    a.car.yawRate -= ((az * dx - ax * dz) * impulse) / inertiaA;
    vb.x += (dx * impulse) / b.spec.mass;
    vb.z += (dz * impulse) / b.spec.mass;
    b.car.yawRate += ((bz * dx - bx * dz) * impulse) / inertiaB;
  };
  const impulse = approach * (1 + RESTITUTION) * effectiveMass(c.dx, c.dz);
  apply(c.dx, c.dz, impulse);
  const tx = -c.dz;
  const tz = c.dx;
  const slide = vx * tx + vz * tz;
  apply(tx, tz, clamp(-slide * effectiveMass(tx, tz), -impulse * FRICTION, impulse * FRICTION));
  a.car.yawRate = clamp(a.car.yawRate, -MAX_SPIN, MAX_SPIN);
  b.car.yawRate = clamp(b.car.yawRate, -MAX_SPIN, MAX_SPIN);
  return approach;
}
