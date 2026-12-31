import { wrapAngle, yawFromQuat, type Vec3 } from '../core/conventions';
import { FIXED_DT } from '../core/loop';
import type { VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { clamp, type Track, type Wall } from '../physics/track';

/** 차 중심에서 카메라까지의 수평 거리(m). 뒷범퍼에서는 약 5~6.5m이고 속도에 따라 늘어난다. */
const DISTANCE = 7.4;
const DISTANCE_AT_SPEED = 8.8;
const HEIGHT = 2.5;
/** 벽에 막혀 가까워졌을 때 차체 위로 올라가는 높이. 고가 아랫면(노면에서 5.2m)과 가로수 가지보다 낮아야 한다. */
const HEIGHT_WHEN_BLOCKED = 4.2;
const FOV = 58;
const FOV_AT_SPEED = 70;
/** 이 속력(m/s)에서 거리와 시야각이 최대가 된다. */
const FULL_SPEED = 45;
/** 가속도 1m/s²마다 카메라가 처지는 거리(m). 급출발과 급제동에서 40cm쯤이다. */
const ACCEL_LAG = 0.05;
/** 카메라와 벽 사이에 남기는 거리(m). 화면 앞쪽 절단면이 벽을 뚫지 않을 만큼 둔다. */
export const CAMERA_CLEARANCE = 0.6;
/** 차가 화면 위아래 가장자리에서 떨어지는 최소 각도(rad)와, 차를 담으려고 숙이는 최대 각도(rad). */
const FRAME_MARGIN = 0.035;
const MAX_PITCH = 1.4;
/** 시선이 위아래로 도는 최대 속도(rad/s)와, 차를 담으려고 시야각을 바꾸는 최대 속도(도/s). */
const MAX_PITCH_SPEED = 3.5;
const MAX_ZOOM_SPEED = 120;

export interface CameraPose {
  position: Vec3;
  target: Vec3;
  /** 세로 시야각(도). */
  fov: number;
}

/** 차 뒤를 따라가는 카메라. 화면을 재현할 수 있도록 시뮬레이션과 같은 틱마다 update를 부른다. */
export class ChaseCamera {
  pose: CameraPose;
  private yaw: number;
  private distance = DISTANCE;
  private pace = 0;
  /** 차를 담으려고 더 넓힌 시야각(도). 평소에는 0. */
  private extraFov = 0;
  /** 지난 틱의 시선 각도. 첫 틱에는 이어 갈 시선이 없다. */
  private pitch: number | null = null;

  constructor(car: VehicleState, track: Track) {
    this.yaw = yawFromQuat(car.orientation);
    this.pose = this.update(car, track);
  }

  /** lag이면 가속할 때 조금 처지고 제동할 때 조금 다가온다. */
  update(car: VehicleState, track: Track, lag = false): CameraPose {
    const heading = yawFromQuat(car.orientation);
    // 미끄러질 때는 차가 향한 쪽과 실제 진행 방향의 중간을 본다.
    const travel = car.speed > 3 ? wrapAngle(Math.atan2(-car.velocity.x, -car.velocity.z) - heading) : 0;
    this.yaw += wrapAngle(heading + travel * 0.5 - this.yaw) * ease(6);
    this.pace += (clamp(Math.abs(car.speed) / FULL_SPEED, 0, 1) - this.pace) * ease(2.5);

    const behind = lag ? car.accelForward * ACCEL_LAG : 0;
    const wanted = Math.min(DISTANCE + (DISTANCE_AT_SPEED - DISTANCE) * this.pace + behind, DISTANCE_AT_SPEED);
    const backX = Math.sin(this.yaw);
    const backZ = Math.cos(this.yaw);
    const open = openDistance(track, car.position, backX, backZ, wanted);
    // 막히면 바로 당기고, 트이면 천천히 물러난다.
    this.distance = Math.min(open, this.distance + (wanted - this.distance) * ease(3));

    const x = car.position.x + backX * this.distance;
    const z = car.position.z + backZ * this.distance;
    const blocked = clamp((5 - this.distance) / 3, 0, 1);
    const ground = track.pointAt(track.project(x, z, track.wrap(car.progress))).y;
    const y = Math.max(car.position.y, ground) + HEIGHT + (HEIGHT_WHEN_BLOCKED - HEIGHT) * blocked;
    this.pose = {
      position: { x, y, z },
      target: {
        x: car.position.x - backX * 3,
        y: car.position.y + 1.1,
        z: car.position.z - backZ * 3,
      },
      fov: FOV + (FOV_AT_SPEED - FOV) * this.pace,
    };
    this.keepCarInFrame(car, backX, backZ);
    return this.pose;
  }

  /** 카메라 위치는 벽 때문에 한 틱에 크게 당겨질 수 있으므로, 시선과 시야각은 속도를 제한해 따라간다. */
  private keepCarInFrame(car: VehicleState, backX: number, backZ: number): void {
    const { position, target } = this.pose;
    const wanted = framing(this.pose, car, backX, backZ);
    const base = pitchTo(this.pose, target, backX, backZ);
    let pitch = base + wanted.pitch;
    if (this.pitch === null) {
      this.extraFov = wanted.fov;
    } else {
      pitch = approach(this.pitch, pitch, MAX_PITCH_SPEED * FIXED_DT);
      this.extraFov = approach(this.extraFov, wanted.fov, MAX_ZOOM_SPEED * FIXED_DT);
    }
    this.pitch = pitch;
    this.pose.fov += this.extraFov;
    if (pitch === base) return;
    const reach = Math.hypot(position.x - target.x, position.y - target.y, position.z - target.z);
    this.pose.target = {
      x: position.x - backX * Math.cos(pitch) * reach,
      y: position.y - Math.sin(pitch) * reach,
      z: position.z - backZ * Math.cos(pitch) * reach,
    };
  }
}

/**
 * car가 카메라와 플레이어 차 사이에 끼어 시야를 막는 정도 0..1. 두 차의 자리만으로 정해지고 매끄럽게 변하므로,
 * 이 값만큼 car를 비치게 그리면 카메라를 움직이지 않고도 앞이 보인다.
 */
export function blocksView(
  camera: Vec3,
  player: Vec3,
  car: Pick<VehicleState, 'model' | 'position' | 'orientation'>,
): number {
  const reach = Math.max(Math.hypot(player.x - camera.x, player.z - camera.z), 0.01);
  const lookX = (player.x - camera.x) / reach;
  const lookZ = (player.z - camera.z) / reach;
  const x = car.position.x - camera.x;
  const z = car.position.z - camera.z;
  const ahead = x * lookX + z * lookZ;
  const aside = Math.abs(x * lookZ - z * lookX);
  const { length, width } = VEHICLE_SPECS[car.model];
  const turn = yawFromQuat(car.orientation) - Math.atan2(-lookX, -lookZ);
  const cos = Math.abs(Math.cos(turn)) / 2;
  const sin = Math.abs(Math.sin(turn)) / 2;
  // 차 앞끝이 카메라보다 앞으로 나와야 화면에 보이고, 플레이어와 나란해지면 더는 사이에 있지 않다.
  const entered = ramp(ahead + length * cos + width * sin, 1.5, 3.5);
  const behindPlayer = ramp(reach - ahead, 1, 3);
  // 옆 차로로 비켜난 차는 그대로 둔다.
  const inTheWay = 1 - ramp(aside - width * cos - length * sin, 0.7, 1.7);
  return entered * behindPlayer * inTheWay;
}

/** from에서 0, to에서 1이 되는 매끄러운 값. */
function ramp(value: number, from: number, to: number): number {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

/** 카메라에서 p를 보는 각도. 수평에서 아래로 재며, 카메라 바로 밑보다 뒤쪽이면 90도를 넘는다. */
function pitchTo({ position }: CameraPose, p: Vec3, backX: number, backZ: number): number {
  return Math.atan2(position.y - p.y, (position.x - p.x) * backX + (position.z - p.z) * backZ);
}

/**
 * 벽에 막혀 차에 바짝 붙으면 뒷범퍼가 화면 아래로 빠진다. 차 전체를 담으려면 더 숙여야 할 각도(rad)와,
 * 그래도 모자라 더 넓혀야 할 시야각(도)을 구한다. 이미 다 보이면 둘 다 0이다.
 */
function framing(pose: CameraPose, car: VehicleState, backX: number, backZ: number): { pitch: number; fov: number } {
  const angles = corners(car).map((p) => pitchTo(pose, p, backX, backZ));
  const top = Math.min(...angles) - FRAME_MARGIN;
  const bottom = Math.max(...angles) + FRAME_MARGIN;
  const half = (pose.fov * Math.PI) / 360;
  const base = pitchTo(pose, pose.target, backX, backZ);
  if (bottom <= base + half) return { pitch: 0, fov: 0 };
  const pitch = Math.min(Math.max(bottom - half, base), (top + bottom) / 2, MAX_PITCH);
  return { pitch: pitch - base, fov: (Math.max(0, pitch - top - half, bottom - pitch - half) * 360) / Math.PI };
}

/** 차 경계 상자의 여덟 모서리. */
function corners({ model, position, orientation: q }: VehicleState): Vec3[] {
  const { length, width, height } = VEHICLE_SPECS[model];
  // 차체의 오른쪽, 위, 뒤 방향 단위 벡터.
  const right = { x: 1 - 2 * (q.y * q.y + q.z * q.z), y: 2 * (q.x * q.y + q.w * q.z), z: 2 * (q.x * q.z - q.w * q.y) };
  const up = { x: 2 * (q.x * q.y - q.w * q.z), y: 1 - 2 * (q.x * q.x + q.z * q.z), z: 2 * (q.y * q.z + q.w * q.x) };
  const back = { x: 2 * (q.x * q.z + q.w * q.y), y: 2 * (q.y * q.z - q.w * q.x), z: 1 - 2 * (q.x * q.x + q.y * q.y) };
  const result: Vec3[] = [];
  for (const r of [-width / 2, width / 2]) {
    for (const u of [0, height]) {
      for (const b of [-length / 2, length / 2]) {
        result.push({
          x: position.x + right.x * r + up.x * u + back.x * b,
          y: position.y + right.y * r + up.y * u + back.y * b,
          z: position.z + right.z * r + up.z * u + back.z * b,
        });
      }
    }
  }
  return result;
}

/** 차에서 뒤로 나아가며 벽과의 간격이 유지되는 가장 먼 거리. */
function openDistance(track: Track, from: Vec3, dx: number, dz: number, max: number): number {
  const walls = [...track.wallsNear(from.x, from.z, max + CAMERA_CLEARANCE)];
  let d = 0;
  // 벽까지 남은 거리만큼은 어느 방향으로 가도 안전하므로 그만큼씩 나아간다.
  while (d < max) {
    const gap = wallDistance(walls, from.x + dx * d, from.z + dz * d) - CAMERA_CLEARANCE;
    if (gap < 0.005) return d;
    d += gap;
  }
  return max;
}

function wallDistance(walls: Wall[], x: number, z: number): number {
  let nearest = Infinity;
  for (const wall of walls) {
    const wx = wall.bx - wall.ax;
    const wz = wall.bz - wall.az;
    const t = clamp(((x - wall.ax) * wx + (z - wall.az) * wz) / (wx * wx + wz * wz), 0, 1);
    nearest = Math.min(nearest, Math.hypot(x - wall.ax - wx * t, z - wall.az - wz * t));
  }
  return nearest;
}

/** to를 향해 최대 limit만큼 다가간다. */
function approach(from: number, to: number, limit: number): number {
  return Math.abs(to - from) <= limit ? to : from + Math.sign(to - from) * limit;
}

function ease(rate: number): number {
  return 1 - Math.exp(-rate * FIXED_DT);
}
