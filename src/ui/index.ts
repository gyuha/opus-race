import type { AudioControl, GameView } from '../core/events';
import '../styles/race.css';
import { createHud } from './hud';
import { createMenu } from './menu';
import { createPanels } from './panels';

/** 화면을 붙이고, 매 프레임 부를 갱신 함수를 돌려준다. 로딩 중에도 매 프레임 불린다. */
export function createUi(game: GameView, root: HTMLElement, audio: AudioControl): () => void {
  const { state } = game;
  const loading = root.querySelector<HTMLElement>('[data-screen="loading"]')!;
  const bar = loading.querySelector<HTMLElement>('[role="progressbar"]')!;
  const fill = bar.querySelector<HTMLElement>('i')!;
  const percent = loading.querySelector<HTMLElement>('.loading-percent')!;
  const updateMenu = createMenu(game, root, audio);
  const updateHud = createHud(game, root, audio);
  const updatePanels = createPanels(game, root, audio);
  bindKeys(game, audio);
  let shown = -1;

  return () => {
    if (state.loadError !== null) {
      showLoadError(root, state.loadError);
    } else {
      const value = Math.floor(state.loadProgress * 100);
      if (value !== shown) {
        shown = value;
        fill.style.transform = `scaleX(${state.loadProgress})`;
        percent.textContent = `${value}%`;
        bar.setAttribute('aria-valuenow', String(value));
      }
      loading.classList.toggle('done', state.loadProgress === 1);
    }
    updateMenu();
    updateHud();
    updatePanels();
    // 숨겨진 화면의 버튼에 초점이 남으면 Space와 방향키가 주행에 쓰이지 않는다.
    if (document.activeElement?.closest('[data-screen][hidden]')) (document.activeElement as HTMLElement).blur();
  };
}

/** P·Esc 일시정지, M 음소거, 결과 화면의 Enter 다시 시작. R은 playerInput이 처리한다. */
function bindKeys({ state, commands }: GameView, audio: AudioControl): void {
  addEventListener('keydown', (event) => {
    const { code, repeat, target } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const enter = code === 'Enter' || code === 'NumpadEnter';
    // 주행 중 누르고 있던 키의 반복 입력이 새로 열린 화면의 버튼을 누르지 않게 한다.
    if (repeat) {
      if ((enter || code === 'Space') && (state.paused || state.phase === 'finished')) event.preventDefault();
      return;
    }
    if (code === 'KeyM') audio.setMuted(!audio.muted);
    if ((code === 'KeyP' || code === 'Escape') && (state.phase === 'countdown' || state.phase === 'racing')) {
      event.preventDefault();
      commands.emit('setPaused', { paused: !state.paused });
    }
    if (enter && state.phase === 'finished' && !(target instanceof Element && target.closest('[data-do="exit"]'))) {
      event.preventDefault();
      commands.emit('restart');
    }
  });
}

/** 게임 상태가 생기기 전(코스 데이터 실패 등)에 로딩 화면을 오류 상태로 바꾼다. */
export function showLoadError(root: HTMLElement, message: string): void {
  const loading = root.querySelector<HTMLElement>('[data-screen="loading"]')!;
  const error = loading.querySelector<HTMLElement>('.loading-error')!;
  // 매 프레임 불리므로 처음 한 번만 바꾼다.
  if (!error.hidden) return;
  loading.classList.remove('done');
  loading.querySelector<HTMLElement>('.loading-run')!.hidden = true;
  error.querySelector('.loading-detail')!.textContent = `자세한 정보: ${message}`;
  error.hidden = false;
  // 열린 대화상자가 있으면 그 밖의 버튼은 초점을 받지 못한다.
  for (const dialog of root.querySelectorAll('dialog[open]')) (dialog as HTMLDialogElement).close();
  error.querySelector('button')!.focus();
}
