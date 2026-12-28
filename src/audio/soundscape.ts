/**
 * 소리 그래프 전체. AudioContext와 OfflineAudioContext에서 똑같이 돈다.
 * 계속 나는 소리의 노드는 만들 때 한 번만 만들고, frame은 파라미터만 바꾼다.
 */
import { BufferGeometry, MeshBasicMaterial } from 'three';
import { yawFromQuat } from '../core/conventions';
import type { CourseData, CourseId } from '../core/course';
import type { GameEvents } from '../core/events';
import type { DeepReadonly, RaceState, VehicleState } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { boxAgainstWall } from '../physics/collision';
import { Track } from '../physics/track';
import { createTrains } from '../world/trains';
import { babble, crossingSignal, railClacks, raindrops, splashes, underpassImpulse, } from './buffers';
import { MENU_LEVEL } from './music';
import { createOutput } from './output';
import {
  clamp01,
  createGearbox,
  createImpactLimiter,
  crowdLevel,
  doppler,
  engineSound,
  isElectric,
  motorSound,
  otherMotor,
  reverseBeeps,
  roadSound,
  spatial,
  underpass,
  type Point,
  type CombustionModel,
  type ElectricModel,
} from './params';

/**
 * 차종별 배음. 전기차는 모터 주파수의 배음이다. 엔진차는 rpm/120의 배음이라 4·8·12번째가 점화음이고,
 * 그 사이의 배음이 거칠게 그르렁거리는 소리를 만든다.
 */
const ELECTRIC_WAVES: Record<ElectricModel, { whine: number[]; hum: number[]; other: number[] }> = {
  ioniq5n: { whine: [1, 0.5, 0.35, 0.25, 0.15], hum: [1, 0.6, 0.45, 0.3, 0.2], other: [1, 0.6, 0.4, 0.25] },
  kona: { whine: [1, 0.08, 0.12], hum: [1, 0.2], other: [1, 0.15, 0.1] },
  ioniq6: { whine: [1, 0.03], hum: [1, 0.1], other: [1, 0.05] },
};
const ENGINE_WAVES: Record<CombustionModel, number[]> = {
  creta: [0, 0.15, 0, 1, 0, 0.1, 0, 0.75, 0, 0, 0, 0.4, 0, 0, 0, 0.2],
  elantran: [0, 0.45, 0.2, 1, 0.25, 0.7, 0.15, 0.9, 0.1, 0.45, 0.1, 0.65, 0, 0.3, 0, 0.45, 0, 0.2, 0, 0.3, 0, 0.12, 0, 0.18],
};
const MAX_HITS = 6;
const LOW_RATE = 16_000;
const SPLASH_RATE = 48_000;
const DROP_RATE = 24_000;
/** 코스별 비 전체 음량. 광화문은 약한 비, 시부야는 그보다 훨씬 약한 가랑비다. 엔진과 충돌음 뒤에 깔린다. */
const RAIN_LEVEL: Record<CourseId, number> = { gwanghwamun: 0.1, shibuya: 0.04 };

/** 만드는 데 오래 걸리는 음원. context 없이 만들 수 있다. 음원마다, 그리고 웅성임은 도중에도 yield한다. */
function* makeSamples() {
  const murmur = yield* babble(LOW_RATE);
  yield;
  const signal = crossingSignal(LOW_RATE);
  yield;
  return { murmur, signal, splash: splashes(SPLASH_RATE) };
}

const steps = makeSamples();
let samples: Exclude<ReturnType<typeof steps.next>['value'], undefined> | undefined;

/** 음원을 한 토막 더 만든다. 다 만들었으면 그것을 돌려준다. */
export function prepareSamples() {
  if (!samples) {
    const step = steps.next();
    if (step.done) samples = step.value;
  }
  return samples;
}

