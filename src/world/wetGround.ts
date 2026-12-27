import * as THREE from 'three';
import type { CourseId } from '../core/course';
import { BAND, lightByNight, loadTexture, MAX_CARS } from './night';

/** 노면의 반사 그림. effects/reflection.ts가 매 프레임 채운다. */
export const reflection = {
  uReflection: { value: null as THREE.Texture | null },
  uReflectionMatrix: { value: new THREE.Matrix4() },
};

const HEAD = /* glsl */ `
uniform sampler2D uColorMap;
uniform sampler2D uDetailMap;
uniform sampler2D uReflection;
uniform mat4 uReflectionMatrix;
float nightPuddle;
float nightWet;
float nightGap;
float detailGrain;

/** 가장 가까운 차의 바닥 둘레까지의 거리(m). 가까운 것일수록 젖은 노면에 또렷하게 비친다. */
float carGap(vec3 p) {
  float gap = 9.;
  for (int i = 0; i < ${MAX_CARS}; i++) {
    vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
    if (dot(r, r) > 80.) continue;
    vec2 q = abs(vec2(dot(r.xz, normalize(vec2(-f.z, f.x))), dot(r, f))) - uCarBody[i].wz;
    gap = min(gap, length(max(q, 0.)));
  }
  return gap;
}

/** 젖은 노면에 비친 후미등. 범퍼 바로 뒤에서 시작해 보는 쪽으로 길게 풀어진다. */
vec3 tailGlow(vec3 p) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_CARS}; i++) {
    vec4 f = uCarForward[i], b = uCarBody[i];
    vec3 r = p - uCarPosition[i].xyz;
    if (f.w <= 0. || dot(r, r) > 400. || dot(r, f.xyz) > .9 - b.z) continue;
    vec2 ahead = normalize(f.xz), rightward = vec2(-ahead.y, ahead.x);
    for (int k = -1; k <= 1; k += 2) {
      vec2 lamp = uCarPosition[i].xz - ahead * (b.z - .1) + rightward * float(k) * (b.w - .3);
      vec2 toEye = normalize(cameraPosition.xz - lamp), q = p.xz - lamp;
      float along = dot(q, toEye), aside = dot(q, vec2(-toEye.y, toEye.x)) / (.17 + .06 * max(along, 0.));
      // 등은 뒤에서만 보인다.
      sum += f.w * exp(-aside * aside) * smoothstep(-.7, -.1, along) * exp(-max(along, 0.) * .5) * smoothstep(.1, .5, -dot(toEye, ahead));
    }
  }
  return vec3(1., .05, .025) * sum;
}

/**
 * 젖은 거친 면의 반사. 비스듬히 보면 반사 방향이 위아래로 넓게 퍼지므로 화면에서 세로로 길게 늘여 모은다.
 * 점마다 시작 위치를 흩어 아스팔트의 알갱이처럼 보이게 한다.
 */
vec3 wetReflection(vec3 p, vec3 n, float roughness) {
  vec4 q = uReflectionMatrix * vec4(p, 1.);
  vec2 uv = q.xy / q.w;
  vec3 v = normalize(cameraPosition - p);
  float dist = length(cameraPosition - p);
  // 법선이 기운 만큼 비치는 곳이 옮겨간다.
  uv += vec2(n.x * viewMatrix[0][0] + n.z * viewMatrix[2][0], (n.x * v.x + n.z * v.z)) * vec2(-.29, .58) * min(1., 8. / dist);
  float spread = roughness * .62;
  if (spread < .015) return textureLod(uReflection, uv, 0.).rgb;
  float jitter = hash12(gl_FragCoord.xy + 17.) - .5;
  float side = (hash12(gl_FragCoord.yx + 5.) - .5) * spread * .1;
  float lod = clamp(log2(spread * 60.), 0., 4.);
  vec3 sum = vec3(0.);
  float total = 0.;
  for (int i = 0; i < 8; i++) {
    float t = (float(i) + .5 + jitter) / 8. * 2. - 1.;
    float w = exp(-t * t * 3.2);
    vec2 at = uv + vec2(side * (float(i & 1) * 2. - 1.), t * spread) * .833;
    sum += min(textureLod(uReflection, at, lod).rgb, vec3(9.)) * w;
    total += w;
  }
  return sum / total;
}
`;

