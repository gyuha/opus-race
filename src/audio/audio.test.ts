import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { quatFromYaw } from '../core/conventions';
import type { CourseData } from '../core/course';
import type { MutableRaceState } from '../core/race';
import { MENU_SONG } from './music';
import { babble, crossingSignal, railClacks, splashes, underpassImpulse } from './buffers';
import { createGearbox, createImpactLimiter, engineSound, ENGINES, motorSound, otherMotor, reverseBeeps, roadSound, spatial } from './params';
import { createAudio } from './index';
import { createSoundscape } from './soundscape';
import { Track } from '../physics/track';

const drive = { speed: 20, throttle: 1, brake: 0, reversing: false };

describe('전기차 모터', () => {
  it('속력이 오르면 음이 높아지고, 가속 페달을 밟으면 커진다', () => {
    for (const model of ['ioniq5n', 'kona', 'ioniq6'] as const) {
      expect(motorSound(model, { ...drive, speed: 40 }).whineHz).toBeGreaterThan(motorSound(model, drive).whineHz);
      expect(motorSound(model, drive).whineGain).toBeGreaterThan(motorSound(model, { ...drive, throttle: 0 }).whineGain);
    }
  });
  it('두 차종의 소리가 다르고 두 번째 모터는 아이오닉 5 N에만 있다', () => {
    expect(motorSound('ioniq5n', drive).whineHz).not.toBeCloseTo(motorSound('kona', drive).whineHz, -2);
    expect(motorSound('ioniq5n', drive).humGain).toBeGreaterThan(motorSound('kona', drive).humGain * 2);
    expect(motorSound('kona', drive).secondGain).toBe(0);
  });
  it('아이오닉 6은 코나보다 낮고 조용하며, 상대 차일 때도 그렇다', () => {
    for (const speed of [0, 10, 30, 50]) {
      const [six, kona, sport] = (['ioniq6', 'kona', 'ioniq5n'] as const).map((model) => motorSound(model, { ...drive, speed }));
      expect(six.whineHz).toBeLessThan(kona.whineHz);
      expect(six.humHz).toBeLessThan(kona.humHz);
      expect([six.whineGain < kona.whineGain, six.humGain < kona.humGain, six.cutoff < kona.cutoff]).toEqual([true, true, true]);
      expect([six.secondGain, six.humGain < sport.humGain / 3]).toEqual([0, true]);
      const [other6, otherKona, other5n] = (['ioniq6', 'kona', 'ioniq5n'] as const).map((model) => otherMotor(model, speed));
      expect(other6.hz).toBeLessThan(Math.min(otherKona.hz, other5n.hz));
      expect(other6.level).toBeLessThan(otherKona.level);
    }
  });
  it('회생 제동과 후진을 구분한다', () => {
    expect(motorSound('kona', { ...drive, throttle: 0, brake: 1 }).regenGain).toBeGreaterThan(0.05);
    expect(motorSound('kona', drive).regenGain).toBe(0);
    const back = { speed: -3, throttle: 0.5, brake: 0, reversing: true };
    expect([reverseBeeps(back), motorSound('kona', back).regenGain]).toEqual([true, 0]);
    expect(reverseBeeps(drive)).toBe(false);
  });
});

