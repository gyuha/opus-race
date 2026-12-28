import { expect, test } from 'vitest';
import { quatFromYaw } from '../core/conventions';
import type { GameEvents } from '../core/events';
import { NEUTRAL_INPUT, type ControlInput, type InputSource } from '../core/input';
import { DEFAULT_WRECK_SECONDS, type MutableVehicleState, type WreckSeconds } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { createDriver } from './driver';
import { AUTOPILOT_SKILL } from './opponents';
import { WRECK_LOAD, WRECK_SLIDE_SHARE } from './race';
import { createHarness, steps, type Harness } from './raceTestKit';
import { RacingLine } from './racingLine';
import { createSyntheticCourse } from './syntheticCourse';
import { realCourse } from './wreckKit';

const synthetic = createSyntheticCourse();

/** 가장 긴 설정. 따로 정하지 않은 테스트는 이 시간으로 잰다. */
const WRECK_TIME = 5;
const WRECK_SLIDE = 1.5;

/** progress 지점에서 코스 방향보다 degrees만큼 왼쪽으로 speed(m/s)로 달리게 한다. */
function launch({ track }: Pick<Harness, 'track'>, car: MutableVehicleState, progress: number, speed: number, degrees = 0): void {
  const p = track.pointAt(progress);
  const d = track.directionAt(progress);
  const yaw = Math.atan2(-d.x, -d.z) + (degrees * Math.PI) / 180;
  Object.assign(car, {
    position: { ...p }, orientation: quatFromYaw(yaw), speed, yawRate: 0, progress,
    velocity: { x: -Math.sin(yaw) * speed, y: 0, z: -Math.cos(yaw) * speed },
  });
}

/** 왼쪽 벽 바로 옆에서 벽 쪽으로 degrees만큼 틀어 달리게 한다. */
function graze(h: Pick<Harness, 'track'>, car: MutableVehicleState, speed: number, degrees: number): void {
  launch(h, car, 10, speed, degrees);
  const d = h.track.directionAt(10);
  const aside = h.track.wallDistance(car.position.x, car.position.z, d.z, -d.x, 60) - 1.6;
  car.position.x += d.z * aside;
  car.position.z -= d.x * aside;
}

/** 카운트다운이 끝난 레이스. 상대는 코스 반대편에 세워 둔다. */
function racing(seconds: WreckSeconds = WRECK_TIME) {
  const input: ControlInput = { ...NEUTRAL_INPUT };
  const h = createHarness(synthetic, { playerInput: { sample: () => input } satisfies InputSource });
  h.commands.emit('setWreckSeconds', { seconds });
  h.commands.emit('start');
  steps(h.race, 3);
  const rivals = h.race.state.vehicles.slice(1);
  const park = () => rivals.forEach((car, i) => launch(h, car, 800 + i * 10, 0));
  park();
  const events = <K extends keyof GameEvents>(type: K) => h.log.filter((e) => e.type === type).map((e) => e.payload as GameEvents[K]);
  return { ...h, input, rivals, events, car: h.race.state.vehicles[0], run: (seconds: number, each?: () => void) => steps(h.race, seconds, () => (park(), each?.())) };
}

test('벽에 세게 부딪히면 멈춰 서고, 코스 뒤쪽으로 되돌려진 뒤 정해진 시간에 다시 달린다', () => {
  const h = racing();
  launch(h, h.car, 60, 30, 30);
  h.input.throttle = 1;
  while (h.car.wreckTime === 0) h.run(1 / 120);
  const at = h.car.progress;
  const [wreck] = h.events('wreck');
  expect(wreck).toMatchObject({ vehicle: 0, duration: WRECK_TIME });
  expect(wreck.impactSpeed).toBeGreaterThan(WRECK_LOAD);
  expect(h.car.wreckTime).toBe(WRECK_TIME);
  // 화면과 소리는 보통 충돌 다음에 리타이어를 받는다.
  expect(h.log.slice(-2).map((e) => e.type)).toEqual(['collision', 'wreck']);

  h.run(WRECK_SLIDE - 0.05);
  expect(Math.abs(h.car.speed)).toBeLessThan(1);
  expect(h.events('respawn')).toHaveLength(0);
  // R로 앞당길 수 없다.
  h.commands.emit('respawn');
  expect(h.events('respawn')).toHaveLength(0);
  h.run(0.1);
  expect(h.events('respawn')).toEqual([{ vehicle: 0 }]);
  expect(h.car.progress).toBeLessThan(at + 5);

  h.run(1);
  h.commands.emit('respawn');
  expect(h.events('respawn')).toHaveLength(1);
  h.run(WRECK_TIME - WRECK_SLIDE - 1.1);
  expect(h.car.wreckTime).toBeGreaterThan(0);
  expect(Math.abs(h.car.speed)).toBeLessThan(0.1);
  h.run(1);
  expect(h.car.wreckTime).toBe(0);
  expect(h.car.speed).toBeGreaterThan(3);
  expect(h.events('wreck')).toHaveLength(1);
});

