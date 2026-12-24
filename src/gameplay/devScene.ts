import type { GameView } from '../core/events';

/**
 * HUD와 결과 화면이 생기기 전까지 쓰는 레이스 중 개발용 화면과 조작. 연결하면 파일째 지운다.
 * Enter 재시작, P 일시정지, M 메뉴. 상태는 화면 왼쪽 위에 글자로 보여 준다.
 */
export function createDevUi(game: GameView, root: HTMLElement): () => void {
  const { state, commands } = game;
  const panel = document.createElement('div');
  panel.style.cssText =
    'position:fixed;left:12px;top:12px;color:#fff;font:14px/1.5 monospace;white-space:pre;pointer-events:none';
  panel.hidden = true;
  root.append(panel);
  addEventListener('keydown', ({ code, repeat }) => {
    // 화면에 레이스가 나온 뒤부터 받는다. 메뉴가 출발시킨 Enter를 이어받아 다시 시작하지 않게 한다.
    if (repeat || panel.hidden) return;
    if (code === 'Enter') commands.emit('restart');
    if (code === 'KeyP') commands.emit('setPaused', { paused: !state.paused });
    if (code === 'KeyM') commands.emit('exitToMenu');
  });
  return () => {
    panel.hidden = state.phase === 'menu';
    if (panel.hidden) return;
    const me = state.vehicles[state.playerIndex];
    const status = [state.phase, state.paused && '일시정지', me.wrongWay && '역주행', state.resultsFinal && '결과 확정'];
    const order = [...state.vehicles].sort((a, b) => a.rank - b.rank);
    panel.textContent = [
      `Enter 재시작 · P 일시정지 · M 메뉴 · R 복귀    ${status.filter(Boolean).join(' ')}`,
      `${state.raceTime.toFixed(1)}초  랩 ${me.lap}/${state.totalLaps}  ${(me.speed * 3.6).toFixed(0)}km/h  최고 랩 ${me.bestLap?.toFixed(2) ?? '-'}`,
      ...order.map(
        (car) => `${car.rank} ${car === me ? '나' : `AI${car.index}`} ${car.model} ${car.finishTime?.toFixed(2) ?? `${car.progress.toFixed(0)}m`}`,
      ),
    ].join('\n');
  };
}
