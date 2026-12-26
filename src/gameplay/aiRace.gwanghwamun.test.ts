import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import { Track } from '../physics/track';
import { MENU_SPOTS } from './menuCamera';
import { describeReport, MODELS, runRace } from './raceTestKit';

/** world 역할이 내보낸 광화문 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>('/public/data/gwanghwamun/course.json', { query: '?raw', import: 'default', eager: true });
const course = Object.values(files).map((text) => JSON.parse(text) as CourseData)[0];

describe.skipIf(!course)('광화문 코스', () => {
  test.each([1, 2, 3])('시드 %i: 6대가 끼임·관통·복귀 없이 2랩을 완주한다', (seed) => {
    const report = runRace(course, seed, MODELS[seed % MODELS.length]);
    console.log(`광화문 코스 시드 ${seed}: ${describeReport(report)}`);
    expect(report).toMatchObject({ finished: 6, stuck: 0, wallPenetrations: 0, respawns: 0 });
    expect(report.maxCarOverlap).toBeLessThan(0.011);
  }, 30_000);

  test('메뉴의 차와 카메라가 노면 높이의 도로 안에 있다', () => {
    const track = new Track(course);
    const { position, view, distance } = MENU_SPOTS.gwanghwamun;
    expect(track.pointAt(track.project(position.x, position.z, 744)).y).toBeCloseTo(position.y, 1);
    const far = distance.portrait + 1;
    expect(track.wallDistance(position.x, position.z, Math.sin(view), Math.cos(view), far)).toBe(far);
  });
});