/** 재질별 매개변수: 텍스처 한 장의 크기(m), 바탕의 밝기, 젖은 뒤의 거칠기, 물이 고이는 정도. */
interface Options {
  key: string;
  tile: number;
  tint: string;
  rough: number;
  puddles: number;
  extra?: string;
  /** 정점에서 넘겨받을 값. */
  vertex?: [head: string, main: string];
  /** 텍스처를 까는 평면의 좌표(m). */
  plane?: string;
}

const surface = ({ tile, tint, rough, puddles, extra = '', plane = 'vNightPosition.xz' }: Options) => /* glsl */ `
  vec2 at = ${plane};
  vec2 tileUv = at / ${tile.toFixed(2)};
  vec3 base = texture2D(uColorMap, tileUv).rgb;
  vec3 detail = texture2D(uDetailMap, tileUv).rgb;
  // 넓게 보면 되풀이되는 무늬가 드러나므로 큰 얼룩과 보수한 자국을 겹친다.
  float blotch = noise(at * .09);
  // 골재: 3cm 안팎의 알갱이마다 밝기가 조금씩 다르다. 멀어지면 평균만 남는다.
  float stones = clamp(1.3 - fwidth(at.x + at.y) * 45., 0., 1.);
  float grit = noise(at * 47.) * .6 + noise(at * 113.) * .4;
  diffuseColor.rgb = base * vec3(${tint}) * mix(.95, 1.04, blotch) * mix(1., .62 + .76 * grit, stones);
  // 크고 완만한 얼룩만 써서 작은 조각이 외따로 생기지 않게 하고, 가장자리는 젖은 아스팔트로 넓게 풀어 준다.
  float pool = noise(at * .15 + 3.) * .72 + noise(at * .34 + 9.) * .28;
  nightPuddle = smoothstep(${(0.6 - puddles * 0.2).toFixed(3)}, ${(0.86 - puddles * 0.2).toFixed(3)}, pool + (.5 - detail.b) * .05) * smoothstep(.95, .985, vNightNormal.y); // 비탈에는 물이 고이지 않는다
  nightWet = mix(.88, 1., smoothstep(.3, .6, pool));
  ${extra}
  diffuseColor.rgb *= mix(1., .48, nightWet);
  float slope = mix(.55, .0, nightPuddle);
  vec2 bump = (detail.rg * 2. - 1.) * slope;
  vec2 ripple = (vec2(noise(at * 1.7 + uTime * .5), noise(at * 1.7 + 40. - uTime * .4)) - .5) * .005 * nightPuddle;
  nightNormal = normalize(nightNormal + vec3(bump.x + ripple.x, 0., -bump.y + ripple.y));
  nightRoughness = mix(${rough.toFixed(3)} * mix(1.25, .85, nightWet), .05, nightPuddle);
  detailGrain = mix(detail.b, 1., nightPuddle);
  nightGap = carGap(vNightPosition);
  nightRoughness *= mix(.5, 1., smoothstep(.2, 1.6, nightGap));
`;

/** ambient: 구름에 되비친 도심의 빛. */
const wetLight = (ambient = '.95, .88, .92') => /* glsl */ `
  {
    vec3 toEye = normalize(cameraPosition - vNightPosition);
    float facing = clamp(dot(toEye, mix(vec3(0., 1., 0.), nightNormal, .35)), 0., 1.);
    float fresnel = .022 + .978 * pow(1. - facing, 5.);
    vec3 flatNormal = vec3(nightNormal.x, 0., nightNormal.z) * mix(.22, 1., nightPuddle);
    vec3 mirrored = wetReflection(vNightPosition, flatNormal, nightRoughness);
    // 거친 면은 골이 서로 가려 비스듬한 각도의 반사가 약하다.
    float rough = clamp(nightRoughness * 1.6, 0., 1.);
    reflectedLight.indirectSpecular = mirrored * mix(fresnel, fresnel * .85 + .03, rough) * mix(nightShade, 1., .12) * nightWet * smoothstep(.88, .98, vNightNormal.y);
    // 차 바로 둘레에는 차체와 등이 옅게라도 비쳐야 노면에 붙어 보인다.
    reflectedLight.indirectSpecular *= mix(2., 1., smoothstep(.2, 1.6, nightGap));
    reflectedLight.indirectSpecular += tailGlow(vNightPosition) * mix(.026, .09, detailGrain);
    // 구름에 되비친 도심의 빛. 가게와 가로등에서 먼 차로 가운데도 아스팔트의 결이 보인다.
    reflectedLight.indirectDiffuse += material.diffuseColor * vec3(${ambient}) * nightShade;
    reflectedLight.indirectDiffuse *= mix(1., .55, nightPuddle);
  }
`;