test('살짝 스치면 조금만 느려지고, 벽에 기대면 느려지고, 약하게라도 잇달아 부딪히면 리타이어한다', () => {
  for (const [degrees, limit] of [[1, 1], [3, 4], [5, 10]]) {
    const h = racing();
    graze(h, h.car, 30, degrees);
    h.run(1);
    expect(h.car.slip).toBeLessThan(0.5);
    // 벽에 닿지 않고 굴러간 차와 견준 손해.
    const clean = racing();
    launch(clean, clean.car, 10, 30);
    clean.run(1);
    expect(h.events('wreck')).toHaveLength(0);
    const hits = h.events('collision').map((c) => c.impactSpeed.toFixed(1));
    console.log(`30 m/s로 ${degrees}도 스침: 충돌 [${hits}], 1초 뒤 ${clean.car.speed.toFixed(1)} 대신 ${h.car.speed.toFixed(1)} m/s`);
    expect(clean.car.speed - h.car.speed).toBeLessThan(limit);
  }

  // 직선에서 계속 기대고 달리면 가속 페달을 끝까지 밟아도 느려진다.
  const leaning = racing();
  graze(leaning, leaning.car, 25, 2);
  Object.assign(leaning.input, { throttle: 1, steer: 0.6 });
  leaning.run(4);
  console.log(`25 m/s로 4초 기댐: ${leaning.car.speed.toFixed(1)} m/s, 리타이어 ${leaning.events('wreck').length}`);
  expect(leaning.car.speed).toBeLessThan(20);

  // 하나하나는 약해도 잇달아 부딪히면 리타이어한다.
  const h = racing();
  for (let i = 0; i < 4 && !h.car.wreckTime; i++) {
    graze(h, h.car, 30, 12);
    h.run(0.3);
  }
  const hits = h.events('collision').map((c) => c.impactSpeed);
  console.log(`잇달아 부딪힘: 충돌 [${hits.map((v) => v.toFixed(1))}]`);
  expect(h.events('wreck')).toHaveLength(1);
  expect(Math.max(...hits)).toBeLessThan(WRECK_LOAD);
});

test('차끼리의 충돌, 벽을 천천히 미는 것, 완주한 차는 리타이어시키지 않는다', () => {
  const rammed = racing();
  launch(rammed, rammed.car, 100, 0);
  launch(rammed, rammed.rivals[0], 90, 30);
  steps(rammed.race, 0.5);
  expect(Math.max(...rammed.events('collision').filter((c) => c.other !== null).map((c) => c.impactSpeed))).toBeGreaterThan(WRECK_LOAD);
  expect(rammed.events('wreck').filter((w) => w.vehicle === 0)).toHaveLength(0);

  const pushing = racing();
  launch(pushing, pushing.car, 60, 0, 90);
  pushing.input.throttle = 0.3;
  pushing.run(3);
  expect(pushing.events('wreck')).toHaveLength(0);

  const done = racing();
  done.car.finishTime = 1;
  launch(done, done.car, 60, 30, 30);
  done.run(1);
  expect(done.events('collision').length).toBeGreaterThan(0);
  expect(done.events('wreck')).toHaveLength(0);
});

test('리타이어를 끄면 세게 박아도 느려지기만 하고, 다시 켜면 그 뒤의 충돌부터 리타이어한다', () => {
  const h = racing();
  // 일시정지 중에도 받는다.
  h.commands.emit('setPaused', { paused: true });
  h.commands.emit('setWreckSeconds', { seconds: 0 });
  expect(h.race.state.wreckSeconds).toBe(0);
  h.commands.emit('setPaused', { paused: false });

  // 플레이어와 AI를 함께 벽에 박는다.
  const [rival] = h.rivals;
  launch(h, h.car, 60, 30, 30);
  launch(h, rival, 100, 30, 30);
  steps(h.race, 1);
  for (const { index } of [h.car, rival]) {
    const hits = h.events('collision').filter((c) => c.vehicle === index && c.other === null);
    expect(Math.max(...hits.map((c) => c.impactSpeed))).toBeGreaterThan(WRECK_LOAD);
  }
  expect(h.car.speed).toBeLessThan(15);
  expect(rival.speed).toBeLessThan(15);
  expect([h.car.wreckTime, rival.wreckTime]).toEqual([0, 0]);
  expect(h.events('wreck')).toHaveLength(0);
  expect(h.events('respawn')).toHaveLength(0);

  // 끈 동안 세게 박은 직후에 켜고 살짝 스쳐도 리타이어하지 않는다.
  launch(h, h.car, 60, 30, 30);
  const before = h.events('collision').length;
  while (h.events('collision').length === before) h.run(1 / 120);
  h.commands.emit('setWreckSeconds', { seconds: WRECK_TIME });
  graze(h, h.car, 30, 5);
  h.run(0.5);
  expect(h.events('collision').length).toBeGreaterThan(before + 1);
  expect(h.events('wreck')).toHaveLength(0);

  launch(h, h.car, 60, 30, 30);
  h.run(1);
  expect(h.events('wreck')).toHaveLength(1);
});

