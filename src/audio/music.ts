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
const C9sus: Chord = [36, [53, 55, 58, 62]];

interface Part {
  chords: Chord[];
  drums: 0 | 1 | 2;
  bass: boolean;
  keys: number;
  lead: number;
}

const VERSE = [Dm9, Dm9, Bb, C6, Gm9, Am7, Bb, C9];
const BRIDGE = [Gm9, C9, F9, Bb, Gm9, A7, Dm9, Dm9];

/** 레이스 곡: D단조, 108bpm. */
const RACE: { bpm: number; parts: Part[] } = {
  bpm: 108,
  parts: [
    { chords: VERSE, drums: 1, bass: false, keys: 0.25, lead: 0 },
    { chords: VERSE, drums: 2, bass: true, keys: 0.45, lead: 0 },
    { chords: BRIDGE, drums: 2, bass: true, keys: 0.3, lead: 0.4 },
    { chords: VERSE, drums: 2, bass: true, keys: 0.55, lead: 0.2 },
    { chords: BRIDGE, drums: 0, bass: true, keys: 0.2, lead: 0.3 },
  ],
};

/** 선율의 음 하나: [마디 안의 16분 위치, MIDI, 길이(16분)]. */
type Note = [number, number, number];

/** 메뉴의 주제. 뛰어오르는 첫 동기(A–C–F)를 화음마다 받아 8마디로 만든다. */
const THEME: Note[][] = [
  [[0, 69, 3], [3, 72, 3], [6, 77, 6], [12, 76, 2], [14, 72, 2]],
  [[0, 76, 4], [4, 72, 4], [8, 69, 7]],
  [[0, 69, 3], [3, 70, 3], [6, 74, 6], [12, 77, 2], [14, 81, 2]],
  [[0, 79, 8], [8, 77, 2], [10, 74, 6]],
  [[0, 69, 3], [3, 72, 3], [6, 77, 6], [12, 76, 2], [14, 77, 2]],
  [[0, 76, 4], [4, 79, 4], [8, 73, 8]],
  [[0, 77, 3], [3, 76, 3], [6, 74, 6], [12, 72, 2], [14, 69, 2]],
  [[0, 74, 6], [6, 76, 2], [8, 79, 8]],
];
/** 전개부의 선율. 긴 음으로 올라가며 기대감을 쌓는다. */
const RISE: Note[][] = [
  [[0, 74, 8], [8, 77, 8]],
  [[0, 76, 8], [8, 79, 8]],
  [[0, 77, 8], [8, 81, 8]],
  [[0, 79, 12], [12, 81, 2], [14, 82, 2]],
  [[0, 81, 12]],
  [[0, 77, 6], [8, 74, 6]],
  [[0, 74, 4], [4, 77, 4], [8, 81, 4], [12, 82, 4]],
  [[0, 84, 14]],
];

const THEME_CHORDS = [Bb, Am7, Gm9, C9sus, Bb, A7, Dm9, C9sus];
const RISE_CHORDS = [Dm9, Am7, Bb, C9sus, F9, Bb, Gm9, C9sus];

interface Section {
  bars: number;
  chords: Chord[];
  melody: Note[][] | null;
  /** 0 없음, 1 백비트, 2 네 박 킥. */
  drums: 0 | 1 | 2;
  bass: boolean;
  arpeggio: boolean;
  /** 선율을 한 옥타브 위에서도 겹친다. */
  double?: boolean;
}

