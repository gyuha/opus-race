import { expect, test } from 'vitest';
import { FixedLoop } from '../core/loop';
import { HitStop } from './hitStop';
import { createHarness, randomDriver } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

/** 부딪힌 뒤 seconds 동안 화면이 잃은 시간(초). */
function lost(hitStop: HitStop, seconds = 0.5, fps = 60): number {
  let sum = 0;
  for (let i = 0; i < Math.round(seconds * fps); i++) sum += 1 / fps - hitStop.scale(1 / fps);
  return sum;
}
function lostAfter(impactSpeed: number, fps = 60): number {
  const hitStop = new HitStop();
  hitStop.hit(impactSpeed);
  return lost(hitStop, 0.5, fps);
}

test('작은 접촉에는 걸리지 않고, 셀수록 길고 느리다가 한도에서 멈춘다', () => {
  expect(lostAfter(3.9)).toBe(0);
  expect(lostAfter(4)).toBeCloseTo(0.06 * 0.7, 6);
  expect(lostAfter(9)).toBeGreaterThan(lostAfter(5));
  expect(lostAfter(15)).toBeCloseTo(0.12 * 0.9, 6);
  expect(lostAfter(40)).toBeCloseTo(0.12 * 0.9, 6);
});

test('걸린 동안에도 시간은 앞으로 가고, 끝나면 원래 빠르기로 돌아온다', () => {
  const hitStop = new HitStop();
  hitStop.hit(20);
  expect(hitStop.scale(0.05)).toBeCloseTo(0.005, 6);
  // 남은 0.07초만 늦고 나머지는 그대로다.
  expect(hitStop.scale(0.1)).toBeCloseTo(0.007 + 0.03, 6);
  expect(hitStop.scale(1 / 60)).toBe(1 / 60);
});

test('잃는 시간은 화면 주사율과 무관하다', () => {
  for (const fps of [30, 144, 240]) expect(lostAfter(10, fps)).toBeCloseTo(lostAfter(10), 6);
});

test('벽에 계속 비벼도 1초에 한 번만 걸리고, 그 사이의 wreck은 걸린다', () => {
  const hitStop = new HitStop();
  let sum = 0;
  for (let i = 0; i < 180; i++) {
    hitStop.hit(15);
    sum += 1 / 60 - hitStop.scale(1 / 60);
  }
  expect(sum).toBeCloseTo(3 * 0.12 * 0.9, 6);

  const wrecked = new HitStop();
  wrecked.hit(5);
  lost(wrecked, 0.2);
  wrecked.hit(15);
  expect(lost(wrecked, 0.2)).toBe(0);
  wrecked.hit(15, true);
  expect(lost(wrecked)).toBeCloseTo(0.12 * 0.9, 6);
});

test('같은 틱의 충돌 뒤에 온 wreck은 더해지지 않고 대신한다', () => {
  const hitStop = new HitStop();
  hitStop.hit(9);
  hitStop.hit(15, true);
  expect(lost(hitStop)).toBeCloseTo(0.12 * 0.9, 6);
});

test('히트스톱은 틱의 내용을 바꾸지 않아 기록과 충돌이 그대로다', () => {
  const run = (enabled: boolean) => {
    const { race, commands, events, log } = createHarness(createSyntheticCourse(), { seed: 3, playerInput: randomDriver(3) });
    const hitStop = new HitStop();
    let stops = 0;
    events.on('collision', ({ vehicle, impactSpeed }) => vehicle === 0 && hitStop.hit(impactSpeed));
    events.on('wreck', ({ vehicle, impactSpeed }) => vehicle === 0 && hitStop.hit(impactSpeed, true));
    commands.emit('start');
    let ticks = 0;
    const loop = new FixedLoop(() => {
      if (ticks === 7200) return;
      ticks++;
      race.step();
    });
    let frames = 0;
    for (; ticks < 7200; frames++) {
      const dt = enabled ? hitStop.scale(1 / 60) : 1 / 60;
      if (dt < 1 / 60) stops++;
      loop.advance(dt);
    }
    return { state: structuredClone(race.state), log, stops, frames };
  };
  const off = run(false);
  const on = run(true);
  expect(on.stops).toBeGreaterThan(0);
  expect(on.frames).toBeGreaterThan(off.frames);
  expect(on.state).toEqual(off.state);
  expect(on.log).toEqual(off.log);
}, 30_000);
