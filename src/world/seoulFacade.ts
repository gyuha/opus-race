import * as THREE from 'three';
import { FINISH, FINISH_GLSL } from './finish';
import { OFFICE_GLSL, ROOMS_GLSL } from './interior';
import { BAND, type Patch } from './night';

/** 가로등과 하늘에서 온 옅은 빛. 투광등이 없는 벽도 색이 읽히게 한다. 높이 오를수록 어둡다. */
export const CITY_GLOW = /* glsl */ `
/** 해 진 하늘의 푸른 빛과 거리에서 되비친 따뜻한 빛. 거리의 빛은 1층 처마를 넘으면 급히 줄지만 젖은 노면에서 되비친 몫이 위층까지 남고, 서쪽을 보는 면은 남은 노을을 받는다. */
vec3 cityGlow(vec3 p, vec3 n) {
  float h = max(p.y - textureLod(uLightMap, (p.xz + n.xz * 2. - uLightRect.xy) * uLightRect.zw, 0.).a, 0.);
  vec3 sky = mix(vec3(.15, .18, .24), vec3(.37, .35, .35), pow(clamp(.5 - .5 * n.x, 0., 1.), 2.)) * mix(.5, 1.15, n.y * .5 + .5);
  return sky + vec3(1.5, .98, .55) * (exp(-max(h - 3., 0.) / 3.2) + .10 * exp(-h / 22.));
}
`;

/** 창의 배열. 셰이더의 상수와 같다. punched 벽에 뚫은 창, ribbon 가로 띠창, curtain 유리 커튼월, ribs 세로 기둥 사이의 창, louver 가로 루버, blank 창 없는 돌벽, hive 벌집처럼 깎은 창틀, cells 둥근 구멍의 그물, arch 끝이 아치인 세로 창 홈, stagger 층마다 반 칸씩 어긋난 창(칸의 폭이 2m를 넘으면 짙은 창과 밝은 창의 바둑판), fins 유리 앞의 촘촘한 가로 핀 */
const MODE = { punched: 0, ribbon: 1, curtain: 2, ribs: 3, louver: 4, blank: 5, hive: 6, cells: 7, arch: 8, stagger: 9, fins: 10 } as const;

/** 외벽 한 가지. 색은 선형 값이다. */
interface Look {
  mode: keyof typeof MODE;
  wall: [number, number, number];
  /** 칸의 폭과 층고(m), 그 안에서 창이 차지하는 비율(가로, 세로) */
  grid: [number, number, number, number];
  /** 불 꺼진 유리(커튼월에서는 층 사이 판도)의 색과 켜진 창의 비율 */
  glass: [number, number, number, number];
  /** 저층부의 색과 높이(m). 높이가 0이면 저층부가 따로 없다. */
  base: [number, number, number, number];
  /** 등의 색(0 흰빛, 1 노란빛), 아래에서 올려 비추는 조명의 세기, 짝창 사이의 벽 폭(m), 1이면 이음매 없는 미장 벽 */
  lamp: [number, number, number?, number?];
}

