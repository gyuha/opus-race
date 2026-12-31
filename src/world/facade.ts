import * as THREE from 'three';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import type { City } from './city';
import { download } from './download';
import { FINISH, FINISH_GLSL, finishUniforms } from './finish';
import { OFFICE_GLSL } from './interior';
import { BAND, lightByNight, loadTexture } from './night';
import { CITY_GLOW, SEOUL_FACADE, seoulLook } from './seoulFacade';

/** 코스의 buildings.json. 타일 메시의 _feature가 배열 번호다. */
interface Buildings {
  tiles: Record<string, [id: string, usage: string, height: number, base: number, x: number, z: number][]>;
}

/** 건물 유형. 셰이더의 상수와 같다. */
const TYPE = { mixed: 0, retail: 1, office: 2, apartment: 3, tower: 4, silver: 5 } as const;

/** 원통 탑이 있는 도겐자카 삼거리의 건물. */
const TOWER_109 = 'bldg_aba50b67-9267-4c80-9004-08ebfc7682d8';

function buildingType(id: string, usage: string, height: number, seed: number): number {
  if (id === TOWER_109) return TYPE.silver;
  if (usage === '共同住宅' || usage === '住宅') return TYPE.apartment;
  if (height > 58) return TYPE.tower;
  if (usage === '業務施設' || usage === '官公庁施設') return seed < 0.25 ? TYPE.tower : TYPE.office;
  if (usage === '商業施設') return height > 26 && seed < 0.35 ? TYPE.retail : seed < 0.5 ? TYPE.office : TYPE.mixed;
  if (usage === '店舗等併用住宅' || usage === '不明' || usage === '作業所併用住宅') return TYPE.mixed;
  if (usage === '宿泊施設') return TYPE.apartment;
  return TYPE.office;
}

/** 거리의 성격. 셰이더의 상수, tools/city/dress.py의 zone()과 같다. */
const ZONE = { busy: 0, meiji: 1, omotesando: 2, aoyama: 3 } as const;

function zoneAt(course: CourseData, x: number, z: number): number {
  let s = 0, best = Infinity;
  for (const p of course.centerline) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) [best, s] = [d, p.s];
  }
  return s < 130 || s > 2502 ? ZONE.aoyama : s < 1200 ? ZONE.busy : s < 1764 ? ZONE.meiji : ZONE.omotesando;
}

const LOOK: Record<CourseId, { type(id: string, usage: string, height: number, seed: number): number; zone(course: CourseData, x: number, z: number): number }> = {
  shibuya: { type: buildingType, zone: zoneAt },
  gwanghwamun: { type: seoulLook, zone: () => 0 },
};

/** 방 그림(rooms.webp, 8×4칸) 안을 들여다본다. half는 개구부의 절반 크기(m), depth는 방 깊이(m). */
export const ROOM_GLSL = /* glsl */ `
uniform sampler2D uRooms;
vec3 roomColor(float room, vec2 at, vec2 dx, vec2 dy, vec3 ray, vec2 size, float depth) {
  // 비스듬히 볼수록 벽 위의 간격은 넓어지지만 방 안의 간격은 그대로다.
  float slant = max(ray.z, .18);
  vec3 r = ray / vec3(size * .5, depth);
  r.z = max(r.z, 1e-4);
  vec2 q = (sign(r.xy) - at) / mix(r.xy, vec2(1e-5), vec2(lessThan(abs(r.xy), vec2(1e-5))));
  float t = min(min(q.x, q.y), 1. / r.z);
  vec3 hit = vec3(at, 0.) + r * t;
  vec2 uv = hit.xy / (1. + clamp(hit.z, 0., 1.)) * .5 + .5;
  uv = clamp(uv, .006, .994);
  vec2 cell = vec2(mod(room, 8.), 3. - floor(room / 8.));
  return textureGrad(uRooms, (cell + uv) / vec2(8., 4.), dx / 16. * slant, dy / 8. * slant).rgb;
}
`;

const HEAD = /* glsl */ `
varying vec2 vWallUv;
flat varying vec4 vWall;
flat varying vec4 vStyle;
${ROOM_GLSL}

${BAND}
${FINISH_GLSL}
${OFFICE_GLSL}
/** 가는 빛줄기. 화면에서 두 화소보다 가늘어지면 폭을 유지하고 밝기를 줄여, 토막 나거나 깜박이지 않게 한다. */
float filament(float d, float width, float w) { float wide = max(width, w * 2.); return clamp((wide * .5 - abs(d)) / w + .5, 0., 1.) * width / wide; }
`;

const VERTEX_HEAD = /* glsl */ `
attribute vec4 _wall;
attribute vec4 aStyle;
varying vec2 vWallUv;
flat varying vec4 vWall;
flat varying vec4 vStyle;
`;

