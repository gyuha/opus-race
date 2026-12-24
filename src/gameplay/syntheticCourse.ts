import type { BoundaryPoint, CenterlinePoint, CourseData } from '../core/course';

/** 모퉁이를 둥글게 이은 합성 코스의 꼭짓점(x, z)과 회전 반지름(m). 시계 방향이며 왼쪽 모퉁이가 하나 있다. */
const CORNERS: [x: number, z: number, radius: number][] = [
  [0, -260, 24],
  [190, -260, 35],
  [190, -100, 20],
  [330, -100, 14],
  [330, 120, 45],
  [0, 120, 30],
];
const SPACING = 2;

/**
 * 도시 데이터가 준비되기 전까지 개발 화면과 테스트에 쓰는 코스.
 * CourseData 규칙을 지키고, 폭 11~20m·고저차 약 6m·반지름 14~45m의 모퉁이를 가진다.
 * scale은 모퉁이 반지름을 그대로 두고 직선만 늘인다(1이면 약 1.3km, 3이면 약 4.2km).
 * narrow면 폭이 실제 코스의 최소 폭인 10m로 일정하다.
 */
export function createSyntheticCourse({ scale = 1, narrow = false } = {}): CourseData {
  const path = roundedPath(CORNERS.map(([x, z, radius]) => [x * scale, z * scale, radius]));
  let length = 0;
  const distances = path.map((p, i) => {
    if (i > 0) length += Math.hypot(p.x - path[i - 1].x, p.z - path[i - 1].z);
    return length;
  });
  length += Math.hypot(path[0].x - path.at(-1)!.x, path[0].z - path.at(-1)!.z);

  const centerline = path.map(({ x, z }, i): CenterlinePoint => {
    const phase = (distances[i] / length) * Math.PI * 2;
    const half = narrow ? 5 : 7.75 + 2.25 * Math.sin(phase * 3);
    return { x, y: 3 - 3 * Math.cos(phase), z, s: distances[i], widthLeft: half, widthRight: half };
  });

  const boundary = (side: 'widthLeft' | 'widthRight', sign: number): BoundaryPoint[] =>
    centerline
      .map((p, i) => {
        const a = centerline.at(i - 1)!;
        const b = centerline[(i + 1) % centerline.length];
        const l = Math.hypot(b.x - a.x, b.z - a.z);
        // 진행 방향 (dx, dz)의 왼쪽은 (dz, −dx).
        return {
          x: p.x + ((b.z - a.z) / l) * p[side] * sign,
          y: p.y,
          z: p.z - ((b.x - a.x) / l) * p[side] * sign,
          s: p.s,
        };
      });

  const grid = Array.from({ length: 6 }, (_, i) => {
    const p = centerline.findLast((c) => c.s <= length - 8 - i * 7)!;
    return { position: { x: p.x + (i % 2 ? 2.5 : -2.5), y: p.y, z: p.z }, yaw: 0 };
  });

  return {
    version: 1,
    length,
    centerline,
    boundary: { left: boundary('widthLeft', 1), right: boundary('widthRight', -1) },
    checkpoints: Array.from({ length: 8 }, (_, i) => ({ s: (length * i) / 8 })),
    startGrid: grid,
    streets: [{ s: 0, name: 'テストコース', nameKo: '시험 코스' }],
  };
}

/** 첫 직선의 중간(0, 0)에서 북쪽으로 출발하는 SPACING 간격의 점들. */
function roundedPath(corners: typeof CORNERS): { x: number; z: number }[] {
  const raw: { x: number; z: number }[] = [{ x: 0, z: 0 }];
  const lineTo = (x: number, z: number) => {
    const from = raw.at(-1)!;
    const n = Math.max(1, Math.round(Math.hypot(x - from.x, z - from.z) / SPACING));
    for (let i = 1; i <= n; i++) {
      raw.push({ x: from.x + ((x - from.x) * i) / n, z: from.z + ((z - from.z) * i) / n });
    }
  };
  corners.forEach(([x, z, radius], i) => {
    const [px, pz] = corners.at(i - 1)!;
    const [nx, nz] = corners[(i + 1) % corners.length];
    const inX = Math.sign(x - px);
    const inZ = Math.sign(z - pz);
    const outX = Math.sign(nx - x);
    const outZ = Math.sign(nz - z);
    lineTo(x - inX * radius, z - inZ * radius);
    const cx = x - inX * radius + outX * radius;
    const cz = z - inZ * radius + outZ * radius;
    const n = Math.round((radius * Math.PI) / 2 / SPACING);
    for (let k = 1; k <= n; k++) {
      const a = (k / n) * (Math.PI / 2);
      raw.push({
        x: cx - outX * radius * Math.cos(a) + inX * radius * Math.sin(a),
        z: cz - outZ * radius * Math.cos(a) + inZ * radius * Math.sin(a),
      });
    }
  });
  lineTo(0, 0);
  raw.pop();
  return raw;
}
