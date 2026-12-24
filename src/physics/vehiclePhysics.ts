import { Matrix4, Quaternion, Vector3 } from 'three';
import { yawFromQuat } from '../core/conventions';
import type { ControlInput } from '../core/input';
import { FIXED_DT } from '../core/loop';
import type { MutableVehicleState } from '../core/race';
import type { VehicleSpec } from '../core/vehicle';
import { moveWithWalls, yawInertia, type Impact } from './collision';
import { clamp, type Track } from './track';

export const GRAVITY = 9.81;
/** 젖은 아스팔트의 최대 마찰계수. 실제(약 0.6~0.8)보다 조금 높여 키보드로 다루기 쉽게 했다. */
export const GRIP = 0.85;

const AIR_DENSITY = 1.2;
const ROLLING_RESISTANCE = 0.013;
/** 모터 출력 중 바퀴까지 전달되는 비율. */
const DRIVETRAIN_EFFICIENCY = 0.9;
/** 가속 페달을 뗐을 때의 회생제동(m/s²). */
const COAST_DECELERATION = 0.7;
const MAX_REVERSE_SPEED = 10;

/** 횡력 곡선 sin(C·atan(B·α)). 약 8도에서 최대이고 40도에서 약 82%로 줄어든다. */
const TIRE_B = 12.4;
const TIRE_C = 1.5;
/** 뒤 타이어 횡력을 조금 높여 평소에는 언더스티어가 되게 한다. */
const REAR_GRIP = 1.1;
/** 하중 이동이 접지력에 주는 영향. 1이면 실제와 같지만 가속 페달만 떼도 뒤가 돌아서 줄였다. */
const LOAD_TRANSFER = 0.6;
/**
 * ABS가 허용하는 접지력 사용률. 뒤는 조향이 절반을 넘으면 STABLE에서 DRIFT까지 높아져
 * 횡력을 잃는다. 그래서 곧게 제동하면 안정적이고, 제동하며 크게 꺾으면 드리프트가 시작된다.
 */
const FRONT_BRAKE_LIMIT = 0.88;
const REAR_BRAKE_LIMIT_STABLE = 0.78;
const REAR_BRAKE_LIMIT_DRIFT = 0.97;
const FRONT_BRAKE_SHARE = 0.62;
/**
 * 횡력을 많이 쓰는 중에도 구동력에 남겨 주는 접지력 비율. 미끄러지면서 조향을 유지하면 DRIFT까지
 * 높아진다. 후륜 기반인 차는 가속으로 드리프트를 이어 가고, 전륜구동인 차는 앞이 끌어 바로 선다.
 */
const DRIVE_GRIP_FLOOR = 0.6;
const DRIVE_GRIP_FLOOR_DRIFT = 0.92;
const HANDBRAKE_DRAG = 0.5;
const HANDBRAKE_LATERAL = 0.35;

/** 중립에서 최대 조향까지 걸리는 시간(초). 키보드 입력을 부드럽게 만든다. */
const STEER_TIME = 0.16;
/** 미끄러지는 방향으로 앞바퀴를 돌려 주는 비율. 키보드만으로 드리프트를 잡을 수 있게 한다. */
const COUNTER_STEER = 0.85;
/** 옆미끄럼각이 이 값을 넘으면 회전을 억제한다(rad). */
const SPIN_ANGLE = 0.4;

/** 이 속력에서 입력 1이 만드는 조향각(rad). 앞 타이어가 최대 횡력을 내는 각도에 맞춘다. */
export function steerLimit(spec: VehicleSpec, speed: number): number {
  const v2 = Math.max(speed * speed, 1);
  return Math.min(spec.maxSteerAngle, Math.atan((spec.wheelbase * GRIP * GRAVITY) / v2) + 0.1);
}

/**
 * 이 속력에서 곡률 curvature(1/m, 왼쪽이 양수)로 돌기 위한 조향 입력 −1..1의 근삿값.
 * 바퀴의 기하학적 각도에 필요한 횡력을 내는 타이어 미끄럼각을 더한다. 자동 운전이 쓴다.
 */