const LIGHT = wetLight();

/** 매장 앞의 흰 칠이 화면의 흰색을 훌쩍 넘으면 MSAA와 알파가 만든 중간값까지 하얘져 가장자리가 계단진다. 밝은 쪽만 누른다. */
const SOFT_PAINT = /* glsl */ `
  {
    float peak = max(reflectedLight.indirectDiffuse.r, .4), over = peak - .4;
    reflectedLight.indirectDiffuse *= (.4 + over / (1. + over * 2.4)) / peak;
  }
`;

/** 닳은 도색. 칠은 고르게 남고 군데군데 작은 자리만 옅게 벗겨진다. */
const worn = (amount: number, paint = '1.3, 1.28, 1.22') => `float scuff = smoothstep(.56, .8, noise(at * 1.7) * .45 + noise(at * 9.) * .35 + noise(at * 29.) * .2);
  float worn = 1. - ${amount.toFixed(2)} * scuff - .06 * noise(at * 5.);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${paint}), worn * .86);`;

/** 서울의 칠은 uv의 가로가 색을 고른다(tools/city/seoul/paint.py). 흰색, 노랑, 버스전용차로의 파랑, 유도선의 분홍, 점자 블록, 물받이 콘크리트. */
const PAINTS = `vec3 tone = vPaintKind < .5 ? vec3(1.3, 1.28, 1.22) : vPaintKind < 1.5 ? vec3(1.25, .72, .08) : vPaintKind < 2.5 ? vec3(.16, .62, 1.15) : vPaintKind < 3.5 ? vec3(1.2, .42, .5) : vPaintKind < 4.5 ? vec3(.82, .5, .07) : vPaintKind < 5.5 ? vec3(.42, .41, .39) : vec3(.62, .13, .09);
  if (vPaintKind > 3.5 && vPaintKind < 5.5) {
    // 점자 블록: 0.3m 판마다 줄 모양의 돌기. 물받이는 1m마다의 이음매만 있다
    vec2 cell = vPaintKind < 4.5 ? vec2(.3) : vec2(1.), f = fract(at / cell) * cell, w = max(vec2(fwidth(at.x), fwidth(at.y)), 1e-4);
    float seen = clamp(1.4 - max(w.x, w.y) / cell.x * 2., 0., 1.);
    tone *= mix(1., mix(.6, 1., band(f.x, .006, cell.x - .006, w.x) * band(f.y, .006, cell.y - .006, w.y)), seen) * mix(.85, 1.08, blotch);
    if (vPaintKind < 4.5) tone *= mix(1., .82 + .3 * band(fract(at.x / .075) * .075, .018, .057, w.x), clamp(1.4 - w.x * 40., 0., 1.));
  }
  ${worn(0.4, 'tone')}`;

export interface WetMaterials {
  road: THREE.MeshStandardMaterial;
  carriageway: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  marking: THREE.MeshStandardMaterial;
  marking_yellow: THREE.MeshStandardMaterial;
  lettering: THREE.MeshStandardMaterial;
}

/**
 * 서울의 바닥돌. 광화문광장, 서울광장, 청계광장은 밝고 큰 화강석 판(1.2×0.6m), 보도는 작은 회색 블록(0.3×0.15m)이다.
 * 줄눈이 화소보다 가늘어지면 그만큼 옅어지고, 판이 몇 화소로 줄면 판마다의 차이도 평균으로 섞인다.
 */
