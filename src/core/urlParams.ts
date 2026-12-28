import type { Vec3 } from './conventions';
import { COURSE_IDS, type CourseId } from './course';
import { graphics, type Effect } from './graphics';
import type { VehicleSelection } from './race';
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
 *   &color=f26a1b              플레이어 차 색(# 없는 소문자 16진수 여섯 자리, 기본 c8ccd0)
 *   &course=gwanghwamun        코스(COURSE_IDS). 없으면 코스 선택 화면부터 보이고, start=1, time, hud=0이면 shibuya
 *   &hud=0                     UI 숨김
 *   &off=bloom,motionBlur      끌 화면 효과(core/graphics.ts의 이름)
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
  /** '#c8ccd0' 형식. */
  color: string;
  /** null이면 코스 선택 화면에서 고른다. */
  course: CourseId | null;
  hud: boolean;
  off: Effect[];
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

  const color = query.get('color') ?? 'c8ccd0';
  if (!/^[0-9a-f]{6}$/.test(color)) {
    throw new Error(`URL 매개변수 color는 # 없는 소문자 16진수 여섯 자리여야 합니다: "${color}"`);
  }

  const start = flag('start', false);
  const hud = flag('hud', true);
  // hud=0이면 코스 선택 화면도 보이지 않는다.
  const course = query.get('course') ?? (start || time !== null || !hud ? 'shibuya' : null);
  if (course !== null && !(COURSE_IDS as string[]).includes(course)) {
    throw new Error(`URL 매개변수 course는 ${COURSE_IDS.join(', ')} 중 하나여야 합니다: "${course}"`);
  }

  const off = query.get('off')?.split(',') ?? [];
  for (const name of off) {
    if (!Object.hasOwn(graphics, name)) throw new Error(`URL 매개변수 off는 ${Object.keys(graphics).join(', ')} 중에서 골라야 합니다: "${name}"`);
  }

  const c = numbers('camera', 6);
  return {
    seed,
    time,
    camera: c && {
      position: { x: c[0], y: c[1], z: c[2] },
      target: { x: c[3], y: c[4], z: c[5] },
    },
    start,
    autopilot: flag('autopilot', false),
    vehicle: vehicle as VehicleModelId,
    color: `#${color}`,
    course: course as CourseId | null,
    hud,
    off: off as Effect[],
    qa: flag('qa', false),
  };
}

/** 고른 차량과 나머지 값을 유지한 채 코스 선택 화면으로 돌아가는 주소 값. */
export function searchForCourseChoice(search: string, { model, color }: VehicleSelection): string {
  const query = new URLSearchParams(search);
  // start와 time은 코스 선택을 건너뛰게 한다.
  for (const name of ['course', 'start', 'time']) query.delete(name);
  query.set('vehicle', model);
  query.set('color', color.slice(1));
  return `?${query}`;
}