export function steerForCurvature(spec: VehicleSpec, speed: number, curvature: number): number {
  const use = clamp((curvature * speed * speed) / (GRIP * GRAVITY), -0.98, 0.98);
  const slipAngle = Math.tan(Math.asin(use) / TIRE_C) / TIRE_B;
  // 고속에서는 역조향 보조가 기하학적 각도의 일부를 이미 만들어 준다.
  const geometry = spec.wheelbase * curvature * (speed > 3 ? 1 - COUNTER_STEER / 2 : 1);
  return clamp((geometry + slipAngle) / steerLimit(spec, speed), -1, 1);
}

/** 곧게 달리며 페달을 throttle만큼 밟을 때의 가속도(m/s²) 근삿값. 하중 이동은 무시한다. 자동 운전이 쓴다. */
export function straightAcceleration(spec: VehicleSpec, speed: number, throttle: number): number {
  const weight = spec.mass * GRAVITY;
  const drive = throttle * Math.min(spec.maxDriveForce, (spec.maxPower * DRIVETRAIN_EFFICIENCY) / Math.max(speed, 1));
  const front = Math.min(drive * spec.frontDriveRatio, weight * spec.frontWeightRatio * GRIP);
  const rear = Math.min(drive * (1 - spec.frontDriveRatio), weight * (1 - spec.frontWeightRatio) * GRIP * REAR_GRIP);
  const drag = 0.5 * AIR_DENSITY * spec.dragArea * speed * speed;
  return (front + rear - drag) / spec.mass - ROLLING_RESISTANCE * GRAVITY;
}

interface AxleForce {
  forward: number;
  left: number;
  /** 0(접지)..1(미끄러짐) */
  slip: number;
}

