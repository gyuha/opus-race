/**
 * 소리의 수명 관리. 브라우저 정책 때문에 첫 클릭이나 키 입력 뒤에 소리를 낸다.
 * 모든 소리는 합성하며 내려받는 파일이 없다.
 */
import type { AudioControl, GameView } from '../core/events';
import { createSoundscape, prepareSamples } from './soundscape';

export function createAudio(game: GameView): AudioControl & { update(): void } {
  const { state, events } = game;
  let muted = false;
  let volume = 0.8;
  let context: AudioContext | null = null;
  let scape: ReturnType<typeof createSoundscape> | null = null;

  // 첫 입력에서 화면이 멈추지 않도록 오래 걸리는 준비를 로딩 중에 해 둔다.
  const prepare = () => {
    if (!prepareSamples()) setTimeout(prepare);
  };
  setTimeout(prepare);
  // 페이지의 첫 AudioContext는 출력 장치를 여느라 0.2~0.5초 동안 멈춘다. 장치 없이 만들면 바로 끝나고,
  // setSinkId는 장치를 뒤에서 연다. 지원하지 않는 브라우저에서는 첫 입력 때 만든다.
  if ('setSinkId' in AudioContext.prototype) {
    context = new AudioContext({ sinkId: { type: 'none' } } as AudioContextOptions);
    const silent = context as AudioContext & { setSinkId(id: string): Promise<void> };
    // 장치를 붙이지 못하면 버리고 보통의 context를 쓴다. 입력이 이미 있었으면 바로 만들 수 있다.
    silent.setSinkId('').catch(() => {
      void silent.close();
      context = null;
      scape = null;
      if (navigator.userActivation.hasBeenActive) start();
    });
  }

  // 음량 눈금이 귀에 고르게 들리도록 제곱한다.
  const apply = () => scape?.setLevel(muted ? 0 : volume * volume);
  // resume()은 비동기라 첫 입력이 곧 출발이면 '3' 신호 때 아직 running이 아니다. 예약해 두면 곧 울린다.
  const cues = () => (document.hidden ? null : scape);

  function start(): void {
    context ??= new AudioContext();
    if (!scape) {
      scape = createSoundscape(context, game.course);
      apply();
    }
    if (context.state !== 'running' && !document.hidden) void context.resume();
  }
  const unlock = () => {
    // Esc처럼 사용자 동작으로 치지 않는 입력에서 만들면 브라우저가 경고한다.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    start();
  };
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(type, unlock, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (scape && context) void (document.hidden ? context.suspend() : context.resume());
  });

  events.on('phase', ({ phase }) => {
    if (phase === 'menu' || phase === 'countdown') scape?.stopShots();
  });
  events.on('countdown', ({ count }) => cues()?.countdown(count));
  events.on('collision', (collision) => cues()?.collision(state, collision));
  events.on('lap', ({ vehicle, lap }) => {
    // 마지막 랩은 완주 신호가 대신한다.
    if (vehicle === state.playerIndex && lap < state.totalLaps) cues()?.lap();
  });
  events.on('finish', ({ vehicle }) => {
    if (vehicle === state.playerIndex) cues()?.finish();
  });
  events.on('respawn', ({ vehicle }) => {
    if (vehicle === state.playerIndex) cues()?.respawn();
  });

  return {
    get muted() {
      return muted;
    },
    get volume() {
      return volume;
    },
    setMuted(value) {
      muted = value;
      apply();
    },
    setVolume(value) {
      volume = Math.min(1, Math.max(0, value));
      apply();
    },
    update() {
      if (context?.state === 'running') scape?.frame(state);
    },
  };
}