test('따로 고르지 않으면 1초다', () => {
  expect(DEFAULT_WRECK_SECONDS).toBe(1);
  expect(createHarness(synthetic).race.state.wreckSeconds).toBe(1);
});

/** 벽에 박은 뒤 다시 조작할 수 있을 때까지 달리며, 코스로 되돌아온 시각과 끝난 시각(초)을 잰다. */
function crashAndWait(h: ReturnType<typeof racing>, vehicle: number, each?: (elapsed: number) => void) {
  const car = h.race.state.vehicles[vehicle];
  launch(h, car, 60, 30, 30);
  const wrecks = h.events('wreck').length;
  const respawns = h.events('respawn').length;
  while (car.wreckTime === 0) h.race.step();
  let returned = NaN;
  let ticks = 0;
  while (car.wreckTime > 0) {
    each?.(ticks / 120);
    h.race.step();
    ticks++;
    if (Number.isNaN(returned) && h.events('respawn').length > respawns) returned = ticks / 120;
  }
  // 끝난 뒤에 뒤늦게 되돌려지지도 않는다.
  steps(h.race, 0.2);
  expect(h.events('respawn')).toHaveLength(respawns + 1);
  expect(h.events('wreck')).toHaveLength(wrecks + 1);
  return { returned, ended: ticks / 120, duration: h.events('wreck')[wrecks].duration };
}

test.each([1, 3, 5] as const)('%i초를 고르면 플레이어도 AI도 그 시간 동안 조작할 수 없고, 그 안에 한 번 되돌려진다', (seconds) => {
  for (const vehicle of [0, 1]) {
    const h = racing(seconds);
    h.input.throttle = 1;
    const { returned, ended, duration } = crashAndWait(h, vehicle, (elapsed) => {
      // 부딪힌 틱의 조작은 부딪히기 전에 정해진 것이다.
      if (elapsed > 0) expect(h.race.state.vehicles[vehicle].throttle).toBe(0);
    });
    expect(duration).toBe(seconds);
    expect(Math.abs(ended - seconds)).toBeLessThan(0.02);
    expect(Math.abs(returned - seconds * WRECK_SLIDE_SHARE)).toBeLessThan(0.02);
    expect(h.race.state.vehicles[vehicle].throttle).toBeGreaterThan(0);
  }
});

test('리타이어하는 도중에 시간을 바꾸면 그 리타이어는 시작할 때의 시간대로 끝나고, 다음부터 새 시간을 쓴다', () => {
  for (const from of [1, 3, 5] as const) {
    for (const to of [0, 1, 3, 5] as const) {
      // 미끄러지는 동안과 되돌려진 뒤 기다리는 동안.
      for (const at of [0.15, 0.6]) {
        const h = racing(from);
        const { returned, ended } = crashAndWait(h, 0, (elapsed) => {
          if (elapsed >= from * at && h.race.state.wreckSeconds !== to) h.commands.emit('setWreckSeconds', { seconds: to });
        });
        expect(Math.abs(ended - from)).toBeLessThan(0.02);
        expect(Math.abs(returned - from * WRECK_SLIDE_SHARE)).toBeLessThan(0.02);
        if (to > 0) expect(Math.abs(crashAndWait(h, 0).ended - to)).toBeLessThan(0.02);
      }
    }
  }
});

test('리타이어를 끈 설정은 다시 시작하거나 메뉴로 나가도 유지된다', () => {
  const h = racing();
  h.commands.emit('setWreckSeconds', { seconds: 0 });
  const crash = () => {
    steps(h.race, 3);
    launch(h, h.car, 60, 30, 30);
    h.run(1);
    expect(h.events('wreck')).toHaveLength(0);
  };
  h.commands.emit('restart');
  expect(h.race.state.wreckSeconds).toBe(0);
  crash();
  h.commands.emit('exitToMenu');
  expect(h.race.state.wreckSeconds).toBe(0);
  h.commands.emit('start');
  crash();
});

