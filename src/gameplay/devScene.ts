import type { GameView } from '../core/events';

/**
 * UI가 연결되기 전까지 쓰는 개발용 화면과 조작. 연결하면 파일째 지운다.
 * Enter 시작·재시작, P 일시정지, M 메뉴. 상태는 화면 왼쪽 위에 글자로 보여 준다.
 */
export function createDevUi(game: GameView, root: HTMLElement): () => void {
  const { state, commands } = game;
  addEventListener('keydown', ({ code, repeat }) => {
    if (repeat) return;
    if (code === 'Enter') commands.emit(state.phase === 'menu' ? 'start' : 'restart');
    if (code === 'KeyP') commands.emit('setPaused', { paused: !state.paused });
    if (code === 'KeyM') commands.emit('exitToMenu');
  });
  root.style.cssText = 'position:fixed;left:12px;top:12px;color:#fff;font:14px/1.5 monospace;white-space:pre';
  return () => {
    if (state.loadError !== null) {
      root.textContent = `불러오지 못했습니다. 새로 고침해 주세요.\n${state.loadError}`;
      return;
    }
    if (state.loadProgress < 1) {
      root.textContent = `불러오는 중 ${Math.floor(state.loadProgress * 100)}%`;
      return;
    }
    const me = state.vehicles[state.playerIndex];
    const status = [state.phase, state.paused && '일시정지', me.wrongWay && '역주행', state.resultsFinal && '결과 확정'];
    const order = [...state.vehicles].sort((a, b) => a.rank - b.rank);
    root.textContent = [
      `Enter 시작/재시작 · P 일시정지 · M 메뉴 · R 복귀    ${status.filter(Boolean).join(' ')}`,
      `${state.raceTime.toFixed(1)}초  랩 ${me.lap}/${state.totalLaps}  ${(me.speed * 3.6).toFixed(0)}km/h  최고 랩 ${me.bestLap?.toFixed(2) ?? '-'}`,
      ...order.map(
        (car) => `${car.rank} ${car === me ? '나' : `AI${car.index}`} ${car.model} ${car.finishTime?.toFixed(2) ?? `${car.progress.toFixed(0)}m`}`,
      ),
    ].join('\n');
  };
}
