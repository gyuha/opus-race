import { BAND, type Patch } from './night';

/** 가로등과 하늘에서 온 옅은 빛. 투광등이 없는 벽도 색이 읽히게 한다. 높이 오를수록 어둡다. */
export const CITY_GLOW = /* glsl */ `
vec3 cityGlow(vec3 p, vec3 n) { return mix(vec3(1.5, 1.28, 1.12), vec3(.62, .6, .74), smoothstep(4., 70., p.y)) * mix(.55, 1., n.y * .5 + .5); }
`;

/** 창의 배열. 셰이더의 상수와 같다. punched 벽에 뚫은 창, ribbon 가로 띠창, curtain 유리 커튼월, ribs 세로 기둥 사이의 창, louver 가로 루버, blank 창 없는 돌벽 */
const MODE = { punched: 0, ribbon: 1, curtain: 2, ribs: 3, louver: 4, blank: 5 } as const;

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
  /** 등의 색(0 흰빛, 1 노란빛), 아래에서 올려 비추는 조명의 세기 */
  lamp: [number, number];
}

const LOOKS = {
  // ── 이름 있는 건물: 색과 창 배열은 사진을 보고 어림했다. ──
  kyobo: { mode: 'ribbon', wall: [0.19, 0.115, 0.08], grid: [3.0, 3.75, 0.94, 0.42], glass: [0.02, 0.022, 0.026, 0.42], base: [0.17, 0.11, 0.08, 7.5], lamp: [0.45, 1.3] },
  ktWest: { mode: 'punched', wall: [0.25, 0.18, 0.14], grid: [2.7, 3.7, 0.62, 0.6], glass: [0.018, 0.022, 0.03, 0.34], base: [0.3, 0.27, 0.24, 6.5], lamp: [0.3, 0.9] },
  ktEast: { mode: 'curtain', wall: [0.5, 0.51, 0.52], grid: [1.5, 4.1, 0.95, 0.72], glass: [0.05, 0.075, 0.095, 0.45], base: [0.4, 0.36, 0.3, 9], lamp: [0.35, 0.4] },
  complex: { mode: 'ribs', wall: [0.44, 0.43, 0.41], grid: [2.2, 4.05, 0.58, 0.7], glass: [0.014, 0.017, 0.022, 0.24], base: [0.4, 0.385, 0.36, 7], lamp: [0.1, 0.8] },
  annex: { mode: 'punched', wall: [0.5, 0.41, 0.3], grid: [3.4, 3.8, 0.66, 0.56], glass: [0.016, 0.02, 0.026, 0.3], base: [0.34, 0.3, 0.25, 8], lamp: [0.15, 0.6] },
  museum: { mode: 'louver', wall: [0.62, 0.62, 0.61], grid: [6.0, 4.0, 0.9, 0.6], glass: [0.04, 0.05, 0.058, 0.4], base: [0.5, 0.49, 0.47, 5], lamp: [0.55, 1.5] },
  embassy: { mode: 'punched', wall: [0.46, 0.35, 0.22], grid: [2.9, 3.9, 0.6, 0.66], glass: [0.014, 0.018, 0.022, 0.26], base: [0.52, 0.49, 0.44, 4.2], lamp: [0.4, 0.9] },
  arts: { mode: 'blank', wall: [0.42, 0.4, 0.36], grid: [3, 4, 0.5, 0.5], glass: [0.02, 0.02, 0.02, 0.2], base: [0.42, 0.4, 0.36, 0], lamp: [0.8, 1.2] },
  press: { mode: 'curtain', wall: [0.16, 0.17, 0.18], grid: [1.6, 4.0, 0.95, 0.7], glass: [0.03, 0.05, 0.06, 0.46], base: [0.2, 0.2, 0.2, 9], lamp: [0.2, 0.3] },
  white: { mode: 'ribbon', wall: [0.58, 0.57, 0.54], grid: [3.2, 3.7, 0.95, 0.46], glass: [0.02, 0.026, 0.032, 0.36], base: [0.3, 0.29, 0.28, 6], lamp: [0.25, 0.7] },
  hotel: { mode: 'punched', wall: [0.5, 0.45, 0.37], grid: [3.6, 3.5, 0.6, 0.66], glass: [0.02, 0.022, 0.026, 0.5], base: [0.42, 0.36, 0.28, 11], lamp: [0.95, 1.1] },
  rose: { mode: 'punched', wall: [0.36, 0.235, 0.185], grid: [3.0, 3.8, 0.6, 0.6], glass: [0.016, 0.018, 0.022, 0.38], base: [0.32, 0.24, 0.2, 9], lamp: [0.5, 1.0] },
  bronze: { mode: 'ribbon', wall: [0.3, 0.155, 0.085], grid: [3.4, 3.4, 0.9, 0.5], glass: [0.02, 0.02, 0.022, 0.5], base: [0.3, 0.27, 0.23, 9], lamp: [0.95, 1.2] },
  // ── 나머지 건물 ──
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
  osm_way_141957171: 'museum', osm_way_1215689839: 'museum', osm_way_196079106: 'embassy', osm_way_223158436: 'arts', osm_way_223158439: 'arts',
  osm_way_223166193: 'press', osm_way_142096705: 'white', osm_way_142096702: 'granite', osm_way_377289798: 'beige', osm_way_537163288: 'hotel', osm_way_506252766: 'glassy',
  // 율곡로·우정국로·종각·을지로입구·서울광장 둘레의 큰 건물
  osm_way_446597148: 'glassy', osm_way_446597149: 'glassy', osm_way_560045906: 'annex', osm_way_355644303: 'white', osm_way_840120858: 'ktEast', osm_way_840120859: 'ktEast',
  osm_way_223158459: 'rose', osm_way_141957167: 'slate', osm_way_223165015: 'press', osm_way_223165016: 'ktEast', osm_way_233592424: 'white', osm_way_117914845: 'annex',
  osm_way_233593644: 'hotel', osm_way_233593619: 'bronze', osm_way_332565592: 'press', osm_way_233593622: 'glassy', osm_way_233593641: 'granite',
};
const names = Object.keys(LOOKS) as (keyof typeof LOOKS)[];