const GRANITE = /* glsl */ `
  {
    float plaza = max(max(max(band(at.x, -80., 13., .5) * band(at.y, -640., -20., .5), band(at.x, -62., 70., .5) * band(at.y, -668., -606., .5)), max(band(at.x, 38., 112., .5) * band(at.y, 45., 92., .5), band(at.x, 570., 620., .5) * band(at.y, -25., 40., .5))), band(at.x, 30., 160., .5) * band(at.y, 372., 560., .5));
    vec2 size = plaza > .5 ? vec2(1.2, .6) : vec2(.3, .15), q = at / size, w = max(vec2(length(vec2(dFdx(at.x), dFdy(at.x))), length(vec2(dFdx(at.y), dFdy(at.y)))), 1e-4);
    q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = fract(q) * size;
    float gap = plaza > .5 ? .006 : .004;
    float open = band(f.x, gap, size.x - gap, w.x) * band(f.y, gap, size.y - gap, w.y);
    float seen = smoothstep(.55, .12, max(w.x / size.x, w.y / size.y));
    vec3 stone = hash32(floor(q));
    vec3 granite = mix(vec3(.40, .395, .385), vec3(.52, .51, .49), mix(.5, stone.x, seen)) * mix(vec3(1.), vec3(1.04, .985, .93), stone.y * seen);
    // 보도의 블록은 어두운 회색 두세 가지가 섞이고, 몇 m마다 밝은 줄이 지난다
    if (plaza < .5) granite = mix(vec3(.25, .247, .24), vec3(.36, .35, .335), mix(.5, stone.x, seen)) * mix(1., 1.35, band(fract(at.x / 4.8) * 4.8, 0., .3, w.x) * .5);
    // 감사의 정원 둘레의 줄무늬: 기둥마다 짙고 밝은 띠가 동서로 지난다
    float lines = band(at.x, -52., -14., .3) * band(at.y, -384., -353., .3);
    granite *= mix(1., mix(.62, 1.12, band(fract(at.y / 2.04) * 2.04, 0., 1.02, w.y)), lines);
    granite *= mix(1., .8 + .4 * grit, stones) * mix(.86, 1.06, blotch);
    diffuseColor.rgb = granite * mix(.95, mix(.42, 1., open), seen);
    nightPuddle *= mix(.4 * noise(at * .8), .12, plaza);
    nightWet *= mix(.8, .55, plaza);                          // 광장의 밝은 판석은 거의 말랐다
  }`;

/** 서울의 이면 땅은 uv의 가로가 포장을 고른다(tools/city/seoul/mass.py). 0 골목과 주차 마당, 1 보도에서 이어진 판석, 2 건물을 두른 화강석. */
const YARD = /* glsl */ `
  {
    // 필지마다 포장이 다르다: 흐트러뜨린 26m 칸을 필지로 삼는다
    vec2 lot = floor((at + 7. * vec2(noise(at * .05), noise(at.yx * .05 + 9.))) / 26.);
    vec3 pick = hash32(lot);
    bool alley = vYardKind < .5;
    vec2 size = vYardKind > 1.5 ? vec2(.9, .6) : alley ? vec2(2.4) : pick.x < .5 ? vec2(.6, .3) : vec2(.4);
    vec2 q = at / size, w = max(vec2(length(vec2(dFdx(at.x), dFdy(at.x))), length(vec2(dFdx(at.y), dFdy(at.y)))), 1e-4);
    q.x += .5 * mod(floor(q.y), 2.) * step(size.y + .01, size.x);
    vec2 f = fract(q) * size;
    float seen = smoothstep(.55, .12, max(w.x / size.x, w.y / size.y));
    float open = band(f.x, .006, size.x - .006, w.x) * band(f.y, .006, size.y - .006, w.y);
    vec3 stone = hash32(floor(q));
    vec3 paving = (vYardKind > 1.5 ? mix(vec3(.40, .39, .37), vec3(.47, .45, .42), pick.y) : mix(vec3(.27, .265, .255), vec3(.38, .34, .30), pick.y)) * mix(1., .84 + .3 * stone.x, seen);
    // 골목은 아스팔트와 콘크리트 판이 섞인다
    vec3 slab = alley && pick.x < .55 ? diffuseColor.rgb * 1.6 : alley ? vec3(.27, .265, .25) : paving;
    float joint = alley && pick.x < .55 ? 1. : mix(.95, mix(.45, 1., open), seen);
    diffuseColor.rgb = slab * joint * mix(1., .8 + .4 * grit, stones) * mix(.78, 1.08, blotch);
    nightWet *= .7;
    nightPuddle *= .25;
  }`;

