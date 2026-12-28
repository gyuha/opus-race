/** 벽을 이용하는 운전이 이득인지 재는 테스트 전용 도구. 게임 코드에서는 쓰지 않는다. */
import { expect, test } from 'vitest';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import type { GameEvents } from '../core/events';
import type { InputSource } from '../core/input';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { createDriver, type DriverSkill } from './driver';
import { AUTOPILOT_SKILL } from './opponents';
import { createHarness, MODELS } from './raceTestKit';
import { RacingLine } from './racingLine';

export interface Style {
  /** 모퉁이에서 쓰려는 접지력 비율. 1을 넘으면 못 돌고 바깥 벽으로 밀려난다. */
  corner: number;
  brake: number;
  /** 벽에 막혀 후진할 때 말고는 늘 가속 페달을 끝까지 밟고 브레이크를 밟지 않는다. */
  flat?: boolean;
  /** 모퉁이에서 바깥 벽 쪽으로 더 꺾는 조향 입력. */
  lean?: number;
  /** 모퉁이보다 이만큼(초) 먼저 꺾기 시작한다. */
  early?: number;
}

export function styledDriver(track: Track, line: RacingLine, model: VehicleModelId, style: Style): InputSource {
  const skill: DriverSkill = { corner: style.corner, brake: style.brake, throttle: 1, reaction: 0.15, boldness: 1 };
  const driver = createDriver(track, line, VEHICLE_SPECS[model], skill);
  return {
    sample(state, vehicle) {
      const car = state.vehicles[vehicle];
      const input = driver.sample(state, vehicle);
      const backingUp = car.reversing || (input.brake === 1 && car.speed < 1);
      if (style.flat && !backingUp && !input.handbrake) Object.assign(input, { throttle: 1, brake: 0 });
      const curvature = line.curvatureAt(track.wrap(car.progress) + car.speed * (style.early ?? 0.3));
      if (style.lean && !backingUp && Math.abs(curvature) > 0.004) {
        input.steer = Math.min(1, Math.max(-1, input.steer - Math.sign(curvature) * style.lean));
      }
      return input;
    },
  };
}

interface Trial {
  time: number;
  rank: number;
  wrecks: number;
  /** 벽에 부딪힌 횟수(충돌 이벤트가 오는 1 m/s 이상). */
  touches: number;
}

/** 플레이어를 style로 몬다. rivals가 없으면 혼자 2랩을 달린다. */
function trial(course: CourseData, model: VehicleModelId, style: Style, rivals: boolean, seed = 1): Trial {
  const track = new Track(course);
  const playerInput = styledDriver(track, new RacingLine(track), model, style);
  const { race, commands, log } = createHarness(course, { seed, model, playerInput });
  const { state } = race;
  // 기본값인 1초는 쉬운 설정이라 무제동으로 1위를 할 수도 있다(시부야 ioniq6). 벽 타기가 손해인지는 3초로 잰다.
  commands.emit('setWreckSeconds', { seconds: 3 });
  commands.emit('start');
  if (!rivals) state.vehicles.length = 1;
  while (state.phase !== 'finished' && state.time < 600) race.step();
  const [car] = state.vehicles;
  return {
    time: car.finishTime ?? Infinity, rank: car.rank,
    wrecks: log.filter((e) => e.type === 'wreck' && (e.payload as GameEvents['wreck']).vehicle === 0).length,
    touches: log.filter((e) => {
      const { vehicle, other } = e.payload as GameEvents['collision'];
      return e.type === 'collision' && vehicle === 0 && other === null;
    }).length,
  };
}

const EXPERT: Style = { corner: 0.86, brake: 0.76 };
const FLAT: Style[] = [0, 0.3].map((lean) => ({ corner: 1e4, brake: 1, flat: true, lean }));
/** 돌 수 있는 한계를 조금 넘겨 벽에 기대는 운전. 이보다 빠르면 모퉁이마다 리타이어해 더 느리고, 느리면 벽에 닿지 않는다. */
const LEANING: Style[] = [1.1, 1.15, 1.2, 1.3].flatMap((corner) => [
  { corner, brake: 0.8 }, { corner, brake: 0.8, lean: 0.25 }, { corner, brake: 0.8, lean: 0.25, early: 1 },
]);

const files = import.meta.glob<string>(['/public/data/course.json', '/public/data/gwanghwamun/course.json'], { query: '?raw', import: 'default', eager: true });
export const realCourse = (id: CourseId) => JSON.parse(files[`/public/${coursePath(id, 'course.json')}`]) as CourseData;

/** 두 코스를 파일로 나눠 동시에 돌린다. */
export function testWallRiding(id: CourseId): void {
  const course = realCourse(id);
  const percent = (time: number, base: number) => `${time.toFixed(1)}초(${((time / base - 1) * 100).toFixed(0)}%)`;

  test.each(MODELS)(`${id} %s: 벽을 이용하면 제동하며 도는 것보다 느리다`, (model) => {
    const average = trial(course, model, AUTOPILOT_SKILL, false);
    const expert = trial(course, model, EXPERT, false);
    expect(average).toMatchObject({ wrecks: 0, touches: 0 });
    expect(expert).toMatchObject({ wrecks: 0, touches: 0 });

    const flat = FLAT.map((style) => trial(course, model, style, false)).sort((a, b) => a.time - b.time)[0];
    // 여유를 5%만 둔다. 전의 10%는 리타이어가 5초일 때 정한 값이고, 여기서는 3초로 잰다.
    expect(flat.time).toBeGreaterThan(average.time * 1.05);

    // 벽에 거의 닿지 않고 돈 것은 잘 몬 것이므로, 한 랩에 네 번 이상 닿은 운전만 본다.
    // 이 운전자는 벽에 닿지 않으면 보통보다 4~6% 빠르다. 벽에 기대면 그 이득을 모두 잃어야 한다.
    const leaning = LEANING.map((style) => trial(course, model, style, false)).filter((t) => t.touches >= 8);
    const best = leaning.sort((a, b) => a.time - b.time)[0];
    expect(leaning.length).toBeGreaterThan(0);
    expect(best.time).toBeGreaterThan(average.time);
    console.log(
      `${id} ${model}: 보통 ${average.time.toFixed(1)}초, 숙련 ${percent(expert.time, average.time)}, 무제동 ${percent(flat.time, average.time)} ` +
      `리타이어 ${flat.wrecks}, 벽 타기 최선 ${best.time.toFixed(1)}초(${((best.time / average.time - 1) * 100).toFixed(1)}%) 리타이어 ${best.wrecks} 접촉 ${best.touches}`,
    );
  }, 60_000);

  test.each(MODELS)(`${id} %s: 브레이크 없이 벽에 박으며 돌면 1위를 할 수 없다`, (model) => {
    const ranks = [1, 2, 3].map((seed) => trial(course, model, FLAT[0], true, seed).rank);
    console.log(`${id} ${model}: 무제동 순위 ${ranks}`);
    expect(Math.min(...ranks)).toBeGreaterThan(1);
  }, 60_000);
}
