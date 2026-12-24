/**
 * 직접 만든 밤 도심 곡. 음원 몇 개를 계속 켜 두고 음높이와 음량만 앞당겨 예약하므로
 * 노드가 늘지 않는다. 가락은 마디마다 화음에서 골라 만들어, 다시 돌아와도 똑같이 반복되지 않는다.
 */
import { createRng } from '../core/rng';

export type SongName = 'menu' | 'race';

/** [베이스, 화음 네 음] (MIDI). */
type Chord = [number, [number, number, number, number]];

const Dm9: Chord = [38, [53, 57, 60, 64]];
const Bb: Chord = [34, [53, 57, 58, 62]];
const C6: Chord = [36, [52, 55, 57, 60]];
const Gm9: Chord = [43, [53, 57, 58, 62]];
const Am7: Chord = [33, [52, 55, 57, 60]];
const F9: Chord = [41, [52, 55, 57, 60]];
const C9: Chord = [36, [52, 55, 58, 62]];
const A7: Chord = [33, [49, 55, 57, 61]];

interface Part {
  chords: Chord[];
  drums: 0 | 1 | 2;
  bass: boolean;
  keys: number;
  lead: number;
}

const VERSE = [Dm9, Dm9, Bb, C6, Gm9, Am7, Bb, C9];
const BRIDGE = [Gm9, C9, F9, Bb, Gm9, A7, Dm9, Dm9];
const CALM = [F9, Am7, Dm9, C9, Bb, Am7, Gm9, C9];

