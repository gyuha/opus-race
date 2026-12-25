/** 난이도 테스트. 오래 걸리므로 차종마다 파일을 나눠 동시에 돌린다. */
import { describe, expect, test } from 'vitest';
import type { CourseData } from '../core/course';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { createDriver, type DriverSkill } from './driver';
import { createHarness } from './raceTestKit';
import { RacingLine } from './racingLine';

/** world 역할이 내보낸 실제 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>('/public/data/course.json', { query: '?raw', import: 'default', eager: true });
const course = Object.values(files).map((text) => JSON.parse(text) as CourseData)[0];

/** 자동 운전보다 잘 모는 플레이어. */
const EXPERT: DriverSkill = { corner: 0.86, brake: 0.76, throttle: 1, reaction: 0.15, boldness: 1 };

/** 보통 실력(자동 운전)이나 숙련된 플레이어가 완주한 순위를 시드별로 모은다. */
function playerRanks(course: CourseData, model: VehicleModelId, expert: boolean): number[] {
  return Array.from({ length: 8 }, (_, i) => {
    const track = new Track(course);
    const playerInput = expert ? createDriver(track, new RacingLine(track), VEHICLE_SPECS[model], EXPERT) : null;
    const { race, commands } = createHarness(course, { seed: i + 1, model, playerInput });
    commands.emit('start');
    while (race.state.phase !== 'finished' && race.state.time < 400) race.step();
    return race.state.vehicles[race.state.playerIndex].rank;
  });
}

export function testBalance(model: VehicleModelId): void {
  describe.skipIf(!course)(`실제 코스 난이도: ${model}`, () => {
    test('보통 실력이면 중간 순위다', () => {
      const ranks = playerRanks(course, model, false);
      const average = ranks.reduce((a, b) => a + b) / ranks.length;
      console.log(`${model} 보통 순위: ${ranks.join('')} 평균 ${average.toFixed(2)}`);
      expect(average).toBeGreaterThan(2);
      expect(average).toBeLessThan(4);
    }, 60_000);

    test('잘 몰면 이기기도 지기도 한다', () => {
      const ranks = playerRanks(course, model, true);
      console.log(`${model} 숙련 순위: ${ranks.join('')}`);
      expect(ranks).toContain(1);
      expect(Math.max(...ranks)).toBeGreaterThan(1);
    }, 60_000);
  });
}
