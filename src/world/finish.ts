import type * as THREE from 'three';
import { loadTextureArray } from './night';

/** 외벽의 마감재. 셰이더의 상수와 같다. flamed 버너구이 화강석, honed 연마 화강석, brick 벽돌과 작은 타일, concrete 거푸집 자국이 있는 콘크리트, metal 도장 금속판, render 미장, tile 도쿄 건물에 흔한 95×45mm 유약 타일 */
export const FINISH = { flamed: 0, honed: 1, brick: 2, concrete: 3, metal: 4, render: 5, tile: 6 } as const;

let scans: Promise<THREE.DataArrayTexture[]> | null = null;
/** 벽과 모형이 함께 쓰는 두 텍스처. 한 번만 받는다. */
export async function finishUniforms(): Promise<Record<'uWallColor' | 'uWallDetail', THREE.IUniform>> {
  const [color, detail] = await (scans ??= Promise.all([loadTextureArray('walls_c.webp', true), loadTextureArray('walls_n.webp', false)]));
  return { uWallColor: { value: color }, uWallDetail: { value: detail } };
}

/** 결은 콘크리트와 미장의 텍스처(walls_*.webp의 3, 4번 장)와 셰이더 무늬로 만든다. */
export const FINISH_GLSL = /* glsl */ `
uniform sampler2DArray uWallColor;
uniform sampler2DArray uWallDetail;
/** 마감재 kind의 결. at은 벽의 좌표(m), id와 cell은 판의 번호와 크기다. tilt는 법선의 기울기(가로, 위)이고 xyz = 색에 곱할 값, w = 거칠기다. 화소보다 작아진 기울기는 거칠기로 바뀐다. */
vec4 wallFinish(float kind, vec2 at, vec2 id, vec2 cell, vec2 fw, out vec2 tilt) {
  float wide = max(fw.x, fw.y), near = clamp(1.4 - wide * 26., 0., 1.), panel = clamp(1.4 - max(fw.x / cell.x, fw.y / cell.y) * 2.5, 0., 1.);
  float layer = kind > 2.5 && kind < 3.5 ? 3. : 4.;
  vec3 uv = vec3(at / (layer < 3.5 ? 2.6 : 1.7), layer);
#ifdef DUSK
  vec3 scan = texture(uWallColor, uv).rgb, detail = texture(uWallDetail, uv).rgb;
#else
  // 시부야의 마감재 가운데 스캔을 쓰는 것은 콘크리트뿐이다
  vec3 scan = vec3(.105), detail = vec3(.5);
  if (layer < 3.5) { vec2 px = vec2(fw.x, 0.) / 2.6, py = vec2(0., fw.y) / 2.6; scan = textureGrad(uWallColor, uv, px, py).rgb; detail = textureGrad(uWallDetail, uv, px, py).rgb; }
#endif
  vec2 scanned = (detail.rg * 2. - 1.) * vec2(1., -1.);
  vec3 one = hash32(id + 3.7);
  vec2 lean = (one.xy - .5) * panel;
  vec3 tone = vec3(1.);
  float rough = .8, lost = 0.;
  if (kind < 1.5) {
    // 화강석: 희고 검은 알갱이. 버너로 구운 면은 우툴두툴하고, 연마한 면은 판마다 조금씩 기울어 비친 상이 끊긴다
    float close = clamp(1.4 - wide * 60., 0., 1.), speck = close > 0. ? noise(at * 71.) * .55 + noise(at * 163. + 7.) * .45 : .5;
    bool honed = kind > .5;
    tone *= mix(1., mix(.70, 1.30, speck), close) * mix(1., .88 + .24 * one.z, panel);
    tilt = honed ? lean * .045 : scanned * .26 * near + lean * .03;
    rough = honed ? .26 + .10 * one.x : .82;
    lost = honed ? .0 : .05 * (1. - near);
  } else if (kind < 2.5 || kind > 5.5) {
    // 벽돌: 길이 0.21m, 높이 0.075m를 반 장씩 어긋나게 쌓고 줄눈이 들어가 있다. 타일은 더 작고 줄이 맞으며 유약이 매끈하다
    bool glazed = kind > 5.5;
    vec2 size = glazed ? vec2(.10, .05) : vec2(.21, .075);
    vec2 q = at / size;
    if (!glazed) q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = (fract(q) - .5) * size, edge = size * .5 - abs(f);
    vec3 r = hash32(floor(q) + id * 17.);
    float seen = clamp(1.4 - wide / size.y * 2.2, 0., 1.), mortar = 1. - smoothstep(.004 - wide * .5, .006 + wide * .5, min(edge.x, edge.y));
    tone *= mix(vec3(1.), mix(mix(vec3(.72), vec3(1.22, 1.16, 1.12), r.x), vec3(1.05, 1.18, 1.28), mortar), seen);
    tilt = (sign(f) * smoothstep(.016, .004, edge) * .55 * (1. - mortar) + (r.yz - .5) * .06 + scanned * .10) * seen;
    rough = mix(.72 + .16 * r.y, .95, mortar * seen);
    lost = .10 * (1. - seen);
    if (glazed) { tone = mix(vec3(1.), tone, .45); tilt *= .6; rough = mix(.20 + .10 * r.y, .8, mortar * seen); lost = .03 * (1. - seen); }
  } else if (kind < 3.5) {
    // 콘크리트: 거푸집의 이음과 0.9m마다 남은 폼타이 구멍
    vec2 g = (fract(at / vec2(.9, .6) + .25) - .5) * vec2(.9, .6);
    float hole = smoothstep(.020 + wide * .5, .014 - wide * .5, length(g)) * near;
    tone *= clamp(scan / .105, .55, 1.6) * (1. - .7 * hole);
    tilt = scanned * .75 * mix(.35, 1., near) + lean * .02 + normalize(g + 1e-5) * hole * .4;
    rough = mix(.62, .92, detail.b);
  } else if (kind < 4.5) {
    // 도장 금속판: 평평하지 않고 판마다 가운데가 살짝 울어 비친 상이 굽는다
    vec2 f = fract(at / cell) - .5;
    tilt = lean * .05 + (f * vec2(.035, -.030) + (vec2(noise(at * 1.3 + id), noise(at * 1.3 + 9. - id)) - .5) * .030) * panel;
    tone *= mix(1., .94 + .12 * one.z, panel);
    rough = .30 + .10 * one.x;
    lost = .03 * (1. - panel);
  } else {
    tone *= clamp(scan / .66, .75, 1.25);
    tilt = scanned * .30 * mix(.4, 1., near);
    rough = .88;
  }
  return vec4(tone, sqrt(rough * rough + lost));
}
/** 벽에 난 빗물 자국: 위쪽 난간과 창턱에서 흘러내려 어둡고 매끈하게 젖은 띠. drop은 가장 가까운 위쪽 턱에서 내려온 거리(m). */
float wetRun(vec2 at, float drop, float seed) {
  float vein = noise(vec2(at.x * 2.1 + seed * 60., at.y * .05)) * .6 + noise(vec2(at.x * 7.3 + seed * 90., at.y * .16)) * .4;
  return smoothstep(.50, .72, vein + .16 * exp(-drop * .35) - .04);
}
`;