/** 메뉴 곡: F장조(레이스 곡의 나란한조), 94bpm, 스윙. 38마디(약 97초)를 이음매 없이 되풀이한다. */
export const MENU_SONG: { bpm: number; sections: Section[] } = {
  bpm: 94,
  sections: [
    // 도입: 화음과 분산음에 첫 박부터 가벼운 리듬. 코스를 빨리 골라도 박자가 들리게 짧게 둔다.
    { bars: 2, chords: THEME_CHORDS, melody: null, drums: 0, bass: false, arpeggio: true },
    { bars: 8, chords: THEME_CHORDS, melody: THEME, drums: 1, bass: true, arpeggio: false },
    { bars: 8, chords: THEME_CHORDS, melody: THEME, drums: 1, bass: true, arpeggio: true },
    { bars: 8, chords: RISE_CHORDS, melody: RISE, drums: 2, bass: true, arpeggio: true },
    { bars: 8, chords: THEME_CHORDS, melody: THEME, drums: 1, bass: true, arpeggio: true, double: true },
    // 숨 고르기. 마지막 C9sus가 도입의 첫 화음(B♭)으로 이어진다.
    { bars: 4, chords: [Gm9, Am7, Bb, C9sus], melody: null, drums: 0, bass: true, arpeggio: false },
  ],
};
/** 메뉴의 음악 갈래 음량. */
export const MENU_LEVEL = 1;
/** 음악을 이만큼(초) 앞까지 예약한다. 도시를 읽느라 화면이 0.5초쯤 멈춰도 끊기지 않는다. */
const AHEAD = 2;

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
  // 메뉴 주제를 부는 음원: 누른 사각파에 살짝 어긋난 삼각파를 겹친다.
  const hookFilter = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2300, Q: 0.9 });
  hookFilter.connect(bell);
  const hookEdge = voice('square', hookFilter);
  const hookBody = voice('triangle', hookFilter, 9);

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

  function playRace(index: number, at: number): void {
    const { bpm, parts } = RACE;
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
    if (part.bass && [0, 3, 6, 10, 14].includes(inBar)) {
      note(bass, inBar === 6 || inBar === 14 ? root + 12 : root, at, 0.2, 0.012, sixteenth * 1.3);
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
      const rng = createRng(bar, `race${inBar}`);
      if (rng() < part.keys) {
        const midi = chord[Math.floor(rng() * 4)] + 12;
        note(keys, midi, at, 0.11, 0.008, 0.22);
        note(keysOctave, midi + 12, at, 0.025, 0.008, 0.12);
      }
      if (inBar % 4 === 0 && rng() < part.lead) note(lead, chord[Math.floor(rng() * 4)] + 24, at, 0.06, 0.04, sixteenth * 3);
    }
  }

  /** 길이만큼 이어지는 선율 음. */
  const sing = (v: { pitch: AudioParam; gain: AudioParam }, midi: number, at: number, level: number, seconds: number) => {
    v.pitch.setValueAtTime(hz(midi), at);
    v.gain.setTargetAtTime(level, at, 0.006);
    v.gain.setTargetAtTime(level * 0.6, at + 0.03, 0.25);
    v.gain.setTargetAtTime(0, at + seconds * 0.88, 0.04);
  };

  function playMenu(index: number, at: number): void {
    const { bpm, sections } = MENU_SONG;
    const sixteenth = 15 / bpm;
    const total = sections.reduce((sum, section) => sum + section.bars, 0);
    let bar = Math.floor(index / 16) % total;
    const inBar = index % 16;
    let n = 0;
    while (bar >= sections[n].bars) bar -= sections[n++].bars;
    const section = sections[n];
    const [root, chord] = section.chords[bar % section.chords.length];
    // 홀수 번째 16분은 살짝 늦게 쳐서 흔들리는 박자를 낸다.
    const swung = at + (inBar % 2) * sixteenth * 0.18;
    const lastBar = bar === section.bars - 1;
    const intro = section.drums === 0 && !section.bass;

    if (section.drums === 0 && inBar === 0) {
      pad.forEach((v, i) => {
        v.pitch.setValueAtTime(hz(chord[i]), at);
        v.gain.setTargetAtTime(0.06, at, 0.25);
        v.gain.setTargetAtTime(0.03, at + sixteenth * 13, 0.2);
      });
    } else if (section.drums > 0 && (inBar === 0 || inBar === 7)) {
      pad.forEach((v, i) => {
        v.pitch.setValueAtTime(hz(chord[i]), at);
        hit(v.gain, at, 0.075, 0.015, sixteenth * 1.8);
      });
    }

    if (section.bass) {
      const step = [0, 3, 6, 8, 11, 14].indexOf(inBar);
      if (section.drums === 0) {
        if (inBar === 0) note(bass, root, at, 0.16, 0.06, sixteenth * 8);
      } else if (step >= 0) note(bass, root + [0, 0, 12, 0, 7, 12][step], swung, 0.24, 0.01, sixteenth * 1.2);
    }

    const kicks = section.drums === 2 ? [0, 4, 8, 12] : section.drums === 1 ? [0, 7, 10] : intro ? [0, 8] : [];
    if (kicks.includes(inBar)) {
      kick.pitch.setValueAtTime(130, at);
      kick.pitch.setTargetAtTime(47, at + 0.005, 0.035);
      hit(kick.gain, at, intro || inBar === 7 ? 0.25 : 0.46, 0.005, 0.1);
    }
    // 마디 끝 4개의 16분을 두드려 다음 대목을 알린다.
    const fill = lastBar && inBar >= 12;
    if ((section.drums > 0 || intro) && (inBar === 4 || inBar === 12)) hit(snare, at, intro ? 0.12 : 0.26, 0.004, 0.07);
    else if (fill) hit(snare, swung, 0.07 + (inBar - 12) * 0.05, 0.003, 0.04);
    if (section.drums > 0 && (inBar % 2 === 0 || section.drums === 2 || inBar === 15)) {
      hit(hat, swung, inBar % 4 === 2 ? 0.1 : inBar % 2 ? 0.025 : 0.05, 0.003, 0.022);
    } else if (intro && inBar % 2 === 0) hit(hat, swung, inBar % 4 === 2 ? 0.07 : 0.04, 0.003, 0.022);

    if (section.arpeggio && inBar % 2 === 0) {
      const midi = chord[[0, 1, 2, 3, 2, 1, 2, 3][inBar / 2]] + 12;
      note(keys, midi, at, section.melody ? 0.045 : 0.09, 0.006, 0.12);
      note(keysOctave, midi + 12, at, 0.012, 0.006, 0.08);
    }

    // 숨 고르는 대목에서는 주제의 첫 두 마디를 건반으로 멀리서 들려준다.
    const phrase = section.melody?.[bar] ?? (section.drums === 0 && section.bass && bar < 2 ? THEME[bar] : null);
    const found = phrase?.find(([step]) => step === inBar);
    if (!found) return;
    const [, midi, length] = found;
    if (!section.melody) return sing(keys, midi, swung, 0.09, length * sixteenth);
    sing(hookEdge, midi, swung, 0.05, length * sixteenth);
    sing(hookBody, midi, swung, 0.12, length * sixteenth);
    if (section.double) sing(lead, midi + 12, swung, 0.035, length * sixteenth);
  }

  return {
    /** 앞으로 AHEAD초 분량을 예약한다. 곡이 바뀌면 지금 곡을 짧게 줄이고 처음부터 튼다. */
    update(name: SongName): void {
      const now = ctx.currentTime;
      if (name !== song) {
        for (const param of pitches) param.cancelScheduledValues(now);
        for (const param of gains) {
          param.cancelScheduledValues(now);
          param.setTargetAtTime(0, now, 0.1);
        }
        next = now + (song === null ? 0.05 : 0.35);
        song = name;
        step = 0;
      }
      // 화면이 AHEAD보다 오래 끊겼으면 밀린 음을 몰아서 내지 않는다.
      if (next < now) next = now + 0.05;
      while (next < now + AHEAD) {
        if (name === 'race') playRace(step++, next);
        else playMenu(step++, next);
        next += 15 / (name === 'race' ? RACE : MENU_SONG).bpm;
      }
    },
  };
}
