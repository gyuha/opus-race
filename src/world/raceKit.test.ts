import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { COURSE_IDS, coursePath, type CourseData } from '../core/course';
import { Track } from '../physics/track';
import { cornerBoards } from './raceKit';

it.each(COURSE_IDS)('%s의 화살표 판은 충돌 경계 밖에 서서 길이 굽는 쪽을 가리킨다', (id) => {
  const course = JSON.parse(readFileSync(`public/${coursePath(id, 'course.json')}`, 'utf8')) as CourseData;
  const track = new Track(course);
  const boards = cornerBoards(course, id);
  expect(boards.length).toBeGreaterThan(20);
  for (const board of boards) {
    const near = course.centerline.reduce((a, b) => (Math.hypot(a.x - board.x, a.z - board.z) < Math.hypot(b.x - board.x, b.z - board.z) ? a : b));
    // 반폭 0.6m의 판이 돌아서 있어도 벽에 걸치지 않는다
    for (const wall of track.wallsNear(board.x, board.z, 3)) {
      const t = Math.min(1, Math.max(0, ((board.x - wall.ax) * (wall.bx - wall.ax) + (board.z - wall.az) * (wall.bz - wall.az)) / ((wall.bx - wall.ax) ** 2 + (wall.bz - wall.az) ** 2)));
      expect(Math.hypot(board.x - wall.ax - (wall.bx - wall.ax) * t, board.z - wall.az - (wall.bz - wall.az) * t)).toBeGreaterThan(0.65);
    }
    const a = track.directionAt(near.s - 25), b = track.directionAt(near.s + 40);
    expect(a.x * b.z - a.z * b.x > 0 ? 'right' : 'left', `s ${near.s}`).toBe(board.turn);
  }
});
