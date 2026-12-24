import type { EventSink, GameCommands } from '../core/events';

const MARKUP = `
  <div class="touch-steer">
    <button type="button" data-touch="left" aria-label="왼쪽">◀</button>
    <button type="button" data-touch="right" aria-label="오른쪽">▶</button>
  </div>
  <div class="touch-pedals">
    <button type="button" data-touch="respawn">복귀</button>
    <button type="button" data-touch="handbrake">핸드<br>브레이크</button>
    <button type="button" data-touch="brake">제동</button>
    <button type="button" data-touch="throttle">가속</button>
  </div>
`;

/** 화면 버튼. 여러 손가락을 함께 받고, 누른 채 옆 버튼으로 밀 수 있다. */
export function createTouch(commands: EventSink<GameCommands>, parent: HTMLElement) {
  const layer = document.createElement('div');
  layer.className = 'touch';
  layer.innerHTML = MARKUP;
  parent.append(layer);
  /** 손가락 → 지금 누르고 있는 버튼. */
  const fingers = new Map<number, HTMLElement | null>();
  let sent = '';

  const buttonAt = ({ clientX, clientY }: PointerEvent) =>
    document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-touch]') ?? null;

  function send(): void {
    const down = new Set([...fingers.values()].map((button) => button?.dataset.touch));
    for (const button of layer.querySelectorAll<HTMLElement>('[data-touch]')) {
      button.classList.toggle('down', down.has(button.dataset.touch));
    }
    const input = {
      throttle: down.has('throttle') ? 1 : 0,
      brake: down.has('brake') ? 1 : 0,
      steer: (down.has('left') ? 1 : 0) - (down.has('right') ? 1 : 0),
      handbrake: down.has('handbrake'),
    };
    const key = JSON.stringify(input);
    if (key === sent) return;
    sent = key;
    commands.emit('touchInput', input);
  }
  function release(): void {
    if (fingers.size === 0) return;
    fingers.clear();
    send();
  }

  layer.addEventListener('pointerdown', (event) => {
    const button = buttonAt(event);
    if (!button) return;
    event.preventDefault();
    if (button.dataset.touch === 'respawn') return commands.emit('respawn');
    fingers.set(event.pointerId, button);
    send();
  });
  // 터치는 처음 누른 버튼이 pointer를 붙잡으므로 지금 위치를 다시 찾는다.
  layer.addEventListener('pointermove', (event) => {
    if (!fingers.has(event.pointerId)) return;
    const button = buttonAt(event);
    fingers.set(event.pointerId, button?.dataset.touch === 'respawn' ? null : button);
    send();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    addEventListener(type, (event) => {
      if (fingers.delete(event.pointerId)) send();
    });
  }
  addEventListener('blur', release);
  // 길게 누르기 메뉴
  layer.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    update: (visible: boolean) => {
      if (!visible) release();
    },
  };
}
