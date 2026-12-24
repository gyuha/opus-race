import { expect, test } from 'vitest';
import type { InputSource } from '../core/input';
import type { MutableVehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import type { Track } from '../physics/track';
import { placeOnGround } from '../physics/vehiclePhysics';
import { createHarness, penetratesWall, steps } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

/** 사이드브레이크를 채우고 서 있는 플레이어. */
const parked: InputSource = { sample: () => ({ throttle: 0, brake: 0, steer: 0, handbrake: true }) };

/** 차를 s 지점, 중심선에서 왼쪽으로 lateral, 코스 방향에서 turn만큼 돌려 세운다. */
function park(car: MutableVehicleState, track: Track, s: number, lateral: number, turn: number): void {
  const p = track.pointAt(s);
  const d = track.directionAt(s);
  car.progress = s;
  placeOnGround(car, VEHICLE_SPECS[car.model], track, {
    x: p.x + d.z * lateral,
    z: p.z - d.x * lateral,
    yaw: Math.atan2(-d.x, -d.z) + turn,
  });
}

const course = createSyntheticCourse();
const narrow = createSyntheticCourse({ narrow: true });

test.each([
  ['넓은 코스', course, 0],
  ['넓은 코스, 가로로 선 차', course, Math.PI / 2],
  ['폭 10m 코스', narrow, 0],
])('%s: 플레이어가 길 가운데에 서 있어도 AI 5대가 비켜 가서 완주한다', (name, data, turn) => {
  for (const at of [0.15, 0.4, 0.65, 0.9]) {
    const { race, track, commands } = createHarness(data, { seed: 1, playerInput: parked });
    const { state } = race;
    commands.emit('start');
    steps(race, 3.1);
    park(state.vehicles[0], track, at * track.length, 0, turn);
    const ai = state.vehicles.slice(1);
    let penetrations = 0;
    for (let i = 0; i < 200 * 120 && ai.some((car) => car.finishTime === null); i++) {
      race.step();
      if (i % 12 === 0) penetrations += state.vehicles.filter((car) => penetratesWall(data, car)).length;
    }
    console.log(`${name} ${at}: ${ai.map((car) => car.finishTime?.toFixed(0) ?? `미완주(${car.progress.toFixed(0)}m)`).join(', ')}초`);
    expect(ai.filter((car) => car.finishTime === null)).toEqual([]);
    expect(penetrations).toBe(0);
  }
}, 30_000);

test('벽을 정면으로 보고 선 AI는 스스로 후진해서 다시 달린다', () => {
  for (const [data, side] of [[course, 1], [course, -1], [narrow, 1], [narrow, -1]] as const) {
    const { race, track, commands, log } = createHarness(data, { seed: 1, playerInput: parked });
    const { state } = race;
    commands.emit('start');
    steps(race, 3.1);
    const ai = state.vehicles.slice(1);
    const spots = ai.map((car, i) => {
      const s = (0.1 + i * 0.18) * track.length;
      const p = track.pointAt(s);
      const d = track.directionAt(s);
      const wall = track.wallDistance(p.x, p.z, d.z * side, -d.x * side, 100);
      park(car, track, s, (wall - 2.6) * side, (Math.PI / 2) * side);
      return s;
    });
    steps(race, 20);
    // 체크포인트를 거치지 않고 옮겼으므로 출발선에서 누적 거리가 한 바퀴 단위로 보정된다.
    const gained = ai.map((car, i) => track.delta(spots[i], track.wrap(car.progress)));
    console.log(`벽 보고 출발, 20초 뒤 전진 거리: ${gained.map((m) => m.toFixed(0)).join(', ')}m`);
    expect(Math.min(...gained)).toBeGreaterThan(100);
    expect(log.filter((e) => e.type === 'respawn')).toEqual([]);
  }
}, 30_000);