const SURFACE = /* glsl */ `
  const float FTILE = ${FINISH.tile}., FBRICK = ${FINISH.brick}., FCONCRETE = ${FINISH.concrete}., FMETAL = ${FINISH.metal}., FHONED = ${FINISH.honed}.;
  vec3 N = normalize(vNightNormal);
  vec3 T = normalize(vec3(N.z, 0., -N.x));
  bool silver = vStyle.x > 4.5;
  float kind = silver ? 1. : vStyle.x, seed = vStyle.y, height = vStyle.z;
  float width = max(vWall.x, .5), u = vWallUv.x, v = vWallUv.y - vWall.y, top = vWall.z - vWall.y;
  float flags = vWall.w;
  bool blind = flags >= 4., street = mod(flags, 2.) > .5;
  float zone = vStyle.w;
  bool omotesando = zone > 1.5 && zone < 2.5, aoyama = zone > 2.5;
  vec3 pick = hash32(vec2(seed * 917., seed * 331. + 7.));
  vec2 fw = max(fwidth(vec2(u, v)), 1e-4);

  // ── 치수: 층고, 1층 높이, 창 한 칸의 폭, 창의 안쪽 여백(왼쪽·오른쪽, 아래, 위) ──
  float storey = 3.4, first = 4.3, bayWidth = 3.3, margin = .28, sill = .85, head = 2.75;
  float ribbon = step(.5, pick.x);
  if (kind < .5) { margin = mix(.35, .06, ribbon); sill = mix(.8, .55, pick.z); }
  else if (kind < 1.5) { storey = 4.4; bayWidth = 5.2; margin = .1; sill = .3; head = 3.7; }
  else if (kind < 2.5) { storey = 3.9; bayWidth = mix(1.8, 3.6, ribbon); margin = mix(.22, .04, ribbon); sill = .95; head = 3.0; }
  else if (kind < 3.5) { storey = 3.0; first = 3.3; bayWidth = 3.4; margin = .45; sill = .1; head = 2.15; }
  // 109: 1층은 통유리 입구, 위층은 층마다 창 띠. 탑의 창은 가늘고 꼭대기는 글자를 위해 비운다.
  bool drum = silver && length(vNightPosition.xz - vec2(-142., -9.5)) < 6.4;
  if (silver) { storey = 4.1; first = 6.6; bayWidth = 1.3; margin = .035; sill = drum ? 1.75 : 1.15; head = drum ? 2.75 : 3.05; if (drum) top -= 9.6; }
  bool lobby = silver && v < first;
  if (kind > 3.5) { storey = 4.1; first = 5.5; bayWidth = 1.7; margin = .035; sill = .35; head = 3.95; }
  float bays = max(1., floor(width / bayWidth + .5));
  float bay = width / bays;
  float column = clamp(floor(u / bay), 0., bays - 1.);
  float level = floor((v - first) / storey);
  if (lobby) { level = 0.; storey = 5.3; first = 0.; sill = .06; head = 4.9; }
  float x = u - column * bay, y = v - first - level * storey;
  float wallId = floor(N.x * 7.3 + 20.) + floor(N.z * 7.3 + 20.) * 41.;
  vec3 cellRandom = hash32(vec2(column + seed * 517., level * 3.7 + wallId));
  vec3 floorRandom = hash32(vec2(level * 1.7 + seed * 211., 5.));
  // 매장이 통째로 쓰는 층은 창이 없는 간판 벽일 때가 많다.
  bool panelFloor = !silver && kind > .5 && kind < 1.5 && floorRandom.x < (vWall.x < 3.6 ? .3 : .62);
  if (silver) blind = false;
  bool windows = !blind && level >= 0. && v < top - .5 && width > 1.5 && (first + (level + 1.) * storey) < top + .4 && !panelFloor;
  float glass = windows ? band(x, margin, bay - margin, fw.x) * band(y, sill, head, fw.y) : 0.;

  // ── 벽 ──
  // 마감재: 작은 자기 타일이 가장 많고 벽돌 타일, 콘크리트, 금속판, 연마한 돌이 섞인다
  float stuff = pick.y < .36 ? FTILE : pick.y < .48 ? FBRICK : pick.y < .66 ? FCONCRETE : pick.y < .84 ? FMETAL : FHONED;
  if (kind > 3.5) stuff = pick.y < .6 ? FMETAL : FHONED;
  vec3 paint = pick.z < .24 ? vec3(.50, .47, .41) : pick.z < .42 ? vec3(.36, .36, .37) : pick.z < .56 ? vec3(.24, .135, .09) : pick.z < .72 ? vec3(.58, .58, .56) : pick.z < .86 ? vec3(.17, .18, .205) : vec3(.33, .28, .22);
  if (omotesando && !silver) { stuff = pick.y < .4 ? FHONED : pick.y < .75 ? FCONCRETE : FMETAL; paint = pick.z < .6 ? vec3(.52, .47, .39) : vec3(.13, .125, .12); }
  bool shopWall = kind > .5 && kind < 1.5;
  vec2 plate = stuff == FMETAL ? vec2(bay * .5, storey * .5) : stuff == FCONCRETE ? vec2(1.8, .9) : stuff == FHONED ? vec2(1.2, .6) : vec2(bay, storey);
  if (shopWall) plate = silver ? vec2(1.25, 1.025) : pick.x < .5 ? vec2(1.5, 2.2) : vec2(.9, storey);
  if (shopWall && !silver) { stuff = pick.x < .7 ? FMETAL : FTILE; paint = pick.x < .3 ? vec3(.40, .39, .37) : pick.x < .55 ? vec3(.18, .19, .215) : pick.x < .7 ? vec3(.24, .25, .27) : vec3(.44, .42, .37); }
  if (silver) { stuff = FMETAL; paint = vec3(.5, .52, .56); }
  vec2 slot_ = vec2(u, v - first) / plate, off = (.5 - abs(fract(slot_) - .5)) * plate, tilt = vec2(0.);
  float seen = clamp(1.4 - max(fw.x / plate.x, fw.y / plate.y) * 2.5, 0., 1.);
  // 노면에 비칠 때(reflection.ts가 uShoulder를 0으로 둔다)와 유리로 덮인 자리에서는 결을 그리지 않는다
  bool plain = uShoulder <= 0. || glass > .995;
  vec4 skin = vec4(1., 1., 1., stuff == FTILE || stuff == FHONED ? .3 : stuff == FMETAL ? .38 : .8);
  float grime = .5;
  if (!plain) {
    if (max(fw.x, fw.y) < .2) skin = wallFinish(stuff, vec2(u, v), floor(slot_) + floor(seed * 97.), plate, fw, tilt);
    grime = noise(vec2(u * .9, v * .13) + seed * 90.) * .6 + noise(vec2(u * 4., v * .35) + seed * 40.) * .4;
  }
  float seam = seen * (1. - smoothstep(.005, .010 + max(fw.x, fw.y), min(off.x, off.y)));
  tilt += sign(fract(slot_) - .5) * vec2(step(off.x, off.y), step(off.y, off.x)) * smoothstep(.022, .006, min(off.x, off.y)) * .5 * seen * clamp(1.4 - max(fw.x, fw.y) * 40., 0., 1.);
  vec3 body = paint * skin.rgb * (1. - .38 * seam) * mix(.62, 1.08, smoothstep(.2, .75, grime)) * clamp(1. + tilt.x * .7 + tilt.y * 1.3, .3, 1.8);
  // 난간과 창턱에서 흘러내려 아직 젖어 있는 자국
  float run = plain || max(fw.x, fw.y) > .15 ? 0. : wetRun(vec2(u, v), windows && y < sill ? sill - y : v < top ? min(top - v, 9.) : 9., seed);
  body *= 1. - .28 * run;
  float rough = mix(skin.w, .16, run * .85);
  // 창 둘레의 깊이: 윗벽의 그늘과 밝은 창턱
  if (windows) body *= 1. - (.40 * band(y, head, head + .16, fw.y) - .35 * band(y, sill - .10, sill, fw.y)) * band(x, margin, bay - margin, fw.x);
  if (shopWall) body *= 1. - .5 * (1. - band(x, .02, bay - .02, fw.x));
  // 격자를 끊는 것: 층 사이에 내민 돌림띠와 그 밑의 그늘, 두세 칸마다 선 굵은 기둥. 건물마다 있는 것이 다르다
  if (!silver && !shopWall && kind < 4.5 && v > first && v < top) {
    float course_ = step(fract(seed * 29.), .6), pier = step(.35, fract(seed * 47.)) * (1. - band(mod(u, bay * mix(2., 3., step(.5, pick.y))), .30, 99., fw.x));
    body *= 1. + course_ * (.42 * band(y, storey - .30, storey - .06, fw.y) - .45 * band(y, storey - .52, storey - .30, fw.y)) + .38 * pier;
    glass *= 1. - pier;
  }
  // 창이 없는 큰 벽: 층마다 작은 환기창과 갤러리, 옥상에서 내려오는 배관
  if (!plain && !silver && width > 2.4 && (blind || panelFloor) && v > 2.6 && v < top - 1.) {
    float cell_ = mod(u + seed * 9., 6.4) - 3.2, high = mod(v - first, storey), wide_ = pick.x < .5 ? .45 : .8;
    float hole = band(cell_, -wide_, wide_, fw.x) * band(high, storey - 1.5, storey - .75, fw.y) * step(.35, hash12(vec2(floor((u + seed * 9.) / 6.4), level) + seed * 50.));
    float slat = mix(.6, .35 + .65 * smoothstep(.2, .7, fract(high / .09)), clamp(1.4 - fw.y / .09 * 2., 0., 1.));
    body = mix(body, vec3(.10, .105, .11) * slat, hole);
    rough = mix(rough, .5, hole);
    float pipe = u - width * (.12 + .1 * pick.y), round_ = pipe / .055, on_ = band(pipe, -.055, .055, fw.x);
    float clip = band(mod(v, 1.9), 0., .06, fw.y) * band(pipe, -.085, .085, fw.x);
    body *= 1. - .45 * band(pipe, .055, .15, fw.x);
    body = mix(body, vec3(.23, .235, .24) * (.35 + .75 * sqrt(max(1. - round_ * round_, 0.))), max(on_, clip));
    tilt = mix(tilt, vec2(round_ * .8, 0.), on_);
  }
  body *= 1. - .35 * band(y, -.05, .05, fw.y);
  if (kind > 2.5 && kind < 3.5 && windows) {
    // 발코니: 허리 벽은 밝고 그 위는 안으로 들어가 어둡다.
    float rail = band(y, -.12, 1.0, fw.y);
    glass *= 1. - rail * .92;
    body *= mix(.34, 1.15, rail);
    body *= 1. - .6 * band(x, -.05, .05, fw.x);
  }
  vec3 wash = vec3(0.);
  if (kind > .5 && kind < 1.5) {
    // 매장 건물의 막힌 벽: 아래에서 올려 비추는 조명, 세로 조명 줄, 빛이 새는 타공판
    float joint = 1. - .6 * seam;
    vec3 lamp = silver ? vec3(1., .97, .92) : pick.z < .3 ? vec3(1., .72, .42) : pick.z < .6 ? vec3(.75, .85, 1.) : pick.z < .8 ? vec3(1., .45, .62) : vec3(.5, .6, 1.);
    if (zone > .5) lamp = vec3(1., .76, .5);
    float spot = silver ? 1. : .55 + .45 * cos((fract(u / 4.8) - .5) * 6.28);
    if (silver) {
      float roof = vWall.z - vWall.y;
      // 층 사이의 줄조명이 아래위 패널을 비추고, 그 사이는 어둡다.
      float line = y - .72;
      wash = body * lamp * (.09 + .85 * exp(-abs(line) / .5) * step(first + .1, v) * step(v, top));
      wash += vec3(1., .9, .76) * filament(line, .07, fw.y) * step(first, v) * step(v, top - .4) * 1.9;
      // 창 띠의 위아래 그림자
      body *= 1. - .55 * band(y, head, head + .22, fw.y) * float(windows);
      if (drum && v > top) wash = body * lamp * (.3 + .55 * exp(-(v - top) / 2.6) + .5 * exp(-(roof - v) / 1.6)) + lamp * (filament(v - top - .5, .1, fw.y) + filament(roof - v - .35, .1, fw.y)) * 1.8;
      // 입구 위의 빛나는 차양
      if (v > 5.3 && v < 6.6) wash = mix(vec3(1.7, 1.66, 1.6), vec3(1.5, .14, .5), band(v, 5.42, 5.72, fw.y)) * mix(.75, 1., joint);
      else if (lobby) wash = vec3(0.);
    } else if (v > 3.5) wash = body * lamp * .34 * (exp(-(v - 3.5) / 5.) * spot + .02);
    if (!silver && zone < .5 && panelFloor && fract(seed * 43.) < .34) {
      // 타공판 뒤의 등: 점마다 천천히 물결치고, 멀면 고른 빛만 남는다
      vec2 g = vec2(u, v) / .30, d = fract(g) - .5;
      float far_ = clamp(max(fw.x, fw.y) / .30 * 2.2 - .5, 0., 1.), wave = .55 + .45 * sin(floor(g.x) * .31 + floor(g.y) * .22 + seed * 40. + uTime * .5);
      vec3 tint = fract(seed * 71.) < .4 ? vec3(.62, .22, 1.) : fract(seed * 71.) < .75 ? vec3(1., .20, .55) : vec3(.12, .62, 1.);
      wash += tint * wave * mix(smoothstep(.30, .16, length(d)), .19, far_) * .95 * band(x, .1, bay - .1, fw.x) * band(y, .12, storey - .12, fw.y);
    }
    if (!silver && pick.y > .45) {
      float strip = filament(mod(u - .035 + bay, bay * 2.) - bay, .07, fw.x) * step(3.8, v) * step(v, top - .8);
      wash += lamp * strip * 1.6;
    }
  }
  // 고급 매장 거리: 이름판 위에서 외벽을 은은하게 올려 비춘다.
  if (omotesando && street && v > 5.) wash += body * vec3(1., .74, .46) * .34 * exp(-(v - 5.) / 5.) * (.5 + .5 * cos((fract(u / 3.6) - .5) * 6.28));
  diffuseColor.rgb = body;
  nightGlow = wash;
  nightRoughness = rough;
  nightNormal = normalize(N + (T * tilt.x + vec3(0., tilt.y, 0.)) * (1. - glass));

  // ── 창 ──
  if (glass > .003) {
    float frame = max(1. - band(x, margin + .05, bay - margin - .05, fw.x) * band(y, sill + .05, head - .05, fw.y), band(x, bay * .5 - .025, bay * .5 + .025, fw.x));
    if (kind > 3.5) frame = max(frame * .6, band(y, 2.95, 3.0, fw.y));
    // 켜진 창: 밤 10시. 업소는 층 단위로, 집은 칸 단위로 켜진다.
    float tenant = kind < .5 || kind > 1.5 && kind < 2.5 || kind > 3.5 ? floorRandom.y : cellRandom.x;
    float chance = kind < .5 ? .5 : kind < 1.5 ? .7 : kind < 2.5 ? .42 : kind < 3.5 ? .45 : .46;
    if (aoyama && kind > 1.5) chance = kind < 2.5 || kind > 3.5 ? .55 : .42;
    bool on = lobby || tenant < chance && cellRandom.y < (kind < .5 ? .9 : .82);
    vec3 view = normalize(vNightPosition - cameraPosition);
    vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
    // 한 업소가 창 세 칸을 쓴다. 층과 업소마다 다른 방이고, 창마다 방의 다른 곳이 보인다.
    float suite = floor(column / 3.);
    float choice = fract(floorRandom.z * 7. + (kind > 2.5 && kind < 3.5 ? cellRandom.z * 5. : hash12(vec2(suite, level + seed * 90.)) * 3.));
    float room;
    if (kind < .5 && zone > .5 && zone < 1.5) { float k = floor(choice * 8.); room = k < 2. ? 7. : k < 4. ? 4. : k < 5. ? 5. : k < 6. ? 6. : k < 7. ? 10. : 27.; }
    else if (kind < .5 && zone > 1.5) room = omotesando ? (choice < .35 ? 12. : choice < .7 ? 4. : 6.) : choice < .6 ? 16. + floor(choice * 6.) : choice < .8 ? 26. : 6.;
    else if (kind < .5) { float k = floor(choice * 11.); room = k < 1. ? 20. : k < 2. ? 21. : k < 4. ? 22. : k < 6. ? 23. : k < 7. ? 24. : k < 8. ? 25. : k < 9. ? 27. : k < 10. ? 17. : 6.; }
    else if (kind < 1.5) room = choice < .4 ? 4. : choice < .7 ? 7. : zone > 1.5 ? 12. : 8.;
    else if (kind < 2.5 || kind > 3.5) room = 16. + floor(choice * 4.);
    else room = 26. + floor(choice * 5.);
    vec2 rooms = vec2(bay, storey);
    if (kind < 2.5 || kind > 3.5) { rooms.x = bay * 3.; x += mod(column, 3.) * bay; if (hash12(vec2(suite, level) + 9.) > .5) { x = rooms.x - x; ray.x = -ray.x; } }
    vec2 at = vec2(x, y) / rooms * 2. - 1.;
    // 세입자마다 등의 색과 밝기가 다르다. 넷 가운데 하나는 안쪽 방의 빛만 남았다
    vec3 tenant_ = hash32(vec2(suite * 3.1 + seed * 131., level * 5.3 + 2.));
    bool office = (kind > 1.5 && kind < 2.5 || kind > 3.5) && !silver;
    vec3 light = tenant_.y < .5 ? mix(vec3(.80, .92, 1.02), vec3(1., .95, .84), tenant_.y * 2.) : mix(vec3(1., .94, .84), vec3(1.05, .64, .32), tenant_.y * 2. - 1.);
    float blur_ = uShoulder <= 0. ? 1. : clamp(max(fw.x, fw.y) * 1.8 - .4, 0., 1.);
    vec3 inside = light * .3, dim_ = mix(vec3(1.), light, .55);
    if (on && blur_ < 1.) {
      if (office) inside = officeRoom(vec2(x, y), rooms, ray, fract(tenant_.z + suite * .37), light);
      else inside = roomColor(room, at, vec2(fw.x, 0.) / rooms * 2., vec2(0., fw.y) / rooms * 2., ray, rooms, 4.6) * (lobby ? vec3(1.) : dim_);
    }
    // 창이 몇 화소로 줄면 천장의 밝은 띠와 아래의 어두운 사무실만 남는다
    inside = mix(inside, light * (office ? .42 : .30) * mix(.35, 1.65, smoothstep(.2, .95, y / rooms.y)) * mix(.7, 1.25, cellRandom.y), blur_);
    // 같은 층에서도 칸마다 켠 등의 수와 색이 다르고, 몇 칸은 꺼져 있다. 넷 가운데 하나는 얇은 커튼을 쳐 빛이 천에 고르게 번진다
    if (!lobby) {
      float own = fract(cellRandom.x * 5.3 + cellRandom.y * 3.1);
      inside *= own < .16 ? .10 : mix(.42, 1.35, fract(own * 7.)) ;
      inside *= mix(vec3(1.08, .92, .74), vec3(.90, 1., 1.10), fract(own * 13.));
      if (own > .74) inside = light * mix(vec3(.30, .25, .18), vec3(.24, .25, .25), fract(own * 31.)) * (.72 + .28 * sin(x * 26. + 3. * noise(vec2(x * 3., seed * 9.))) * clamp(1.5 - fw.x * 14., 0., 1.)) * mix(.75, 1.2, smoothstep(sill, head, y));
    }
    float power = lobby ? 1.7 : !on ? .012 : tenant_.x < .26 ? mix(.08, .26, tenant_.x / .26) : mix(.45, 1.3, tenant_.x) * (kind < 1.5 ? 1.15 : .72);
    // 걷어 둔 커튼이 세입자마다 창의 양옆에 주름져 있다
    float gather = smoothstep(.36, .28, min(x - margin, bay - margin - x)) * step(.4, tenant_.z) * (lobby ? 0. : 1.);
    if (gather > 0.) inside = mix(inside, light * .10 * (.45 + 1.1 * noise(vec2(x * 24., seed * 40.))), gather);
    // 블라인드와 커튼: 층마다 내린 정도가 비슷하고 몇 칸만 다르다
    float drop = lobby ? 0. : cellRandom.z > .78 ? fract(cellRandom.x * 9.) : floorRandom.x > .5 ? fract(floorRandom.x * 7.) * .7 : 0., cover_ = step(head - (head - sill) * drop, y) * step(.03, drop);
    if (cover_ > 0.) inside = mix(inside, light * .17 * mix(.6, 1.35, smoothstep(sill, head, y)) * (.8 + .2 * noise(vec2(x * 9., seed * 40.))) * (.85 + .15 * sin(y * 60.) * clamp(1.5 - fw.y * 40., 0., 1.)), cover_);
    nightGlow = inside * power * 1.5 * glass * (1. - frame * .94);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.012, .014, .018) + vec3(.05, .048, .045) * cover_ * (on ? 0. : 1.), vec3(.09), frame), glass);
    nightRoughness = mix(nightRoughness, mix(.06, .45, frame), glass);
    // 벽 두께: 유리는 벽면에서 안으로 물러나 있어, 비스듬히 보면 창틀의 옆면이 유리를 가린다
    if (uShoulder > 0. && kind < 3.5 && !silver) {
      float x_ = u - column * bay;
      vec3 slope_ = vec3(dot(view, T), view.y, max(-dot(view, N), .12));
      vec2 deep = vec2(x_, y) + slope_.xy / slope_.z * .28;
      float reveal = glass * (1. - band(deep.x, margin, bay - margin, fw.x) * band(deep.y, sill, head, fw.y)) * clamp(1.5 - max(fw.x, fw.y) * 2.5, 0., 1.);
      diffuseColor.rgb = mix(diffuseColor.rgb, paint * (deep.y > head ? .3 : deep.y < sill ? 1.15 : .6), reveal);
      nightGlow = mix(nightGlow, on ? light * paint * .35 * power : vec3(0.), reveal);
      nightRoughness = mix(nightRoughness, .8, reveal);
      glass *= 1. - reveal;
    }
    if (uShoulder > 0.) {
    // 유리에 비친 거리: 맞은편의 네온이 제 자리 높이에서 비치고 그 위는 구름이다. 판마다 조금씩 기울어 상이 어긋난다
    vec3 away = reflect(view, normalize(N + (vec3(cellRandom.x, cellRandom.y, hash12(vec2(column, level) + seed)) - .5) * vec3(.05, .035, .05)));
    vec3 across = vNightPosition + away * (24. / max(length(away.xz), .1));
    vec4 street_ = textureLod(uLightMap, (across.xz - uLightRect.xy) * uLightRect.zw, 0.);
    float high = across.y - street_.a, stripes = .35 + 1.1 * smoothstep(.45, .8, noise(vec2(dot(across.xz, vec2(-N.z, N.x)) * .42, high * .16)));
    vec3 opposite = street_.rgb / (1. + dot(street_.rgb, vec3(.3, .5, .2)) * .35) * stripes * exp(-max(high - 5., 0.) / 11.) * smoothstep(-1., 1., high);
    nightGlow += (skyLight(away) + opposite * .42) * (.09 + .91 * pow(1. - max(-dot(view, N), 0.), 5.)) * glass * (1. - frame) * (lobby ? .3 : 1.);
    }
  }
`;

