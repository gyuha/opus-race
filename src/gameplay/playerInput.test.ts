import { afterEach, expect, test, vi } from 'vitest';
import { NEUTRAL_INPUT, type InputSource } from '../core/input';
import { createPlayerInput, gamepadInput, keyboardInput, mergeInputs } from './playerInput';
import { createHarness, steps } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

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

/** 브라우저 이벤트를 흉내 내, 실제 플레이어 입력을 연결한 레이스를 만든다. */
function connected() {
  const listeners = new Map<string, ((event: unknown) => void)[]>();
  vi.stubGlobal('addEventListener', (type: string, listener: (event: unknown) => void) => {
    listeners.set(type, [...(listeners.get(type) ?? []), listener]);
  });
  class FakeElement {
    private readonly tag: string;
    constructor(tag: string) {
      this.tag = tag;
    }
    closest(selector: string) {
      return selector.split(', ').includes(this.tag) ? this : null;
    }
  }
  vi.stubGlobal('Element', FakeElement);
  let pads: unknown[] = [];
  vi.stubGlobal('navigator', { getGamepads: () => pads });
  const key = (type: 'keydown' | 'keyup', code: string, focus?: string) =>
    listeners.get(type)!.forEach((listener) =>
      listener({ code, target: focus ? new FakeElement(focus) : null, preventDefault: () => {} }),
    );

  let input: InputSource;
  const h = createHarness(createSyntheticCourse(), { playerInput: { sample: (...args) => input.sample(...args) } });
  input = createPlayerInput(h.commands);
  const { state } = h.race;
  return {
    ...h,
    state,
    car: state.vehicles[0],
    key,
    sample: () => input.sample(state, 0),
    touch: (value: object) => h.commands.emit('touchInput', { ...NEUTRAL_INPUT, ...value }),
    pad: (steer: number, gas: number) => {
      const buttons = Array.from({ length: 16 }, (_, i) => ({ value: i === 7 ? gas : 0, pressed: false }));
      pads = [{ connected: true, mapping: 'standard', axes: [steer], buttons }];
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

test('터치 입력이 실제로 차를 가속하고 꺾고 세운다', () => {
  const h = connected();
  h.commands.emit('start');
  steps(h.race, 3);
  h.touch({ throttle: 1 });
  steps(h.race, 2);
  expect(h.car.speed).toBeGreaterThan(8);
  h.touch({ throttle: 1, steer: 1 });
  steps(h.race, 0.3);
  expect(h.car.yawRate).toBeGreaterThan(0.05);
  const fast = h.car.speed;
  h.touch({ brake: 1 });
  steps(h.race, 0.5);
  expect(h.car.speed).toBeLessThan(fast - 3);
});

test('키보드·게임패드·터치를 함께 쓰면 센 쪽을 따르고 조향은 더한다', () => {
  const h = connected();
  h.key('keydown', 'KeyW');
  h.touch({ throttle: 0.3, brake: 0.4, steer: 0.5 });
  h.pad(1, 0.6);
  expect(h.sample()).toEqual({ throttle: 1, brake: 0.4, steer: -0.5, handbrake: false });
  h.key('keyup', 'KeyW');
  expect(h.sample().throttle).toBe(0.6);
  h.pad(0, 0);
  expect(h.sample()).toMatchObject({ throttle: 0.3, steer: 0.5 });
  h.key('keydown', 'KeyD');
  expect(h.sample().steer).toBe(-0.5);
});

test('일시정지, 재시작, 메뉴 복귀 뒤에는 눌려 있던 터치 입력이 남지 않는다', () => {
  const h = connected();
  h.commands.emit('start');
  steps(h.race, 3.5);
  const leaving = {
    일시정지: () => {
      h.commands.emit('setPaused', { paused: true });
      h.commands.emit('setPaused', { paused: false });
    },
    재시작: () => h.commands.emit('restart'),
    '메뉴 복귀': () => {
      h.commands.emit('exitToMenu');
      h.commands.emit('start');
    },
  };
  for (const [name, leave] of Object.entries(leaving)) {
    h.touch({ throttle: 1, steer: -1, handbrake: true });
    expect(h.sample().throttle, name).toBe(1);
    leave();
    expect(h.sample(), name).toEqual(NEUTRAL_INPUT);
  }
  steps(h.race, 5);
  expect(h.state.phase).toBe('racing');
  expect(h.car.speed).toBe(0);
});

test('버튼에 초점이 남아 있어도 운전 키가 듣고, 그 요소가 쓰는 키는 맡긴다', () => {
  const h = connected();
  h.key('keydown', 'KeyW', 'button');
  h.key('keydown', 'ArrowLeft', 'button');
  h.key('keydown', 'Space', 'button');
  h.key('keydown', 'ArrowDown', 'input');
  expect(h.sample()).toEqual({ throttle: 1, brake: 0, steer: 1, handbrake: false });
});
