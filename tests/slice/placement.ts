/** 배포 데이터(dress.json)의 사람·소품이 주행 가능한 노면(양쪽 경계 사이)에 있는지 좌표로 센다. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import type { CourseData } from '../../src/core/course';
import { Track } from '../../src/physics/track';
import { roadArea } from '../collision/road';

test('배치 검사', () => {
  const read = (f: string) => JSON.parse(readFileSync(join('public/data', f), 'utf8'));
  const course = read('course.json') as CourseData;
  const dress = read('dress.json') as { people: number[]; walkers: number[]; props: Record<string, number[]> };
  const road = roadArea(course);
  const track = new Track(course);
  const nearestS = (x: number, z: number) => course.centerline.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)).s;
  const rows = (list: number[], n: number) => Array.from({ length: list.length / n }, (_, i) => list.slice(i * n, (i + 1) * n));
  const report = (label: string, spots: { x: number; y: number; z: number }[]) => {
    const inside = spots.filter((p) => road.contains(p.x, p.z) && road.edgeDistance(p.x, p.z) > 0.3)
      .map((p) => ({ s: Math.round(nearestS(p.x, p.z)), depth: Math.min(8, road.edgeDistance(p.x, p.z)), x: +p.x.toFixed(1), z: +p.z.toFixed(1), dy: +(p.y - track.pointAt(nearestS(p.x, p.z)).y).toFixed(2) }));
    const slice = inside.filter((p) => p.s >= 375 && p.s <= 985);
    console.log(`${label}: 전체 ${spots.length}, 노면 안 ${inside.length}, 구간 375~985 안 ${slice.length}`, JSON.stringify(slice.slice(0, 6)));
  };
  report('서 있는 사람', rows(dress.people, 6).map(([x, y, z]) => ({ x, y, z })));
  // 걷는 사람: src/world/dress.ts의 sidewalkAt과 같은 식으로 구간을 1m씩 훑는다.
  const walking: { x: number; y: number; z: number }[] = [];
  const list = course.centerline;
  for (const [from, to, offset] of rows(dress.walkers, 6)) {
    for (let s = from; s <= to; s += 1) {
      const i = Math.min(Math.floor((s / course.length) * list.length), list.length - 1);
      const a = list[i], b = list[(i + 1) % list.length];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length;
      const side = Math.sign(offset) * (Math.abs(offset) + a.widthLeft);
      walking.push({ x: a.x + dx * (s - a.s) - dz * side, y: a.y, z: a.z + dz * (s - a.s) + dx * side });
    }
  }
  report('걷는 사람(1m 표본)', walking);
  for (const [name, data] of Object.entries(dress.props)) report(`소품 ${name}`, rows(data, 5).map(([x, y, z]) => ({ x, y, z })));
  expect(true).toBe(true);
});
