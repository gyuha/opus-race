import type { EventSink, EventSource, GameCommands } from '../core/events';
import { NEUTRAL_INPUT, type ControlInput, type InputSource } from '../core/input';
import { clamp } from '../physics/track';

const KEYS = {
  throttle: ['KeyW', 'ArrowUp'],
  brake: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  handbrake: ['Space'],
};
const DRIVING_KEYS = new Set(Object.values(KEYS).flat());
const RESPAWN_KEY = 'KeyR';
const STICK_DEADZONE = 0.12;

/** 키보드·게임패드·터치를 합친 플레이어 입력. 터치는 UI가 touchInput 명령으로 보낸다. R 키는 코스 복귀를 요청한다. */
export function createPlayerInput(commands: EventSource<GameCommands> & EventSink<GameCommands>): InputSource {
  const pressed = new Set<string>();
  addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === RESPAWN_KEY && !event.repeat) commands.emit('respawn');
    if (!DRIVING_KEYS.has(event.code)) return;
    // 메뉴 버튼 등에 초점이 있으면 Space와 방향키를 그쪽에 맡긴다.
    if (event.target instanceof Element && event.target.closest('button, input, select, a')) return;
    event.preventDefault();
    pressed.add(event.code);
  });
  addEventListener('keyup', (event) => pressed.delete(event.code));
  // 창을 벗어나면 keyup이 오지 않는다.
  addEventListener('blur', () => pressed.clear());

  let touch: Readonly<ControlInput> = NEUTRAL_INPUT;
  commands.on('touchInput', (input) => (touch = input));

  return {
    sample: () => mergeInputs([keyboardInput(pressed), gamepadInput(navigator.getGamepads()), touch]),
  };
}

export function keyboardInput(pressed: ReadonlySet<string>): ControlInput {
  const held = (codes: string[]) => (codes.some((code) => pressed.has(code)) ? 1 : 0);
  return {
    throttle: held(KEYS.throttle),
    brake: held(KEYS.brake),
    steer: held(KEYS.left) - held(KEYS.right),
    handbrake: held(KEYS.handbrake) === 1,
  };
}

/** 표준 배치: 왼쪽 스틱·십자키 조향, RT 가속, LT 제동, A 사이드브레이크. */
export function gamepadInput(pads: readonly (Gamepad | null)[]): ControlInput {
  const pad = pads.find((p) => p?.connected && p.mapping === 'standard');
  if (!pad) return NEUTRAL_INPUT;
  const stick = pad.axes[0];
  const magnitude = clamp((Math.abs(stick) - STICK_DEADZONE) / (1 - STICK_DEADZONE), 0, 1);
  return {
    throttle: pad.buttons[7].value,
    brake: pad.buttons[6].value,
    // 스틱은 오른쪽이 양수다. 작은 조작이 섬세하도록 제곱에 가깝게 누른다.
    steer: -Math.sign(stick) * magnitude ** 1.6 + pad.buttons[14].value - pad.buttons[15].value,
    handbrake: pad.buttons[0].pressed,
  };
}

export function mergeInputs(inputs: Readonly<ControlInput>[]): ControlInput {
  return {
    throttle: Math.max(...inputs.map((i) => i.throttle)),
    brake: Math.max(...inputs.map((i) => i.brake)),
    steer: clamp(inputs.reduce((sum, i) => sum + i.steer, 0), -1, 1),
    handbrake: inputs.some((i) => i.handbrake),
  };
}
