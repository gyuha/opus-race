/** 난이도 테스트. 오래 걸리므로 차종마다, 광화문은 보통과 숙련도 파일을 나눠 동시에 돌린다. */
import { expect, test } from 'vitest';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { createDriver, type DriverSkill } from './driver';
import { createHarness } from './raceTestKit';
import { RacingLine } from './racingLine';

/** world 역할이 내보낸 실제 코스. 아직 없으면 건너뛴다. */
const files = import.meta.glob<string>(['/public/data/course.json', '/public/data/gwanghwamun/course.json'], { query: '?raw', import: 'default', eager: true });
const fileOf = (id: CourseId) => `/public/${coursePath(id, 'course.json')}`;

/** 자동 운전보다 잘 모는 플레이어. */
const EXPERT: DriverSkill = { corner: 0.86, brake: 0.76, throttle: 1, reaction: 0.15, boldness: 1 };

/** 보통 실력(자동 운전)이나 숙련된 플레이어가 완주한 순위를 시드별로 모은다. */
function playerRanks(id: CourseId, model: VehicleModelId, expert: boolean): number[] {
  const course = JSON.parse(files[fileOf(id)]) as CourseData;
  let wrecks = 0;
  // 광화문은 8판으로는 순위의 우연한 치우침이 기준을 넘나들어 두 배로 돌린다.
  const ranks = Array.from({ length: id === 'gwanghwamun' ? 16 : 8 }, (_, i) => {
    const track = new Track(course);
    const playerInput = expert ? createDriver(track, new RacingLine(track), VEHICLE_SPECS[model], EXPERT) : null;
    const { race, commands, events } = createHarness(course, { seed: i + 1, model, playerInput });
    events.on('wreck', () => wrecks++);
    commands.emit('start');
    while (race.state.phase !== 'finished' && race.state.time < 400) race.step();
    return race.state.vehicles[race.state.playerIndex].rank;
  });
  // 정상 운전과 상대는 거의 리타이어하지 않는다. 여섯 대를 모두 센다. 뒤차에 밀려 벽에 눌리는 일이 드물게 있다(240판에 3번).
  expect(wrecks).toBeLessThanOrEqual(1);
  return ranks;
}

export function testAverage(id: CourseId, model: VehicleModelId): void {
  test.skipIf(!files[fileOf(id)])(`${id} ${model}: 보통 실력이면 중간 순위다`, () => {
    const ranks = playerRanks(id, model, false);
    const average = ranks.reduce((a, b) => a + b) / ranks.length;
    console.log(`${id} ${model} 보통 순위: ${ranks.join('')} 평균 ${average.toFixed(2)}`);
    expect(average).toBeGreaterThan(2);
    expect(average).toBeLessThan(4);
  }, 120_000);
}

export function testExpert(id: CourseId, model: VehicleModelId): void {
  test.skipIf(!files[fileOf(id)])(`${id} ${model}: 잘 몰면 이기기도 지기도 한다`, () => {
    const ranks = playerRanks(id, model, true);
    console.log(`${id} ${model} 숙련 순위: ${ranks.join('')}`);
    expect(ranks).toContain(1);
    expect(Math.max(...ranks)).toBeGreaterThan(1);
  }, 120_000);
}

/** 시부야의 보통과 숙련을 한 파일에서 돌린다. */
export function testBalance(model: VehicleModelId): void {
  testAverage('shibuya', model);
  testExpert('shibuya', model);
}
