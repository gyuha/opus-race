import type { AudioControl } from '../core/events';
import { t } from './i18n';

const ICON = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>
  <path class="off" d="m16 9 6 6m0-6-6 6"/>
</svg>`;

/** 음소거 버튼. M 키로도 바뀌므로 매 프레임 상태를 맞춘다. */
export function soundButton(audio: AudioControl): { element: HTMLButtonElement; update: () => void } {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'sound';
  element.innerHTML = ICON;
  element.setAttribute('aria-label', t('음소거', 'ミュート', 'Mute'));
  element.addEventListener('click', () => {
    audio.setMuted(!audio.muted);
    update();
  });
  const update = () => {
    const pressed = String(audio.muted);
    if (element.getAttribute('aria-pressed') !== pressed) element.setAttribute('aria-pressed', pressed);
  };
  update();
  return { element, update };
}
