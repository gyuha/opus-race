import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import type { VehicleModelId } from '../core/vehicle';
import { createHarness } from './raceTestKit';

/** world 역할이 내보낸 실제 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>('/public/data/*.json', { query: '?raw', import: 'default', eager: true });
const course = Object.values(files)
  .map((text) => JSON.parse(text) as Partial<CourseData>)
  .find((data): data is CourseData => Boolean(data.centerline && data.boundary && data.startGrid));

/** 자동 운전 플레이어의 순위를 시드별로 모은다. */
function playerRanks(model: VehicleModelId): number[] {
  return Array.from({ length: 10 }, (_, i) => {
    const { race, commands } = createHarness(course!, { seed: i + 1, model });
    commands.emit('start');
    while (race.state.phase !== 'finished' && race.state.time < 400) race.step();
    return race.state.vehicles[race.state.playerIndex].rank;
  });
}

describe.skipIf(!course)('실제 코스 난이도', () => {
  test('자동 운전 플레이어의 순위가 두 차종에서 비슷하고, 항상 1위나 꼴찌가 되지 않는다', () => {
    const [ioniq5, nexo] = (['ioniq5', 'nexo'] as const).map(playerRanks);
    const average = (ranks: number[]) => ranks.reduce((a, b) => a + b) / ranks.length;
    console.log(`순위: 아이오닉 5 ${ioniq5.join('')} 평균 ${average(ioniq5).toFixed(2)}, 넥쏘 ${nexo.join('')} 평균 ${average(nexo).toFixed(2)}`);
    expect(Math.abs(average(ioniq5) - average(nexo))).toBeLessThan(1);
    for (const ranks of [ioniq5, nexo]) {
      expect(ranks.some((rank) => rank > 1)).toBe(true);
      expect(ranks.some((rank) => rank < 6)).toBe(true);
    }
  }, 60_000);
});
