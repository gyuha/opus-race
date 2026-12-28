import { wrapAngle } from '../core/conventions';
import type { CourseData } from '../core/course';
import type { DeepReadonly } from '../core/race';

export interface Corner {
  /** 꺾이기 시작하고 끝나는 s(m). */
  from: number;
  to: number;
  turn: 'left' | 'right';
  /** 1 완만, 2 보통, 3 급함. 꺾는 각도로 정한다. */
  level: 1 | 2 | 3;
}

const STEP = 2;
/** 반지름이 이보다 작게 휘는 구간을 코너 후보로 본다(m). */
const RADIUS = 150;
/** 같은 방향의 구간이 이 간격 안이면 한 코너다(m). */
const GAP = 16;
/** 이보다 덜 꺾으면 알리지 않는다(rad). */
const MIN_TURN = (20 * Math.PI) / 180;

/** 중심선의 코너 목록. 출발선은 직선 위에 있다고 본다(두 코스 모두 그렇다). */
export function findCorners({ centerline, length }: DeepReadonly<CourseData>): Corner[] {
  const at = (s: number) => {
    const wrapped = ((s % length) + length) % length;
    const i = centerline.findLastIndex((p) => p.s <= wrapped);
    const a = centerline[i];
    const b = centerline[(i + 1) % centerline.length];
    const t = (wrapped - a.s) / ((i + 1 < centerline.length ? b.s : length) - a.s);
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
  };
  // 규약: yaw 0은 −Z, 양수는 왼쪽.
  const yaw = (s: number) => {
    const a = at(s - 4);
    const b = at(s + 4);
    return Math.atan2(a.x - b.x, a.z - b.z);
  };

  const runs: { from: number; to: number; angle: number }[] = [];
  for (let s = 0; s < length; s += STEP) {
    const angle = wrapAngle(yaw(s + STEP) - yaw(s - STEP)) / 2;
    if (Math.abs(angle) / STEP <= 1 / RADIUS) continue;
    const last = runs.at(-1);
    if (last && s - last.to <= GAP && Math.sign(angle) === Math.sign(last.angle)) {
      last.to = s;
      last.angle += angle;
    } else runs.push({ from: s, to: s, angle });
  }
  return runs
    .filter(({ angle }) => Math.abs(angle) >= MIN_TURN)
    .map(({ from, to, angle }) => {
      const degrees = (Math.abs(angle) * 180) / Math.PI;
      return { from, to, turn: angle > 0 ? 'left' : 'right', level: degrees >= 75 ? 3 : degrees >= 45 ? 2 : 1 };
    });
}

/** s에서 아직 지나지 않은 가장 가까운 코너. distance는 시작점까지의 거리(m)이고 코너 안이면 0이다. */
export function nextCorner(corners: Corner[], s: number, length: number): { index: number; distance: number } {
  const ahead = (to: number) => (((to - s) % length) + length) % length;
  // 코너의 70%를 지나면 다음 코너를 본다.
  const left = corners.map(({ from, to }) => ahead(from + (to - from) * 0.7));
  const index = left.indexOf(Math.min(...left));
  const distance = ahead(corners[index].from);
  return { index, distance: distance > length / 2 ? 0 : distance };
}