/** 한 틱 진행한다. 벽에 부딪히면 충돌 정보를 돌려준다. */
export function stepVehicle(
  car: MutableVehicleState,
  spec: VehicleSpec,
  input: ControlInput,
  track: Track,
): Impact | null {
  const dt = FIXED_DT;
  const yaw = yawFromQuat(car.orientation);
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  // 왼쪽 방향은 (fz, −fx).
  const forwardSpeed = car.velocity.x * fx + car.velocity.z * fz;
  const leftSpeed = car.velocity.x * fz - car.velocity.z * fx;
  const direction = Math.sign(forwardSpeed);

  if (Math.abs(forwardSpeed) < 0.5) {
    if (input.throttle > 0) car.reversing = false;
    else if (input.brake > 0) car.reversing = true;
  }
  car.throttle = car.reversing ? input.brake : input.throttle;
  car.brake = car.reversing ? input.throttle : input.brake;

  // 조향
  const slide = Math.abs(forwardSpeed) > 3 ? Math.atan2(leftSpeed, Math.abs(forwardSpeed)) : 0;
  const limit = steerLimit(spec, forwardSpeed);
  const counterSteer = forwardSpeed > 0 ? slide * COUNTER_STEER : 0;
  const steerTarget = clamp(input.steer * limit + counterSteer, -spec.maxSteerAngle, spec.maxSteerAngle);
  const steerStep = (Math.max(limit, 0.2) / STEER_TIME) * dt;
  car.steerAngle += clamp(steerTarget - car.steerAngle, -steerStep, steerStep);

  // 축 하중
  const weight = spec.mass * GRAVITY;
  const transfer = (LOAD_TRANSFER * spec.mass * car.accelForward * spec.centerOfMassHeight) / spec.wheelbase;
  const frontLoad = clamp(weight * spec.frontWeightRatio - transfer, weight * 0.1, weight * 0.9);
  const rearLoad = weight - frontLoad;

  // 구동과 제동
  const driveDirection = car.reversing ? -1 : 1;
  const topSpeed = car.reversing ? MAX_REVERSE_SPEED : spec.maxSpeed;
  const powerForce = (spec.maxPower * DRIVETRAIN_EFFICIENCY) / Math.max(Math.abs(forwardSpeed), 1);
  const limiter = clamp((topSpeed - forwardSpeed * driveDirection) / 1.5, 0, 1);
  const drive = driveDirection * car.throttle * limiter * Math.min(spec.maxDriveForce, powerForce);
  const brake = -direction * car.brake * spec.maxBrakeForce;
  const coast = car.throttle === 0 ? -direction * COAST_DECELERATION * spec.mass : 0;

  // 타이어 힘
  const frontArm = spec.wheelbase * (1 - spec.frontWeightRatio);
  const rearArm = spec.wheelbase * spec.frontWeightRatio;
  const cos = Math.cos(car.steerAngle);
  const sin = Math.sin(car.steerAngle);
  const frontLeft = leftSpeed + car.yawRate * frontArm;
  const drifting = clamp((Math.abs(slide) - 0.12) / 0.2, 0, 1) * Math.abs(input.steer);
  const driveFloor = DRIVE_GRIP_FLOOR + (DRIVE_GRIP_FLOOR_DRIFT - DRIVE_GRIP_FLOOR) * drifting;
  const front = axleForce(
    frontLoad * GRIP,
    forwardSpeed * cos + frontLeft * sin,
    frontLeft * cos - forwardSpeed * sin,
    drive * spec.frontDriveRatio,
    driveFloor,
    brake * FRONT_BRAKE_SHARE + coast * spec.frontDriveRatio,
    FRONT_BRAKE_LIMIT,
  );
  const rear = axleForce(
    rearLoad * GRIP * REAR_GRIP,
    forwardSpeed,
    leftSpeed - car.yawRate * rearArm,
    drive * (1 - spec.frontDriveRatio),
    driveFloor,
    brake * (1 - FRONT_BRAKE_SHARE) + coast * (1 - spec.frontDriveRatio),
    REAR_BRAKE_LIMIT_STABLE +
      (REAR_BRAKE_LIMIT_DRIFT - REAR_BRAKE_LIMIT_STABLE) * clamp(Math.abs(input.steer) * 2 - 1, 0, 1),
  );
  if (input.handbrake) {
    const cap = rearLoad * GRIP;
    rear.forward = -direction * HANDBRAKE_DRAG * cap;
    rear.left *= HANDBRAKE_LATERAL;
    rear.slip = Math.max(rear.slip, clamp(Math.abs(forwardSpeed) / 5, 0, 1));
  }

  const drag = 0.5 * AIR_DENSITY * spec.dragArea * forwardSpeed * Math.abs(forwardSpeed);
  const rolling = direction * ROLLING_RESISTANCE * weight;
  const forceForward = front.forward * cos - front.left * sin + rear.forward - drag - rolling;
  const frontSide = front.forward * sin + front.left * cos;
  const forceLeft = frontSide + rear.left;
  const accelForward = forceForward / spec.mass;
  const accelLeft = forceLeft / spec.mass;
  let yawAccel = (frontSide * frontArm - rear.left * rearArm) / yawInertia(spec);
  const excess = Math.abs(slide) - SPIN_ANGLE;
  // 옆미끄럼을 키우는 방향의 회전만 억제한다.
  if (excess > 0 && car.yawRate * slide < 0) yawAccel -= car.yawRate * Math.min(excess * 40, 15);
  car.yawRate += yawAccel * dt;

  // 경사 방향 중력. 차체 축의 y 성분이 그 방향의 기울기다.
  const q = car.orientation;
  const slopeForward = 2 * (q.w * q.x - q.y * q.z);
  const slopeLeft = -2 * (q.x * q.y + q.w * q.z);
  let newForward = forwardSpeed + (accelForward - GRAVITY * slopeForward) * dt;
  const newLeft = leftSpeed + (accelLeft - GRAVITY * slopeLeft) * dt;
  // 저항이 차를 반대로 밀거나, 멈춘 차가 언덕에서 구르지 않게 한다.
  const holding = car.throttle === 0 || input.handbrake;
  if (holding && (newForward * forwardSpeed < 0 || Math.abs(newForward) < 0.1)) newForward = 0;
  car.velocity.x = fx * newForward + fz * newLeft;
  car.velocity.z = fz * newForward - fx * newLeft;

  const smoothing = 1 - Math.exp(-dt / 0.08);
  car.accelForward += (accelForward - car.accelForward) * smoothing;
  car.accelLeft += (accelLeft - car.accelLeft) * smoothing;

  const { pose, impact } = moveWithWalls(car, yaw, spec, track, dt);
  placeOnGround(car, spec, track, pose);

  car.speed = car.velocity.x * -Math.sin(pose.yaw) + car.velocity.z * -Math.cos(pose.yaw);
  car.slip = Math.abs(forwardSpeed) + Math.abs(leftSpeed) > 1 ? Math.max(front.slip, rear.slip) : 0;
  const roll = (car.speed / spec.wheelRadius) * dt;
  car.wheelSpin[0] += roll;
  car.wheelSpin[1] += roll;
  if (!input.handbrake) {
    car.wheelSpin[2] += roll;
    car.wheelSpin[3] += roll;
  }
  return impact;
}

