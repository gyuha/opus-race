/**
 * 출력 사슬과 음악. 코스를 고르기 전에도 있어야 해서 코스에 딸린 소리(soundscape)와 나눴다.
 */
import { whiteNoise } from './buffers';
import { createMusic, MENU_LEVEL } from './music';

export function createOutput(ctx: BaseAudioContext) {
  // 압축 → 부드러운 잘라내기(0.93을 넘지 않는다) → 음량.
  const volume = new GainNode(ctx, { gain: 0 });
  volume.connect(ctx.destination);
  const shaper = new WaveShaperNode(ctx, {
    curve: Float32Array.from({ length: 2049 }, (_, i) => {
      const x = (i - 1024) / 1024;
      const a = Math.abs(x);
      return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.23 * Math.tanh((a - 0.7) / 0.23));
    }),
  });
  shaper.connect(volume);
  const compressor = new DynamicsCompressorNode(ctx, { threshold: -8, knee: 6, ratio: 8, attack: 0.004, release: 0.2 });
  const trim = new GainNode(ctx, { gain: 0.68 });
  compressor.connect(trim).connect(shaper);

  const data = whiteNoise(ctx.sampleRate, 3, 'noise');
  const noise = new AudioBuffer({ length: data.length, sampleRate: ctx.sampleRate });
  noise.copyToChannel(data, 0);

  const musicBus = new GainNode(ctx, { gain: MENU_LEVEL });
  musicBus.connect(compressor);
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 4200, Q: 0.7 });
  tone.connect(musicBus);

  return {
    compressor,
    musicBus,
    noise,
    music: createMusic(ctx, tone, noise),
    /** 딸깍거리지 않게 50ms에 걸쳐 바꾼다. 0이면 완전히 0이 된다. */
    setLevel(level: number): void {
      const now = ctx.currentTime;
      volume.gain.cancelScheduledValues(now);
      volume.gain.setValueAtTime(volume.gain.value, now);
      volume.gain.linearRampToValueAtTime(level, now + 0.05);
    },
  };
}
