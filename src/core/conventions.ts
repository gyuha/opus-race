/**
 * 좌표 규약 (모든 역할 공통)
 *
 * - 1단위 = 1m, 시간은 초, 각도는 라디안, 속도는 m/s.
 * - +Y 위, +X 동쪽, −Z 북쪽. 원점은 코스마다 정한다(시부야는 스크램블 교차로 중심).
 * - 차량 전방은 로컬 −Z, 오른쪽은 +X, 원점은 바닥 중앙.
 * - yaw는 +Y축 회전(three의 rotation.y와 같다). 0은 북쪽, 양수는 왼쪽(반시계).
 *   조향 값과 조향각도 모두 양수가 왼쪽이다.
 *
 * Vec3와 Quat은 JSON으로 저장할 수 있는 일반 객체이며
 * three의 Vector3.copy / Quaternion.copy에 그대로 넘길 수 있다.
 */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export function quatFromYaw(yaw: number): Quat {
  return { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) };
}

/** 전방(−Z)을 수평면에 투영한 방향의 yaw. 범위는 −π..π. */
export function yawFromQuat(q: Readonly<Quat>): number {
  return Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
}

/** 각도를 −π..π로 바꾼다. */
export function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** yaw가 가리키는 수평 단위 벡터. */
export function forwardFromYaw(yaw: number): Vec3 {
  return { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
}