const LOOKS = {
  // ── 이름 있는 건물과 그 부분: 색과 창 배열은 사진을 보고 어림했다. 앞의 이름은 건물, 재료 이름은 tools/city/seoul/masses.py가 나눈 덩어리에 쓴다. ──
  kyobo: { mode: 'ribbon', wall: [0.37, 0.235, 0.14], grid: [3, 3.75, 0.96, 0.42], glass: [0.03, 0.04, 0.05, 0.36], base: [0.06, 0.045, 0.04, 7.5], lamp: [0.45, 0.9] },
  kyoboGlass: { mode: 'curtain', wall: [0.1, 0.075, 0.06], grid: [1.6, 3.75, 0.95, 0.74], glass: [0.05, 0.08, 0.13, 0.4], base: [0.05, 0.05, 0.05, 0], lamp: [0.3, 0.2] },
  greenLouver: { mode: 'louver', wall: [0.17, 0.3, 0.22], grid: [4, 4, 0.9, 0.6], glass: [0.05, 0.08, 0.06, 0.1], base: [0.1, 0.1, 0.1, 0], lamp: [0.3, 0.2] },
  umber: { mode: 'blank', wall: [0.075, 0.05, 0.04], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.08, 0.06, 0.05, 0], lamp: [0.4, 0.4] },
  ktWest: { mode: 'ribs', wall: [0.56, 0.57, 0.58], grid: [1.9, 3.9, 0.66, 0.86], glass: [0.05, 0.065, 0.08, 0.32], base: [0.06, 0.075, 0.08, 9], lamp: [0.2, 0.4] },
  smoke: { mode: 'curtain', wall: [0.12, 0.13, 0.14], grid: [1.6, 3.9, 0.95, 0.7], glass: [0.035, 0.05, 0.062, 0.34], base: [0.05, 0.05, 0.05, 0], lamp: [0.2, 0.1] },
  metal: { mode: 'blank', wall: [0.55, 0.56, 0.57], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.2, 0, 0, 1] },
  white: { mode: 'blank', wall: [0.66, 0.65, 0.62], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.3, 0.25, 0, 1] },
  ktEast: { mode: 'curtain', wall: [0.42, 0.44, 0.44], grid: [1.5, 4.1, 0.95, 0.74], glass: [0.09, 0.13, 0.14, 0.4], base: [0.3, 0.29, 0.27, 9], lamp: [0.25, 0.3] },
  complex: { mode: 'ribs', wall: [0.2, 0.18, 0.16], grid: [2.15, 4.05, 0.8, 0.72], glass: [0.014, 0.017, 0.022, 0.24], base: [0.4, 0.385, 0.36, 7], lamp: [0.1, 0.7] },
  cement: { mode: 'blank', wall: [0.5, 0.485, 0.455], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.2, 0.45, 0, 1] },
  taupe: { mode: 'blank', wall: [0.4, 0.35, 0.3], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.3, 0.45, 0, 1] },
  annex: { mode: 'punched', wall: [0.6, 0.54, 0.45], grid: [3.6, 3.8, 0.52, 0.5], glass: [0.02, 0.028, 0.036, 0.3], base: [0.45, 0.41, 0.35, 8], lamp: [0.15, 0.5] },
  annexTop: { mode: 'punched', wall: [0.6, 0.54, 0.45], grid: [3.6, 8, 0.5, 0.82], glass: [0.02, 0.028, 0.036, 0.2], base: [0.45, 0.41, 0.35, 0], lamp: [0.15, 0.1] },
  museum: { mode: 'fins', wall: [0.56, 0.6, 0.59], grid: [1.6, 4.4, 1, 0.9], glass: [0.3, 0.37, 0.36, 0.12], base: [0.4, 0.39, 0.37, 5], lamp: [0.3, 0.5] },
  embassy: { mode: 'punched', wall: [0.46, 0.45, 0.43], grid: [6.4, 2.85, 0.9, 0.6], glass: [0.016, 0.034, 0.032, 0.24], base: [0.4, 0.39, 0.37, 4], lamp: [0.3, 0.6, 0, 1] },
  lattice: { mode: 'louver', wall: [0.24, 0.235, 0.23], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.2, 0.2, 0.2, 0], lamp: [0.3, 0.2] },
  arts: { mode: 'blank', wall: [0.42, 0.4, 0.36], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0.2], base: [0.42, 0.4, 0.36, 0], lamp: [0.8, 1.2] },
  ilmin: { mode: 'punched', wall: [0.56, 0.44, 0.29], grid: [4.3, 3.55, 0.56, 0.62], glass: [0.012, 0.012, 0.013, 0.4], base: [0.5, 0.39, 0.26, 4.2], lamp: [0.75, 0.9, 1.1, 0.75] },
  ilminStone: { mode: 'blank', wall: [0.6, 0.48, 0.33], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.75, 0.4, 0, 0.75] },
  pale: { mode: 'curtain', wall: [0.4, 0.42, 0.41], grid: [1.9, 3.8, 0.95, 0.8], glass: [0.08, 0.11, 0.11, 0.5], base: [0.05, 0.06, 0.06, 0], lamp: [0.35, 0.4] },
  post: { mode: 'ribbon', wall: [0.62, 0.62, 0.61], grid: [3.8, 3.85, 0.97, 0.5], glass: [0.05, 0.11, 0.22, 0.32], base: [0.5, 0.49, 0.47, 6], lamp: [0.2, 0.5] },
  dark: { mode: 'curtain', wall: [0.05, 0.055, 0.06], grid: [3.8, 5, 0.95, 0.8], glass: [0.02, 0.024, 0.03, 0.06], base: [0.02, 0.02, 0.02, 0], lamp: [0.2, 0] },
  media: { mode: 'curtain', wall: [0.46, 0.5, 0.49], grid: [1.7, 4.05, 0.95, 0.68], glass: [0.14, 0.19, 0.19, 0.42], base: [0.1, 0.13, 0.13, 17.5], lamp: [0.25, 0.3] },
  drum: { mode: 'curtain', wall: [0.4, 0.45, 0.44], grid: [1.4, 4.05, 0.95, 0.74], glass: [0.17, 0.215, 0.205, 0.5], base: [0.06, 0.09, 0.09, 18], lamp: [0.35, 0.3] },
  gwanghwamunBuilding: { mode: 'ribbon', wall: [0.52, 0.44, 0.34], grid: [3.4, 3.85, 0.97, 0.3], glass: [0.02, 0.024, 0.026, 0.3], base: [0.03, 0.035, 0.035, 9], lamp: [0.3, 0.3] },
  travertine: { mode: 'ribbon', wall: [0.7, 0.58, 0.44], grid: [3.4, 3.85, 0.97, 0.3], glass: [0.02, 0.024, 0.026, 0.3], base: [0.03, 0.035, 0.035, 9], lamp: [0.3, 0.3] },
  travertineTop: { mode: 'blank', wall: [0.7, 0.58, 0.44], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.4, 0.2] },
  teal: { mode: 'curtain', wall: [0.1, 0.13, 0.13], grid: [1.7, 3.85, 0.95, 0.76], glass: [0.035, 0.075, 0.085, 0.32], base: [0.03, 0.03, 0.03, 0], lamp: [0.2, 0.1] },
  sand: { mode: 'blank', wall: [0.54, 0.46, 0.355], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.5, 0.5, 0], lamp: [0.4, 0.2] },
  hyundai: { mode: 'ribbon', wall: [0.13, 0.095, 0.072], grid: [2.6, 3.13, 0.97, 0.54], glass: [0.02, 0.022, 0.026, 0.36], base: [0.06, 0.05, 0.045, 7], lamp: [0.4, 0.4] },
  graphite: { mode: 'blank', wall: [0.15, 0.155, 0.17], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.1, 0.1, 0.1, 0], lamp: [0.2, 0.2] },
  council: { mode: 'punched', wall: [0.67, 0.62, 0.52], grid: [3.3, 4.6, 0.36, 0.7], glass: [0.012, 0.014, 0.018, 0.3], base: [0.2, 0.085, 0.065, 2], lamp: [0.5, 0.45, 0, 1] },
  cream: { mode: 'blank', wall: [0.68, 0.615, 0.49], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.6, 0.5, 0.4, 0], lamp: [0.6, 1, 0, 1] },
  slit: { mode: 'curtain', wall: [0.03, 0.03, 0.035], grid: [0.9, 4.4, 0.9, 0.8], glass: [0.02, 0.022, 0.027, 0.3], base: [0.02, 0.02, 0.02, 0], lamp: [0.6, 0] },
  black: { mode: 'blank', wall: [0.018, 0.018, 0.02], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.02, 0.02, 0.02, 0], lamp: [0.3, 0.2] },
  plinth: { mode: 'blank', wall: [0.2, 0.085, 0.065], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.4, 0.1, 0.065, 0], lamp: [0.6, 0.2] },
  koreana: { mode: 'blank', wall: [0.58, 0.6, 0.62], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.35, 0.35, 0.36, 9], lamp: [0.2, 0.7] },
  anguk: { mode: 'curtain', wall: [0.16, 0.18, 0.2], grid: [1.35, 1.8, 0.94, 0.94], glass: [0.028, 0.045, 0.07, 0.1], base: [0.02, 0.02, 0.02, 0], lamp: [0.4, 0.1] },
  dtower: { mode: 'ribbon', wall: [0.25, 0.11, 0.065], grid: [3.4, 4.1, 0.92, 0.52], glass: [0.02, 0.022, 0.024, 0.6], base: [0.05, 0.04, 0.035, 5], lamp: [0.6, 0.7] },
  holesDark: { mode: 'punched', wall: [0.095, 0.08, 0.072], grid: [1.8, 2.05, 0.5, 0.5], glass: [0.03, 0.034, 0.04, 0.36], base: [0.05, 0.05, 0.05, 0], lamp: [0.35, 0.1] },
  holesCopper: { mode: 'punched', wall: [0.52, 0.3, 0.175], grid: [1.8, 2.05, 0.5, 0.5], glass: [0.016, 0.016, 0.018, 0.36], base: [0.05, 0.05, 0.05, 0], lamp: [0.35, 0.1] },
  silver: { mode: 'curtain', wall: [0.32, 0.35, 0.38], grid: [1.5, 4.1, 0.95, 0.72], glass: [0.09, 0.125, 0.165, 0.4], base: [0.05, 0.05, 0.05, 0], lamp: [0.2, 0.1] },
  umberFins: { mode: 'louver', wall: [0.23, 0.17, 0.14], grid: [4, 4, 0.9, 0.6], glass: [0.05, 0.05, 0.05, 0.1], base: [0.1, 0.1, 0.1, 0], lamp: [0.3, 0.1] },
  press: { mode: 'ribs', wall: [0.54, 0.5, 0.44], grid: [2.7, 3.9, 0.7, 0.8], glass: [0.014, 0.014, 0.016, 0.34], base: [0.3, 0.27, 0.24, 8], lamp: [0.3, 0.6] },
  sfc: { mode: 'punched', wall: [0.68, 0.545, 0.47], grid: [3.3, 3.95, 0.6, 0.56], glass: [0.04, 0.034, 0.032, 0.32], base: [0.4, 0.31, 0.25, 9], lamp: [0.4, 0.5] },
  bronze: { mode: 'curtain', wall: [0.045, 0.035, 0.03], grid: [1.3, 3.95, 0.95, 0.8], glass: [0.022, 0.017, 0.015, 0.28], base: [0.02, 0.02, 0.02, 0], lamp: [0.5, 0.1] },
  sfcWing: { mode: 'punched', wall: [0.68, 0.545, 0.47], grid: [4.4, 4, 0.66, 0.55], glass: [0.03, 0.027, 0.026, 0.34], base: [0.42, 0.33, 0.265, 8], lamp: [0.5, 0.9] },
  sfcStone: { mode: 'blank', wall: [0.65, 0.515, 0.44], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.4, 0.3, 0.25, 0], lamp: [0.4, 0.5] },
  plaza: { mode: 'hive', wall: [0.42, 0.35, 0.27], grid: [3.7, 3.3, 0.4, 0.46], glass: [0.05, 0.06, 0.075, 0.42], base: [0.03, 0.06, 0.035, 0], lamp: [0.85, 0.1] },
  cocoa: { mode: 'ribs', wall: [0.062, 0.038, 0.034], grid: [0.9, 4, 0.5, 0], glass: [0.02, 0.02, 0.02, 0], base: [0.05, 0.03, 0.03, 0], lamp: [0.4, 0.3] },
  tan: { mode: 'blank', wall: [0.33, 0.265, 0.205], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.3, 0.2, 0.1, 0], lamp: [0.6, 0.1] },
  moss: { mode: 'punched', wall: [0.05, 0.12, 0.07], grid: [2.75, 4.2, 0.8, 0.56], glass: [0.03, 0.026, 0.02, 0.2], base: [0.03, 0.03, 0.028, 4.4], lamp: [0.85, 0.5] },
  net: { mode: 'cells', wall: [0.6, 0.57, 0.52], grid: [0.9, 3.8, 0.5, 0.5], glass: [0.03, 0.03, 0.034, 0.5], base: [0.05, 0.05, 0.05, 0], lamp: [0.8, 0.6] },
  centro: { mode: 'stagger', wall: [0.34, 0.34, 0.37], grid: [1.75, 4.15, 0.5, 0.7], glass: [0.03, 0.045, 0.065, 0.16], base: [0.1, 0.1, 0.1, 0], lamp: [0.2, 0.2] },
  cage: { mode: 'stagger', wall: [0.34, 0.34, 0.37], grid: [1.75, 4.15, 0.5, 0.7], glass: [0.012, 0.018, 0.035, 0], base: [0.1, 0.1, 0.1, 0], lamp: [0.2, 0] },
  centroStone: { mode: 'punched', wall: [0.27, 0.205, 0.175], grid: [5, 4.6, 0.72, 0.66], glass: [0.03, 0.045, 0.05, 0.5], base: [0.03, 0.028, 0.028, 5.6], lamp: [0.6, 0.6] },
  lotteStore: { mode: 'blank', wall: [0.66, 0.62, 0.55], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.42, 0.38, 0.32, 9], lamp: [0.7, 2.4] },
  lotteGlass: { mode: 'curtain', wall: [0.4, 0.37, 0.31], grid: [1.5, 4.05, 0.95, 0.76], glass: [0.12, 0.11, 0.08, 0.8], base: [0.06, 0.06, 0.05, 0], lamp: [0.95, 0.1] },
  lotteHotel: { mode: 'ribs', wall: [0.72, 0.71, 0.69], grid: [1.9, 3.75, 0.62, 0.6], glass: [0.014, 0.014, 0.018, 0.14], base: [0.05, 0.05, 0.05, 0], lamp: [0.75, 0.2] },
  forecourt: { mode: 'ribbon', wall: [0.27, 0.15, 0.095], grid: [4, 4.4, 0.96, 0.3], glass: [0.03, 0.025, 0.02, 0.6], base: [0.24, 0.13, 0.085, 5], lamp: [0.95, 1.6] },
  redStone: { mode: 'punched', wall: [0.36, 0.15, 0.085], grid: [3.25, 3.75, 0.5, 0.48], glass: [0.018, 0.022, 0.028, 0.34], base: [0.22, 0.095, 0.055, 6], lamp: [0.45, 0.8] },
  scBank: { mode: 'blank', wall: [0.62, 0.57, 0.48], grid: [3.9, 3.8, 0.46, 1], glass: [0.01, 0.11, 0.13, 0.16], base: [0.5, 0.46, 0.38, 6], lamp: [0.3, 0.6] },
  scStone: { mode: 'blank', wall: [0.62, 0.57, 0.48], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.5, 0.46, 0.4, 0], lamp: [0.4, 0.8] },
  greenGlass: { mode: 'curtain', wall: [0.2, 0.26, 0.24], grid: [1.7, 3.9, 0.95, 0.74], glass: [0.06, 0.135, 0.12, 0.4], base: [0.05, 0.05, 0.05, 0], lamp: [0.3, 0.2] },
  azure: { mode: 'curtain', wall: [0.12, 0.18, 0.25], grid: [1.5, 3.85, 0.95, 0.74], glass: [0.04, 0.11, 0.2, 0.32], base: [0.05, 0.05, 0.05, 0], lamp: [0.25, 0.1] },
  imCenter: { mode: 'punched', wall: [0.56, 0.48, 0.38], grid: [3.3, 3.7, 0.64, 0.58], glass: [0.015, 0.13, 0.13, 0.3], base: [0.02, 0.17, 0.14, 10], lamp: [0.4, 0.5] },
  donga: { mode: 'blank', wall: [0.55, 0.46, 0.37], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.4, 0.33, 0.26, 7], lamp: [0.4, 0.7] },
  greyStone: { mode: 'blank', wall: [0.4, 0.385, 0.365], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.24, 0.23, 0.22, 6], lamp: [0.3, 0.7] },
  samsungFire: { mode: 'ribbon', wall: [0.6, 0.59, 0.57], grid: [4.6, 3.6, 0.97, 0.5], glass: [0.025, 0.038, 0.045, 0.34], base: [0.05, 0.05, 0.05, 0], lamp: [0.25, 0.4] },
  rosyBand: { mode: 'ribbon', wall: [0.43, 0.22, 0.165], grid: [3, 3.15, 0.97, 0.5], glass: [0.035, 0.02, 0.018, 0.34], base: [0.12, 0.065, 0.05, 7], lamp: [0.5, 0.7] },
  hana: { mode: 'curtain', wall: [0.15, 0.19, 0.24], grid: [1.6, 4.3, 0.95, 0.78], glass: [0.045, 0.1, 0.165, 0.32], base: [0.08, 0.11, 0.12, 9], lamp: [0.25, 0.3] },
  hanwha: { mode: 'punched', wall: [0.7, 0.7, 0.68], grid: [3.6, 3.9, 0.76, 0.74], glass: [0.035, 0.1, 0.18, 0.3], base: [0.42, 0.4, 0.36, 8], lamp: [0.1, 0.4] },
  dongduk: { mode: 'ribbon', wall: [0.47, 0.47, 0.46], grid: [3.4, 3.9, 0.97, 0.5], glass: [0.03, 0.1, 0.24, 0.26], base: [0.2, 0.2, 0.2, 5], lamp: [0.25, 0.5] },
  mirror: { mode: 'curtain', wall: [0.12, 0.16, 0.165], grid: [1.9, 3.75, 0.95, 0.8], glass: [0.07, 0.115, 0.125, 0.32], base: [0.1, 0.1, 0.1, 8], lamp: [0.3, 0.3] },
  redBrick: { mode: 'blank', wall: [0.19, 0.075, 0.05], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.2, 0.1, 0.08, 0], lamp: [0.6, 0.6] },
  daeil: { mode: 'punched', wall: [0.6, 0.595, 0.58], grid: [4.9, 3.9, 0.82, 0.48], glass: [0.03, 0.095, 0.17, 0.28], base: [0.2, 0.2, 0.2, 6], lamp: [0.3, 0.6] },
  kyowon: { mode: 'curtain', wall: [0.08, 0.13, 0.2], grid: [1.55, 3.7, 0.95, 0.76], glass: [0.03, 0.1, 0.2, 0.26], base: [0.05, 0.05, 0.05, 6], lamp: [0.2, 0.3] },
  twintree: { mode: 'fins', wall: [0.2, 0.26, 0.34], grid: [2.6, 3.75, 1, 0.84], glass: [0.022, 0.06, 0.12, 0.42], base: [0.05, 0.06, 0.07, 6], lamp: [0.35, 0.3] },
  kTwin: { mode: 'ribs', wall: [0.42, 0.46, 0.5], grid: [2.1, 3.9, 0.84, 0.9], glass: [0.025, 0.05, 0.085, 0.36], base: [0.05, 0.08, 0.08, 9], lamp: [0.25, 0.2] },
  kto: { mode: 'punched', wall: [0.74, 0.735, 0.72], grid: [3.3, 3.75, 0.6, 0.48], glass: [0.022, 0.026, 0.032, 0.38], base: [0.09, 0.09, 0.09, 6.5], lamp: [0.3, 0.7] },
  president: { mode: 'punched', wall: [0.46, 0.21, 0.14], grid: [3.5, 3, 0.8, 0.5], glass: [0.035, 0.04, 0.046, 0.42], base: [0.03, 0.03, 0.032, 0], lamp: [0.8, 0] },
  presidentTop: { mode: 'ribs', wall: [0.6, 0.59, 0.56], grid: [3.5, 3.2, 0.8, 0.8], glass: [0.05, 0.06, 0.07, 0.7], base: [0.03, 0.03, 0.03, 0], lamp: [0.7, 0] },
  screen: { mode: 'stagger', wall: [0.5, 0.36, 0.23], grid: [1.15, 1, 0.56, 0.56], glass: [0.05, 0.03, 0.02, 0], base: [0.03, 0.03, 0.03, 0], lamp: [0.9, 0.8] },
  kookje: { mode: 'ribbon', wall: [0.5, 0.38, 0.27], grid: [3, 3.8, 0.97, 0.72], glass: [0.04, 0.03, 0.022, 0.36], base: [0.12, 0.09, 0.07, 6], lamp: [0.5, 0.5] },
  tileWhite: { mode: 'punched', wall: [0.62, 0.59, 0.53], grid: [3.6, 3.3, 0.4, 0.4], glass: [0.022, 0.03, 0.036, 0.34], base: [0.3, 0.27, 0.23, 4.6], lamp: [0.5, 0.5] },
  tileBands: { mode: 'ribbon', wall: [0.62, 0.58, 0.51], grid: [3, 3.3, 0.96, 0.52], glass: [0.03, 0.095, 0.17, 0.3], base: [0.3, 0.27, 0.23, 0], lamp: [0.4, 0.3] },
  curvedDark: { mode: 'curtain', wall: [0.055, 0.05, 0.046], grid: [1.8, 3.6, 0.95, 0.6], glass: [0.03, 0.03, 0.03, 0.36], base: [0.05, 0.05, 0.05, 6], lamp: [0.35, 0.3] },
  skyrex: { mode: 'punched', wall: [0.43, 0.39, 0.345], grid: [3.6, 3.3, 0.76, 0.66], glass: [0.035, 0.085, 0.135, 0.36], base: [0.3, 0.27, 0.24, 5], lamp: [0.5, 0.2] },
  semicolon: { mode: 'ribbon', wall: [0.7, 0.69, 0.67], grid: [2.4, 3.6, 0.97, 0.54], glass: [0.024, 0.085, 0.18, 0.26], base: [0.05, 0.05, 0.055, 9], lamp: [0.3, 0.5] },
  oldStone: { mode: 'punched', wall: [0.48, 0.42, 0.34], grid: [3.2, 3.9, 0.4, 0.56], glass: [0.02, 0.024, 0.028, 0.36], base: [0.4, 0.35, 0.28, 4.4], lamp: [0.6, 1] },
  centerOne: { mode: 'curtain', wall: [0.36, 0.43, 0.5], grid: [1.6, 4.3, 0.95, 0.8], glass: [0.11, 0.17, 0.24, 0.32], base: [0.3, 0.3, 0.3, 0], lamp: [0.25, 0.2] },
  g1: { mode: 'stagger', wall: [0.5, 0.55, 0.6], grid: [3.2, 4.1, 0.5, 0.86], glass: [0.04, 0.09, 0.16, 0.4], base: [0.05, 0.05, 0.05, 0], lamp: [0.25, 0.1] },
  avenuel: { mode: 'ribs', wall: [0.6, 0.52, 0.41], grid: [3.6, 3.8, 0.6, 0.66], glass: [0.03, 0.04, 0.045, 0.36], base: [0.5, 0.45, 0.37, 12], lamp: [0.6, 1.2] },
  hyde: { mode: 'curtain', wall: [0.42, 0.42, 0.44], grid: [3.2, 4.6, 0.95, 0.66], glass: [0.075, 0.075, 0.13, 0.36], base: [0.4, 0.37, 0.33, 14], lamp: [0.35, 0.6] },
  blueGlass: { mode: 'curtain', wall: [0.06, 0.1, 0.16], grid: [1.7, 3.95, 0.95, 0.78], glass: [0.025, 0.08, 0.19, 0.2], base: [0.03, 0.04, 0.06, 9], lamp: [0.2, 0.2] },
  oliveGrid: { mode: 'punched', wall: [0.16, 0.18, 0.155], grid: [3.2, 3.7, 0.76, 0.56], glass: [0.035, 0.055, 0.045, 0.4], base: [0.1, 0.11, 0.1, 7], lamp: [0.4, 0.3] },
  umberGlass: { mode: 'curtain', wall: [0.13, 0.11, 0.09], grid: [1.6, 3.7, 0.95, 0.62], glass: [0.03, 0.03, 0.03, 0.4], base: [0.05, 0.05, 0.05, 6], lamp: [0.4, 0.3] },
  seorin: { mode: 'punched', wall: [0.05, 0.055, 0.065], grid: [3.3, 4.3, 0.78, 0.74], glass: [0.045, 0.062, 0.08, 0.4], base: [0.06, 0.065, 0.075, 10], lamp: [0.25, 0.3] },
  lemeilleur: { mode: 'ribs', wall: [0.52, 0.47, 0.38], grid: [3.4, 3.45, 0.56, 0.8], glass: [0.035, 0.07, 0.06, 0.4], base: [0.3, 0.26, 0.2, 9], lamp: [0.7, 0.5] },
  grand: { mode: 'curtain', wall: [0.4, 0.43, 0.46], grid: [1.6, 4.2, 0.95, 0.76], glass: [0.07, 0.11, 0.15, 0.42], base: [0.2, 0.2, 0.2, 9], lamp: [0.25, 0.3] },
  arcade: { mode: 'arch', wall: [0.56, 0.555, 0.54], grid: [4, 3.9, 0.56, 0.82], glass: [0.02, 0.024, 0.03, 0.36], base: [0.4, 0.39, 0.37, 8], lamp: [0.3, 0.5] },
  terracotta: { mode: 'punched', wall: [0.4, 0.235, 0.135], grid: [3, 3.7, 0.56, 0.52], glass: [0.02, 0.022, 0.026, 0.36], base: [0.3, 0.2, 0.13, 6], lamp: [0.5, 0.5] },
  hotel: { mode: 'punched', wall: [0.5, 0.45, 0.37], grid: [3.6, 3.5, 0.6, 0.66], glass: [0.02, 0.022, 0.026, 0.5], base: [0.42, 0.36, 0.28, 11], lamp: [0.95, 1.1] },
  rose: { mode: 'punched', wall: [0.36, 0.235, 0.185], grid: [3, 3.8, 0.6, 0.6], glass: [0.016, 0.018, 0.022, 0.38], base: [0.32, 0.24, 0.2, 9], lamp: [0.5, 1] },
  smoked: { mode: 'curtain', wall: [0.16, 0.17, 0.18], grid: [1.6, 4, 0.95, 0.7], glass: [0.03, 0.05, 0.06, 0.46], base: [0.2, 0.2, 0.2, 9], lamp: [0.2, 0.3] },
  whiteBands: { mode: 'ribbon', wall: [0.58, 0.57, 0.54], grid: [3.2, 3.7, 0.95, 0.46], glass: [0.02, 0.026, 0.032, 0.36], base: [0.3, 0.29, 0.28, 6], lamp: [0.25, 0.7] },
  buff: { mode: 'punched', wall: [0.5, 0.41, 0.3], grid: [3.4, 3.8, 0.66, 0.56], glass: [0.016, 0.02, 0.026, 0.3], base: [0.34, 0.3, 0.25, 8], lamp: [0.15, 0.6] },
  // 광교의 은행 저층부, 푸른 반사 유리, 회백색 불투명 유리, 세로 유리 띠, 아치 건물의 유리와 핀 상자, 흰 상자
  gwanggyo: { mode: 'ribs', wall: [0.66, 0.65, 0.62], grid: [2.1, 6.6, 0.72, 0.86], glass: [0.03, 0.045, 0.05, 0.4], base: [0.03, 0.035, 0.04, 4.7], lamp: [0.2, 0.7, 0, 1] },
  rust: { mode: 'blank', wall: [0.19, 0.068, 0.045], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.19, 0.068, 0.045, 0], lamp: [0.9, 0.7, 0, 1] },
  reflect: { mode: 'curtain', wall: [0.08, 0.14, 0.22], grid: [1.9, 3.43, 0.95, 0.8], glass: [0.035, 0.11, 0.21, -0.07], base: [0.03, 0.04, 0.06, 0], lamp: [0.15, 0.1] },
  frost: { mode: 'curtain', wall: [0.5, 0.515, 0.53], grid: [1.5, 3.2, 0.97, 0.1], glass: [0.24, 0.25, 0.262, 0.05], base: [0.05, 0.05, 0.05, 0], lamp: [0.2, 0.2] },
  scGlass: { mode: 'curtain', wall: [0.03, 0.08, 0.09], grid: [2.3, 3.8, 0.97, 0.88], glass: [0.02, 0.12, 0.14, 0.2], base: [0.03, 0.03, 0.03, 0], lamp: [0.25, 0.1] },
  archGlass: { mode: 'curtain', wall: [0.4, 0.42, 0.44], grid: [1.5, 4.1, 0.95, 0.84], glass: [0.06, 0.11, 0.17, 0.42], base: [0.3, 0.3, 0.3, 5], lamp: [0.45, 0.5] },
  finBox: { mode: 'ribs', wall: [0.62, 0.62, 0.61], grid: [1.1, 4.2, 0.74, 0.9], glass: [0.05, 0.08, 0.11, 0.3], base: [0.03, 0.03, 0.03, 0], lamp: [0.3, 0.2, 0, 1] },
  whiteBox: { mode: 'blank', wall: [0.62, 0.61, 0.59], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.1, 0.1, 0.1, 4.4], lamp: [0.3, 0.8] },
  // ── 나머지 건물 ──
  basalt: { mode: 'punched', wall: [0.19, 0.195, 0.2], grid: [3.3, 3.1, 0.64, 0.6], glass: [0.045, 0.065, 0.085, 0.34], base: [0.05, 0.05, 0.055, 7], lamp: [0.3, 0.3] },
  blueBands: { mode: 'ribbon', wall: [0.06, 0.1, 0.15], grid: [2.4, 3.85, 0.97, 0.78], glass: [0.045, 0.16, 0.31, 0.2], base: [0.05, 0.05, 0.05, 0], lamp: [0.25, 0.1] },
  koreanaGlass: { mode: 'curtain', wall: [0.36, 0.385, 0.41], grid: [1.5, 3.4, 0.95, 0.56], glass: [0.1, 0.13, 0.165, 0.12], base: [0.05, 0.05, 0.05, 0], lamp: [0.2, 0.2] },
  skyrexBase: { mode: 'punched', wall: [0.43, 0.39, 0.345], grid: [4.4, 3.4, 0.84, 0.72], glass: [0.035, 0.085, 0.135, 0.4], base: [0.3, 0.27, 0.24, 4.2], lamp: [0.5, 0.2] },
  granite: { mode: 'punched', wall: [0.43, 0.41, 0.385], grid: [3.0, 3.7, 0.56, 0.56], glass: [0.018, 0.022, 0.028, 0.3], base: [0.26, 0.25, 0.24, 5.5], lamp: [0.3, 0.5] },
  brick: { mode: 'punched', wall: [0.21, 0.115, 0.082], grid: [3.1, 3.4, 0.5, 0.5], glass: [0.02, 0.022, 0.026, 0.32], base: [0.2, 0.19, 0.18, 4.6], lamp: [0.75, 0.3] },
  beige: { mode: 'ribbon', wall: [0.5, 0.43, 0.33], grid: [3.3, 3.6, 0.93, 0.46], glass: [0.018, 0.022, 0.026, 0.34], base: [0.27, 0.24, 0.21, 5], lamp: [0.45, 0.4] },
  glassy: { mode: 'curtain', wall: [0.36, 0.38, 0.4], grid: [1.5, 4.0, 0.95, 0.72], glass: [0.045, 0.075, 0.085, 0.44], base: [0.28, 0.28, 0.28, 8], lamp: [0.25, 0.3] },
  slate: { mode: 'ribs', wall: [0.27, 0.28, 0.3], grid: [2.4, 3.9, 0.6, 0.68], glass: [0.016, 0.02, 0.028, 0.36], base: [0.2, 0.2, 0.21, 6], lamp: [0.2, 0.4] },
  tile: { mode: 'punched', wall: [0.52, 0.5, 0.46], grid: [3.2, 3.3, 0.6, 0.5], glass: [0.02, 0.024, 0.03, 0.36], base: [0.2, 0.18, 0.16, 4.2], lamp: [0.6, 0.2] },
  palace: { mode: 'blank', wall: [0.24, 0.1, 0.06], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0], base: [0.3, 0.27, 0.23, 1], lamp: [1, 0.6] },
} satisfies Record<string, Look>;