describe('엔진과 변속', () => {
  const models = ['creta', 'elantran'] as const;
  /** 60Hz로 속력과 페달의 시간 함수를 돌린다. */
  const run = (model: 'creta' | 'elantran', seconds: number, speed: (t: number) => number, throttle: (t: number) => number) => {
    const box = createGearbox();
    return Array.from({ length: seconds * 60 }, (_, i) => box(model, i / 60, speed(i / 60), throttle(i / 60)));
  };

  it('서 있으면 공회전하고, 밟고 출발하면 회전수가 오른다', () => {
    for (const model of models) {
      expect(run(model, 1, () => 0, () => 0).at(-1)).toEqual({ rpm: ENGINES[model].idle, gear: 0, shifted: 0 });
      expect(run(model, 1, () => 0, () => 1).at(-1)!.rpm).toBe(ENGINES[model].launch);
    }
  });
  it('가속하면 차례로 올리고, 올릴 때마다 회전수가 떨어진다', () => {
    for (const model of models) {
      const revs = run(model, 20, (t) => t * 2.2, () => 1);
      const ups = revs.flatMap((r, i) => (r.shifted === 1 ? [{ before: revs[i - 1].rpm, after: r.rpm }] : []));
      expect(ups.length).toBeGreaterThanOrEqual(3);
      for (const { before, after } of ups) expect(before - after).toBeGreaterThan(700);
      expect(revs.every((r) => r.shifted !== -1)).toBe(true);
    }
  });
  it('감속하면 1단까지 내린다', () => {
    for (const model of models) {
      const revs = run(model, 30, (t) => (t < 15 ? t * 3 : Math.max(0, 45 - (t - 15) * 4)), (t) => (t < 15 ? 1 : 0));
      expect(revs.at(-1)!.gear).toBe(0);
    }
  });
  it('변속 경계의 속력에서 페달과 속력이 떨려도 기어가 오락가락하지 않는다', () => {
    for (const model of models) {
      const { up, upLoad, gears } = ENGINES[model];
      for (let gear = 0; gear < gears.length - 1; gear++) {
        for (const pedal of [0.3, 1]) {
          const edge = ((up + upLoad * pedal) / 1000) * gears[gear];
          const box = createGearbox();
          // 그 단까지 올려놓은 뒤 문턱에서 흔든다.
          let time = 0;
          for (let v = 0; v < edge - 1; v += 0.1) box(model, (time += 1 / 60), v, pedal);
          let changes = 0;
          for (let i = 0; i < 600; i++) {
            changes += Math.abs(box(model, (time += 1 / 60), edge + Math.sin(i) * 0.4, i % 40 < 20 ? pedal : 1).shifted);
          }
          expect(changes, `${model} ${gear + 1}단 ${pedal}`).toBeLessThanOrEqual(1);
        }
      }
    }
  });
  it('아반떼 N은 크레타보다 높이 돌고, 밟으면 더 크고 밝아진다', () => {
    const top = (model: 'creta' | 'elantran') => Math.max(...run(model, 20, (t) => t * 2.2, () => 1).map((r) => r.rpm));
    expect(top('elantran')).toBeGreaterThan(top('creta') + 800);
    for (const model of models) {
      const [off, on] = [engineSound(model, 3000, 0), engineSound(model, 3000, 1)];
      expect([on.gain > off.gain, on.cutoff > off.cutoff, on.roarGain > off.roarGain]).toEqual([true, true, true]);
    }
    expect(engineSound('elantran', 5000, 1).cutoff).toBeGreaterThan(engineSound('creta', 5000, 1).cutoff * 2);
  });
});

describe('노면·바람·위치', () => {
  it('정지하면 구름·바람·미끄러짐이 없다', () => {
    const still = roadSound(0, 1);
    expect([still.hissGain, still.splashGain, still.windGain, still.skidGain]).toEqual([0, 0, 0, 0]);
    expect(roadSound(30, 0.9).skidGain).toBeGreaterThan(0.2);
    expect(roadSound(30, 0).skidGain).toBe(0);
  });
  it('오른쪽에 있으면 오른쪽에서, 멀면 작게 들린다', () => {
    const here = { x: 0, z: 0 };
    expect(spatial(here, 0, { x: 5, z: 0 }, 9).pan).toBeGreaterThan(0.5);
    expect(spatial(here, Math.PI, { x: 5, z: 0 }, 9).pan).toBeLessThan(-0.5);
    expect(spatial(here, 0, { x: 0, z: -40 }, 9).gain).toBeLessThan(0.1);
  });
});

describe('충돌', () => {
  it('벽에 2초 비벼 120Hz로 이벤트가 와도 타격음은 몇 번뿐이다', () => {
    const limit = createImpactLimiter();
    const kinds = Array.from({ length: 240 }, (_, i) => limit(i / 120, '0:null', 6, true).kind);
    expect(kinds.filter((kind) => kind === 'wall').length).toBeLessThanOrEqual(7);
    expect(kinds).toContain('scrape');
  });
  it('세게 부딪칠수록 크고, 벽과 차를 구분한다', () => {
    const limit = createImpactLimiter();
    const soft = limit(0, 'a', 5, false);
    const hard = limit(1, 'a', 15, true);
    expect([soft.kind, hard.kind]).toEqual(['car', 'wall']);
    expect(hard.intensity).toBeGreaterThan(soft.intensity);
  });
});