/** 가게 앞의 빛이 젖은 보도에서 되비쳐 벽의 아래쪽을 제 색으로 물들인다. 거리의 불빛이 닿지 않는 위층은 어둠에 잠긴다. */
const BOUNCE = /* glsl */ `
  {
    vec3 spill = streetIrradiance(vNightPosition, nightNormal);
    reflectedLight.indirectDiffuse *= mix(1., .55, smoothstep(5., 26., v));
    reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * spill * nightShade * 1.5 * exp(-max(v - 1., 0.) / 3.2) * (1. - glass);
  }`;

/** JR 고가 밑: 벽은 허리 높이 위까지 타일, 그 위는 거푸집 자국이 남은 콘크리트. 천장과 옆면은 강철 거더. */
const UNDERPASS = /* glsl */ `
  if (vNightPosition.x > 46. && vNightPosition.x < 98. && abs(vNightPosition.z) < 32.) {
    vec3 N = normalize(vNightNormal);
    vec2 along = normalize(vec2(N.z, -N.x) + 1e-5);
    float h = vNightPosition.y - textureLod(uLightMap, (vNightPosition.xz + N.xz * 1.5 - uLightRect.xy) * uLightRect.zw, 0.).a;
    float u = dot(vNightPosition.xz, along);
    vec2 fw = max(fwidth(vec2(u, h)), 1e-4);
    if (abs(N.y) > .5) {
      // 밑면: 코스를 가로지르는 거더와 그 사이의 어두운 골
      float g = mod(vNightPosition.x, 2.6), w = max(fwidth(vNightPosition.x), 1e-4);
      float beam = band(g, 0., .5, w);
      diffuseColor.rgb = mix(vec3(.16, .17, .17), vec3(.36, .4, .38), beam) * mix(.6, 1.1, stain);
      diffuseColor.rgb *= 1. - .5 * band(g, .5, .75, w) - .35 * band(mod(vNightPosition.z, 4.), 0., .06, max(fwidth(vNightPosition.z), 1e-4));
    } else if (vNightPosition.y > 5.1) {
      // 거더의 옆면: 보강재와 아래 플랜지, 녹물
      float g = mod(u, 1.6);
      float rust = noise(vec2(u * 3.1, 2.)) * smoothstep(.45, .8, noise(vec2(u * 5., h * .5)));
      diffuseColor.rgb = mix(vec3(.3, .36, .34), vec3(.25, .13, .07), rust * .55) * mix(.75, 1.1, stain);
      diffuseColor.rgb *= 1. + .35 * band(g, 0., .06, fw.x) - .45 * band(g, .06, .16, fw.x) - .4 * band(vNightPosition.y, 5.3, 5.38, fw.y);
      nightRoughness = .5;
    } else {
      float grime = noise(vec2(u * 1.3, h * .25) + 7.) * .6 + noise(vec2(u * 5., h * .5)) * .4;
      float drip = smoothstep(.5, .85, noise(vec2(u * 2.7, h * .12) + 31.));
      if (h < 2.75) {
        vec2 size = vec2(.3, .15), q = vec2(u + step(1., mod(h / size.y, 2.)) * .15, h) / size, f = abs(fract(q) - .5) * size;
        // 멀면 줄눈이 평균 밝기로 섞인다.
        float seen = clamp(1.6 - max(fw.x / size.x, fw.y / size.y) * 3., 0., 1.);
        float joint = 1. - (1. - smoothstep(0., .008, min(size.x * .5 - f.x, size.y * .5 - f.y))) * seen;
        float shade = mix(1., .86 + .2 * hash12(floor(q)), seen);
        vec3 glaze = mix(vec3(.62, .6, .53), vec3(.1, .34, .22), band(h, 2.25, 2.4, fw.y) + band(h, .0, .3, fw.y) * .7);
        diffuseColor.rgb = glaze * shade * mix(vec3(.5, .47, .42), vec3(1.), joint) * mix(.55, 1.02, smoothstep(.15, .6, grime)) * (1. - .4 * smoothstep(.5, 0., h));
        nightRoughness = mix(.7, .16, joint);
        nightNormal = normalize(N + (hash32(floor(q)) - .5) * .05 * seen);
      } else {
        diffuseColor.rgb = vec3(.4, .39, .37) * mix(.5, 1.1, grime);
        vec2 form = vec2(1.8, .9), q = vec2(u, h - 2.75), f = abs(fract(q / form) - .5) * form;
        float joint = min(form.x * .5 - f.x, form.y * .5 - f.y);
        diffuseColor.rgb *= 1. - .4 * band(joint, -.02, .015, max(fw.x, fw.y));
        // 거푸집 긴결재 구멍
        vec2 hole = (fract(q / .9 + .5 * vec2(1., 0.)) - .5) * .9;
        diffuseColor.rgb *= 1. - .6 * smoothstep(.035, .02, length(hole)) * clamp(1.5 - max(fw.x, fw.y) * 25., 0., 1.);
        // 타일 위의 받침돌
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .49, .46), band(h, 2.75, 2.87, fw.y));
        nightRoughness = .8;
      }
      // 이음새에서 흘러내린 물때
      diffuseColor.rgb *= 1. - .5 * drip * smoothstep(.5, 3., h);
    }
  }
`;

