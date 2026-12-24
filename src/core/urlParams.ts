import type { Vec3 } from './conventions';
import type { VehicleModelId } from './vehicle';
import { VEHICLE_SPECS } from './vehicleSpecs';

/**
 * 화면 회귀 비교와 완주 검사를 위한 URL 매개변수.
 *
 *   ?seed=7                    난수 시드(0 이상의 정수, 기본 1)
 *   &time=12.5                 시뮬레이션을 12.5초까지 진행한 뒤 멈춘 화면
 *   &camera=0,3,10,0,1,0       고정 카메라 위치 x,y,z와 바라볼 지점 x,y,z
 *   &start=1                   메뉴를 건너뛰고 바로 카운트다운
 *   &autopilot=1               플레이어 차량을 자동 운전
 *   &vehicle=kona              플레이어 차종(VEHICLE_SPECS의 id, 기본 ioniq5n)
 *   &hud=0                     UI 숨김
 *   &qa=1                      검사 도구용 window.__qa 제공(tests/hook.ts)
 *
 * 잘못된 값은 조용히 무시하지 않고 예외를 던진다.
 */
export interface UrlParams {
  seed: number;
  time: number | null;
  camera: { position: Vec3; target: Vec3 } | null;
  start: boolean;
  autopilot: boolean;
  vehicle: VehicleModelId;
  hud: boolean;
  qa: boolean;
}

export function parseUrlParams(search: string): UrlParams {
  const query = new URLSearchParams(search);

  const numbers = (name: string, count: number): number[] | null => {
    const raw = query.get(name);
    if (raw === null) return null;
    const values = raw.split(',').map((part) => (part.trim() === '' ? NaN : Number(part)));
    if (values.length !== count || !values.every(Number.isFinite)) {
      throw new Error(`URL 매개변수 ${name}에는 숫자 ${count}개가 필요합니다: "${raw}"`);
    }
    return values;
  };

  const flag = (name: string, fallback: boolean): boolean => {
    const raw = query.get(name);
    if (raw === null) return fallback;
    if (raw !== '0' && raw !== '1') {
      throw new Error(`URL 매개변수 ${name}은 0 또는 1이어야 합니다: "${raw}"`);
    }
    return raw === '1';
  };

  const seed = numbers('seed', 1)?.[0] ?? 1;
  if (!Number.isSafeInteger(seed) || seed < 0) {
    throw new Error(`URL 매개변수 seed는 0 이상의 정수여야 합니다: "${seed}"`);
  }

  const time = numbers('time', 1)?.[0] ?? null;
  if (time !== null && time < 0) {
    throw new Error(`URL 매개변수 time은 0 이상이어야 합니다: "${time}"`);
  }

  const vehicle = query.get('vehicle') ?? 'ioniq5n';
  if (!Object.hasOwn(VEHICLE_SPECS, vehicle)) {
    throw new Error(`URL 매개변수 vehicle은 ${Object.keys(VEHICLE_SPECS).join(', ')} 중 하나여야 합니다: "${vehicle}"`);
  }

  const c = numbers('camera', 6);
  return {
    seed,
    time,
    camera: c && {
      position: { x: c[0], y: c[1], z: c[2] },
      target: { x: c[3], y: c[4], z: c[5] },
    },
    start: flag('start', false),
    autopilot: flag('autopilot', false),
    vehicle: vehicle as VehicleModelId,
    hud: flag('hud', true),
    qa: flag('qa', false),
  };
}
