import type { Vec3 } from '../core/conventions';
import type { CourseId, GridSlot } from '../core/course';
import type { VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import type { CameraPose } from './chaseCamera';

/** 메뉴에서 차를 세울 자리와 카메라. */
export interface MenuSpot extends GridSlot {
  /** 카메라가 바라보는 방향(yaw 규약). */
  view: number;
  /** 가로 화면과 세로 화면에서 차까지의 수평 거리(m). */
  distance: { landscape: number; portrait: number };
}

export const MENU_SPOTS: Record<CourseId, MenuSpot> = {
  // 스크램블 교차로 북쪽 끝. 서쪽을 보면 109와 전광판이 차 뒤에 서고, 메뉴가 놓일 자리에는 횡단보도 없는 젖은 노면이 온다.
  shibuya: {
    position: { x: 3, y: 0, z: -8 },
    yaw: -2.1,
    view: 1.69,
    distance: { landscape: 7, portrait: 9.5 },
  },
  // 세종대로 북쪽 끝. 북쪽을 보면 광화문과 북악산이 차 뒤에 선다. 더 왼쪽을 보면 차가 문을 가리고, 더 오른쪽을 보면 세로 화면에서 문이 잘린다.
  gwanghwamun: {
    position: { x: 15, y: 2.14, z: -512 },
    yaw: 2.55,
    view: 0.06,
    distance: { landscape: 7, portrait: 9.5 },
  },
};

/** 노면에서 카메라까지의 높이(m). */
const HEIGHT = 1.35;
/** 차 중심이 놓이는 화면 위치(왼쪽 위가 0, 0)와, 차의 대각선 길이가 화면 폭에서 차지하는 비율. */
const LANDSCAPE = { x: 0.66, y: 0.6, size: 0.5 };
const PORTRAIT = { x: 0.5, y: 0.28, size: 0.86 };
/** 카메라가 차 둘레를 좌우로 오가는 각도(rad)와 한 번 왕복하는 시간(초). */
const SWAY = 0.05;
const SWAY_PERIOD = 48;

/** 메뉴 화면의 카메라. 차가 메뉴에 가리지 않는 자리에 놓이도록 화면비에 맞춰 시선과 시야각을 정한다. */
export function menuPose(car: VehicleState, spot: MenuSpot, aspect: number, time: number): CameraPose {
  const frame = aspect >= 1 ? LANDSCAPE : PORTRAIT;
  const distance = aspect >= 1 ? spot.distance.landscape : spot.distance.portrait;
  const { length, width, height } = VEHICLE_SPECS[car.model];
  const angle = spot.view + SWAY * Math.sin((time / SWAY_PERIOD) * 2 * Math.PI);
  const position = {
    x: car.position.x + Math.sin(angle) * distance,
    y: car.position.y + HEIGHT,
    z: car.position.z + Math.cos(angle) * distance,
  };

  // 화면 절반에 해당하는 탄젠트.
  const halfX = Math.hypot(length, width) / 2 / frame.size / distance;
  const halfY = halfX / aspect;
  // 카메라 좌표에서 차 중심이 놓일 방향: 오른쪽, 위, 앞.
  const right = (frame.x * 2 - 1) * halfX;
  const up = (1 - frame.y * 2) * halfY;
  const size = Math.hypot(right, up, 1);
  const drop = (height / 2 - HEIGHT) / Math.hypot(distance, height / 2 - HEIGHT);
  const pitch = Math.asin((drop * size) / Math.hypot(up, 1)) - Math.atan2(up, 1);
  const yaw = angle + Math.atan2(right, Math.cos(pitch) - up * Math.sin(pitch));
  const target: Vec3 = {
    x: position.x - Math.sin(yaw) * Math.cos(pitch) * distance,
    y: position.y + Math.sin(pitch) * distance,
    z: position.z - Math.cos(yaw) * Math.cos(pitch) * distance,
  };
  return { position, target, fov: (Math.atan(halfY) * 360) / Math.PI };
}
