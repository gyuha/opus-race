import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import { playerRanks } from './raceTestKit';

/** world 역할이 내보낸 실제 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>('/public/data/course.json', { query: '?raw', import: 'default', eager: true });
const course = Object.values(files).map((text) => JSON.parse(text) as CourseData)[0];

describe.skipIf(!course)('실제 코스 난이도', () => {
  test.each(['elantran', 'kona'] as const)('%s: 보통 실력이면 중간 순위이고, 잘 몰면 이기기도 지기도 한다', (model) => {
    const normal = playerRanks(course, model, false);
    const expert = playerRanks(course, model, true);
    const average = normal.reduce((a, b) => a + b) / normal.length;
    console.log(`${model} 순위: 보통 ${normal.join('')} 평균 ${average.toFixed(2)}, 숙련 ${expert.join('')}`);
    expect(average).toBeGreaterThan(2);
    expect(average).toBeLessThan(4);
    expect(expert).toContain(1);
    expect(Math.max(...expert)).toBeGreaterThan(1);
  }, 60_000);
});
