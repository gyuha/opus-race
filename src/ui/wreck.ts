import type { GameView } from '../core/events';
import { DEFAULT_WRECK_SECONDS, WRECK_SECONDS, type WreckSeconds } from '../core/race';
import { t } from './i18n';

/** 브라우저를 다시 열어도 남는 저장 키. */
const SETTINGS_KEY = 'opus-race:wreck';

/** 벽에 부딪혀 앞이 튄 차. 선택 줄과 주행 중 리타이어 표시가 함께 쓴다. */
export const WRECK_ICON = `<svg class="wreck-icon" viewBox="0 0 32 24" width="32" height="24" aria-hidden="true" fill="currentColor">
  <path d="M28 2h3v20h-3z"/>
  <path d="m23 3 1 4 4-1-3 4 3 3-4 .5 1 4.500-3-3-2 3v-5l-3-2 4-1z"/>
  <path d="M1 17v-4l3-1 3-5h7l4 5 2 1v4h-2.6a2.6 2.6 0 0 0-5 0H9.600a2.6 2.6 0 0 0-5 0zM7.500 12h8L13 9H9.300z" fill-rule="evenodd"/>
  <circle cx="7.100" cy="17.500" r="2"/><circle cx="14.900" cy="17.500" r="2"/>
</svg>`;

/** 저장한 설정을 게임에 보낸다. 저장소를 못 쓰거나 값이 네 가지가 아니면 기본값이다. */
export function restoreWreck({ commands }: GameView): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(SETTINGS_KEY);
  } catch {
    // 저장소를 못 쓰면 기본값을 쓴다.
  }
  commands.emit('setWreckSeconds', { seconds: WRECK_SECONDS.find((s) => String(s) === saved) ?? DEFAULT_WRECK_SECONDS });
}

/** 리타이어 시간 선택. 메뉴와 일시정지 화면이 name만 달리해 함께 쓰므로 매 프레임 상태를 맞춘다. */
export function wreckChoice({ state, commands }: GameView, name: string): { element: HTMLElement; update: () => void } {
  const element = document.createElement('div');
  element.className = 'wreck-choice';
  element.setAttribute('role', 'radiogroup');
  const title = t('리타이어', 'リタイア', 'Wreck');
  element.setAttribute('aria-label', title);
  element.innerHTML = `<b aria-hidden="true">${WRECK_ICON}${title}</b>${WRECK_SECONDS.map(
    (s) => `<label><input type="radio" name="${name}" value="${s}"><span>${s ? t(`${s}초`, `${s}秒`, `${s}s`) : t('끔', 'オフ', 'Off')}</span></label>`,
  ).join('')}`;
  const update = () => {
    const input = element.querySelector<HTMLInputElement>(`input[value="${state.wreckSeconds}"]`)!;
    if (!input.checked) input.checked = true;
  };
  element.addEventListener('change', (event) => {
    const seconds = Number((event.target as HTMLInputElement).value) as WreckSeconds;
    commands.emit('setWreckSeconds', { seconds });
    try {
      localStorage.setItem(SETTINGS_KEY, String(seconds));
    } catch {
      // 저장소를 못 쓰면 이 페이지에서만 유지한다.
    }
  });
  update();
  return { element, update };
}