export function createSoundscape(
  ctx: BaseAudioContext,
  course: DeepReadonly<CourseData>,
  courseId: CourseId,
  output = createOutput(ctx),
) {
  const { compressor, noise, music } = output;
  const rate = ctx.sampleRate;
  const targets = new Map<AudioParam, number>();
  /** 값이 눈에 띄게 달라질 때만 예약한다. */
  const set = (param: AudioParam, value: number, tau = 0.05) => {
    const last = targets.get(param);
    if (last !== undefined && Math.abs(last - value) <= Math.abs(last) * 0.003 + 1e-5) return;
    targets.set(param, value);
    param.setTargetAtTime(value, ctx.currentTime, tau);
  };
  const gainNode = (gain = 0, to?: AudioNode) => {
    const node = new GainNode(ctx, { gain });
    if (to) node.connect(to);
    return node;
  };
  const filter = (type: BiquadFilterType, frequency: number, to: AudioNode, Q = 0.7) => {
    const node = new BiquadFilterNode(ctx, { type, frequency, Q });
    node.connect(to);
    return node;
  };
  const buffer = (data: Float32Array<ArrayBuffer>, sampleRate = rate) => {
    const result = new AudioBuffer({ length: data.length, sampleRate });
    result.copyToChannel(data, 0);
    return result;
  };
  const loop = (source: AudioBuffer, to: AudioNode, offset = 0) => {
    const node = new AudioBufferSourceNode(ctx, { buffer: source, loop: true });
    node.connect(to);
    node.start(0, offset);
    return node;
  };
  const oscillator = (to: AudioNode, type: OscillatorType = 'sine', frequency = 100) => {
    const node = new OscillatorNode(ctx, { type, frequency });
    node.connect(to);
    node.start();
    return node;
  };
  const wave = (harmonics: number[]) =>
    ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), Float32Array.from([0, ...harmonics]));
  const electricWaves = {
    ioniq5n: { whine: wave(ELECTRIC_WAVES.ioniq5n.whine), hum: wave(ELECTRIC_WAVES.ioniq5n.hum), other: wave(ELECTRIC_WAVES.ioniq5n.other) },
    kona: { whine: wave(ELECTRIC_WAVES.kona.whine), hum: wave(ELECTRIC_WAVES.kona.hum), other: wave(ELECTRIC_WAVES.kona.other) },
    ioniq6: { whine: wave(ELECTRIC_WAVES.ioniq6.whine), hum: wave(ELECTRIC_WAVES.ioniq6.hum), other: wave(ELECTRIC_WAVES.ioniq6.other) },
  };
  const engineWaves = { creta: wave(ENGINE_WAVES.creta), elantran: wave(ENGINE_WAVES.elantran) };

  /** 갈래별 음량. 검사에서 하나씩 끄고 잰다. */
  const buses = {
    drive: gainNode(0, compressor),
    city: gainNode(1, compressor),
    music: output.musicBus,
    cue: gainNode(1, compressor),
  };
  const reverb = new ConvolverNode(ctx, { disableNormalization: false });
  reverb.buffer = buffer(underpassImpulse(rate));
  reverb.connect(compressor);
  const reverbSend = gainNode(0, reverb);
  buses.drive.connect(reverbSend);
  buses.cue.connect(reverbSend);

  // 로딩 중에 다 만들지 못했으면 여기서 마저 만든다.
  let pending = prepareSamples();
  while (!pending) pending = prepareSamples();
  const made = pending;

  const splash = buffer(made.splash, SPLASH_RATE);

  // 플레이어의 전기 모터와 엔진. 타지 않는 쪽은 음량이 0이다.
  const motorOut = gainNode(0.85, buses.drive);
  const motorFilter = filter('lowpass', 900, motorOut);
  const whineGain = gainNode(0, motorFilter);
  const secondGain = gainNode(0, motorFilter);
  const humGain = gainNode(0, motorFilter);
  const whine = oscillator(whineGain);
  const second = oscillator(secondGain);
  const hum = oscillator(humGain);
  const regenGain = gainNode(0, motorOut);
  const regen = oscillator(regenGain, 'triangle');
  const engineGain = gainNode(0, motorOut);
  const engineFilter = filter('lowpass', 800, engineGain);
  const resonance = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 300, Q: 2, gain: 7 });
  resonance.connect(engineFilter);
  const crank = oscillator(resonance);
  const roarGain = gainNode(0, motorOut);
  // 흡배기 잡음은 점화 박자에 맞춰 출렁인다.
  const pulsed = gainNode(0.6, roarGain);
  const roarBand = filter('bandpass', 800, pulsed, 1.2);
  loop(noise, roarBand, 0.7);
  const firingDepth = new GainNode(ctx, { gain: 0.4 });
  firingDepth.connect(pulsed.gain);
  const firing = oscillator(firingDepth);
  const beepGain = gainNode(0, motorOut);
  oscillator(beepGain, 'sine', 900);
  const gearbox = createGearbox();
  let voiced: VehicleModelId | null = null;
  /** 변속 직후 구동력이 끊기는 시각까지. */
  let cutUntil = 0;

  // 타이어와 바람
  const hissGain = gainNode(0, buses.drive);
  const hiss = filter('bandpass', 2000, hissGain, 0.6);
  loop(noise, hiss);
  const rumbleGain = gainNode(0, buses.drive);
  loop(noise, filter('lowpass', 190, rumbleGain), 1.1);
  const splashGain = gainNode(0, buses.drive);
  const splashSource = loop(splash, splashGain);
  const windGain = gainNode(0, buses.drive);
  const windFilter = filter('lowpass', 300, windGain);
  loop(noise, windFilter, 1.9);
  const skidGain = gainNode(0, buses.drive);
  const skidFilter = filter('bandpass', 800, skidGain, 6);
  loop(noise, skidFilter, 0.3);
  const scrapeGain = gainNode(0, buses.drive);
  loop(noise, filter('bandpass', 2200, scrapeGain, 1.5), 0.5);
  let scrape = 0;

  // 리타이어해 멈춰 있는 동안의 김 새는 소리와 비상등 딸깍임.
  const steamGain = gainNode(0, buses.drive);
  loop(noise, filter('highpass', 4000, steamGain), 0.9);
  const blink = new Float32Array(Math.round(rate * 0.8));
  [2300, 1600].forEach((hz, n) => {
    for (let i = 0; i < rate * 0.02; i++) blink[Math.round(n * 0.4 * rate) + i] = Math.sin((2 * Math.PI * hz * i) / rate) * Math.exp(-i / (rate * 0.003));
  });
  const blinkGain = gainNode(0, buses.drive);
  loop(buffer(blink), blinkGain);
  let wrecked = false;
  let wreckedAt = -Infinity;
  /** 방금 낸 플레이어의 타격음. 리타이어 충돌음이 대신하면 끈다. */
  let ownHit: { item: ReturnType<typeof shot>['item']; at: number } | null = null;

  // 상대 차
  const others = Array.from({ length: 5 }, (_, i) => {
    const out = gainNode(0, buses.drive);
    const pan = new StereoPannerNode(ctx);
    pan.connect(out);
    const air = filter('lowpass', 3000, pan);
    const tone = gainNode(0, air);
    const tyre = gainNode(0, air);
    loop(noise, filter('bandpass', 1700, tyre, 0.7), i * 0.53);
    return { out, pan, air, tone, tyre, osc: oscillator(tone), model: null as VehicleModelId | null, gearbox: createGearbox() };
  });

  const panned = (to: AudioNode, value = 0) => {
    const node = new StereoPannerNode(ctx, { pan: value });
    node.connect(to);
    return node;
  };
  // 낮은 도시 배경음은 어느 코스에나 깐다.
  loop(noise, filter('lowpass', 260, gainNode(0.035, buses.city)), 2.2);

  /** 시부야의 장소에 묶인 소리를 만들고, 프레임마다 부를 갱신 함수를 돌려준다. */
  function shibuya(): (here: Point, yaw: number, time: number) => void {
    const crowdGain = gainNode(0, buses.city);
    // 웅성임과 신호음은 높은 대역이 없어 낮은 표본율로 만든다(첫 입력에서 멈칫하는 시간을 줄인다).
    const murmur = buffer(made.murmur, LOW_RATE);
    loop(murmur, panned(crowdGain, -0.6));
    loop(murmur, panned(crowdGain, 0.6), 2.7).playbackRate.value = 0.93;

    const signal = buffer(made.signal, LOW_RATE);
    const harajuku = course.streets.find((street) => street.name === '表参道');
    const crossings = [
      { x: 0, z: 0 },
      course.centerline.find((point) => point.s >= (harajuku?.s ?? 0))!,
    ].map(({ x, z }, i) => {
      const out = gainNode(0, buses.city);
      const pan = panned(out);
      loop(signal, pan, i * 9);
      return { x, z, out, pan };
    });

    // 열차 위치는 화면의 열차를 만드는 코드를 그대로 돌려 읽는다.
    const geometry = new BufferGeometry();
    const trains = createTrains(geometry, new MeshBasicMaterial());
    const matrices = trains.mesh.instanceMatrix.array;
    const cars = trains.mesh.count / 2;
    const visible = (i: number) => matrices[i * 16 + 5] !== 0;
    const track: number[] = [];
    for (let time = 0; time < 34; time += 0.4) {
      trains.update(time);
      for (let i = 0; i < trains.mesh.count; i++) if (visible(i)) track.push(matrices[i * 16 + 12], matrices[i * 16 + 14]);
    }
    const clacks = buffer(railClacks(rate));
    const trainVoices = [0, 1].map((k) => {
      const out = gainNode(0, buses.city);
      const pan = panned(out);
      loop(noise, filter('lowpass', 340, gainNode(0.9, pan)), k * 1.3);
      loop(clacks, gainNode(0.55, pan), k * 0.7);
      oscillator(gainNode(0.015, pan), 'triangle', 415 + k * 23);
      return { out, pan };
    });

    return (here, yaw, time) => {
      set(crowdGain.gain, 0.36 * crowdLevel(here), 0.3);
      for (const crossing of crossings) {
        const heard = spatial(here, yaw, crossing, 30);
        set(crossing.out.gain, heard.distance > 220 ? 0 : 0.2 * heard.gain, 0.1);
        set(crossing.pan.pan, heard.pan, 0.1);
      }

      trains.update(time);
      trainVoices.forEach((voice, k) => {
        let nearest: { distance: number; pan: number; gain: number } | null = null;
        for (let i = k * cars; i < (k + 1) * cars; i++) {
          if (!visible(i)) continue;
          const heard = spatial(here, yaw, { x: matrices[i * 16 + 12], z: matrices[i * 16 + 14] }, 28);
          if (!nearest || heard.distance < nearest.distance) nearest = heard;
        }
        set(voice.out.gain, nearest && nearest.distance < 250 ? 2 * nearest.gain : 0, 0.12);
        if (nearest) set(voice.pan.pan, nearest.pan, 0.12);
      });

      let closest = Infinity;
      for (let i = 0; i < track.length; i += 2) closest = Math.min(closest, (track[i] - here.x) ** 2 + (track[i + 1] - here.z) ** 2);
      set(reverbSend.gain, 4 * underpass(Math.sqrt(closest)), 0.1);
    };
  }
  const places = courseId === 'shibuya' ? shibuya() : null;

  /** 비를 만들고, 프레임마다 부를 갱신 함수를 돌려준다. */
  function drizzle(level: number): (phase: RaceState['phase'], speed: number) => void {
    const out = gainNode(0, buses.city);
    // 넓게 깔리는 쏴 소리. 빠르기를 달리한 두 겹이라 3초짜리 잡음의 되풀이가 드러나지 않는다.
    const wash = filter('highpass', 900, filter('lowpass', 6500, gainNode(0.3, out)));
    loop(noise, wash, 0.4);
    loop(noise, wash, 2.1).playbackRate.value = 0.83;
    // 가까이 떨어지는 물방울(좌우)과 차 지붕의 타닥임. 길이가 서로 다른 음원을 겹친다.
    const drops = (seconds: number, count: number, hz: [number, number], decay: number, stream: string, to: AudioNode) =>
      loop(buffer(raindrops(DROP_RATE, seconds, count, hz, decay, stream), DROP_RATE), to);
    drops(11, 50, [1500, 4200], 0.006, 'drop-left', panned(out, -0.6));
    drops(13, 60, [1500, 4200], 0.006, 'drop-right', panned(out, 0.6));
    const roof = gainNode(0, out);
    drops(7.3, 150, [350, 1300], 0.003, 'roof-front', panned(roof, -0.2));
    drops(9.7, 190, [350, 1300], 0.003, 'roof-back', panned(roof, 0.2));
    // 젖은 노면의 물 가르는 소리는 있는 것을 키운다. 빠르기를 달리한 한 겹을 더해 되풀이도 가린다.
    loop(splash, splashGain, 1.4).playbackRate.value = 0.83;

    return (phase, speed) => {
      // 빨리 달릴수록 바람과 물소리에 묻힌다.
      set(out.gain, level * (1 - 0.6 * clamp01(Math.abs(speed) / 45)), 0.3);
      // 메뉴의 카메라는 차 밖이다.
      set(roof.gain, phase === 'menu' ? 0 : 1, 0.15);
    };
  }
  const rain = drizzle(RAIN_LEVEL[courseId]);

  // 한 번 내고 끝나는 소리
  const shots = new Set<{ out: GainNode; sources: AudioScheduledSourceNode[] }>();
  let hits = 0;
  function shot(to: AudioNode, level: number, done?: () => void) {
    const item = { out: gainNode(level, to), sources: [] as AudioScheduledSourceNode[] };
    shots.add(item);
    let live = 0;
    const start = (source: AudioScheduledSourceNode, at: number, until: number, chain: AudioNode, offset?: number) => {
      source.connect(chain);
      if (source instanceof AudioBufferSourceNode) source.start(at, offset);
      else source.start(at);
      source.stop(until);
      item.sources.push(source);
      live++;
      source.onended = () => {
        source.disconnect();
        if (--live === 0 && shots.delete(item)) {
          item.out.disconnect();
          done?.();
        }
      };
    };
    const envelope = (at: number, attack: number, decay: number, peak: number) => {
      const node = gainNode(0, item.out);
      node.gain.setValueAtTime(0, at);
      node.gain.linearRampToValueAtTime(peak, at + attack);
      node.gain.setTargetAtTime(0, at + attack, decay);
      return node;
    };
    return {
      item,
      tone(frequency: number, at: number, seconds: number, peak: number, type: OscillatorType = 'sine', to = frequency) {
        const source = new OscillatorNode(ctx, { type, frequency });
        source.frequency.setValueAtTime(frequency, at);
        source.frequency.exponentialRampToValueAtTime(to, at + seconds);
        start(source, at, at + seconds + 0.2, envelope(at, 0.006, seconds / 3, peak));
      },
      burst(type: BiquadFilterType, frequency: number, at: number, seconds: number, peak: number, source = noise) {
        const chain = filter(type, frequency, envelope(at, 0.003, seconds / 3, peak));
        start(new AudioBufferSourceNode(ctx, { buffer: source }), at, at + seconds, chain, (at * 7.3) % 1.5);
      },
    };
  }

  function stopShots(): void {
    const now = ctx.currentTime;
    for (const { out, sources } of shots) {
      out.gain.setTargetAtTime(0, now, 0.01);
      for (const source of sources) source.stop(now + 0.05);
    }
    scrape = 0;
  }

  /** 아반떼 N이 힘주어 단을 올릴 때 배기에서 나는 '팡'. */
  function pop(): void {
    const sound = shot(motorOut, 1);
    const at = ctx.currentTime + 0.01;
    sound.burst('lowpass', 900, at, 0.09, 0.45);
    sound.tone(95, at, 0.09, 0.3, 'sine', 45);
  }

  const limit = createImpactLimiter();
  function collision(state: RaceState, { vehicle, other, impactSpeed, position }: GameEvents['collision']): void {
    const player = state.vehicles[state.playerIndex];
    const own = vehicle === player.index || other === player.index;
    const heard = spatial(player.position, yawFromQuat(player.orientation), position, 12);
    const level = own ? 1 : heard.gain * 0.7;
    if (level < 0.03) return;
    // 리타이어 충돌음과 같은 순간의 충돌음은 겹쳐 내지 않는다.
    if (own && ctx.currentTime - wreckedAt < 0.5) return;
    const { intensity, kind } = limit(ctx.currentTime, `${vehicle}:${other}`, impactSpeed, other === null);
    if (kind === 'scrape') {
      scrape = Math.max(scrape, level * (0.35 + 0.6 * intensity));
      return;
    }
    if (kind === 'none' || hits >= MAX_HITS) return;
    const pan = panned(buses.drive, own ? heard.pan * 0.4 : heard.pan);
    const sound = shot(pan, level * (0.4 + 0.8 * intensity), () => {
      hits--;
      pan.disconnect();
    });
    const at = ctx.currentTime + 0.005;
    hits++;
    if (own) ownHit = { item: sound.item, at: ctx.currentTime };
    if (kind === 'wall') {
      // 콘크리트: 낮은 쿵 + 흙먼지 같은 잡음.
      sound.tone(105, at, 0.3, 0.9, 'sine', 38);
      sound.burst('lowpass', 500 + 2800 * intensity, at, 0.14 + 0.3 * intensity, 0.8);
      if (intensity > 0.4) sound.burst('highpass', 1800, at + 0.04, 0.45, 0.6, splash);
    } else {
      // 차체: 철판이 울리는 어긋난 배음.
      sound.tone(150, at, 0.2, 0.6, 'sine', 70);
      for (const [f, seconds] of [[231, 0.3], [517, 0.22], [883, 0.16], [1409, 0.1]]) {
        sound.tone(f, at, seconds * (0.6 + intensity), 0.17, 'square', f * 0.97);
      }
      sound.burst('bandpass', 2600, at, 0.12 + 0.2 * intensity, 0.9);
      if (intensity > 0.55) sound.burst('highpass', 4500, at + 0.02, 0.5, 0.5, splash);
    }
  }

  /** 플레이어의 리타이어. 금속과 유리가 부서지는 무거운 충돌음 뒤에 엔진이나 모터가 꺼지며 가라앉는다. */
  function wreck(model: VehicleModelId): void {
    const now = ctx.currentTime;
    if (ownHit && now - ownHit.at < 0.05) {
      ownHit.item.out.gain.setValueAtTime(0, now);
      for (const source of ownHit.item.sources) source.stop(now);
    }
    wreckedAt = now;
    scrape = 0;
    const sound = shot(buses.drive, 1);
    const at = now + 0.005;
    sound.tone(80, at, 0.7, 1, 'sine', 28);
    sound.burst('lowpass', 2200, at, 0.8, 1);
    for (const [f, seconds] of [[173, 1.1], [397, 0.9], [611, 0.7], [953, 0.55], [1370, 0.4]]) {
      sound.tone(f, at, seconds, 0.13, 'square', f * 0.94);
    }
    // 유리: 쨍 하는 잡음 뒤에 조각이 흩어져 떨어진다.
    sound.burst('highpass', 3500, at + 0.02, 0.7, 0.9, splash);
    [4200, 6100, 3500, 5300, 7000, 4700, 3900, 5800].forEach((f, i) => sound.tone(f, at + 0.08 + i * i * 0.013, 0.09, 0.09));
    if (isElectric(model)) sound.tone(700, at + 0.15, 1.3, 0.16, 'sine', 70);
    else sound.tone(130, at + 0.15, 1.1, 0.16, 'sawtooth', 24);
  }

  /** 되돌아온 차의 시동. 전기차는 켜지는 음, 엔진차는 스타터가 돌다 시동이 걸린다. */
  function ignite(model: VehicleModelId): void {
    const sound = shot(buses.drive, 1);
    const at = ctx.currentTime + 0.01;
    if (isElectric(model)) {
      sound.tone(523, at, 0.16, 0.22, 'triangle');
      sound.tone(784, at + 0.14, 0.16, 0.22, 'triangle');
      sound.tone(1047, at + 0.28, 0.35, 0.22, 'triangle');
    } else {
      for (let i = 0; i < 4; i++) sound.burst('lowpass', 700, at + i * 0.1, 0.08, 0.5);
      sound.tone(48, at + 0.4, 0.5, 0.45, 'sawtooth', 115);
    }
  }

  function countdown(count: number): void {
    const sound = shot(buses.cue, 1);
    const at = ctx.currentTime + 0.01;
    if (count > 0) sound.tone(660, at, 0.22, 0.35, 'triangle');
    else {
      sound.tone(1320, at, 0.8, 0.35, 'triangle');
      sound.tone(880, at, 0.8, 0.2);
    }
  }

  function chime(notes: number[], spacing: number, seconds: number, level = 1): void {
    const sound = shot(buses.cue, level);
    const at = ctx.currentTime + 0.01;
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      sound.tone(f, at + i * spacing, last ? seconds * 3 : seconds, 0.28, 'triangle');
      sound.tone(f * 2, at + i * spacing, seconds, 0.06);
    });
  }

  function respawn(): void {
    // 리타이어에서 되돌아올 때는 시동 소리가 대신한다.
    if (wrecked) return;
    const sound = shot(buses.cue, 1);
    const at = ctx.currentTime + 0.01;
    sound.tone(900, at, 0.45, 0.22, 'sine', 260);
    sound.burst('bandpass', 1100, at, 0.4, 0.25);
  }

  /** 순위가 바뀐 것을 알리는 아주 짧은 두 음. 오르면 올라가고 내리면 내려간다. */
  function pass(gained: boolean): void {
    const sound = shot(buses.cue, 1);
    const at = ctx.currentTime + 0.01;
    const [first, second] = gained ? [988, 1319] : [988, 740];
    sound.tone(first, at, 0.07, 0.25);
    sound.tone(second, at + 0.07, 0.12, 0.25);
  }
  let announced = 0;
  let candidate = 0;
  let since = 0;
  let passedAt = -Infinity;
  /** 나란히 달리며 순위가 떨리거나 연달아 바뀌어도 소리가 겹치지 않게, 0.4초 유지된 순위만 2.5초 간격으로 알린다. */
  function watchRank(state: RaceState): void {
    const { rank } = state.vehicles[state.playerIndex];
    // 출발 직후의 뒤섞임은 알리지 않는다. 주행 중에 소리를 만들었으면 지금 순위에서 시작한다.
    if (!announced || state.phase !== 'racing' || !(state.raceTime >= 5)) announced = candidate = rank;
    if (rank !== candidate) {
      candidate = rank;
      since = state.time;
    }
    if (state.paused || candidate === announced || state.time - since < 0.4 || state.time - passedAt < 2.5) return;
    pass(candidate < announced);
    announced = candidate;
    passedAt = state.time;
  }

  // 벽에 붙어 미끄러질 때의 접촉 속력은 core가 충돌로 알리는 문턱(1m/s)보다 작아 이벤트가 오지 않는다.
  // 그래서 플레이어 차가 벽에 닿아 있는지 직접 본다.
  const walls = new Track(course as CourseData);
  function sliding(state: RaceState): number {
    const player = state.vehicles[state.playerIndex];
    const speed = Math.abs(player.speed);
    if (state.paused || (state.phase !== 'racing' && state.phase !== 'finished') || speed < 2) return 0;
    const spec = VEHICLE_SPECS[player.model];
    // 물리는 겹침을 밀어내므로 차체를 조금 키워 판정한다.
    const near = { ...spec, length: spec.length + 0.5, width: spec.width + 0.5 };
    const pose = { x: player.position.x, z: player.position.z, yaw: yawFromQuat(player.orientation) };
    for (const wall of walls.wallsNear(pose.x, pose.z, near.length)) {
      if (boxAgainstWall(pose, near, wall)) return 0.2 + 0.35 * clamp01(speed / 30);
    }
    return 0;
  }

  let before = ctx.currentTime;

  function electric(model: ElectricModel, player: VehicleState): void {
    const sound = motorSound(model, player);
    set(whine.frequency, sound.whineHz);
    set(whineGain.gain, sound.whineGain);
    set(second.frequency, sound.secondHz);
    set(secondGain.gain, sound.secondGain);
    set(hum.frequency, sound.humHz);
    set(humGain.gain, sound.humGain);
    set(motorFilter.frequency, sound.cutoff);
    set(regen.frequency, sound.regenHz);
    set(regenGain.gain, sound.regenGain);
  }

  function combustion(model: CombustionModel, player: VehicleState, time: number): void {
    const revs = gearbox(model, time, player.speed, player.throttle);
    if (revs.shifted === 1 && player.throttle > 0.3) {
      cutUntil = time + 0.09;
      if (model === 'elantran' && player.throttle > 0.7) pop();
    }
    const sound = engineSound(model, revs.rpm, player.throttle);
    const cut = time < cutUntil;
    set(crank.frequency, sound.cycleHz, 0.035);
    set(firing.frequency, sound.cycleHz * 4, 0.035);
    set(engineGain.gain, sound.gain * (cut ? 0.35 : 1), 0.02);
    set(engineFilter.frequency, sound.cutoff);
    set(resonance.frequency, sound.resonanceHz);
    set(roarBand.frequency, sound.roarHz);
    set(roarGain.gain, sound.roarGain * (cut ? 0.35 : 1), 0.02);
  }

  function engine(player: VehicleState, time: number): void {
    const { model } = player;
    if (voiced !== model) {
      voiced = model;
      if (isElectric(model)) {
        whine.setPeriodicWave(electricWaves[model].whine);
        second.setPeriodicWave(electricWaves[model].whine);
        hum.setPeriodicWave(electricWaves[model].hum);
        set(engineGain.gain, 0);
        set(roarGain.gain, 0);
      } else {
        crank.setPeriodicWave(engineWaves[model]);
        for (const param of [whineGain.gain, secondGain.gain, humGain.gain, regenGain.gain]) set(param, 0);
      }
    }
    if (isElectric(model)) electric(model, player);
    else combustion(model, player, time);
    set(beepGain.gain, reverseBeeps(player) && time % 0.8 < 0.4 ? 0.09 : 0, 0.012);
  }

  function frame(state: RaceState): void {
    const now = ctx.currentTime;
    const dt = Math.max(0, now - before);
    before = now;
    const { phase, paused } = state;
    const player = state.vehicles[state.playerIndex];
    const yaw = yawFromQuat(player.orientation);
    const here = player.position;

    set(buses.drive.gain, phase === 'menu' || paused ? 0 : phase === 'finished' ? 0.35 : 0.7, 0.04);
    // 메뉴에서는 거리 소리가 음악을 가리지 않게 낮춘다.
    set(buses.city.gain, paused ? 0 : phase === 'menu' ? 0.2 : 1, paused ? 0.04 : 0.15);
    set(buses.music.gain, paused ? 0.25 : phase === 'racing' ? 0.36 : phase === 'countdown' ? 0.28 : MENU_LEVEL, 0.15);
    music.update(phase === 'countdown' || phase === 'racing' ? 'race' : 'menu');

    engine(player, state.time);

    // 결과가 확정되면 시뮬레이션이 멈춰 wreckTime이 남을 수 있다.
    const live = phase === 'racing' || (phase === 'finished' && !state.resultsFinal);
    const stalled = live && player.wreckTime > 0;
    if (wrecked && live && !stalled) ignite(player.model);
    wrecked = stalled;
    // 엔진과 모터는 꺼지듯 가라앉고, 시동이 걸리는 동안 다시 올라온다.
    set(motorOut.gain, stalled ? 0 : 0.85, stalled ? 0.3 : 0.25);
    set(steamGain.gain, stalled && !paused ? 0.07 : 0, 0.4);
    set(blinkGain.gain, stalled && !paused ? 0.3 : 0, 0.01);

    const road = roadSound(player.speed, player.slip);
    set(hissGain.gain, road.hissGain);
    set(hiss.frequency, road.hissHz);
    set(rumbleGain.gain, road.rumbleGain);
    set(splashGain.gain, road.splashGain);
    set(splashSource.playbackRate, road.splashRate);
    set(windGain.gain, road.windGain);
    set(windFilter.frequency, road.windHz);
    set(skidGain.gain, road.skidGain * 2.2, 0.03);
    set(skidFilter.frequency, road.skidHz);
    scrape = Math.max(scrape * Math.exp(-dt / 0.12), sliding(state));
    set(scrapeGain.gain, scrape < 0.002 ? 0 : scrape, 0.02);

    let slot = 0;
    for (const car of state.vehicles) {
      if (car.index === player.index || slot === others.length) continue;
      const voice = others[slot++];
      if (voice.model !== car.model) {
        voice.model = car.model;
        voice.osc.setPeriodicWave(isElectric(car.model) ? electricWaves[car.model].other : engineWaves[car.model]);
      }
      const heard = spatial(here, yaw, car.position, 9);
      const dx = car.position.x - here.x;
      const dz = car.position.z - here.z;
      const closing = heard.distance > 0.1 ? -((car.velocity.x - player.velocity.x) * dx + (car.velocity.z - player.velocity.z) * dz) / heard.distance : 0;
      const v = Math.abs(car.speed);
      set(voice.out.gain, heard.distance > 90 ? 0 : heard.gain);
      set(voice.pan.pan, heard.pan);
      set(voice.air.frequency, 600 + 5000 * clamp01(1 - heard.distance / 60));
      if (isElectric(car.model)) {
        const motor = otherMotor(car.model, v);
        set(voice.osc.frequency, motor.hz * doppler(closing));
        set(voice.tone.gain, motor.level * (0.03 + 0.11 * car.throttle + 0.07 * clamp01(v / 30)));
      } else {
        const sound = engineSound(car.model, voice.gearbox(car.model, state.time, v, car.throttle).rpm, car.throttle);
        set(voice.osc.frequency, sound.cycleHz * doppler(closing), 0.035);
        set(voice.tone.gain, sound.gain);
      }
      set(voice.tyre.gain, 0.5 * clamp01(v / 45) + 0.2 * car.slip);
    }

    watchRank(state);
    places?.(here, yaw, state.time);
    rain(phase, player.speed);
  }

  return {
    buses,
    frame,
    collision,
    wreck,
    countdown,
    lap: () => chime([880, 1174.7], 0.11, 0.18),
    /** 1위는 올라가는 팡파르에 화음을 얹고, 그 밖의 순위는 차분히 내려앉는다. */
    finish(rank: number): void {
      // 완주음은 엔진과 새로 시작하는 메뉴 곡 위에서 들려야 해서 다른 신호음보다 크게 낸다.
      if (rank !== 1) return chime([880, 740, 587.3], 0.16, 0.22, 1.6);
      chime([587.3, 740, 880, 1174.7], 0.13, 0.25, 1.6);
      const sound = shot(buses.cue, 1.6);
      const at = ctx.currentTime + 0.01 + 0.52;
      for (const f of [587.3, 880, 1480]) sound.tone(f, at, 0.9, 0.13, 'triangle');
    },
    respawn,
    stopShots,
    setLevel: output.setLevel,
  };
}