const FAR_HEAD = /* glsl */ `
varying vec2 vWallUv;
flat varying float vSeed;
`;
/** 원경: 창 불빛만 있는 단순한 벽. */
const FAR_SURFACE = /* glsl */ `
  vec2 cell = vec2(2.4, 3.6);
  vec2 at = vWallUv / cell, id = floor(at), f = fract(at);
  vec3 r = hash32(id + vSeed * 713.), row = hash32(vec2(id.y + vSeed * 97., 3.));
  vec2 fw = fwidth(at);
  float far = clamp(max(fw.x, fw.y) * 1.6 - .5, 0., 1.);
  float window = smoothstep(.12, .2, f.x) * smoothstep(.12, .2, 1. - f.x) * smoothstep(.25, .33, f.y) * smoothstep(.14, .2, 1. - f.y);
  float on = step(row.x, .55) * step(r.x, .5);
  float glow = mix(window * on, .13, far);
  nightGlow = mix(vec3(1., .78, .5), vec3(.82, .92, 1.), step(.5, row.y)) * glow * mix(.22, .85, r.y) * smoothstep(1., 6., vWallUv.y);
  diffuseColor.rgb = mix(vec3(.12, .12, .14), vec3(.3, .28, .27), vSeed) * (1. - window * .7);
`;

