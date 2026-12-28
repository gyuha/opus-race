import type { AudioControl, GameView } from '../core/events';
import '../styles/race.css';
import { createHud } from './hud';
import { t } from './i18n';
import { createMenu } from './menu';
import { createPanels } from './panels';
import { restoreWreck } from './wreck';

export { chooseCourse } from './chooser';

/** 화면을 붙이고, 매 프레임 부를 갱신 함수를 돌려준다. 로딩 중에도 매 프레임 불린다. */
export function createUi(game: GameView, root: HTMLElement, audio: AudioControl): () => void {
  const { state } = game;
  const loading = root.querySelector<HTMLElement>('[data-screen="loading"]')!;
  const bar = loading.querySelector<HTMLElement>('[role="progressbar"]')!;
  const fill = bar.querySelector<HTMLElement>('i')!;
  const percent = loading.querySelector<HTMLElement>('.loading-percent')!;
  root.querySelector('[data-screen="course"]')?.remove();
  /** index.html이 주소를 보고 정한다. 아래 첫 갱신부터는 이 함수가 로딩 화면을 여닫는다. */
  const direct = document.documentElement.dataset.entry === 'direct';
  restoreWreck(game);
  const updateMenu = createMenu(game, root, audio, direct);
  const updateHud = createHud(game, root, audio);
  const updatePanels = createPanels(game, root, audio);
  bindKeys(game, root, audio);
  let shown = -1;
  let covered = false;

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
      const loaded = state.loadProgress === 1;
      // 로딩 화면은 바로 들어온 장면이거나 다 읽기 전에 출발을 눌렀을 때만 덮고, 한 번 덮으면 출발할 때까지 남는다.
      covered = state.phase === 'menu' && ((direct && !loaded) || (state.startPending && (!loaded || covered)));
      loading.classList.toggle('done', !covered);
      // 덮을 일이 생길 때까지는 대기 화면 모습 그대로 걷혀야 코스 그림이 비치지 않는다.
      if (covered) delete document.documentElement.dataset.entry;
    }
    updateMenu(covered);
    updateHud();
    updatePanels();
    // 숨겨진 화면의 버튼에 초점이 남으면 Space와 방향키가 주행에 쓰이지 않는다.
    if (document.activeElement?.closest('[data-screen][hidden]')) (document.activeElement as HTMLElement).blur();
  };
}

/** P·Esc 일시정지, M 음소거, 결과 화면의 Enter 다시 시작. R은 playerInput이 처리한다. */
function bindKeys({ state, commands }: GameView, root: HTMLElement, audio: AudioControl): void {
  addEventListener('keydown', (event) => {
    const { code, repeat, target } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const enter = code === 'Enter' || code === 'NumpadEnter';
    // 핸드브레이크(Space)를 누른 채 완주하는 일이 흔하다. 결과표가 보이기 전에는 재시작시키지 않는다.
    if ((enter || code === 'Space') && state.phase === 'finished' && root.querySelector('.result[data-wait]')) {
      event.preventDefault();
      return;
    }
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
  delete document.documentElement.dataset.entry;
  root.querySelector('[data-screen="course"]')?.remove();
  loading.querySelector<HTMLElement>('.loading-run')!.hidden = true;
  error.querySelector('.loading-detail')!.textContent = `${t('자세한 정보', '詳細', 'Details')}: ${message}`;
  error.hidden = false;
  // 열린 대화상자가 있으면 그 밖의 버튼은 초점을 받지 못한다.
  for (const dialog of root.querySelectorAll('dialog[open]')) (dialog as HTMLDialogElement).close();
  error.querySelector('button')!.focus();
}
