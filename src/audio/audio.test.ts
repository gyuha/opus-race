import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { quatFromYaw } from '../core/conventions';
import type { CourseData } from '../core/course';
import type { MutableRaceState } from '../core/race';
import { babble, crossingSignal, railClacks, splashes, underpassImpulse } from './buffers';
import { createGearbox, createImpactLimiter, engineSound, ENGINES, motorSound, otherMotor, reverseBeeps, roadSound, spatial } from './params';
import { createAudio } from './index';
import { createSoundscape } from './soundscape';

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
class Node {
  gain = new Param();
  frequency = new Param();
  Q = new Param();
  pan = new Param();
  playbackRate = new Param();
  onended: ((event?: unknown) => void) | null = null;
  outputs = 0;
  stopped = false;
  constructor(_ctx?: unknown, options: { gain?: number } = {}) {
    created++;
    this.gain.value = options.gain ?? 1;
  }
  connect<T>(to: T) { this.outputs++; return to; }
  disconnect() { this.outputs = 0; }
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

  it('프레임과 재시작을 반복해도 계속 나는 소리의 노드가 늘지 않고, 한 번 내는 소리는 정리된다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course);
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

  it('플레이어 차종을 네 가지로 바꿔도 노드가 늘지 않는다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course);
    const built = created;
    for (const model of ['creta', 'ioniq5n', 'elantran', 'kona', 'ioniq6'] as const) {
      state.vehicles[0].model = model;
      for (let i = 0; i < 30; i++) scape.frame(state);
    }
    expect(created).toBe(built);
  });

  it.each(['입력 전에', '첫 입력 뒤에'])('장치 연결이 %s 실패해도 새 context로 소리가 난다', async (when) => {
    const contexts: Fake[] = [];
    let fail = () => {};
    let active = false;
    let input = () => {};
    class Fake {
      sampleRate = 8000;
      currentTime = 0;
      destination = new Node();
      state = 'suspended';
      createPeriodicWave = () => ({});
      constructor() { contexts.push(this); }
      setSinkId() { return new Promise<void>((_, reject) => (fail = () => reject(new Error('장치 없음')))); }
      async resume() { this.state = 'running'; }
      async close() { this.state = 'closed'; }
    }
    vi.stubGlobal('AudioContext', Fake);
    vi.stubGlobal('navigator', { userActivation: { get isActive() { return active; }, get hasBeenActive() { return active; } } });
    vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
    vi.stubGlobal('addEventListener', (type: string, listener: () => void) => { if (type === 'keydown') input = listener; });
    createAudio({ state, course, events: { on: () => () => {} }, commands: { emit: () => {} } });
    const press = () => { active = true; input(); };

    if (when === '첫 입력 뒤에') press();
    const before = sources.length;
    fail();
    await new Promise((done) => setTimeout(done));
    if (when === '입력 전에') {
      expect(contexts.length).toBe(1);
      press();
    }
    expect(contexts.map((c) => c.state)).toEqual(['closed', 'running']);
    expect(sources.length).toBeGreaterThan(before);
  });

  it('일시정지와 메뉴에서는 주행 소리가 0이고, 음소거는 출력이 0이다', () => {
    const scape = createSoundscape(ctx as unknown as BaseAudioContext, course);
    scape.frame(state);
    expect(scape.buses.drive.gain.value).toBeGreaterThan(0);
    scape.frame({ ...state, paused: true });
    expect([scape.buses.drive.gain.value, scape.buses.city.gain.value]).toEqual([0, 0]);
    scape.frame({ ...state, phase: 'menu' });
    expect(scape.buses.drive.gain.value).toBe(0);
    const level = vi.spyOn(Param.prototype, 'linearRampToValueAtTime');
    scape.setLevel(0);
    expect(level).toHaveBeenCalledWith(0, expect.any(Number));
    level.mockRestore();
  });
});
