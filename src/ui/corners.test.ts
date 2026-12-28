import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import { findCorners, nextCorner } from './corners';

const read = (id: CourseId): CourseData => JSON.parse(readFileSync(`public/${coursePath(id, 'course.json')}`, 'utf8'));

/** 코스마다 실제로 꺾는 곳: 시작 s(m), 방향, 급한 정도. */
const CORNERS: Record<CourseId, [number, 'left' | 'right', number][]> = {
  shibuya: [[118, 'right', 1], [610, 'right', 3], [990, 'right', 2], [1112, 'left', 1], [1150, 'left', 1], [1740, 'right', 3], [2476, 'right', 3]],
  gwanghwamun: [[814, 'right', 2], [1330, 'right', 3], [2382, 'right', 3], [2704, 'left', 2], [2832, 'right', 2], [2934, 'right', 3]],
};

it.each(Object.keys(CORNERS) as CourseId[])('%s의 코너와 방향', (id) => {
  const course = read(id);
  const corners = findCorners(course);
  expect(corners.map(({ turn, level }) => [turn, level])).toEqual(CORNERS[id].map(([, turn, level]) => [turn, level]));
  corners.forEach(({ from }, i) => expect(Math.abs(from - CORNERS[id][i][0])).toBeLessThan(10));

  // 곡률과 따로, 들어가는 방향과 나오는 방향의 외적으로도 같은 쪽인지 본다. x는 동쪽, z는 남쪽이라 양수가 오른쪽이다.
  const point = (s: number) => course.centerline.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
  for (const { from, to, turn } of corners) {
    const [a, b, c, d] = [from - 12, from - 4, to + 4, to + 12].map(point);
    const cross = (b.x - a.x) * (d.z - c.z) - (b.z - a.z) * (d.x - c.x);
    expect(cross > 0 ? 'right' : 'left').toBe(turn);
  }
});

it('다음 코너는 지나면 그다음으로 넘어가고, 출발선을 넘어서도 찾는다', () => {
  const corners = findCorners(read('gwanghwamun'));
  expect(nextCorner(corners, 700, 3264)).toEqual({ index: 0, distance: corners[0].from - 700 });
  expect(nextCorner(corners, corners[0].from + 5, 3264)).toEqual({ index: 0, distance: 0 });
  expect(nextCorner(corners, corners[0].to, 3264).index).toBe(1);
  expect(nextCorner(corners, 3100, 3264).index).toBe(0);
});
