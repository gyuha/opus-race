import type { GameView } from '../core/events';
import { createMenu } from './menu';

/** 화면을 붙이고, 매 프레임 부를 갱신 함수를 돌려준다. 로딩 중에도 매 프레임 불린다. */
export function createUi(game: GameView, root: HTMLElement): () => void {
  const { state } = game;
  const loading = root.querySelector<HTMLElement>('[data-screen="loading"]')!;
  const bar = loading.querySelector<HTMLElement>('[role="progressbar"]')!;
  const fill = bar.querySelector<HTMLElement>('i')!;
  const percent = loading.querySelector<HTMLElement>('.loading-percent')!;
  const updateMenu = createMenu(game, root);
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
  };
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
  error.querySelector('button')!.focus();
}
