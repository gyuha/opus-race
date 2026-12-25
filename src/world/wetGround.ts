import * as THREE from 'three';
import { lightByNight, loadTexture, MAX_CARS } from './night';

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

/** 젖은 노면에 길게 번지는 후미등. 거친 면의 반사(GGX)라 보는 쪽으로 늘어진다. */
vec3 tailGlow(vec3 p, vec3 n, vec3 v, float roughness) {
  float sum = 0., a = roughness * roughness, a2 = a * a;
  for (int i = 0; i < ${MAX_CARS}; i++) {
    vec4 f = uCarForward[i], b = uCarBody[i];
    vec3 r = p - uCarPosition[i].xyz;
    float back = -dot(r, f.xyz) - b.z;
    if (dot(r, r) > 900. || back < -.4) continue;
    vec3 rightward = normalize(vec3(-f.z, 0., f.x));
    float side = dot(r, rightward);
    for (int k = -1; k <= 1; k += 2) {
      vec3 l = rightward * (float(k) * (b.w - .3) - side) + f.xyz * (back + .05) + vec3(0., .6, 0.);
      vec3 h = normalize(normalize(l) + v);
      float nh = clamp(dot(n, h), 0., 1.), d = nh * nh * (a2 - 1.) + 1.;
      sum += f.w * a2 / (d * d) / (dot(l, l) + 1.5) * (.05 + .95 * pow(1. - clamp(dot(v, h), 0., 1.), 5.)) * smoothstep(-.4, .1, back);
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

const LIGHT = /* glsl */ `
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
    reflectedLight.indirectSpecular += tailGlow(vNightPosition, normalize(mix(vec3(0., 1., 0.), nightNormal, .3)), toEye, mix(.58, .4, nightPuddle)) * mix(.1, .34, detailGrain) * nightShade;
    // 구름에 되비친 도심의 빛. 가게와 가로등에서 먼 차로 가운데도 아스팔트의 결이 보인다.
    reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.95, .88, .92) * nightShade;
    reflectedLight.indirectDiffuse *= mix(1., .55, nightPuddle);
  }
`;

/** 닳은 도색. 먼 곳에서는 얼룩이 화소보다 작아 어른거리므로 평균 밝기로 섞는다. */
const worn = (amount: number) => `float worn = smoothstep(.08, .5, noise(at * 23.) * .35 + noise(at * 71.) * .4 + noise(at * .8) * .35 - detail.b * .15);
  worn = mix(${amount}, worn, ${(1 - amount).toFixed(2)} * clamp(1.4 - fwidth(at.x + at.y) * 14., .25, 1.));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.3, 1.28, 1.22), worn * .9);`;

export interface WetMaterials {
  road: THREE.MeshStandardMaterial;
  carriageway: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  marking: THREE.MeshStandardMaterial;
  lettering: THREE.MeshStandardMaterial;
}

export async function createWetMaterials(): Promise<WetMaterials> {
  const [asphaltColor, asphaltDetail, pavingColor, pavingDetail] = await Promise.all([
    loadTexture('asphalt_c.webp', { srgb: true, repeat: true }), loadTexture('asphalt_n.webp', { repeat: true }),
    loadTexture('paving_c.webp', { srgb: true, repeat: true }), loadTexture('paving_n.webp', { repeat: true }),
  ]);
  const make = (options: Options, paving = false, parameters: THREE.MeshStandardMaterialParameters = {}) =>
    lightByNight(new THREE.MeshStandardMaterial({ name: options.key, roughness: 1, ...parameters }), {
      key: `wet-${options.key}`,
      uniforms: { ...reflection, uColorMap: { value: paving ? pavingColor : asphaltColor }, uDetailMap: { value: paving ? pavingDetail : asphaltDetail } },
      fragmentHead: HEAD,
      surface: surface(options),
      light: LIGHT,
    });
  return {
    road: make({ key: 'road', tile: 2.6, tint: '2.1', rough: 0.3, puddles: 0.5 }),
    carriageway: make({ key: 'carriageway', tile: 2.6, tint: '2.2', rough: 0.32, puddles: 0.45 }),
    sidewalk: make({ key: 'sidewalk', tile: 2.4, tint: '.8, .76, .72', rough: 0.36, puddles: 0.25 }, true),
    ground: make({ key: 'ground', tile: 3.1, tint: '.9', rough: 0.45, puddles: 0.2 }),
    // 연석: 옆면은 길이 방향과 높이로 펴고, 0.6m마다 이음매를 둔다.
    curb: make({
      key: 'curb', tile: 1.9, tint: '3.4', rough: 0.45, puddles: 0,
      plane: 'vNightNormal.y > .5 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(vNightNormal.z, -vNightNormal.x) + 1e-5)), vNightPosition.y)',
      extra: `if (vNightNormal.y < .5) diffuseColor.rgb *= smoothstep(0., .02, abs(fract(at.x / .6) - .5) * .6) * .6 + .4;
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .3);`,
    }),
    // 도색은 군데군데 닳아 아스팔트가 드러난다. 노면 글자는 읽히도록 물이 고이지 않게 한다.
    marking: make({ key: 'marking', tile: 2.6, tint: '1.', rough: 0.24, puddles: 0.12, extra: worn(0.35) }, false, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    lettering: make({ key: 'lettering', tile: 2.6, tint: '1.', rough: 0.34, puddles: -2, extra: worn(0.75) }, false, { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -64, alphaTest: 0.4 }),
  };
}