/** 서울의 원경: 건물마다 회백색 돌, 베이지 타일, 분홍 화강석, 유리 가운데 하나이고, 창도 네모 창과 띠창과 커튼월로 갈린다. 도심의 빛을 받아 벽 색이 읽힌다. */
const FAR_SEOUL = /* glsl */ `
  float kind = fract(vSeed * 7.31), tone = fract(vSeed * 31.7);
  bool glassy = kind > .74, ribbon = kind < .3;
  vec2 cell = glassy ? vec2(1.6, 3.9) : ribbon ? vec2(6.4, 3.7) : vec2(mix(2.4, 3.4, tone), 3.5);
  vec2 at = vWallUv / cell, id = floor(at), f = fract(at), fw = max(fwidth(at), vec2(1e-4));
  vec3 r = hash32(id + vSeed * 713.), row = hash32(vec2(id.y + vSeed * 97., floor(id.x / 5.)));
  vec4 hole = glassy ? vec4(.05, .95, .24, .98) : ribbon ? vec4(.02, .98, .34, .82) : vec4(.2, .8, .28, .8);
  float window = band(f.x, hole.x, hole.y, fw.x) * band(f.y, hole.z, hole.w, fw.y);
  float seen = clamp(1.4 - max(fw.x, fw.y) * 1.3, 0., 1.);
  float on = mix(.17, step(row.x, .42) * step(r.x, .5), seen);
  vec3 wall = kind < .3 ? mix(vec3(.44, .43, .41), vec3(.56, .54, .50), tone) : kind < .55 ? mix(vec3(.42, .35, .27), vec3(.52, .45, .36), tone) : kind < .74 ? mix(vec3(.36, .27, .23), vec3(.40, .39, .39), tone) : mix(vec3(.13, .20, .25), vec3(.22, .27, .29), tone);
  vec3 pane = glassy ? mix(vec3(.05, .10, .15), vec3(.08, .13, .15), tone) : vec3(.05, .065, .08);
  diffuseColor.rgb = mix(wall * mix(.88, 1.06, noise(vWallUv * vec2(.35, .12) + vSeed * 40.)), pane, window);
  nightGlow = mix(vec3(1., .78, .5), vec3(.82, .92, 1.), step(.5, row.y)) * window * on * mix(.3, .95, r.y) * smoothstep(1., 6., vWallUv.y);
  nightRoughness = mix(.9, .25, window);
  nightGlow += vec3(.018, .03, .045) * window * (glassy ? 1. : .5);     // 꺼진 유리도 하늘을 받는다
`;