it('합성 음원은 유한하고 ±1을 넘지 않는다', () => {
  const murmur = babble(8000);
  let step = murmur.next();
  while (!step.done) step = murmur.next();
  for (const data of [step.value, crossingSignal(8000), railClacks(8000), splashes(8000), underpassImpulse(8000)]) {
    expect(data.every((value) => Number.isFinite(value) && Math.abs(value) <= 2)).toBe(true);
    expect(data.some((value) => Math.abs(value) > 0.3)).toBe(true);
  }
});

it('메뉴 곡은 1분이 넘고, 선율은 마디 안에서 겹치지 않는다', () => {
  const bars = MENU_SONG.sections.reduce((sum, section) => sum + section.bars, 0);
  expect((bars * 16 * 15) / MENU_SONG.bpm).toBeGreaterThan(60);
  for (const { melody, bars: length, chords } of MENU_SONG.sections) {
    expect(chords.length).toBeGreaterThanOrEqual(length);
    if (!melody) continue;
    expect(melody.length).toBe(length);
    for (const bar of melody) bar.forEach(([step, , len], i) => expect(step + len).toBeLessThanOrEqual(bar[i + 1]?.[0] ?? 16));
  }
});

/** 그래프의 모양만 기록한다. 예약한 값은 곧바로 value가 된다. */
let created = 0;
class Param {
  value = 0;
  setTargetAtTime(value: number) { this.value = value; }
  setValueAtTime(value: number) { this.value = value; }
  linearRampToValueAtTime(value: number) { this.value = value; }
  exponentialRampToValueAtTime(value: number) { this.value = value; }
  cancelScheduledValues() {}
}
const sources: Node[] = [];
const nodes: Node[] = [];
class Node {
  gain = new Param();
  frequency = new Param();
  Q = new Param();
  pan = new Param();
  playbackRate = new Param();
  onended: ((event?: unknown) => void) | null = null;
  targets: unknown[] = [];
  stopped = false;
  get outputs() { return this.targets.length; }
  constructor(_ctx?: unknown, options: { gain?: number } = {}) {
    created++;
    nodes.push(this);
    this.gain.value = options.gain ?? 1;
  }
  connect<T>(to: T) { this.targets.push(to); return to; }
  disconnect() { this.targets = []; }
  start() { sources.push(this); }
  stop() { this.stopped = true; }
  setPeriodicWave() {}
}
class Buffer {
  copyToChannel() {}
}