test('리타이어한 차는 다른 차를 막지 않고, 뒤차가 지나갈 때까지 부딪히지 않는다', () => {
  const h = racing();
  launch(h, h.car, 60, 30, 30);
  h.run(0.8);
  expect(h.car.wreckTime).toBeGreaterThan(0);
  // 다시 달리기 직전에 뒤에서 빠르게 다가온다.
  h.run(h.car.wreckTime - 0.2);
  const rival = h.rivals[0];
  launch(h, rival, h.car.progress - 18, 30);
  steps(h.race, 1);
  expect(rival.progress).toBeGreaterThan(h.car.progress + 5);
  expect(h.events('collision').filter((c) => c.other !== null)).toHaveLength(0);
  // 지나간 뒤에는 다시 부딪힌다.
  launch(h, rival, h.car.progress - 12, 30);
  rival.velocity.x += h.car.velocity.x;
  steps(h.race, 1);
  expect(h.events('collision').filter((c) => c.other !== null).length).toBeGreaterThan(0);
});

test.each(['shibuya', 'gwanghwamun'] as const)('%s: 앞차가 리타이어해도 뒤차들이 휘말리지 않는다', (id) => {
  const course = realCourse(id);
  let wrecks = 0;
  let hits = 0;
  for (const seed of [1, 2, 3, 4]) {
    const h = createHarness(course, { seed });
    h.commands.emit('setWreckSeconds', { seconds: WRECK_TIME });
    const { state } = h.race;
    let victim = -1;
    let until = 0;
    const throwAt = [15, 35, 60];
    h.events.on('wreck', ({ vehicle }) => (vehicle === victim ? (until = state.raceTime + 8) : wrecks++));
    h.events.on('collision', ({ vehicle, other, impactSpeed }) => {
      if (state.raceTime < until && other !== null && (vehicle === victim || other === victim) && impactSpeed > 2) hits++;
    });
    h.commands.emit('start');
    while (!state.resultsFinal && state.time < 500) {
      h.race.step();
      // 무리가 모여 있는 동안 선두를 몇 번 벽으로 던진다. 옆차에 부딪히지 않게 앞뒤로 떨어져 있을 때 던진다.
      const leader = state.vehicles.find((car) => car.rank === 1)!;
      const alone = state.vehicles.every((car) => car === leader || leader.progress - car.progress > 7);
      if (state.phase === 'racing' && state.raceTime > throwAt[0] && alone && leader.speed > 10) {
        throwAt.shift();
        victim = leader.index;
        const d = h.track.directionAt(leader.progress);
        leader.velocity = { x: d.x * leader.speed * 0.5 + d.z * 20, y: 0, z: d.z * leader.speed * 0.5 - d.x * 20 };
      }
    }
    expect(h.log.filter((e) => e.type === 'wreck').length).toBeGreaterThanOrEqual(3);
    expect(state.vehicles.every((car) => car.finishTime !== null)).toBe(true);
  }
  console.log(`${id}: 선두 12번 리타이어, 휘말린 리타이어 ${wrecks}, 되돌아온 차와의 충돌 ${hits}`);
  expect(wrecks).toBe(0);
  expect(hits).toBe(0);
}, 60_000);

test('한 번 리타이어하면 정상 운전보다 2~12초 늦는다', () => {
  const course = realCourse('gwanghwamun');
  for (const model of ['creta', 'ioniq5n'] as const) {
    const run = (crashAt: number | null) => {
      const track = new Track(course);
      const driver = createDriver(track, new RacingLine(track), VEHICLE_SPECS[model], AUTOPILOT_SKILL);
      let crashed = crashAt === null;
      const h = createHarness(course, {
        model,
        playerInput: {
          sample(state, vehicle) {
            const car = state.vehicles[vehicle];
            const input = driver.sample(state, vehicle);
            return !crashed && car.progress > crashAt! ? { ...input, throttle: 1, brake: 0 } : input;
          },
        },
      });
      h.events.on('wreck', () => (crashed = true));
      h.commands.emit('setWreckSeconds', { seconds: WRECK_TIME });
      h.commands.emit('start');
      h.race.state.vehicles.length = 1;
      while (h.race.state.phase !== 'finished') h.race.step();
      return { time: h.race.state.vehicles[0].finishTime!, wrecks: h.log.filter((e) => e.type === 'wreck').length };
    };
    const base = run(null);
    const losses = [300, 1100, 1900, 2700].map((s) => {
      const crash = run(s);
      expect(crash.wrecks).toBe(1);
      return crash.time - base.time;
    });
    console.log(`${model}: 리타이어 한 번의 손해 ${losses.map((t) => t.toFixed(1)).join(', ')}초`);
    expect(Math.min(...losses)).toBeGreaterThan(2);
    expect(Math.max(...losses)).toBeLessThan(12);
  }
}, 60_000);