export const SONGS: Record<SongName, { bpm: number; parts: Part[] }> = {
  race: {
    bpm: 108,
    parts: [
      { chords: VERSE, drums: 1, bass: false, keys: 0.25, lead: 0 },
      { chords: VERSE, drums: 2, bass: true, keys: 0.45, lead: 0 },
      { chords: BRIDGE, drums: 2, bass: true, keys: 0.3, lead: 0.4 },
      { chords: VERSE, drums: 2, bass: true, keys: 0.55, lead: 0.2 },
      { chords: BRIDGE, drums: 0, bass: true, keys: 0.2, lead: 0.3 },
    ],
  },
  menu: {
    bpm: 76,
    parts: [
      { chords: CALM, drums: 0, bass: false, keys: 0.2, lead: 0 },
      { chords: CALM, drums: 0, bass: true, keys: 0.3, lead: 0.12 },
      { chords: BRIDGE, drums: 0, bass: true, keys: 0.25, lead: 0.2 },
    ],
  },
};

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function createMusic(ctx: BaseAudioContext, out: AudioNode, noise: AudioBuffer) {
  const gains: AudioParam[] = [];
  const pitches: AudioParam[] = [];
  const voice = (type: OscillatorType, to: AudioNode, detune = 0): { pitch: AudioParam; gain: AudioParam } => {
    const osc = new OscillatorNode(ctx, { type, detune });
    const gain = new GainNode(ctx, { gain: 0 });
    osc.connect(gain).connect(to);
    osc.start();
    gains.push(gain.gain);
    pitches.push(osc.frequency);
    return { pitch: osc.frequency, gain: gain.gain };
  };
  const filtered = (type: BiquadFilterType, frequency: number, Q = 0.7) => {
    const filter = new BiquadFilterNode(ctx, { type, frequency, Q });
    filter.connect(out);
    return filter;
  };

  const padFilter = filtered('lowpass', 1500);
  const pad = [-7, 5, -4, 8].map((detune) => voice('triangle', padFilter, detune));
  const bass = voice('sawtooth', filtered('lowpass', 320, 1.2));
  const echo = new DelayNode(ctx, { delayTime: 0.42 });
  const feedback = new GainNode(ctx, { gain: 0.32 });
  const bell = new GainNode(ctx);
  bell.connect(out);
  bell.connect(echo).connect(feedback).connect(echo);
  echo.connect(out);
  const keys = voice('sine', bell);
  const keysOctave = voice('sine', bell);
  const lead = voice('triangle', bell);
  const kick = voice('sine', out);

  const drum = (type: BiquadFilterType, frequency: number): AudioParam => {
    const source = new AudioBufferSourceNode(ctx, { buffer: noise, loop: true });
    const gain = new GainNode(ctx, { gain: 0 });
    source.connect(gain).connect(filtered(type, frequency));
    source.start(0, gains.length % 2);
    gains.push(gain.gain);
    return gain.gain;
  };
  const hat = drum('highpass', 7500);
  const snare = drum('bandpass', 1800);

  const hit = (gain: AudioParam, at: number, level: number, attack: number, decay: number) => {
    gain.setTargetAtTime(level, at, attack / 3);
    gain.setTargetAtTime(0, at + attack, decay);
  };
  const note = (v: { pitch: AudioParam; gain: AudioParam }, midi: number, at: number, level: number, attack: number, decay: number) => {
    v.pitch.setValueAtTime(hz(midi), at);
    hit(v.gain, at, level, attack, decay);
  };

  let song: SongName | null = null;
  let step = 0;
  let next = 0;

  function play(name: SongName, index: number, at: number): void {
    const { bpm, parts } = SONGS[name];
    const sixteenth = 15 / bpm;
    const bar = Math.floor(index / 16);
    const inBar = index % 16;
    const part = parts[Math.floor(bar / 8) % parts.length];
    const [root, chord] = part.chords[bar % 8];
    if (inBar === 0) {
      pad.forEach((v, i) => {
        v.pitch.setValueAtTime(hz(chord[i]), at);
        v.gain.setTargetAtTime(0.07, at, 0.35);
        v.gain.setTargetAtTime(0.025, at + sixteenth * 13, 0.3);
      });
    }
    if (part.bass) {
      if (name === 'race') {
        if ([0, 3, 6, 10, 14].includes(inBar)) note(bass, inBar === 6 || inBar === 14 ? root + 12 : root, at, 0.2, 0.012, sixteenth * 1.3);
      } else if (inBar === 0) note(bass, root, at, 0.12, 0.08, sixteenth * 7);
    }
    if (part.drums > 0) {
      if (inBar % 4 === 0 && (part.drums === 2 || inBar % 8 === 0)) {
        kick.pitch.setValueAtTime(125, at);
        kick.pitch.setTargetAtTime(46, at + 0.005, 0.035);
        hit(kick.gain, at, 0.42, 0.005, 0.09);
      }
      if (inBar % 2 === 0) hit(hat, at, inBar % 4 === 2 ? 0.09 : 0.04, 0.003, 0.025);
      if (part.drums === 2 && (inBar === 4 || inBar === 12)) hit(snare, at, 0.2, 0.004, 0.06);
    }
    if (inBar % 2 === 0) {
      const rng = createRng(bar, `${name}${inBar}`);
      if (rng() < part.keys) {
        const midi = chord[Math.floor(rng() * 4)] + 12;
        note(keys, midi, at, 0.11, 0.008, 0.22);
        note(keysOctave, midi + 12, at, 0.025, 0.008, 0.12);
      }
      if (inBar % 4 === 0 && rng() < part.lead) note(lead, chord[Math.floor(rng() * 4)] + 24, at, 0.06, 0.04, sixteenth * 3);
    }
  }

  return {
    /** 앞으로 0.4초 분량을 예약한다. 곡이 바뀌면 처음부터 튼다. */
    update(name: SongName): void {
      const now = ctx.currentTime;
      if (name !== song) {
        for (const param of pitches) param.cancelScheduledValues(now);
        for (const param of gains) {
          param.cancelScheduledValues(now);
          param.setTargetAtTime(0, now, 0.04);
        }
        song = name;
        step = 0;
        next = now + 0.2;
      }
      // 프레임이 오래 끊겼으면 밀린 음을 몰아서 내지 않는다.
      if (next < now) next = now + 0.05;
      while (next < now + 0.4) {
        play(name, step++, next);
        next += 15 / SONGS[name].bpm;
      }
    },
  };
}