const NAMED: Record<string, keyof typeof LOOKS> = {
  osm_way_141957172: 'kyobo', osm_way_141957176: 'ktWest', osm_way_525629947: 'ktEast', osm_way_196076051: 'complex', osm_way_196076050: 'annex',
  osm_way_141957171: 'museum', osm_way_1215689839: 'museum', osm_way_196079106: 'embassy', osm_way_223158436: 'arts', osm_way_223158439: 'arts', osm_way_543729862: 'arts',
  osm_way_223166193: 'media', osm_way_141779172: 'ilmin', osm_way_141957147: 'post', osm_way_142096705: 'travertine', osm_way_142096702: 'basalt',
  osm_way_377289798: 'koreana', osm_way_223418692: 'council', osm_way_537163288: 'hotel', osm_way_506252766: 'dtower', osm_way_233593643: 'lemeilleur', osm_way_141957173: 'seorin',
  osm_way_233593617: 'press', osm_way_332565592: 'sfc', osm_way_1215689859: 'sfcWing', osm_way_1215689858: 'sfcWing', osm_way_332565595: 'arcade', osm_way_332565598: 'arcade',
  osm_way_233593619: 'plaza', osm_way_233593641: 'blueGlass', osm_way_233593622: 'hanwha', osm_way_233593644: 'president', osm_way_233593627: 'oliveGrid', osm_way_233593640: 'curvedDark',
  osm_way_233593626: 'blueGlass', osm_way_196077510: 'terracotta', osm_relation_18709268: 'grand',
  // 율곡로·우정국로·종각·을지로입구 둘레의 큰 건물
  osm_way_446597148: 'twintree', osm_way_446597149: 'twintree', osm_way_560045906: 'anguk', osm_way_355644303: 'dongduk', osm_way_840120858: 'centro', osm_way_840120859: 'centro',
  // 도로명 주소가 사진 자료와 맞은 건물
  osm_way_400821755: 'forecourt', osm_way_142096704: 'imCenter', osm_way_431428106: 'donga', osm_way_431428105: 'greyStone', osm_way_518561379: 'greyStone', osm_way_233593620: 'samsungFire', osm_way_233593621: 'rosyBand',
  osm_way_506246962: 'daeil', osm_way_355849661: 'kyowon', osm_way_554305325: 'kTwin', osm_way_223158453: 'kTwin', osm_way_256815224: 'kto', osm_way_431428104: 'kookje', osm_way_492414693: 'tileWhite',
  osm_way_609732052: 'semicolon', osm_way_512604959: 'skyrex', osm_way_358297322: 'gwanggyo', osm_way_772209894: 'frost', osm_way_555212631: 'archGlass', osm_way_1279049505: 'archGlass', osm_way_555212633: 'whiteBox', osm_way_609732053: 'oldStone', osm_way_332565611: 'mirror', osm_way_358295173: 'centerOne', osm_way_1: 'g1', osm_way_233592423: 'avenuel', osm_way_609732051: 'hyde',
  osm_way_358297315: 'press', osm_way_554305316: 'grand', osm_way_223158455: 'kTwin', osm_way_196079103: 'whiteBands', osm_way_512604958: 'hyundai', osm_way_997854850: 'smoked', osm_way_332565589: 'rose',
  osm_way_141957146: 'post', osm_way_142096706: 'gwanghwamunBuilding', osm_way_233593634: 'greenGlass', osm_way_431428103: 'kookje', osm_way_358295174: 'grand', osm_way_1010216758: 'blueGlass', osm_way_555337332: 'annex',
  osm_way_555337331: 'lemeilleur', osm_way_555212412: 'arcade', osm_way_555212411: 'gwanghwamunBuilding', osm_way_233593645: 'teal', osm_way_544015940: 'rosyBand', osm_way_142096701: 'grand', osm_way_821108000: 'hyundai',
  osm_way_223418027: 'kto', osm_way_518561421: 'grand', osm_way_512604960: 'press',
  osm_way_223158459: 'scBank', osm_way_141957167: 'redStone', osm_way_223165015: 'hana', osm_way_223165016: 'blueGlass', osm_way_233592424: 'lotteStore', osm_way_117914845: 'lotteHotel',
};
const names = Object.keys(LOOKS) as (keyof typeof LOOKS)[];

