/**
 * 소리의 수명 관리. 브라우저 정책 때문에 첫 클릭이나 키 입력 뒤에 소리를 낸다.
 * 모든 소리는 합성하며 내려받는 파일이 없다. 음악은 코스를 고르기 전부터 나고,
 * 나머지 소리는 attach로 게임을 받은 뒤에 붙는다.
 */
import type { AudioControl, GameView } from '../core/events';
import { createOutput } from './output';
import { createSoundscape, prepareSamples } from './soundscape';

/** 페이지를 다시 열어도(코스 다시 고르기) 음소거와 음량이 남게 하는 저장 키. */
const SETTINGS_KEY = 'opus-race:sound';

/** 저장소를 못 쓰거나 값이 깨졌으면 기본값을 쓴다. */
function loadSettings(): { muted: boolean; volume: number } {
  try {
    const { muted, volume } = JSON.parse(sessionStorage.getItem(SETTINGS_KEY) ?? '{}');
    return { muted: muted === true, volume: typeof volume === 'number' ? Math.min(1, Math.max(0, volume)) : 0.8 };
  } catch {
    return { muted: false, volume: 0.8 };
  }
}

export function createAudio(): AudioControl & { update(): void; attach(game: GameView): void } {
  let game: GameView | null = null;
  let { muted, volume } = loadSettings();
  let context: AudioContext | null = null;
  let output: ReturnType<typeof createOutput> | null = null;
  let scape: ReturnType<typeof createSoundscape> | null = null;
  let prepared = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  // 페이지의 첫 AudioContext는 출력 장치를 여느라 0.2~0.5초 동안 멈춘다. 장치 없이 만들면 바로 끝나고,
  // setSinkId는 장치를 뒤에서 연다. 지원하지 않는 브라우저에서는 첫 입력 때 만든다.
  if ('setSinkId' in AudioContext.prototype) {
    context = new AudioContext({ sinkId: { type: 'none' } } as AudioContextOptions);
    const silent = context as AudioContext & { setSinkId(id: string): Promise<void> };
    // 장치를 붙이지 못하면 버리고 보통의 context를 쓴다. 입력이 이미 있었으면 바로 만들 수 있다.
    silent.setSinkId('').catch(() => {
      void silent.close();
      clearInterval(timer);
      context = null;
      output = null;
      scape = null;
      if (navigator.userActivation.hasBeenActive) start();
    });
  }

  // 음량 눈금이 귀에 고르게 들리도록 제곱한다.
  const apply = () => output?.setLevel(muted ? 0 : volume * volume);
  const change = () => {
    apply();
    try {
      sessionStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted, volume }));
    } catch {
      // 저장소를 못 쓰면 이 페이지에서만 유지한다.
    }
  };
  // resume()은 비동기라 첫 입력이 곧 출발이면 '3' 신호 때 아직 running이 아니다. 예약해 두면 곧 울린다.
  const cues = () => (document.hidden ? null : scape);

  const song = () => (game && (game.state.phase === 'countdown' || game.state.phase === 'racing') ? 'race' : 'menu');
  /** 출력과 게임과 음원이 모두 준비되면 게임 소리를 붙인다. */
  function build(): void {
    if (!scape && output && game && prepared) scape = createSoundscape(context!, game.course, game.courseId, output);
  }
  function start(): void {
    context ??= new AudioContext();
    if (!output) {
      const made = (output = createOutput(context));
      apply();
      made.music.update(song());
      // 게임의 프레임이 돌기 전(코스 선택)에도, 프레임이 끊겨도 음악을 이어서 예약한다.
      timer = setInterval(() => made.music.update(song()), 100);
    }
    build();
    if (context.state !== 'running' && !document.hidden) void context.resume();
  }
  const unlock = () => {
    // Esc처럼 사용자 동작으로 치지 않는 입력에서 만들면 브라우저가 경고한다.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    start();
  };
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(type, unlock, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (output && context) void (document.hidden ? context.suspend() : context.resume());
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
      change();
    },
    setVolume(value) {
      volume = Math.min(1, Math.max(0, value));
      change();
    },
    update() {
      if (game && context?.state === 'running') scape?.frame(game.state);
    },
    attach(next) {
      game = next;
      const { state, events } = next;
      events.on('phase', ({ phase }) => {
        if (phase === 'menu' || phase === 'countdown') scape?.stopShots();
      });
      events.on('countdown', ({ count }) => cues()?.countdown(count));
      events.on('collision', (collision) => cues()?.collision(state, collision));
      events.on('wreck', ({ vehicle }) => {
        // 상대 차는 앞서 온 collision의 거리에 따른 충돌음만 낸다.
        if (vehicle === state.playerIndex) cues()?.wreck(state.vehicles[vehicle].model);
      });
      events.on('lap', ({ vehicle, lap }) => {
        // 마지막 랩은 완주 신호가 대신한다.
        if (vehicle === state.playerIndex && lap < state.totalLaps) cues()?.lap();
      });
      events.on('finish', ({ vehicle, rank }) => {
        if (vehicle === state.playerIndex) cues()?.finish(rank);
      });
      events.on('respawn', ({ vehicle }) => {
        if (vehicle === state.playerIndex) cues()?.respawn();
      });

      // 첫 입력이나 출발 때 화면이 멈추지 않도록 오래 걸리는 음원을 나눠서 만든다.
      const prepare = () => {
        if (!prepareSamples()) return void setTimeout(prepare);
        prepared = true;
        build();
      };
      setTimeout(prepare);
    },
  };
}
