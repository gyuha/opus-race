import { expect, test } from 'vitest';
import { quatFromYaw, yawFromQuat } from '../core/conventions';
import { NEUTRAL_INPUT, type ControlInput, type InputSource } from '../core/input';
import type { MutableVehicleState } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { estimateRace } from './driver';
import { LapTracker } from './lapRules';
import { AUTOPILOT_SKILL, TOTAL_LAPS } from './opponents';
import { RESPAWN_HOLD, RESPAWN_SETBACK, RESULT_TIMEOUT } from './race';
import { carOverlap, createHarness, MODELS, steps, type Harness } from './raceTestKit';
import { RacingLine } from './racingLine';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();
const line = new RacingLine(new Track(course));

/** 테스트가 값을 바꾸는 조작. */
function remote(): InputSource & { input: ControlInput } {
  const source = { input: { ...NEUTRAL_INPUT }, sample: () => source.input };
  return source;
}

/** 카운트다운을 지나 주행 중인 레이스. AI는 방해하지 않도록 코스 반대편에 세워 둔다. */
function racing(): Harness & { car: MutableVehicleState; control: ReturnType<typeof remote>; run(seconds: number): void } {
  const control = remote();
  const h = createHarness(course, { playerInput: control });
  h.commands.emit('start');
  steps(h.race, 3);
  const park = () => h.race.state.vehicles.slice(1).forEach((car, i) => place(h, car, 800 + i * 10, 0));
  park();
  return { ...h, car: h.race.state.vehicles[0], control, run: (seconds) => steps(h.race, seconds, park) };
}

function place({ track }: Harness, car: MutableVehicleState, progress: number, speed: number, turn = 0): void {
  const p = track.pointAt(progress);
  const d = track.directionAt(progress);
  car.position = { ...p };
  car.orientation = quatFromYaw(Math.atan2(-d.x, -d.z) + turn);
  car.velocity = { x: d.x * speed, y: 0, z: d.z * speed };
  car.speed = speed * Math.cos(turn);
  car.yawRate = 0;
  car.progress = progress;
}

const countOf = ({ log }: Harness, type: string) => log.filter((e) => e.type === type).length;

test('메뉴 → 카운트다운 3, 2, 1 → 주행 → 결과 순서로 진행한다', () => {
  const h = createHarness(course);
  const { state } = h.race;
  steps(h.race, 1);
  expect(state.phase).toBe('menu');
  expect(state.time).toBeCloseTo(1);
  const grid = state.vehicles.map((car) => ({ ...car.position }));

  h.commands.emit('start');
  expect(state.phase).toBe('countdown');
  steps(h.race, 2.99);
  expect(state.phase).toBe('countdown');
  expect(state.vehicles.map((car) => car.position)).toEqual(grid);
  expect(state.raceTime).toBe(0);
  steps(h.race, 0.02);
  expect(state.phase).toBe('racing');
  expect(h.log.filter((e) => e.type === 'countdown').map((e) => e.payload)).toEqual([3, 2, 1, 0].map((count) => ({ count })));

  while (state.phase === 'racing' && state.time < 300) h.race.step();
  expect(state.phase).toBe('finished');
  expect(state.vehicles[0].finishTime).not.toBeNull();
  expect(h.log.filter((e) => e.type === 'phase').map((e) => e.payload)).toEqual([
    { phase: 'countdown', previous: 'menu' },
    { phase: 'racing', previous: 'countdown' },
    { phase: 'finished', previous: 'racing' },
  ]);

  while (!state.resultsFinal && state.time < 400) h.race.step();
  for (const car of state.vehicles) {
    expect(car.lapTimes).toHaveLength(2);
    expect(car.lapTimes[0] + car.lapTimes[1]).toBeCloseTo(car.finishTime!, 6);
    expect(car.bestLap).toBe(Math.min(...car.lapTimes));
  }
  const byRank = [...state.vehicles].sort((a, b) => a.rank - b.rank).map((car) => car.finishTime!);
  expect(byRank).toEqual([...byRank].sort((a, b) => a - b));
  expect(countOf(h, 'finish')).toBe(6);
}, 30_000);

