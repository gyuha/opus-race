import { expect, test } from 'vitest';
import { FIXED_DT, FixedLoop } from './loop';
import { createRng } from './rng';

test('긴 멈춤은 최대 0.1초만 따라잡고, 남은 시간의 비율을 돌려준다', () => {
  let ticks = 0;
  const loop = new FixedLoop(() => ticks++);
  expect(loop.advance(FIXED_DT * 2.5)).toBeCloseTo(0.5);
  expect(ticks).toBe(2);
  loop.advance(10);
  expect(ticks).toBeLessThanOrEqual(2 + 0.1 / FIXED_DT + 1);
});

test('난수 스트림은 이름마다 독립이고 0 이상 1 미만이다', () => {
  const take = (seed: number, stream: string) => {
    const rng = createRng(seed, stream);
    return Array.from({ length: 1000 }, rng);
  };
  expect(take(1, 'a')).toEqual(take(1, 'a'));
  expect(take(1, 'a')).not.toEqual(take(1, 'b'));
  expect(take(1, 'a').every((n) => n >= 0 && n < 1)).toBe(true);
});
