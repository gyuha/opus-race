import type { Vec3 } from './conventions';

/** 코스마다 데이터가 있는 폴더(public 기준). 어느 코스든 파일 이름과 형식은 같다. */
const COURSE_DIRS = {
  shibuya: 'data',
  gwanghwamun: 'data/gwanghwamun',
};

export type CourseId = keyof typeof COURSE_DIRS;
export const COURSE_IDS = Object.keys(COURSE_DIRS) as CourseId[];

/** 코스 데이터 파일의 public 기준 경로. 예: coursePath('gwanghwamun', 'city.json') → 'data/gwanghwamun/city.json' */
export function coursePath(course: CourseId, file: string): string {
  return `${COURSE_DIRS[course]}/${file}`;
}

/**
 * world 역할이 public/data에 JSON으로 내보내는 코스 데이터.
 *
 * 공통 규칙
 * - `s`는 출발선(centerline[0])부터 진행 방향으로 잰 중심선 거리(m)이며 0 이상 length 미만이다.
 * - 닫힌 폴리라인은 마지막 점과 첫 점이 이어진 것으로 본다. 첫 점을 끝에 반복하지 않는다.
 * - "왼쪽/오른쪽"은 진행 방향 기준이다.
 */
export interface CourseData {
  version: 1;
  /** 마지막 점에서 첫 점으로 돌아오는 구간을 포함한 한 바퀴 길이(m). */
  length: number;
  /** 진행 방향 순서의 닫힌 폴리라인. s는 순증가하고 첫 점의 s는 0. */
  centerline: CenterlinePoint[];
  boundary: CourseBoundary;
  /** s 오름차순. checkpoints[0].s는 0이며 출발선 겸 결승선이다. */
  checkpoints: Checkpoint[];
  /** 0번이 가장 앞자리(폴 포지션). 모두 출발선 뒤에 두며 6자리 이상. */
  startGrid: GridSlot[];
  /** s 오름차순. 각 구간은 다음 구간의 s까지이고, 마지막 구간은 출발선을 넘어 첫 구간까지 이어진다. */
  streets: StreetSection[];
}

/**
 * y는 노면 고도. 노면 단면은 좌우로 수평이라고 본다. 즉 도로 위 임의 지점의 노면 높이는
 * 가장 가까운 중심선 지점을 선형 보간한 y이며, 노면 메시도 이 높이를 따라야 한다.
 */
export interface CenterlinePoint extends Vec3 {
  s: number;
  /** 중심선에서 왼쪽 경계까지의 거리(m). 도로 폭은 widthLeft + widthRight. */
  widthLeft: number;
  /** 중심선에서 오른쪽 경계까지의 거리(m). */
  widthRight: number;
}

/**
 * 충돌 경계. 좌우 각각 진행 방향 순서의 닫힌 폴리라인이며 자기 교차가 없다.
 *
 * - 충돌 판정의 기준은 widthLeft/Right가 아니라 이 폴리라인이다. 각 선분은 높이 제한이 없는
 *   수직 벽이고, y는 벽 아래쪽의 노면 고도다.
 * - 중심선과 점 개수가 같을 필요는 없다(급한 모퉁이 안쪽에서는 점이 줄어든다).
 * - 진행 방향이 (dx, dz)인 선분의 오른쪽 법선은 (−dz, dx)다. 주행 가능한 쪽은
 *   왼쪽 경계에서는 오른쪽, 오른쪽 경계에서는 왼쪽이다.
 */
export interface CourseBoundary {
  left: BoundaryPoint[];
  right: BoundaryPoint[];
}

/**
 * s는 이 점에 대응하는 중심선 거리이며 배열 순서대로 감소하지 않는다.
 * 물리는 s에 의존하지 않고 x, z 격자로 가까운 선분을 찾고, 미니맵은 x, z만 쓴다.
 */
export interface BoundaryPoint extends Vec3 {
  s: number;
}

/** s 위치에서 중심선에 수직으로 도로 폭 전체를 가로지르는 문. */
export interface Checkpoint {
  s: number;
}

export interface GridSlot {
  position: Vec3;
  yaw: number;
}

export interface StreetSection {
  s: number;
  /** 현지 표기. 예: 明治通り */
  name: string;
  /** 한글 표기. 예: 메이지도리 */
  nameKo: string;
}