/** 건물의 외벽 번호. 나눠 세운 덩어리의 번호는 '건물#외벽'이고, 이름 없는 건물은 높이와 쓰임으로 나눈다. */
export function seoulLook(id: string, usage: string, height: number, seed: number): number {
  const pick = (...list: (keyof typeof LOOKS)[]) => list[Math.floor(seed * list.length) % list.length];
  const part = id.split('#')[1];
  if (part) return names.indexOf(part as keyof typeof LOOKS);
  return names.indexOf(NAMED[id] ?? (usage === 'palace' ? 'palace' : height > 58 ? pick('glassy', 'slate', 'granite', 'glassy', 'whiteBands') : height > 24 ? pick('granite', 'beige', 'glassy', 'brick', 'whiteBands', 'slate') : pick('tile', 'brick', 'granite', 'beige', 'brick', 'tile')));
}

/** 마감재. 적지 않은 것은 유리와 금속 외벽이 금속판, 이음매 없는 벽이 미장, 나머지는 버너구이 화강석이다. */
const FINISHES: Partial<Record<keyof typeof LOOKS, keyof typeof FINISH>> = {
  kyobo: 'brick', brick: 'brick', redBrick: 'brick', terracotta: 'brick', tile: 'brick', tileWhite: 'brick', tileBands: 'brick', rosyBand: 'brick', president: 'brick', dtower: 'brick',
  hyundai: 'honed', gwanghwamunBuilding: 'honed', travertine: 'honed', sfc: 'honed', sfcWing: 'honed', sfcStone: 'honed', redStone: 'honed', black: 'honed', centroStone: 'honed', scStone: 'honed', slate: 'honed', rose: 'honed', kookje: 'honed',
  embassy: 'concrete', kto: 'concrete', oliveGrid: 'concrete', beige: 'concrete', daeil: 'concrete',
  basalt: 'metal', graphite: 'metal', seorin: 'metal', semicolon: 'metal', samsungFire: 'metal', kTwin: 'metal', koreana: 'metal', skyrex: 'metal', skyrexBase: 'metal', hanwha: 'metal', palace: 'render',
};
const finishOf = (name: keyof typeof LOOKS, { mode, lamp }: Look) =>
  FINISH[FINISHES[name] ?? (['curtain', 'fins', 'louver', 'stagger'].includes(mode) ? 'metal' : lamp[3] ? 'render' : 'flamed')];

