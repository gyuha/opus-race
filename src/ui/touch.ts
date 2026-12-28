import type { EventSink, GameCommands } from '../core/events';
import { t } from './i18n';

const MARKUP = `
  <div class="touch-steer">
    <button type="button" data-touch="left" aria-label="${t('왼쪽', '左', 'Left')}">◀</button>
    <button type="button" data-touch="right" aria-label="${t('오른쪽', '右', 'Right')}">▶</button>
  </div>
  <div class="touch-pedals">
    <button type="button" data-touch="respawn">${t('복귀', '復帰', 'Reset')}</button>
    <button type="button" data-touch="handbrake">${t('핸드<br>브레이크', 'ハンド<br>ブレーキ', 'Hand<br>brake')}</button>
    <button type="button" data-touch="brake">${t('제동', 'ブレーキ', 'Brake')}</button>
    <button type="button" data-touch="throttle">${t('가속', 'アクセル', 'Gas')}</button>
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