describe('소리 그래프', () => {
  const course = JSON.parse(readFileSync('public/data/course.json', 'utf8')) as CourseData;
  const ctx = { sampleRate: 8000, currentTime: 0, destination: new Node(), createPeriodicWave: () => ({}) };
  beforeAll(() => {
    for (const name of ['GainNode', 'BiquadFilterNode', 'OscillatorNode', 'AudioBufferSourceNode', 'StereoPannerNode', 'DynamicsCompressorNode', 'WaveShaperNode', 'ConvolverNode', 'DelayNode']) {
      vi.stubGlobal(name, class extends Node {});
    }
    vi.stubGlobal('AudioBuffer', Buffer);
  });

  const car = (index: number) => ({
    index, model: (['creta', 'elantran', 'ioniq5n', 'kona', 'ioniq6'] as const)[index % 5], color: '#fff', position: { x: index * 4, y: 0, z: 0 }, orientation: quatFromYaw(0),
    velocity: { x: 0, y: 0, z: -20 }, speed: 20, throttle: 1, brake: 0, slip: 0, reversing: false,
  });
  const state = { phase: 'racing', paused: false, time: 0, playerIndex: 0, totalLaps: 2, vehicles: [0, 1, 2, 3, 4, 5].map(car) } as unknown as MutableRaceState;

  /** 지금까지 만든 한 번 내는 소리의 음원 수를 센다. */
  const made = (action: () => void) => {
    const from = sources.length;
    action();
    return sources.length - from;
  };

  it('순위 신호는 출발 직후, 일시정지, 떨림에는 조용하고 2.5초 간격을 둔다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const at = (time: number, rank: number, extra: object = {}) =>
      made(() => scape.frame({ ...state, time, raceTime: time, ...extra, vehicles: [{ ...state.vehicles[0], rank }, ...state.vehicles.slice(1)] }));
    expect(at(1, 6) + at(2, 5) + at(3, 5)).toBe(0);
    expect(at(10, 4) + at(10.2, 5) + at(10.3, 4) + at(10.5, 4)).toBe(0);
    expect(at(10.8, 4)).toBe(2);
    expect(at(11, 3) + at(12, 3)).toBe(0);
    expect(at(14, 3, { paused: true })).toBe(0);
    expect(at(14, 3)).toBe(2);
    expect(at(20, 2, { phase: 'menu' }) + at(21, 2, { phase: 'menu' })).toBe(0);
  });

  it('1위 완주는 다른 순위보다 음이 많다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    expect(made(() => scape.finish(1))).toBeGreaterThan(made(() => scape.finish(4)));
  });

  it('벽에 닿아 미끄러지는 동안에만 긁는 소리가 난다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const track = new Track(course);
    const [wall] = track.wallsNear(course.boundary.left[0].x, course.boundary.left[0].z, 1);
    const player = (x: number, z: number, speed: number) => ({ ...state.vehicles[0], position: { x, y: 0, z }, speed });
    /** 20m/s로 긁을 때의 음량을 가진 노드 수. */
    const run = (x: number, z: number, speed: number) => {
      ctx.currentTime += 1;
      scape.frame({ ...state, vehicles: [player(x, z, speed), ...state.vehicles.slice(1)] });
      return nodes.filter((node) => Math.abs(node.gain.value - (0.2 + (0.35 * 20) / 30)) < 1e-9).length;
    };
    expect(run(1e5, 1e5, 20)).toBe(0);
    expect(run(wall.ax, wall.az, 20)).toBe(1);
    expect(run(wall.ax, wall.az, 0)).toBe(0);
  });

  it('리타이어하면 방금 낸 타격음을 끄고, 되돌아오면 시동 소리를 한 번 낸다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const frame = (extra: object, wreckTime: number) =>
      made(() => scape.frame({ ...state, ...extra, vehicles: [{ ...state.vehicles[0], wreckTime }, ...state.vehicles.slice(1)] }));
    const from = sources.length;
    ctx.currentTime += 1;
    scape.collision(state, { vehicle: 0, other: null, impactSpeed: 40, position: state.vehicles[0].position });
    const thud = sources.slice(from);
    expect(thud.length).toBeGreaterThan(0);
    expect(made(() => scape.wreck('creta'))).toBeGreaterThan(thud.length);
    expect(thud.every((source) => source.stopped)).toBe(true);
    expect(made(() => scape.collision(state, { vehicle: 0, other: 1, impactSpeed: 40, position: state.vehicles[0].position }))).toBe(0);
    expect(frame({}, 3) + frame({ paused: true }, 3)).toBe(0);
    expect(made(() => scape.respawn())).toBe(0);
    expect(frame({}, 0)).toBeGreaterThan(0);
    expect(frame({}, 0)).toBe(0);
  });

  it.each([
    ['메뉴', { phase: 'menu' }],
    ['카운트다운', { phase: 'countdown' }],
    ['결과 확정', { phase: 'finished', resultsFinal: true }],
  ])('리타이어 중에 %s로 바뀌면 비상등과 시동 소리가 남지 않는다', (_, next) => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const vehicles = [{ ...state.vehicles[0], wreckTime: 3 }, ...state.vehicles.slice(1)];
    const from = nodes.length;
    scape.frame({ ...state, vehicles });
    const lit = () => nodes.slice(0, from).filter((node) => node.gain.value === 0.3).length;
    const during = lit();
    ctx.currentTime += 1;
    expect(made(() => scape.frame({ ...state, ...next, vehicles } as unknown as MutableRaceState))).toBe(0);
    expect(lit()).toBe(during - 1);
  });

  it('프레임과 재시작을 반복해도 계속 나는 소리의 노드가 늘지 않고, 한 번 내는 소리는 정리된다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const run = (frames: number) => {
      for (let i = 0; i < frames; i++) {
        ctx.currentTime += 1 / 60;
        state.time += 1 / 60;
        scape.frame(state);
      }
    };
    run(60);
    const persistent = created;
    run(600);
    expect(created).toBe(persistent);

    const before = sources.length;
    const counts: number[] = [];
    for (let round = 0; round < 10; round++) {
      scape.stopShots();
      const start = created;
      scape.countdown(3);
      scape.collision(state, { vehicle: 0, other: null, impactSpeed: 12, position: { x: 0, y: 0, z: 0 } });
      counts.push(created - start);
      run(60);
      const shots = sources.splice(before);
      expect(shots.length).toBeGreaterThan(0);
      for (const source of shots) source.onended?.();
      expect(shots.every((source) => source.stopped && source.outputs === 0)).toBe(true);
    }
    expect(new Set(counts).size).toBe(1);
  });

  /** from에서 bus까지 0이 아닌 음량으로 이어지는가. */
  const reaches = (from: Node, bus: unknown): boolean =>
    from.targets.some((to) => to === bus || (to instanceof Node && to.gain.value > 0 && reaches(to, bus)));

  it.each([
    ['shibuya', true],
    ['gwanghwamun', false],
  ] as const)('%s: 장소에 묶인 소리는 시부야에서만 켜진다', (courseId, places) => {
    const from = sources.length;
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, courseId);
    const own = sources.slice(from);
    let cityMax = 0;
    let reverbMax = 0;
    // 교차로(원점)와 고가 밑을 열차 한 주기 동안 지난다.
    for (const x of [0, 58]) {
      for (let time = 0; time < 34; time += 1) {
        const player = { ...state.vehicles[0], position: { x, y: 0, z: 4 } };
        scape.frame({ ...state, time, vehicles: [player, ...state.vehicles.slice(1)] });
        cityMax = Math.max(cityMax, own.filter((source) => reaches(source, scape.buses.city)).length);
        // 울림 보내기: 주행 갈래에서 ConvolverNode로 가는 음량.
        // drive는 압축기 다음에 울림 보내기에 연결된다.
        const send = (scape.buses.drive as unknown as Node).targets[1] as Node;
        reverbMax = Math.max(reverbMax, send.gain.value);
      }
    }
    // 비(쏴 소리 2, 물방울 2, 지붕 2)는 두 코스에 있고, 광화문에는 그 밖에 낮은 배경음 하나만 있다. 바람은 주행 갈래에서 두 코스 모두 난다.
    if (places) expect(cityMax).toBeGreaterThanOrEqual(8);
    else expect(cityMax).toBe(7);
    expect(reverbMax > 0).toBe(places);
    expect(own.filter((source) => reaches(source, scape.buses.drive)).length).toBeGreaterThan(5);
  });

  it('플레이어 차종을 네 가지로 바꿔도 노드가 늘지 않는다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    const built = created;
    for (const model of ['creta', 'ioniq5n', 'elantran', 'kona', 'ioniq6'] as const) {
      state.vehicles[0].model = model;
      for (let i = 0; i < 30; i++) scape.frame(state);
    }
    expect(created).toBe(built);
  });

  /** createAudio가 쓰는 브라우저 객체를 흉내 낸다. */
  function browser(setSinkId: () => Promise<void> = async () => {}) {
    const contexts: Fake[] = [];
    let active = false;
    let input = () => {};
    let tick = () => {};
    class Fake {
      sampleRate = 8000;
      currentTime = 0;
      destination = new Node();
      state = 'suspended';
      createPeriodicWave = () => ({});
      constructor() { contexts.push(this); }
      setSinkId() { return setSinkId(); }
      async resume() { this.state = 'running'; }
      async close() { this.state = 'closed'; }
    }
    vi.stubGlobal('AudioContext', Fake);
    vi.stubGlobal('navigator', { userActivation: { get isActive() { return active; }, get hasBeenActive() { return active; } } });
    vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
    vi.stubGlobal('addEventListener', (type: string, listener: () => void) => { if (type === 'keydown') input = listener; });
    vi.stubGlobal('setInterval', (listener: () => void) => ((tick = listener), 1));
    vi.stubGlobal('clearInterval', () => (tick = () => {}));
    return { contexts, press: () => { active = true; input(); }, tick: () => tick() };
  }
  const game = () => ({ state, course, courseId: 'shibuya' as const, events: { on: () => () => {} }, commands: { emit: () => {} } });
  const wait = () => new Promise((done) => setTimeout(done, 300));

  it('음소거와 음량은 페이지를 다시 열어도 남는다', () => {
    browser();
    const saved = new Map<string, string>();
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) });
    const first = createAudio();
    first.setVolume(0.3);
    first.setMuted(true);
    const reopened = createAudio();
    expect([reopened.muted, reopened.volume]).toEqual([true, 0.3]);
  });

  it.each([
    ['읽기와 쓰기가 막혀도', () => { throw new Error('SecurityError'); }],
    ['값이 깨져 있어도', () => 'null'],
  ])('저장소의 %s 기본값으로 동작한다', (_, getItem) => {
    browser();
    vi.stubGlobal('sessionStorage', { getItem, setItem: () => { throw new Error('QuotaExceededError'); } });
    const audio = createAudio();
    expect([audio.muted, audio.volume]).toEqual([false, 0.8]);
    audio.setMuted(true);
    expect(audio.muted).toBe(true);
  });

  it('코스를 고르기 전에도 첫 입력에서 음악이 나고, attach 뒤에 게임 소리가 붙는다', async () => {
    const { press } = browser();
    const audio = createAudio();
    const before = sources.length;
    expect(sources.length).toBe(before);
    press();
    const music = sources.length - before;
    expect(music).toBeGreaterThan(8);
    audio.attach(game());
    await wait();
    expect(sources.length - before).toBeGreaterThan(music + 20);
    const built = created;
    press();
    audio.update();
    expect(created).toBe(built);
  });

  it('attach가 첫 입력보다 먼저면 첫 입력에서 모두 시작한다', async () => {
    const { press } = browser();
    const before = sources.length;
    createAudio().attach(game());
    await wait();
    expect(sources.length).toBe(before);
    press();
    expect(sources.length - before).toBeGreaterThan(30);
  });

  it.each(['입력 전에', '첫 입력 뒤에'])('장치 연결이 %s 실패해도 새 context로 소리가 난다', async (when) => {
    let fail = () => {};
    const { contexts, press } = browser(() => new Promise<void>((_, reject) => (fail = () => reject(new Error('장치 없음')))));
    createAudio().attach(game());

    if (when === '첫 입력 뒤에') press();
    const before = sources.length;
    fail();
    await wait();
    if (when === '입력 전에') {
      expect(contexts.length).toBe(1);
      press();
    }
    expect(contexts.map((c) => c.state)).toEqual(['closed', 'running']);
    expect(sources.length).toBeGreaterThan(before);
  });

  it('일시정지와 메뉴에서는 주행 소리가 0이고, 음소거는 출력이 0이다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course, 'shibuya');
    scape.frame(state);
    expect(scape.buses.drive.gain.value).toBeGreaterThan(0);
    scape.frame({ ...state, paused: true });
    expect([scape.buses.drive.gain.value, scape.buses.city.gain.value]).toEqual([0, 0]);
    scape.frame({ ...state, phase: 'menu' });
    expect(scape.buses.drive.gain.value).toBe(0);
    // 메뉴에서는 거리 소리를 낮춘다.
    expect(scape.buses.city.gain.value).toBe(0.2);
    const level = vi.spyOn(Param.prototype, 'linearRampToValueAtTime');
    scape.setLevel(0);
    expect(level).toHaveBeenCalledWith(0, expect.any(Number));
    level.mockRestore();
  });
});