/** 방 그림은 가게 안을 그리는 데도 쓰도록 돌려준다. */
export async function dressCity(id: CourseId, city: City, course: CourseData): Promise<THREE.Texture> {
  const seoul = id === 'gwanghwamun';
  const [buildings, rooms, walls] = await Promise.all([
    download(coursePath(id, 'buildings.json')).then((r) => r.json() as Promise<Buildings>),
    loadTexture('rooms.webp', { srgb: true }), finishUniforms(),
  ]);
  const uniforms = { uRooms: { value: rooms }, ...walls };

  // 높이 등은 0.02m가 아니라 1/64m 단위 정수로 들어 있다(tools/city/city.py).
  const wall = city.materials.get('building_wall')!;
  wall.color.set('#fff');
  lightByNight(wall, {
    ...(seoul ? { ...SEOUL_FACADE, uniforms: { uLook: { value: SEOUL_FACADE.looks }, ...walls } } : { key: 'facade', uniforms, fragmentHead: HEAD, surface: SURFACE, light: BOUNCE }), vertexHead: VERTEX_HEAD,
    vertexMain: 'vWallUv = uv; vWall = vec4(_wall.xyz / 64. - vec3(0., 16., 0.), _wall.w); vStyle = aStyle;',
  });
  lightByNight(city.materials.get('far_wall')!, {
    ...(seoul ? {
      key: 'far-seoul', fragmentHead: FAR_HEAD + BAND + CITY_GLOW, surface: FAR_SEOUL,
      light: `reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal) * .6; reflectedLight.indirectDiffuse *= .5;`,
    } : { key: 'far', fragmentHead: FAR_HEAD, surface: FAR_SURFACE }), vertexHead: 'attribute float _feature;\nvarying vec2 vWallUv;\nflat varying float vSeed;',
    vertexMain: 'vWallUv = uv; vSeed = fract(sin(_feature * 12.9898 + modelMatrix[3].x * .37) * 43758.5453);',
  });
  const concrete = (name: 'building_roof' | 'far_roof' | 'bridge' | 'furniture' | 'far_ground', color: string, roughness: number, extra = '') => {
    const material = city.materials.get(name);
    if (!material) return;
    material.color.set(color);
    material.roughness = roughness;
    lightByNight(material, {
      key: `concrete-${name}`,
      surface: 'float stain = noise(vNightPosition.xz * .4 + vNightPosition.y) * .6 + noise(vNightPosition.xz * 2.1 + vNightPosition.y * .3) * .4; diffuseColor.rgb *= mix(.5, 1.15, stain); nightRoughness *= mix(.75, 1., stain);' + extra,
      fragmentHead: extra && BAND,
    });
  };
  if (seoul) {
    // 기운 지붕은 궁과 우정총국의 기와다. 모형(seoul.ts)의 기와와 같은 색과 빛으로 그린다.
    const roof = city.materials.get('building_roof')!;
    roof.color.set('#55565a');
    lightByNight(roof, {
      key: 'roof-seoul', fragmentHead: BAND + CITY_GLOW,
      surface: /* glsl */ `
        float stain = noise(vNightPosition.xz * .4 + vNightPosition.y) * .6 + noise(vNightPosition.xz * 2.1 + vNightPosition.y * .3) * .4;
        vec3 N = normalize(vNightNormal);
        bool tiled = N.y < .98;
        if (tiled) {
          float at = dot(vNightPosition.xz, normalize(vec2(-N.z, N.x))) / .34, f = fract(at), seen = clamp(1.5 - fwidth(at) * 2., 0., 1.);
          diffuseColor.rgb = vec3(.045, .05, .058) * mix(.8, mix(.35, 1.3, smoothstep(.12, .3, f) * smoothstep(.88, .7, f)), seen) * mix(.75, 1.15, stain);
        } else diffuseColor.rgb *= mix(.5, 1.15, stain);
        nightRoughness = tiled ? .42 : .8 * mix(.75, 1., stain);`,
      light: 'if (tiled) reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal);',
    });
  } else concrete('building_roof', '#55565a', 0.8);
  concrete('far_roof', '#3a3b40', 0.95);
  if (seoul) {
    // 생략한 낮은 동네. 지붕의 결과 드문 창빛을 땅에 그려, 멀리 선 건물이 검은 바탕에 떠 보이지 않게 한다.
    const ground = city.materials.get('far_ground')!;
    lightByNight(ground, {
      key: 'low-town', street: 0,
      surface: /* glsl */ `
        vec2 at = vNightPosition.xz / 13., cell = floor(at), f = fract(at);
        vec3 r = hash32(cell);
        float w = max(fwidth(at.x), fwidth(at.y)), seen = clamp(1.4 - w * 1.6, 0., 1.);
        float town = smoothstep(.25, .6, noise(vNightPosition.xz / 170.));
        float roof = mix(1., mix(.55, 1.25, r.x), seen);
        vec3 window = mix(vec3(1., .72, .4), vec3(.8, .9, 1.), step(.7, r.y)) * smoothstep(.16, .06, length(f - .2 - .6 * r.yz)) * step(.45, r.x);
        diffuseColor.rgb = vec3(0.);
        nightGlow = vec3(.021, .023, .029) * roof + town * mix(vec3(.011, .0105, .011), window * .5, seen);
        nightRoughness = 1.;`,
      light: 'reflectedLight.indirectDiffuse *= 0.; reflectedLight.indirectSpecular *= 0.;',
    });
  } else concrete('far_ground', '#26272a', 1);
  concrete('bridge', '#8b8a86', 0.7, UNDERPASS);
  // 서울에서는 모두 돌담이다. 0.9×0.45m 돌을 어긋나게 쌓는다.
  if (seoul) lightByNight(city.materials.get('furniture')!, {
    key: 'stone-wall', fragmentHead: BAND,
    surface: /* glsl */ `
      vec3 N = normalize(vNightNormal);
      vec2 at = abs(N.y) > .7 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(N.z, -N.x))), vNightPosition.y);
      vec2 size = vec2(.9, .45), q = at / size, w = max(fwidth(at), 1e-4);
      q.x += .5 * mod(floor(q.y), 2.);
      vec2 f = fract(q) * size;
      float seen = smoothstep(.7, .2, max(w.x / size.x, w.y / size.y));
      float joint = band(f.x, .012, size.x - .012, w.x) * band(f.y, .012, size.y - .012, w.y);
      diffuseColor.rgb = vec3(.36, .335, .295) * mix(.92, mix(.35, 1., joint) * mix(.8, 1.15, hash12(floor(q))), seen) * mix(.9, 1.08, noise(at * 5.));
      nightRoughness = .9;
      nightGlow = diffuseColor.rgb * .2;`,
  });
  else concrete('furniture', '#6d7378', 0.5);
  const lawn = city.materials.get('lawn');
  if (lawn) {
    lightByNight(lawn, {
      key: 'lawn',
      surface: `float tuft = noise(vNightPosition.xz * 6.) * .5 + noise(vNightPosition.xz * 21.) * .5, clump = noise(vNightPosition.xz * .5);
        diffuseColor.rgb = mix(vec3(.03, .05, .015), vec3(.11, .16, .05), tuft) * mix(.6, 1.15, clump); nightRoughness = .8;`,
      light: 'reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.5, .47, .5);',
    });
  }

  city.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.material !== wall) return;
    const list = buildings.tiles[object.parent!.name];
    const styles = list.map(([building, usage, height, , x, z]) => {
      const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      return [LOOK[id].type(building, usage, height, (seed * 13) % 1), seed, height, LOOK[id].zone(course, x, z)];
    });
    const feature = object.geometry.getAttribute('_feature');
    const data = new Float32Array(feature.count * 4);
    for (let i = 0; i < feature.count; i++) data.set(styles[feature.getX(i)], i * 4);
    object.geometry.setAttribute('aStyle', new THREE.BufferAttribute(data, 4));
  });
  return rooms;
}
