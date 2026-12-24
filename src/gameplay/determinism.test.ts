import { expect, test } from 'vitest';
import { FIXED_DT, FixedLoop } from '../core/loop';
import { createRng } from '../core/rng';
import { createHarness, randomDriver } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();
/** 카운트다운 3초와 주행 37초. */
const TICKS = 4800;

/** 플레이어는 난수로 마구 몰고 AI 5대가 함께 달린다. */
function run(seed: number, drive: (loop: FixedLoop, ticks: () => number) => void) {
  const { race, commands, log } = createHarness(course, { seed, playerInput: randomDriver(seed) });
  commands.emit('start');
  let ticks = 0;
  const loop = new FixedLoop(() => {
    if (ticks === TICKS) return;
    ticks++;
    race.step();
  });
  drive(loop, () => ticks);
  expect(ticks).toBe(TICKS);
  return { state: race.state, log };
}

const atOnce = (loop: FixedLoop) => loop.runTo(TICKS * FIXED_DT);

/** 프레임 시간이 들쭉날쭉한 실제 화면 갱신을 흉내 낸다. */
const jittery = (loop: FixedLoop, ticks: () => number) => {
  const frame = createRng(99, 'frame');
  while (ticks() < TICKS) loop.advance(0.002 + frame() * 0.05);
};

test('같은 시드로 두 번 실행하면 6대의 상태와 이벤트가 완전히 같다', () => {
  const first = run(7, atOnce);
  expect(first.log.some((e) => e.type === 'collision')).toBe(true);
  expect(run(7, atOnce)).toEqual(first);
});

test('프레임 시간이 달라도 같은 틱의 상태는 완전히 같다', () => {
  expect(run(7, jittery)).toEqual(run(7, atOnce));
});

test('시드가 다르면 상태가 다르다', () => {
  expect(run(8, atOnce)).not.toEqual(run(7, atOnce));
});
