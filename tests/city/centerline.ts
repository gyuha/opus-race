/** C3-1. 코스 중심선의 95% 이상이 OSM 실제 도로 폭 안. 실패하면 종료 코드 1. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CourseData } from '../../src/core/course.ts';
import { FAULT, RESULTS, json, nearest, osmWays, type Way } from './geo.ts';

const STEP = 1;
const ROADS = /^(trunk|primary|secondary|tertiary)(_link)?$|^(unclassified|residential)$/;
/** OSM에 폭(width)이 없으면 차로 수 × 차로 폭. 차로 수도 없으면 일방통행 1, 양방향 2차로. */
const LANE = 3.25;
/** 상하행 way 사이를 중앙분리대로 볼 수 있는 최대 간격(m). */
const MEDIAN = 30;

const course = json<CourseData>('public/data/course.json');
const roads = osmWays().filter((w) => ROADS.test(w.tags.highway ?? '') && !w.tags.tunnel);
const width = (w: Way, lane: number) =>
  Number.parseFloat(w.tags.width) || (Number(w.tags.lanes) || (w.tags.oneway === 'yes' ? 1 : 2)) * lane;

const samples: { s: number; x: number; z: number }[] = [];
const points = course.centerline;
for (let s = 0, i = 0; s < course.length; s += STEP) {
  while (i + 1 < points.length && points[i + 1].s <= s) i++;
  const a = points[i];
  const b = points[(i + 1) % points.length];
  const t = (s - a.s) / ((i + 1 < points.length ? b.s : course.length) - a.s);
  samples.push({ s, x: a.x + (b.x - a.x) * t + (FAULT === 'city-shift' ? 15 : 0), z: a.z + (b.z - a.z) * t });
}

function measure(lane: number) {
  const strict: number[] = [];
  const withMedian: number[] = [];
  for (const { s, x, z } of samples) {
    const near = roads.map((way) => ({ way, hit: nearest(way.points, x, z) })).filter((r) => r.hit.distance <= MEDIAN);
    if (near.some((r) => r.hit.distance <= width(r.way, lane) / 2)) continue;
    strict.push(s);
    // 같은 이름의 반대 방향 일방통행 두 way가 양옆에 있으면 그 사이(중앙분리대)다.
    const oneway = near.filter((r) => r.way.tags.oneway === 'yes' && r.way.tags.name);
    const between = oneway.some((a) =>
      oneway.some(
        (b) =>
          a.way.tags.name === b.way.tags.name &&
          a.hit.dx * b.hit.dx + a.hit.dz * b.hit.dz < -0.7 &&
          (a.hit.x - x) * (b.hit.x - x) + (a.hit.z - z) * (b.hit.z - z) < 0 &&
          Math.hypot(a.hit.x - b.hit.x, a.hit.z - b.hit.z) <= MEDIAN,
      ),
    );
    if (!between) withMedian.push(s);
  }
  const percent = (out: number[]) => +(100 * (1 - out.length / samples.length)).toFixed(2);
  return { insideWithMedian: percent(withMedian), insideWithoutMedian: percent(strict), outside: runs(withMedian) };
}

function runs(values: number[]) {
  const out: { from: number; to: number }[] = [];
  for (const s of values) {
    const last = out.at(-1);
    if (last && s - last.to <= STEP) last.to = s;
    else out.push({ from: s, to: s });
  }
  return out;
}

const main = measure(LANE);
const sensitivity = [3, 3.5].map((lane) => {
  const { insideWithMedian, insideWithoutMedian } = measure(lane);
  return { lane, insideWithMedian, insideWithoutMedian };
});
const ok = main.insideWithMedian >= 95;
const longest = [...main.outside].sort((a, b) => b.to - b.from - (a.to - a.from)).slice(0, 8);
writeFileSync(join(RESULTS, 'city-centerline.json'), JSON.stringify({ ok, fault: FAULT || null, lane: LANE, median: MEDIAN, ways: roads.length, ...main, sensitivity }, null, 2));
console.log(`[중심선] ${ok ? '통과' : '실패'}: 도로 안 ${main.insideWithMedian}% (상하행 way 사이를 도로로 봄, 기준 95%), 제외하면 ${main.insideWithoutMedian}%`);
console.log(`[중심선] 도로 폭 = width 태그, 없으면 차로 수 × ${LANE}m. 차로 폭 3.0/3.5m일 때 ${sensitivity.map((v) => v.insideWithMedian + '%').join(' / ')}`);
console.log(`[중심선] 긴 이탈 구간(s): ${longest.map((r) => `${r.from}~${r.to}`).join(', ') || '없음'}`);
if (!ok) process.exitCode = 1;
