import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import { describeReport, MODELS, runRace } from './raceTestKit';

/** world 역할이 내보낸 실제 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>('/public/data/*.json', { query: '?raw', import: 'default', eager: true });
const course = Object.values(files)
  .map((text) => JSON.parse(text) as Partial<CourseData>)
  .find((data): data is CourseData => Boolean(data.centerline && data.boundary && data.startGrid));

describe.skipIf(!course)('실제 코스', () => {
  test.each([1, 2, 3])('시드 %i: 6대가 끼임·관통·복귀 없이 2랩을 완주한다', (seed) => {
    const report = runRace(course!, seed, MODELS[seed % MODELS.length]);
    console.log(`실제 코스 시드 ${seed}: ${describeReport(report)}`);
    expect(report).toMatchObject({ finished: 6, stuck: 0, wallPenetrations: 0, respawns: 0 });
    expect(report.maxCarOverlap).toBeLessThan(0.011);
  }, 30_000);
});