export async function createWetMaterials(id: CourseId): Promise<WetMaterials> {
  const seoul = id === 'gwanghwamun';
  const [asphaltColor, asphaltDetail, pavingColor, pavingDetail] = await Promise.all([
    loadTexture('asphalt_c.webp', { srgb: true, repeat: true }), loadTexture('asphalt_n.webp', { repeat: true }),
    ...(seoul ? [] : [loadTexture('paving_c.webp', { srgb: true, repeat: true }), loadTexture('paving_n.webp', { repeat: true })]),
  ]);
  const make = (options: Options, paving = false, parameters: THREE.MeshStandardMaterialParameters = {}) =>
    lightByNight(new THREE.MeshStandardMaterial({ name: options.key, roughness: 1, ...parameters }), {
      key: `wet-${options.key}${seoul ? '-seoul' : ''}`,
      uniforms: { ...reflection, uColorMap: { value: paving ? pavingColor : asphaltColor }, uDetailMap: { value: paving ? pavingDetail : asphaltDetail } },
      ...(options.vertex && { vertexHead: options.vertex[0], vertexMain: options.vertex[1] }),
      fragmentHead: (options.vertex ? options.vertex[0] : '') + (options.extra === GRANITE || options.vertex ? HEAD + BAND : HEAD),
      surface: surface(options),
      street: options.extra === GRANITE ? 2 : 1,
      light: options.key.startsWith('marking') || options.key === 'lettering' ? (seoul ? wetLight('.66, .61, .64') : LIGHT) + SOFT_PAINT : options.extra === GRANITE ? wetLight('.46, .44, .46') : LIGHT, // 광장은 가로등 밑이 가장 밝다
    });
  return {
    road: make({ key: 'road', tile: 2.6, tint: '2.1', rough: 0.3, puddles: 0.5 }),
    carriageway: make({ key: 'carriageway', tile: 2.6, tint: '2.2', rough: 0.32, puddles: 0.45 }),
    sidewalk: seoul ? make({ key: 'granite', tile: 2.6, tint: '1.', rough: 0.34, puddles: 0.2, extra: GRANITE }) : make({ key: 'sidewalk', tile: 2.4, tint: '.8, .76, .72', rough: 0.36, puddles: 0.25 }, true),
    ground: make({ key: 'ground', tile: 3.1, tint: seoul ? '2.3' : '.9', rough: 0.45, puddles: seoul ? 0.02 : 0.2, ...(seoul && { extra: YARD, vertex: ['flat varying float vYardKind;\n', 'vYardKind = uv.x;'] as [string, string] }) }),
    // 연석: 옆면은 길이 방향과 높이로 펴고, 0.6m마다 이음매를 둔다.
    curb: make({
      key: 'curb', tile: 1.9, tint: '3.4', rough: 0.45, puddles: 0,
      plane: 'vNightNormal.y > .5 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(vNightNormal.z, -vNightNormal.x) + 1e-5)), vNightPosition.y)',
      extra: `if (vNightNormal.y < .5) diffuseColor.rgb *= smoothstep(0., .02, abs(fract(at.x / .6) - .5) * .6) * .6 + .4;
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .3);`,
    }),
    // 도색은 군데군데 닳아 아스팔트가 드러난다. 노면 글자는 읽히도록 물이 고이지 않게 한다.
    marking: make({ key: 'marking', tile: 2.6, tint: '1.', rough: 0.24, puddles: 0.12, ...(seoul ? { extra: PAINTS, vertex: ['flat varying float vPaintKind;\n', 'vPaintKind = uv.x;'] } : { extra: worn(0.45) }) }, false, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    marking_yellow: make({ key: 'marking_yellow', tile: 2.6, tint: '1.', rough: 0.24, puddles: 0.12, extra: worn(0.35, '1.25, .72, .08') }, false, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    lettering: make({ key: 'lettering', tile: 2.6, tint: '1.', rough: 0.34, puddles: -2, extra: `${worn(0.3)}
      // 글자의 가장자리를 화소 한 개 반 폭으로 편다. 밝은 칠은 톤매핑을 거치면 반쯤 투명해도 하얘지므로 제곱해 고르게 옅어지게 한다.
      float cover = 0.;
      for (int i = 0; i < 9; i++) cover += texture2D(map, vMapUv + (float(i % 3) - 1.) * .7 * dFdx(vMapUv) + (float(i / 3) - 1.) * .7 * dFdy(vMapUv)).a;
      diffuseColor.a = pow(cover / 9., 1.8);` }, false, { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -64, transparent: true, depthWrite: false }),
  };
}
