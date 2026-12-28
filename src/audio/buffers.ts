/**
 * 되풀이해 트는 음원을 표본 배열로 합성한다. 녹음은 쓰지 않는다. 모든 배열은 끝과 처음이
 * 이어지도록 색인을 길이로 나눈 나머지에 써 넣는다.
 */
import { createRng, type Rng } from '../core/rng';

function normalize(data: Float32Array<ArrayBuffer>, peak: number): Float32Array<ArrayBuffer> {
  let max = 0;
  for (const value of data) max = Math.max(max, Math.abs(value));
  // Float32Array.from에 함수를 넘기면 긴 배열에서 몇 배 느리다.
  const result = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) result[i] = (data[i] / (max || 1)) * peak;
  return result;
}

export function whiteNoise(rate: number, seconds: number, stream: string): Float32Array<ArrayBuffer> {
  const rng = createRng(1, stream);
  return Float32Array.from({ length: Math.round(rate * seconds) }, () => rng() * 2 - 1);
}

/** 물방울이 튀는 짧은 알갱이를 흩뿌린다. */
export function splashes(rate: number): Float32Array<ArrayBuffer> {
  const rng = createRng(1, 'splash');
  const data = new Float32Array(rate * 3);
  for (let n = 0; n < 700; n++) {
    const start = Math.floor(rng() * data.length);
    const length = Math.floor(rate * (0.004 + rng() * 0.02));
    const level = 0.1 + rng() ** 3 * 0.9;
    let low = 0;
    for (let i = 0; i < length; i++) {
      const noise = rng() * 2 - 1;
      low += (noise - low) * 0.35;
      data[(start + i) % data.length] += (noise - low) * level * Math.exp((-5 * i) / length);
    }
  }
  return normalize(data, 0.9);
}

/** 두 극점 공명기. 음절의 포먼트를 만든다. */
function resonator(rate: number, hz: number, bandwidth: number): (x: number) => number {
  const r = Math.exp((-Math.PI * bandwidth) / rate);
  const a = 2 * r * Math.cos((2 * Math.PI * hz) / rate);
  const b = -r * r;
  let y1 = 0;
  let y2 = 0;
  return (x) => {
    const y = x * (1 - r) + a * y1 + b * y2;
    y2 = y1;
    y1 = y;
    return y;
  };
}

/**
 * 여러 사람이 동시에 말하는 웅성임. 알아들을 수 있는 말은 아니다. 한 번에 만들면 화면이 멈추므로
 * 중간중간 yield한다.
 */
export function* babble(rate: number): Generator<undefined, Float32Array<ArrayBuffer>> {
  const rng = createRng(1, 'babble');
  const data = new Float32Array(rate * 7);
  for (let n = 0; n < 520; n++) {
    if (n % 100 === 99) yield;
    const start = Math.floor(rng() * data.length);
    const length = Math.floor(rate * (0.09 + rng() * 0.2));
    const pitch = 95 + rng() * 190;
    const first = resonator(rate, 320 + rng() * 550, 90);
    const second = resonator(rate, 950 + rng() * 1500, 140);
    const level = 0.25 + rng() ** 2 * 0.75;
    const glide = (rng() - 0.5) * 0.25;
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      phase += (pitch * (1 + glide * t)) / rate;
      const source = (phase % 1) * 2 - 1 + (rng() - 0.5) * 0.3;
      data[(start + i) % data.length] += (first(source) + 0.6 * second(source)) * level * Math.sin(Math.PI * t) ** 2;
    }
  }
  return normalize(data, 0.8);
}

/** 주파수가 from에서 to로 미끄러지는 음 하나를 더한다. */
function chirp(data: Float32Array, rate: number, at: number, seconds: number, from: number, to: number, level: number): void {
  const start = Math.floor(at * rate);
  const length = Math.floor(seconds * rate);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / length;
    phase += (from + (to - from) * t) / rate;
    const envelope = Math.min(1, i / (rate * 0.006)) * (1 - t) ** 0.7;
    data[(start + i) % data.length] += Math.sin(2 * Math.PI * phase) * envelope * level;
  }
}

/** 일본 횡단보도의 음향 신호. 삐요(새소리)와 뻐꾹이 번갈아 울리고 빨간불 동안은 조용하다. */
export function crossingSignal(rate: number): Float32Array<ArrayBuffer> {
  const data = new Float32Array(rate * 24);
  for (let t = 0; t < 12; t += 2) {
    // 마주 보는 두 음향기가 주고받는다.
    chirp(data, rate, t, 0.14, 2900, 2100, 0.7);
    chirp(data, rate, t + 0.22, 0.14, 2900, 2100, 0.7);
    chirp(data, rate, t + 1, 0.16, 1250, 1230, 0.8);
    chirp(data, rate, t + 1.2, 0.3, 1000, 985, 0.8);
  }
  return normalize(data, 0.8);
}

/** 통근 열차가 이음매를 지나는 덜컹덜컹. 한 칸(20 m)을 시속 50 km로 지나는 주기다. */
export function railClacks(rate: number): Float32Array<ArrayBuffer> {
  const period = 20 / (50 / 3.6);
  const data = new Float32Array(Math.round(rate * period));
  const rng = createRng(1, 'rail');
  for (const at of [0, 0.15, 0.36, 0.51]) {
    const start = Math.floor(at * rate);
    let low = 0;
    for (let i = 0; i < rate * 0.09; i++) {
      low += (rng() * 2 - 1 - low) * 0.18;
      const thud = Math.sin((2 * Math.PI * 92 * i) / rate);
      data[(start + i) % data.length] += (low * 2 + thud * 0.6) * Math.exp(-i / (rate * 0.018));
    }
  }
  return normalize(data, 0.9);
}

/** 고가 밑의 짧고 단단한 울림. */
export function underpassImpulse(rate: number, rng: Rng = createRng(1, 'impulse')): Float32Array<ArrayBuffer> {
  const data = new Float32Array(Math.round(rate * 0.9));
  let low = 0;
  for (let i = 0; i < data.length; i++) {
    low += (rng() * 2 - 1 - low) * 0.45;
    data[i] = low * Math.exp(-i / (rate * 0.2));
  }
  // 기둥과 상판에서 돌아오는 첫 반사.
  for (const [at, level] of [[0.011, 0.9], [0.019, 0.7], [0.033, 0.55], [0.047, 0.4]]) data[Math.round(at * rate)] += level;
  return data;
}

/**
 * 빗방울이 하나씩 떨어지는 소리. 짧게 사라지는 음에 잡음을 섞어 count개를 흩뿌린다.
 * hz는 음높이의 범위, decay는 사라지는 시간(초)이다.
 */
export function raindrops(rate: number, seconds: number, count: number, hz: [number, number], decay: number, stream: string): Float32Array<ArrayBuffer> {
  const rng = createRng(1, stream);
  const data = new Float32Array(Math.round(rate * seconds));
  const length = Math.floor(rate * decay * 5);
  for (let n = 0; n < count; n++) {
    const start = Math.floor(rng() * data.length);
    const pitch = (2 * Math.PI * (hz[0] + rng() * (hz[1] - hz[0]))) / rate;
    const level = 0.15 + rng() ** 3 * 0.85;
    for (let i = 0; i < length; i++) {
      // 첫 몇 표본은 서서히 올려 딸깍거리지 않게 한다.
      const envelope = Math.min(1, i / 8) * Math.exp(-i / (rate * decay));
      data[(start + i) % data.length] += (Math.sin(pitch * i) + (rng() - 0.5) * 0.8) * envelope * level;
    }
  }
  return normalize(data, 0.9);
}
