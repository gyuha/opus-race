import { expect, test } from 'vitest';
import { NEUTRAL_INPUT } from '../core/input';
import { gamepadInput, keyboardInput, mergeInputs } from './playerInput';

test('WASD와 방향키가 같은 조작이고 왼쪽이 양수다', () => {
  for (const keys of [['KeyW', 'KeyA'], ['ArrowUp', 'ArrowLeft']]) {
    expect(keyboardInput(new Set(keys))).toEqual({ throttle: 1, brake: 0, steer: 1, handbrake: false });
  }
  expect(keyboardInput(new Set(['KeyS', 'KeyD', 'Space']))).toEqual({ throttle: 0, brake: 1, steer: -1, handbrake: true });
  expect(keyboardInput(new Set(['KeyA', 'KeyD'])).steer).toBe(0);
});

test('게임패드 스틱은 왼쪽이 양수로 바뀌고 작은 흔들림은 무시한다', () => {
  const pad = (axis: number) =>
    ({
      connected: true,
      mapping: 'standard',
      axes: [axis],
      buttons: Array.from({ length: 16 }, (_, i) => ({ value: i === 7 ? 0.6 : 0, pressed: i === 0 })),
    }) as unknown as Gamepad;
  expect(gamepadInput([null, pad(-1)])).toEqual({ throttle: 0.6, brake: 0, steer: 1, handbrake: true });
  expect(gamepadInput([pad(0.05)]).steer).toBeCloseTo(0);
  expect(gamepadInput([null])).toEqual(NEUTRAL_INPUT);
});

test('여러 장치를 합쳐도 범위를 넘지 않는다', () => {
  const left = { ...NEUTRAL_INPUT, steer: 1, throttle: 0.4 };
  expect(mergeInputs([left, left, { ...NEUTRAL_INPUT, throttle: 1 }])).toEqual({ ...left, throttle: 1 });
});
