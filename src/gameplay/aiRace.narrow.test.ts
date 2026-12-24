import { expect, test } from 'vitest';
import { describeReport, MODELS, runRace } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse({ narrow: true });

test.each([1, 2, 3, 4, 5, 6, 7, 8])('폭 10m 코스, 시드 %i: 6대가 끼임·관통·복귀 없이 2랩을 완주한다', (seed) => {
  const report = runRace(course, seed, MODELS[seed % MODELS.length]);
  console.log(`폭 10m 코스 시드 ${seed}: ${describeReport(report)}`);
  expect(report).toMatchObject({ finished: 6, stuck: 0, wallPenetrations: 0, respawns: 0 });
  expect(report.maxCarOverlap).toBeLessThan(0.011);
}, 30_000);