/**
 * 축 하나의 힘. 바퀴가 구르는 방향이 forward다.
 * 제동은 접지력을 먼저 쓰고 횡력이 남은 만큼만 나오며, 구동은 반대로 횡력에 양보한다.
 */
function axleForce(
  cap: number,
  forwardSpeed: number,
  leftSpeed: number,
  drive: number,
  driveFloor: number,
  brake: number,
  brakeLimit: number,
): AxleForce {
  // 저속에서 각도가 튀지 않도록 분모를 3m/s로 제한한다.
  const angle = -Math.atan(leftSpeed / Math.max(Math.abs(forwardSpeed), 3));
  const lateral = Math.sin(TIRE_C * Math.atan(TIRE_B * angle));
  const driveLimit = Math.max(driveFloor, Math.sqrt(1 - lateral * lateral));
  const forward = clamp(
    clamp(drive / cap, -driveLimit, driveLimit) + clamp(brake / cap, -brakeLimit, brakeLimit),
    -0.98,
    0.98,
  );
  const spin = clamp((Math.abs(drive / cap) - driveLimit) * 1.5, 0, 0.6);
  const lock = clamp((Math.abs(brake / cap) - brakeLimit) * 1.5, 0, 0.5);
  return {
    forward: forward * cap,
    left: lateral * Math.sqrt(1 - forward * forward) * cap,
    slip: Math.max(clamp((Math.abs(angle) - 0.1) / 0.35, 0, 1), spin, lock),
  };
}

const basis = new Matrix4();
const ahead = new Vector3();
const side = new Vector3();
const up = new Vector3();
const rotation = new Quaternion();

/** 네 바퀴가 닿는 노면 높이로 차의 높이와 기울기를 정하고, 코스 진행 거리를 갱신한다. */
export function placeOnGround(
  car: MutableVehicleState,
  spec: VehicleSpec,
  track: Track,
  pose: { x: number; z: number; yaw: number },
): void {
  const near = track.wrap(car.progress);
  const s = track.project(pose.x, pose.z, near);
  car.progress += track.delta(near, s);

  const fx = -Math.sin(pose.yaw);
  const fz = -Math.cos(pose.yaw);
  const height = (forward: number, right: number) => {
    const x = pose.x + fx * forward - fz * right;
    const z = pose.z + fz * forward + fx * right;
    return track.pointAt(track.project(x, z, s)).y;
  };
  const a = spec.wheelbase / 2;
  const b = spec.trackWidth / 2;
  const frontLeft = height(a, -b);
  const frontRight = height(a, b);
  const rearLeft = height(-a, -b);
  const rearRight = height(-a, b);

  const y = (frontLeft + frontRight + rearLeft + rearRight) / 4;
  ahead.set(fx, (frontLeft + frontRight - rearLeft - rearRight) / 2 / spec.wheelbase, fz).normalize();
  side.set(-fz, (frontRight + rearRight - frontLeft - rearLeft) / 2 / spec.trackWidth, fx);
  up.crossVectors(side, ahead).normalize();
  side.crossVectors(ahead, up);
  rotation.setFromRotationMatrix(basis.makeBasis(side, up, ahead.negate()));

  car.velocity.y = (y - car.position.y) / FIXED_DT;
  car.position = { x: pose.x, y, z: pose.z };
  car.orientation = { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w };
}
