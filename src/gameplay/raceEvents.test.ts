import { expect, test } from 'vitest';
import type { GameEvents } from '../core/events';
import { createHarness, randomDriver, steps } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();

/** 이벤트를 받은 순간의 상태와 함께 기록한다. HUD와 소리는 이벤트를 받는 자리에서 상태를 읽는다. */
function record(h: ReturnType<typeof createHarness>) {
  const { state } = h.race;
  const seen: { [K in keyof GameEvents]?: { payload: GameEvents[K]; time: number; phase: string }[] } = {};
  const listen = <K extends keyof GameEvents>(type: K, check?: (payload: GameEvents[K]) => void) =>
    h.events.on(type, (payload) => {
      (seen[type] ??= [] as never).push({ payload, time: state.time, phase: state.phase } as never);
      check?.(payload);
    });
  return { seen, listen };
}

test('출발부터 결과 확정까지 이벤트가 상태와 맞게, 한 번씩, 제때 온다', () => {
  const h = createHarness(course, { seed: 3 });
  const { state } = h.race;
  const { seen, listen } = record(h);
  listen('countdown');
  listen('phase');
  listen('lap', ({ vehicle, lap, lapTime }) => {
    expect(state.vehicles[vehicle].lapTimes).toHaveLength(lap);
    expect(state.vehicles[vehicle].lapTimes[lap - 1]).toBe(lapTime);
  });
  listen('finish', ({ vehicle, rank, time }) => {
    expect(state.vehicles[vehicle]).toMatchObject({ rank, finishTime: time });
    expect(state.resultsFinal).toBe(false);
  });

  h.commands.emit('start');
  while (!state.resultsFinal && state.time < 400) h.race.step();

  expect(seen.countdown!.map((e) => [e.payload.count, Math.round(e.time * 1000), e.phase])).toEqual([
    [3, 0, 'countdown'], [2, 1000, 'countdown'], [1, 2000, 'countdown'], [0, 3000, 'racing'],
  ]);
  expect(seen.finish!.map((e) => e.payload.rank)).toEqual([1, 2, 3, 4, 5, 6]);
  for (const car of state.vehicles) {
    const laps = seen.lap!.filter((e) => e.payload.vehicle === car.index).map((e) => e.payload.lap);
    expect(laps).toEqual([1, 2]);
  }
  const mine = seen.finish!.find((e) => e.payload.vehicle === state.playerIndex)!;
  expect(seen.phase!.at(-1)).toMatchObject({ payload: { phase: 'finished' }, time: mine.time });
}, 30_000);

test('충돌 이벤트는 부딪힌 차 둘레에서, 긁는 정도보다 셀 때만 온다', () => {
  const h = createHarness(course, { seed: 5, playerInput: randomDriver(5) });
  const { state } = h.race;
  const { seen, listen } = record(h);
  listen('collision', ({ vehicle, other, impactSpeed, position }) => {
    for (const index of other === null ? [vehicle] : [vehicle, other]) {
      const p = state.vehicles[index].position;
      expect(Math.hypot(p.x - position.x, p.z - position.z)).toBeLessThan(3);
    }
    expect(impactSpeed).toBeGreaterThan(1);
    if (other !== null) expect(vehicle).toBeLessThan(other);
  });
  h.commands.emit('start');
  steps(h.race, 90);
  const hits = seen.collision!;
  expect(hits.some((e) => e.payload.other === null && e.payload.vehicle === 0)).toBe(true);
  expect(hits.some((e) => e.payload.other !== null)).toBe(true);
}, 30_000);