const table = names.flatMap((name) => {
  const look = LOOKS[name] as Look, { mode, wall, grid, glass, base, lamp } = look;
  // 마지막 칸은 이음매 없음(0, 1) + 마감재 × 2
  return [...wall, MODE[mode], ...grid, ...glass, ...base, lamp[0], lamp[1], lamp[2] ?? 0, (lamp[3] ?? 0) + finishOf(name, look) * 2];
});
// 외벽마다 vec4 다섯 개. 유니폼 배열로는 휴대폰의 한도를 넘는다.
const looks = new THREE.DataTexture(new Float32Array(table), 5, names.length, THREE.RGBAFormat, THREE.FloatType);
looks.needsUpdate = true;

/** 서울의 외벽. 벽 좌표 vWallUv는 (가로 m, 바닥에서 높이 m), vWall은 (벽 폭, 길의 높이, 꼭대기, 표시)다. */
export const SEOUL_FACADE: Pick<Patch, 'key' | 'fragmentHead' | 'surface' | 'light'> & { looks: THREE.DataTexture } = {
  looks,
  key: 'facade-seoul',
  fragmentHead: /* glsl */ `
    uniform highp sampler2D uLook;
    varying vec2 vWallUv;
    flat varying vec4 vWall;
    flat varying vec4 vStyle;
    ${BAND}
    ${CITY_GLOW}
    ${ROOMS_GLSL}
    ${FINISH_GLSL}
    ${OFFICE_GLSL}`,
  surface: /* glsl */ `
    vec3 N = normalize(vNightNormal), T = normalize(vec3(N.z, 0., -N.x));
    int look = int(vStyle.x + .5);
    vec4 body = texelFetch(uLook, ivec2(0, look), 0), grid = texelFetch(uLook, ivec2(1, look), 0), pane = texelFetch(uLook, ivec2(2, look), 0), plinth = texelFetch(uLook, ivec2(3, look), 0), lamp = texelFetch(uLook, ivec2(4, look), 0);
    float mode = body.w, seed = vStyle.y, flags = vWall.w, stuff = floor(lamp.w * .5);
    lamp.w -= stuff * 2.;
    bool lifted = flags > 7.5, named = vStyle.x < ${(names.indexOf('granite') - 0.5).toFixed(1)};    // 땅에서 떨어진 덩어리에는 저층부와 아래에서 비추는 빛이 없다
    if (lifted) { flags -= 8.; plinth.w = 0.; lamp.y = 0.; }
    float width = max(vWall.x, .5), u = vWallUv.x, v = vWallUv.y - vWall.y, top = vWall.z - vWall.y;
    vec2 fw = max(fwidth(vec2(u, v)), 1e-4);
    // 이름 없는 건물은 같은 외벽이라도 칸의 폭과 층고, 창의 폭을 조금씩 바꾼다. tools/city/seoul/street.py의 facades()가 같은 식을 쓴다.
    if (!named) grid.xyz = vec3(grid.x * (.84 + .42 * fract(seed * 7.)), grid.y * (.94 + .16 * fract(seed * 11.)), min(grid.z * (.82 + .36 * fract(seed * 17.)), .95));
    // 낮은 건물은 1층을 낮추고 남은 높이를 층수로 고르게 나눠, 창 없는 띠가 남지 않는다
    if (!named && !lifted && top < 24.) {
      if (top < 14.) plinth.w = min(plinth.w, 4.2);
      if (top - plinth.w > 2.4) grid.y = (top - plinth.w - .62) / max(1., floor((top - plinth.w - .5) / grid.y + .35));
    }
    float first = plinth.w, bays = max(1., floor(width / grid.x + .5)), bay = width / bays;
    float level = floor((v - first) / grid.y), slip = mode > 8.5 && mode < 9.5 && grid.x < 2. ? .5 * bay * mod(level, 2.) : 0., column = clamp(floor((u + slip) / bay), 0., bays);   // slip: 층마다 어긋난 창
    if (slip <= 0.) column = min(column, bays - 1.);
    float x = u + slip - column * bay, y = v - first - level * grid.y;
    vec3 cell = hash32(vec2(column + seed * 517., level * 3.7 + floor(N.x * 7.3 + 20.) + floor(N.z * 7.3 + 20.) * 41.)), row = hash32(vec2(level * 1.7 + seed * 211., 5.));
    bool upper = level >= 0. && first + (level + 1.) * grid.y < top - .6, blind = flags >= 4. || width < 1.8;
    if (mode > 8.5 && mode < 9.5 && grid.y > 2.) pane.rgb *= grid.x < 2. ? mix(.6, 1.4, cell.y) : mod(column + level, 2.) > .5 ? 3.4 : .35;
    // 창
    float side = bay * (1. - grid.z) * .5, sill = grid.y * (1. - grid.w) * .55, head = sill + grid.y * grid.w;
    if (mode > .5 && mode < 1.5) side = 0.;
    bool windows = mode < 4.5 || mode > 5.5 && mode < 6.5 || mode > 7.5;
    float glass = upper && !blind && windows ? band(x, side, bay - side, fw.x) * band(y, sill, head, fw.y) : 0.;
    // 저층부에서 꼭대기 아래까지 한 번에 뚫린 창 홈
    float slot = 0.;
    if (mode > 7.5 && mode < 8.5) {
      float r = bay * .5 - side, d = x - bay * .5;
      slot = band(x, side, bay - side, fw.x) * smoothstep(-fw.y, fw.y, top - 4. - r + sqrt(max(r * r - d * d, 0.)) - v) * step(first, v);
      glass *= slot;
    }
    if (lamp.z > 0.) glass *= 1. - band(x, (bay - lamp.z) * .5, (bay + lamp.z) * .5, fw.x);
    float trimHole = 0.;
    // 벽: 판의 이음매, 층 사이의 그늘, 흘러내린 물때
    vec2 plate = mode < .5 || mode > 4.5 ? vec2(1.5, .9) : vec2(bay, grid.y * .5);
    vec2 q = vec2(u, v - first) / plate, f = abs(fract(q) - .5) * plate, joint = plate * .5 - f;
    float seen = clamp(1.4 - max(fw.x / plate.x, fw.y / plate.y) * 2.5, 0., 1.) * (1. - lamp.w);
    float seam = 1. - .4 * seen * (1. - smoothstep(.006, .012 + max(fw.x, fw.y), min(joint.x, joint.y)));
    float grime = noise(vec2(u * .8, v * .11) + seed * 90.) * .6 + noise(vec2(u * 3.7, v * .4) + seed * 40.) * .4;
    vec3 paint = body.rgb * seam * mix(1., mix(.88, 1.1, hash12(floor(q) + seed * 31.)), seen) * mix(.7, 1.1, grime);
    // 마감재의 결. 저층부는 연마한 돌이다
    if (v < first && first > 2.) stuff = 1.;
    vec2 tilt = vec2(0.);
    vec4 skin = wallFinish(stuff, vec2(u, v), floor(q) + floor(seed * 97.), plate, fw, tilt);
    tilt += sign(fract(q) - .5) * smoothstep(.022, .006, joint) * .5 * clamp(1.4 - max(fw.x, fw.y) * 40., 0., 1.) * seen;
    float run = wetRun(vec2(u, v), v < first ? first - v : y > sill ? 9. : sill - y, seed) * smoothstep(top + .1, top - .8, v);
    if (mode > 1.5 && mode < 2.5 || mode > 9.5) paint = mix(body.rgb, pane.rgb * 1.8 + .02, mode > 9.5 ? 1. : band(x, .05, bay - .05, fw.x)) * mix(.8, 1.05, grime);
    // 창 둘레의 깊이: 윗벽 그늘과 창턱의 밝은 선
    if (upper && !blind && mode < .5) paint *= 1. - .35 * band(y, head, head + .14, fw.y) * band(x, side, bay - side, fw.x) + .25 * band(y, sill - .12, sill, fw.y) * band(x, side, bay - side, fw.x);
    if (mode > 2.5 && mode < 3.5 && !blind) paint *= mix(named ? .2 : .42, 1.12, 1. - band(x, side, bay - side, fw.x));
    paint *= 1. - .85 * slot;
    // 유리 앞에 층마다 네 줄씩 나온 가로 핀: 핀은 빛을 받고 바로 아래 유리에는 그늘이 진다
    if (mode > 9.5 && v > first) {
      float pitch = grid.y / 4., h = mod(v - first, pitch), fin = band(h, 0., .24, fw.y);
      paint = mix(paint * (1. - .4 * smoothstep(pitch * .5, pitch, h)), body.rgb, fin);
      glass *= 1. - fin;
    }
    if (mode > 3.5 && mode < 4.5) paint *= mix(.86, mix(.45, 1.15, smoothstep(.1, .5, fract(v / .4))), clamp(1.4 - fw.y / .4 * 2.5, 0., 1.));
    // 창에서 바깥으로 네 면이 기울어 나온 틀. 면마다 하늘빛을 받는 정도가 다르다.
    if (mode > 5.5 && mode < 6.5 && upper) {
      vec2 p = (vec2(x, y) - vec2(bay, grid.y) * .5) / (vec2(bay, grid.y) * .5), a = max(abs(p) - vec2(grid.z, grid.w), 0.) / (1. - vec2(grid.z, grid.w));
      float facet = a.x > a.y ? p.x > 0. ? 1.02 : .72 : p.y > 0. ? .42 : 1.45;
      paint *= mix(.88, facet, clamp(1.4 - max(fw.x, fw.y) * .8, 0., 1.));
    }
    // 크기가 다른 둥근 구멍이 뚫린 그물
    if (mode > 6.5 && mode < 7.5) {
      vec2 g = vec2(u, v) / grid.x; g.x += .5 * mod(floor(g.y), 2.);
      vec2 r = hash32(vec2(floor(g))).xy, d = (fract(g) - .5 - (r - .5) * .12) / vec2(.24 + .34 * r.x, .22 + .34 * r.y);
      float hole = smoothstep(1.08, .95, length(d));
      paint = mix(paint, pane.rgb, hole); trimHole = hole;
    }
    paint *= 1. - .3 * smoothstep(1.1, .9, top - v) * step(.6, top - v) ;
    if (v > top - .6) paint = body.rgb * 1.1;

    // 불빛 띠: 어떤 건물은 모서리나 꼭대기에 가는 줄조명을 두른다
    vec3 trim = vec3(0.);
    if (mod(flags, 2.) > .5 && top > 22. && !blind && !named) {
      vec3 tint = fract(seed * 23.) < .55 ? vec3(1., .8, .52) : fract(seed * 23.) < .8 ? vec3(.7, .86, 1.) : vec3(.45, .7, 1.);
      float edge = min(u, width - u), soft = max(fw.x, .02);
      if (fract(seed * 41.) < .34) trim += tint * 1.6 * smoothstep(.16 + soft, .16, edge) * step(first, v) * min(1., .16 / soft);
      if (fract(seed * 53.) < .38) trim += tint * (1.5 * band(v, top - .5, top - .34, fw.y) + .22 * smoothstep(3.2, 0., top - .5 - v) * step(v, top - .5));
    }
    trim += trimHole * vec3(1., .72, .42) * .03;
    // 저층부: 기둥 사이의 높은 유리와 로비
    bool ground = v < first && first > 2. && !blind;
    float lobby = 0.;
    bool mezzanine = false;
    if (v < first) {
      paint = plinth.rgb * mix(.75, 1.1, grime) * (1. - .45 * seen * (1. - smoothstep(.006, .012 + fw.y, abs(fract(v / .9) - .5) * -.9 + .45)));
      if (ground) {
        float span = max(bay, 1.) * ceil(5. / max(bay, 1.)), px = mod(u, span);
        bool open = hash12(vec2(floor(u / span) + seed * 77., 2.)) < (mod(flags, 2.) > .5 ? .85 : .6);
        // 높은 저층부는 로비 위에 중이층의 창을 한 줄 낸다
        float head_ = first > 6.2 ? 4.3 : first - 1.1;
        lobby = open ? band(px, .55, span - .55, fw.x) * band(v, .25, head_, fw.y) : 0.;
        float bars = 1. - .85 * (1. - band(mod(px - .55, 1.6), .035, 1.565, fw.x)) - .85 * band(v, 2.75, 2.85, fw.y);
        x = px; y = v; glass = max(lobby * bars, 0.);
        if (first > 6.2) {
          float bx = mod(u, bay), upper_ = band(bx, bay * .14, bay * .86, fw.x) * band(v, 5.15, first - .75, fw.y);
          paint *= 1. - .4 * band(v, 4.7, 4.82, fw.y);
          if (lobby < .003 && upper_ > .003) {
            x = bx; y = v - 5.; glass = upper_; mezzanine = true;
            cell = hash32(vec2(floor(u / bay) + seed * 311., 9.)); row = hash32(vec2(floor(u / bay / 3.) + seed * 71., 2.));
          }
        }
      }
    }
    // 아래에서 올려 비추는 조명
    vec3 warm = mix(vec3(.86, .93, 1.), vec3(1., .74, .46), lamp.x);
    float wash = lamp.y * (mod(flags, 2.) > .5 ? 1. : .35) * exp(-max(v - 1., 0.) / 7.) * (.72 + .28 * cos((fract(u / 6.) - .5) * 6.283));
    // 기운 면은 위의 하늘과 가로등, 아래의 바닥등 가운데 센 쪽을 향할 때 밝다
    paint *= skin.rgb * clamp(1. + tilt.x * .7 + tilt.y * mix(1.3, -1.6, wash / (wash + .3)), .3, 1.8) * (1. - (named ? .20 : .34) * run);
    diffuseColor.rgb = paint;
    nightGlow = paint * warm * wash + trim;
    nightRoughness = mix(skin.w, .20, run * .85);
    nightNormal = normalize(N + (T * tilt.x + vec3(0., tilt.y, 0.)) * (1. - glass));

    if (glass > .003) {
      vec3 view = normalize(vNightPosition - cameraPosition);
      vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
      // 사무실은 층이나 층의 일부가 통째로 켜진다.
      // 건물마다 늦게까지 일하는 정도가 다르고, 층마다 밝기와 색이 다르다.
      float suite = floor(column / (2. + floor(fract(seed * 19.) * 4.))), chance = clamp(pane.w * mix(.7, 2.1, fract(seed * 37.)), .16, .82);
      bool on = lobby > 0. || row.x < chance * 1.25 && hash12(vec2(suite + seed * 33., level + 7.)) < mix(.45, .95, row.y) || cell.x < chance * .22;
      if (pane.w < 0.) on = cell.x < -pane.w;                // 음수면 층과 상관없이 한 칸씩 흩어져 켜진다
      if (mezzanine) on = row.x < .6;
      if (mode > 9.5 && lobby <= 0. && !mezzanine) on = row.x < chance;
      // 한 칸 폭으로 켜져 있는 계단실
      bool stairs = !named && lobby <= 0. && !mezzanine && fract(seed * 61.) < .4 && abs(column - floor(bays * mix(.15, .85, fract(seed * 5.)))) < .5;
      if (stairs) on = true;
      // 세입자마다 등의 색과 밝기가 다르다. 불 켜진 곳의 셋 가운데 하나는 비상등이나 안쪽 방의 빛만 남았다
      vec3 tenant = hash32(vec2(suite * 3.1 + seed * 131., level * 5.3 + 2.));
      float power = lobby > 0. || mezzanine ? 1. : tenant.x < .34 ? mix(.07, .24, tenant.x / .34) : mix(.38, 1.25, pow((tenant.x - .34) / .66, 1.6));
      float tint = clamp(lamp.x * .6 + (lobby > 0. ? .45 : 0.) + (tenant.y - .32) * 1.15 + (cell.y - .5) * .34, 0., 1.);
      vec3 light = tint < .5 ? mix(vec3(.74, .88, 1.10), vec3(1., .95, .86), tint * 2.) : mix(vec3(1., .95, .86), vec3(1.05, .68, .36), tint * 2. - 1.);
      vec2 room = vec2(bay, grid.y);
      vec3 inside = officeRoom(vec2(x + mod(column, 4.) * bay, y), room, ray, fract(tenant.z + suite * .37), light);
      if (lobby > 0.) {
        // 로비: 돌벽, 나무벽, 라운지. 건물마다 하나다
        float kind = fract(seed * 13.) < .45 ? 20. : fract(seed * 13.) < .8 ? 25. : 26.;
        inside = interior(kind, vec2(x, y), max(bay, 1.) * ceil(5. / max(bay, 1.)), first > 6.2 ? 4.4 : first - .9, ray, fract(seed * 7. + floor(u / 5.) * .37), max(fw.x, fw.y));
      }
      if (stairs) inside = light * (.5 + .4 * step(.5, fract((y / grid.y + x / bay * (mod(level, 2.) < .5 ? 1. : -1.)))));
      // 멀면 방의 모양은 화소보다 작다. 평균만 남긴다.
      inside = mix(inside, light * (lobby > 0. ? .3 : .5 * mix(.45, 1.45, smoothstep(sill, head, y))), clamp(max(fw.x, fw.y) * 1.8 - .4, 0., 1.));
      if (lobby <= 0. && !stairs) {
        // 블라인드와 커튼: 층마다 내린 정도가 비슷하고 몇 칸만 다르다
        float drop = cell.z > .8 ? fract(cell.x * 9.) : row.z > .45 ? row.x * .6 : 0., line = head - (head - sill) * drop;
        inside = mix(inside, light * .30 * (.85 + .15 * sin(y * 60.) * clamp(1.5 - fw.y * 40., 0., 1.)), step(line, y) * step(.02, drop));
        // 같은 층에서도 칸마다 켠 등의 수가 다르고 몇 칸은 꺼져 있다. 다섯에 하나는 얇은 커튼을 쳤다
        float own = fract(cell.x * 5.3 + cell.y * 3.1);
        if (own > .80) inside = light * mix(vec3(.34, .28, .20), vec3(.26, .27, .27), fract(own * 31.)) * (.75 + .25 * sin(x * 26.) * clamp(1.5 - fw.x * 14., 0., 1.));
        inside *= own < .15 ? .12 : mix(.45, 1.35, fract(own * 7.));
      }
      if (mode > 9.5 && lobby <= 0. && !mezzanine) inside = light * .75 * band(y, head - .62, head - .12, fw.y) + inside * .06;   // 핀 사이로는 층마다 천장의 가는 띠만 샌다
      float frame = lobby > 0. || mezzanine || mode > 9.5 ? 0. : max(1. - band(x, side + .05, bay - side - .05, fw.x), grid.x > 2. && lamp.z <= 0. ? band(x, bay * .5 - .03, bay * .5 + .03, fw.x) : 0.);
      nightGlow = mix(nightGlow, inside * (on ? lobby > 0. ? .95 : mix(.85, 1.1, cell.y) * power : .012) * (1. - .9 * frame), glass);
      // 꺼진 창에도 블라인드가 걸려 있다. 창마다 네모나고 내린 길이만 다르다
      float shade = lobby > 0. || on ? 0. : step(head - (head - sill) * (cell.x < .30 ? 1. : cell.x < .62 ? fract(cell.x * 13.) * .7 : 0.), y);
      diffuseColor.rgb = mix(paint, mix(pane.rgb + vec3(.055, .053, .048) * shade, body.rgb * .5, frame), glass);
      nightRoughness = mix(nightRoughness, .08, glass * (1. - frame));
      // 벽 두께: 유리는 벽면에서 안으로 물러나 있어, 비스듬히 보면 창틀의 옆면이 유리를 가린다
      if ((mode < .5 || mode > 2.5 && mode < 3.5 || mode > 8.5 && mode < 9.5) && lobby <= 0. && !mezzanine) {
        vec2 deep = vec2(x, y) + ray.xy / max(ray.z, .12) * .34;
        float reveal = glass * (1. - band(deep.x, side, bay - side, fw.x) * band(deep.y, sill, head, fw.y)) * clamp(1.5 - max(fw.x, fw.y) * 2.5, 0., 1.);
        diffuseColor.rgb = mix(diffuseColor.rgb, body.rgb * (deep.y > head ? .30 : deep.y < sill ? 1.15 : .62), reveal);
        nightGlow = mix(nightGlow, on ? light * body.rgb * .30 * power : vec3(0.), reveal);
        nightRoughness = mix(nightRoughness, .8, reveal);
        glass *= 1. - reveal;
      }
      // 유리에 비친 저녁: 하늘의 그러데이션과 맞은편 건물의 곧고 흐린 윤곽. 판마다 아주 조금 기울어 상이 살짝 어긋난다
      vec3 away = reflect(view, normalize(N + (cell - .5) * vec3(.030, .040, .030)));
      vec3 across = vNightPosition + away * (38. / max(length(away.xz), .05));
      float block = dot(across.xz, vec2(-N.z, N.x)) / 23., id = floor(block), here = fract(block), soft_ = max(fwidth(across.y), .6), side_ = max(fwidth(block), .02);
      float roof = mix(9. + 44. * hash12(vec2(id, floor(seed * 7.))), 9. + 44. * hash12(vec2(id + 1., floor(seed * 7.))), smoothstep(1. - side_, 1., here));
      float hidden = smoothstep(roof + soft_, roof - soft_, across.y);
      vec3 other = mix(vec3(.030, .036, .050), vec3(.012, .017, .028), clamp(across.y / 30., 0., 1.));
      float fresnel = (mode > 1.5 && mode < 2.5 || mode > 9.5 ? .26 : .12) + .74 * pow(1. - max(-dot(view, N), 0.), 5.);
      if (lobby <= 0.) nightGlow += mix(skyLight(away), other, hidden) * fresnel * glass * (1. - frame) * (1. - .6 * shade);
    }`,
  light: 'reflectedLight.indirectDiffuse *= .5; reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal);', // 환경맵은 길 한가운데에서 구워, 좁은 거리의 벽이 보는 하늘보다 밝다
};