test('상대는 플레이어와 같은 차 두 대와 기록이 가장 많이 다른 차를 뺀 세 차종이고, 여섯 대의 색이 모두 다르다', () => {
  const colors = ['#c8ccd0', '#c0392b', '#1f5fbf', '#23262b'];
  for (const [model, color] of colors.flatMap((c) => MODELS.map((m) => [m, c] as const))) {
    const h = createHarness(course);
    h.commands.emit('selectVehicle', { model, color });
    const { vehicles } = h.race.state;
    expect(vehicles).toHaveLength(6);
    expect(vehicles[0]).toMatchObject({ model, color });
    expect(new Set(vehicles.map((car) => car.color)).size).toBe(6);
    const lapTime = (m: VehicleModelId) => estimateRace(line, VEHICLE_SPECS[m], AUTOPILOT_SKILL, TOTAL_LAPS);
    const gap = (m: VehicleModelId) => Math.abs(lapTime(m) - lapTime(model));
    const [left, ...rest] = MODELS.filter((m) => m !== model).sort((a, b) => gap(b) - gap(a));
    const count = (m: VehicleModelId) => vehicles.slice(1).filter((car) => car.model === m).length;
    expect([count(model), count(left), ...rest.map(count)]).toEqual([2, 0, 1, 1, 1]);
    vehicles.forEach((a, i) => vehicles.slice(i + 1).forEach((b) => expect(carOverlap(a, b)).toBe(0)));
  }
});

test('도시를 읽는 중에 차를 바꾸고 출발하면 기다렸다가, 다 읽는 즉시 마지막에 고른 차로 출발한다', () => {
  const { race, commands } = createHarness(course, {
    ready: () => {
      if (race.state.loadProgress < 1) throw new Error('도시를 읽는 동안에는 차가 준비됐는지 물을 수 없다');
      return true;
    },
  });
  const { state } = race;
  state.loadProgress = 0.5;
  commands.emit('selectVehicle', { model: 'creta', color: '#1f5fbf' });
  commands.emit('start');
  expect(state).toMatchObject({ phase: 'menu', startPending: true });
  commands.emit('selectVehicle', { model: 'kona', color: '#c0392b' });
  steps(race, 1);
  expect(state).toMatchObject({ phase: 'menu', startPending: true });

  state.loadProgress = 1;
  race.step();
  expect(state).toMatchObject({ phase: 'countdown', startPending: false });
  expect(state.vehicles[0]).toMatchObject({ model: 'kona', color: '#c0392b' });
});

test('차를 다 읽기 전에 출발하면 기다렸다가, 다 읽는 즉시 마지막에 고른 차로 출발한다', () => {
  let ready = false;
  const { race, commands } = createHarness(course, { ready: () => ready });
  const { state } = race;
  commands.emit('start');
  steps(race, 1);
  expect(state).toMatchObject({ phase: 'menu', startPending: true });
  commands.emit('selectVehicle', { model: 'kona', color: '#c0392b' });
  expect(state.startPending).toBe(true);
  ready = true;
  race.step();
  expect(state).toMatchObject({ phase: 'countdown', startPending: false });
  expect(state.vehicles[0].model).toBe('kona');
});

test('일시정지하면 멈추고, 재시작과 메뉴로 나가기는 기록을 지우며 객체 참조를 유지한다', () => {
  const h = createHarness(course);
  const { state } = h.race;
  const cars = [...state.vehicles];
  h.commands.emit('setPaused', { paused: true });
  expect(state.paused).toBe(false);

  h.commands.emit('start');
  steps(h.race, 12);
  expect(state.vehicles[0].speed).toBeGreaterThan(5);
  h.commands.emit('setPaused', { paused: true });
  const frozen = structuredClone(state);
  steps(h.race, 1);
  expect(state).toEqual(frozen);

  h.commands.emit('restart');
  expect(state).toMatchObject({ phase: 'countdown', paused: false, raceTime: 0 });
  expect(state.vehicles.every((car) => car.speed === 0 && car.lap === 0 && car.progress < 0)).toBe(true);
  steps(h.race, 5);
  expect(state.phase).toBe('racing');

  h.commands.emit('setPaused', { paused: true });
  h.commands.emit('exitToMenu');
  expect(state).toMatchObject({ phase: 'menu', paused: false });
  state.vehicles.forEach((car, i) => expect(car).toBe(cars[i]));
});