/** 건물의 외벽 번호. 이름 없는 건물은 높이와 쓰임으로 나눈다. */
export function seoulLook(id: string, usage: string, height: number, seed: number): number {
  const pick = (...list: (keyof typeof LOOKS)[]) => list[Math.floor(seed * list.length) % list.length];
  return names.indexOf(NAMED[id] ?? (usage === 'palace' ? 'palace' : height > 58 ? pick('glassy', 'slate', 'granite', 'glassy', 'white') : height > 24 ? pick('granite', 'beige', 'glassy', 'brick', 'white', 'slate') : pick('tile', 'brick', 'granite', 'beige', 'brick', 'tile')));
}

const table = names.flatMap((name) => {
  const { mode, wall, grid, glass, base, lamp } = LOOKS[name] as Look;
  return [...wall, MODE[mode], ...grid, ...glass, ...base, ...lamp, 0, 0];
});
const vec4s = table.length / 4;

/** 서울의 외벽. 벽 좌표 vWallUv는 (가로 m, 바닥에서 높이 m), vWall은 (벽 폭, 길의 높이, 꼭대기, 표시)다. */
export const SEOUL_FACADE: Pick<Patch, 'key' | 'fragmentHead' | 'surface' | 'light'> & { styles: number[] } = {
  styles: table,
  key: 'facade-seoul',
  fragmentHead: /* glsl */ `
    uniform vec4 uLook[${vec4s}];
    varying vec2 vWallUv;
    flat varying vec4 vWall;
    flat varying vec4 vStyle;
    ${BAND}
    ${CITY_GLOW}
    /** 창 너머의 방: 줄지어 켜진 천장등, 뒷벽, 책상 높이의 어두운 띠. at은 창 안의 자리(m), room은 방의 폭과 높이. */
    vec3 officeRoom(vec2 at, vec2 room, vec3 ray, float seed, vec3 lamp) {
      float depth = 6.5;
      vec3 r = ray / max(ray.z, .05);
      float up = r.y > 0. ? (room.y - at.y) / max(r.y, 1e-3) : at.y / max(-r.y, 1e-3), t = min(up, depth);
      vec3 hit = vec3(at + r.xy * t, t);
      if (up < depth && r.y > 0.) {
        vec2 q = vec2(fract(hit.x / 2.4 + seed) - .5, fract(hit.z / 2.2) - .5);
        float soft = clamp(t * .12, .05, .4);
        return lamp * (.34 + 2.6 * smoothstep(.12 + soft * .3, .08, abs(q.x)) * smoothstep(.42, .36, abs(q.y)));
      }
      float shelf = hash12(vec2(floor(hit.x / 1.3), floor(seed * 90.))), back = .35 + .4 * shelf * step(hit.y, 1.2 + 1.2 * shelf) + .25 * noise(vec2(hit.x * 1.7, seed * 20.));
      return lamp * mix(.24, .62, back) * (up < depth ? .5 : mix(.45, 1., smoothstep(.7, 1.3, hit.y)));
    }`,
  surface: /* glsl */ `
    vec3 N = normalize(vNightNormal), T = normalize(vec3(N.z, 0., -N.x));
    int look = int(vStyle.x + .5) * 5;
    vec4 body = uLook[look], grid = uLook[look + 1], pane = uLook[look + 2], plinth = uLook[look + 3], lamp = uLook[look + 4];
    float mode = body.w, seed = vStyle.y, flags = vWall.w;
    float width = max(vWall.x, .5), u = vWallUv.x, v = vWallUv.y - vWall.y, top = vWall.z - vWall.y;
    vec2 fw = max(fwidth(vec2(u, v)), 1e-4);
    float first = plinth.w, bays = max(1., floor(width / grid.x + .5)), bay = width / bays;
    float column = clamp(floor(u / bay), 0., bays - 1.), level = floor((v - first) / grid.y);
    float x = u - column * bay, y = v - first - level * grid.y;
    vec3 cell = hash32(vec2(column + seed * 517., level * 3.7 + floor(N.x * 7.3 + 20.) + floor(N.z * 7.3 + 20.) * 41.)), row = hash32(vec2(level * 1.7 + seed * 211., 5.));
    bool upper = level >= 0. && first + (level + 1.) * grid.y < top - .6, blind = flags >= 4. || width < 1.8;
    // 창
    float side = bay * (1. - grid.z) * .5, sill = grid.y * (1. - grid.w) * .55, head = sill + grid.y * grid.w;
    if (mode > .5 && mode < 1.5) side = 0.;
    float glass = upper && !blind && mode < 4.5 ? band(x, side, bay - side, fw.x) * band(y, sill, head, fw.y) : 0.;
    // 벽: 판의 이음매, 층 사이의 그늘, 흘러내린 물때
    vec2 plate = mode < .5 || mode > 4.5 ? vec2(1.5, .9) : vec2(bay, grid.y * .5);
    vec2 q = vec2(u, v - first) / plate, f = abs(fract(q) - .5) * plate, joint = plate * .5 - f;
    float seen = clamp(1.4 - max(fw.x / plate.x, fw.y / plate.y) * 2.5, 0., 1.);
    float seam = 1. - .4 * seen * (1. - smoothstep(.006, .012 + max(fw.x, fw.y), min(joint.x, joint.y)));
    float grime = noise(vec2(u * .8, v * .11) + seed * 90.) * .6 + noise(vec2(u * 3.7, v * .4) + seed * 40.) * .4;
    vec3 paint = body.rgb * seam * mix(1., mix(.88, 1.1, hash12(floor(q) + seed * 31.)), seen) * mix(.7, 1.1, grime);
    if (mode > 1.5 && mode < 2.5) paint = mix(body.rgb, pane.rgb * 1.8 + .02, band(x, .05, bay - .05, fw.x)) * mix(.8, 1.05, grime);
    // 창 둘레의 깊이: 윗벽 그늘과 창턱의 밝은 선
    if (upper && !blind && mode < .5) paint *= 1. - .35 * band(y, head, head + .14, fw.y) * band(x, side, bay - side, fw.x) + .25 * band(y, sill - .12, sill, fw.y) * band(x, side, bay - side, fw.x);
    if (mode > 2.5 && mode < 3.5 && !blind) paint *= mix(.42, 1.12, 1. - band(x, side, bay - side, fw.x));
    if (mode > 3.5 && mode < 4.5) paint *= mix(.86, mix(.45, 1.15, smoothstep(.1, .5, fract(v / .4))), clamp(1.4 - fw.y / .4 * 2.5, 0., 1.));
    paint *= 1. - .3 * smoothstep(1.1, .9, top - v) * step(.6, top - v) ;
    if (v > top - .6) paint = body.rgb * 1.1;

    // 저층부: 기둥 사이의 높은 유리와 로비
    bool ground = v < first && first > 2. && !blind;
    float lobby = 0.;
    if (v < first) {
      paint = plinth.rgb * mix(.75, 1.1, grime) * (1. - .45 * seen * (1. - smoothstep(.006, .012 + fw.y, abs(fract(v / .9) - .5) * -.9 + .45)));
      if (ground) {
        float span = max(bay, 1.) * ceil(5. / max(bay, 1.)), px = mod(u, span);
        bool open = hash12(vec2(floor(u / span) + seed * 77., 2.)) < (mod(flags, 2.) > .5 ? .8 : .3);
        lobby = open ? band(px, .55, span - .55, fw.x) * band(v, .25, first - 1.3, fw.y) : 0.;
        float bars = 1. - .85 * (1. - band(mod(px - .55, 1.6), .035, 1.565, fw.x)) - .85 * band(v, 2.75, 2.85, fw.y);
        x = px; y = v; glass = max(lobby * bars, 0.);
      }
    }
    // 아래에서 올려 비추는 조명
    vec3 warm = mix(vec3(.86, .93, 1.), vec3(1., .74, .46), lamp.x);
    float wash = lamp.y * (mod(flags, 2.) > .5 ? 1. : .35) * exp(-max(v - 1., 0.) / 11.) * (.72 + .28 * cos((fract(u / 6.) - .5) * 6.283));
    diffuseColor.rgb = paint;
    nightGlow = paint * warm * wash;
    nightRoughness = .72;
    nightNormal = N;

    if (glass > .003) {
      vec3 view = normalize(vNightPosition - cameraPosition);
      vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
      // 사무실은 층이나 층의 일부가 통째로 켜진다.
      float suite = floor(column / 4.), chance = pane.w;
      bool on = lobby > 0. || row.x < chance * 1.25 && hash12(vec2(suite + seed * 33., level + 7.)) < .72 || cell.x < chance * .22;
      vec3 light = mix(vec3(.86, .94, 1.), vec3(1., .74, .46), clamp(lamp.x + (lobby > 0. ? .35 : 0.) + (cell.y - .5) * .3 + (row.z - .5) * .5, 0., 1.));
      vec2 room = lobby > 0. ? vec2(6., first) : vec2(bay, grid.y);
      vec3 inside = officeRoom(lobby > 0. ? vec2(x, y) : vec2(x + mod(column, 4.) * bay, y), room, ray, lobby > 0. ? seed : fract(row.y + suite * .37), light);
      // 멀면 방의 모양은 화소보다 작다. 평균만 남긴다.
      inside = mix(inside, light * .5, clamp(max(fw.x, fw.y) * 1.8 - .4, 0., 1.));
      if (lobby <= 0. && cell.z > .7) inside *= mix(1., .4, step(head - (head - sill) * fract(cell.x * 9.), y)); // 블라인드
      float frame = lobby > 0. ? 0. : max(1. - band(x, side + .05, bay - side - .05, fw.x), grid.x > 2. ? band(x, bay * .5 - .03, bay * .5 + .03, fw.x) : 0.);
      nightGlow = mix(nightGlow, inside * (on ? mix(.5, 1.15, cell.y) * (lobby > 0. ? 1.5 : .9) : .012) * (1. - .9 * frame), glass);
      diffuseColor.rgb = mix(paint, mix(pane.rgb, body.rgb * .5, frame), glass);
      nightRoughness = mix(nightRoughness, .08, glass * (1. - frame));
    }`,
  light: 'reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal);',
};