test('LapTracker: 순서대로 지난 체크포인트만 세고, 건너뛰거나 거꾸로 지나면 세지 않는다', () => {
  const { track } = createHarness(course);
  const laps = new LapTracker(track, course.checkpoints);
  const cross = (checkpoint: number, reverse = false) => {
    const s = course.checkpoints[checkpoint].s;
    const [from, to] = [track.pointAt(s - 1), track.pointAt(s + 1)];
    return laps.update(reverse ? to : from, reverse ? from : to);
  };
  expect(cross(0, true)).toBeNull();
  expect(cross(0)).toMatchObject({ checkpoint: 0 });
  expect(cross(0)).toBeNull();
  expect(cross(2)).toBeNull();
  expect(cross(1, true)).toBeNull();
  expect(cross(1)!.fraction).toBeCloseTo(0.5, 1);
  for (let i = 2; i < course.checkpoints.length; i++) expect(cross(i)).not.toBeNull();
  expect(cross(0)).toMatchObject({ checkpoint: 0 });
  expect(laps.passed).toBe(course.checkpoints.length + 1);
});

test('체크포인트를 건너뛰고 결승선을 넘으면 랩도 순위도 인정되지 않는다', () => {
  const h = racing();
  place(h, h.car, -3, 20);
  h.control.input.throttle = 1;
  h.run(0.5);
  expect(h.car.lap).toBe(1);
  // 경쟁 차 하나는 체크포인트 0과 1을 정상적으로 지나 200m 지점에 있다.
  const rival = h.race.state.vehicles[1];
  for (const { s } of course.checkpoints.slice(0, 2)) {
    place(h, rival, s - 0.05, 20);
    h.race.step();
  }
  place(h, rival, 200, 0);
  // 체크포인트 1~7을 모두 건너뛰어 결승선 앞으로 옮긴다.
  place(h, h.car, h.track.length - 10, 20);
  steps(h.race, 1.5, () => place(h, rival, 200, 0));
  expect(h.car.progress).toBeGreaterThan(h.track.length);
  expect(h.car.lap).toBe(1);
  expect(countOf(h, 'lap')).toBe(0);
  // 1km 넘게 앞서 있지만, 통과하지 않은 체크포인트 1까지만 순위에 인정된다.
  expect(rival.rank).toBe(1);
  expect(h.car.rank).toBe(2);
});

test('결승선을 거꾸로 넘었다가 다시 넘어도 랩이 인정되지 않고, 역주행이 표시된다', () => {
  const h = racing();
  place(h, h.car, -3, 20);
  h.run(0.3);
  expect(h.car.lap).toBe(1);
  // 돌아서서 출발선을 거꾸로 넘어 한참 달린다.
  place(h, h.car, 30, -20, Math.PI);
  h.control.input.throttle = 0.6;
  h.run(1);
  expect(h.car.wrongWay).toBe(false);
  h.run(1);
  expect(h.car.wrongWay).toBe(true);
  expect(h.car.progress).toBeLessThan(0);
  place(h, h.car, -5, 20);
  h.run(1);
  expect(h.car.wrongWay).toBe(false);
  expect(h.car.lap).toBe(1);
  expect(countOf(h, 'lap')).toBe(0);
});

test('벽에서 잠깐 후진하는 것은 역주행이 아니다', () => {
  const h = racing();
  place(h, h.car, 100, 0);
  h.control.input.brake = 1;
  h.run(1.3);
  expect(h.car.speed).toBeLessThan(-2);
  expect(h.car.wrongWay).toBe(false);
});

test('코스 복귀는 뒤로만 옮기고 멈춰 세우므로, 되풀이할수록 손해다', () => {
  const h = racing();
  place(h, h.car, 100, 30, 0.5);
  const before = h.car.progress;
  h.commands.emit('respawn');
  expect(h.car.progress).toBeCloseTo(before - RESPAWN_SETBACK);
  expect(h.car.speed).toBe(0);
  const d = h.track.directionAt(h.car.progress);
  expect(yawFromQuat(h.car.orientation)).toBeCloseTo(Math.atan2(-d.x, -d.z), 2);

  // 멈춰 있는 동안에는 조작이 듣지 않고, 다시 복귀할 수도 없다.
  h.control.input.throttle = 1;
  h.commands.emit('respawn');
  expect(countOf(h, 'respawn')).toBe(1);
  h.run(RESPAWN_HOLD - 0.05);
  expect(Math.abs(h.car.speed)).toBeLessThan(0.1);
  h.run(1);
  expect(h.car.speed).toBeGreaterThan(3);

  const start = h.car.progress;
  for (let i = 0; i < 4; i++) {
    h.commands.emit('respawn');
    h.run(RESPAWN_HOLD + 0.1);
  }
  expect(h.car.progress).toBeLessThan(start - 3 * RESPAWN_SETBACK);
});

test('복귀로 체크포인트를 다시 지나거나 출발선을 되돌아가도 랩이 늘지 않는다', () => {
  const h = racing();
  h.control.input.throttle = 1;
  place(h, h.car, -3, 15);
  h.run(0.3);
  for (let i = 0; i < 3; i++) {
    h.commands.emit('respawn');
    expect(h.car.progress).toBeLessThan(3);
    h.run(RESPAWN_HOLD + 1.5);
  }
  expect(h.car.lap).toBe(1);
  expect(countOf(h, 'lap')).toBe(0);
});

test('벽에 막혀 계속 밟고 있거나 역주행을 계속하면 자동으로 복귀한다', () => {
  const stuck = racing();
  place(stuck, stuck.car, 100, 0, Math.PI / 2);
  stuck.control.input.throttle = 1;
  stuck.run(9);
  expect(countOf(stuck, 'respawn')).toBe(1);

  const reversed = racing();
  place(reversed, reversed.car, 170, -12, Math.PI);
  reversed.control.input.throttle = 0.2;
  reversed.run(6.5);
  expect(countOf(reversed, 'respawn')).toBe(1);

  // 조작하지 않고 서 있는 것은 끼인 것이 아니다.
  const idle = racing();
  idle.run(8);
  expect(countOf(idle, 'respawn')).toBe(0);
});

test('복귀할 자리에 다른 차가 있으면 겹치지 않는 자리를 고른다', () => {
  const h = racing();
  const { vehicles } = h.race.state;
  place(h, h.car, 100, 10);
  vehicles.slice(1).forEach((car, i) => place(h, car, 94 - i * 6, 0));
  h.commands.emit('respawn');
  expect(h.car.progress).toBeLessThanOrEqual(94);
  for (const other of vehicles.slice(1)) expect(carOverlap(h.car, other)).toBe(0);
});

test('플레이어가 완주하면 순위가 고정되고, 끝내 못 들어온 차는 제한 시간 뒤 미완주가 된다', () => {
  const h = createHarness(course);
  const { state } = h.race;
  h.commands.emit('start');
  // 5번 차를 출발 자리에 고장 난 채로 세워 둔다. 나머지는 매 랩 이 차를 피해 가야 한다.
  const broken = state.vehicles[5];
  const spot = structuredClone(broken);
  const hold = () => Object.assign(broken, structuredClone({ ...spot, rank: broken.rank }));
  while (state.phase !== 'finished' && state.time < 300) {
    h.race.step();
    hold();
  }
  const playerRank = state.vehicles[0].rank;
  const finishedAt = state.time;
  while (!state.resultsFinal && state.time < 400) {
    h.race.step();
    hold();
  }
  expect(state.time - finishedAt).toBeGreaterThan(RESULT_TIMEOUT - 1);
  expect(state.vehicles[0].rank).toBe(playerRank);
  expect(broken).toMatchObject({ finishTime: null, rank: 6 });
  expect(state.vehicles.filter((car) => car.finishTime !== null)).toHaveLength(5);
  // 결과가 확정되면 더 움직이지 않는다.
  const settled = structuredClone(state.vehicles);
  steps(h.race, 1);
  expect(state.vehicles).toEqual(settled);
}, 30_000);
