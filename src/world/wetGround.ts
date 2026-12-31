import * as THREE from 'three';
import type { CourseData, CourseId } from '../core/course';
import { graphics } from '../core/graphics';
import { LAMP_SHADOW_GLSL, lampShadowUniforms } from '../effects/lampShadow';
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
/** 돌마다 다른 거칠기의 배율. */
float nightHone;

/** 빗방울이 고인 물에 그리는 동그란 파문의 기울기. 칸마다 한 방울이 0.7초 동안 퍼지며 잦아들고, 다음에는 다른 자리에 떨어진다. */
vec2 rainRings(vec2 at, float wide) {
  vec2 sum = vec2(0.);
  for (int i = 0; i < 3; i++) {
    vec2 q = at / .30 + float(i) * vec2(.37, .71), cell = floor(q);
    float shift = hash12(cell + float(i) * 17.), turn = uTime / .7 + shift;
    vec3 r = hash32(cell + floor(turn) * 7.3 + float(i) * 31.);
    vec2 d = (fract(q) - .5 - (r.xy - .5) * .4) * .30;
    float age = fract(turn), far = length(d), front = age * .095, wave = far - front;
    sum += d / max(far, 1e-3) * sin(wave * 210.) * exp(-wave * wave * 5200.) * (1. - age) * (1. - age) * smoothstep(.13, .09, far) * step(.45, r.z);
  }
  return sum * clamp(1.35 - wide * 16., 0., 1.);
}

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
      // 제동등이 아닌 미등은 노면을 옅게만 물들인다.
      sum += (f.w > 3. ? f.w * .55 : f.w * .42) * exp(-aside * aside) * smoothstep(-.7, -.1, along) * exp(-max(along, 0.) * .5) * smoothstep(.1, .5, -dot(toEye, ahead));
    }
  }
  // 젖은 골재의 꼭대기에만 맺혀 군데군데 끊긴다.
  if (sum > .002) sum *= .35 + 1.3 * smoothstep(.25, .75, noise(p.xz * 5.3) * .3 + noise(p.xz * 17. + 3.) * .35 + noise(p.xz * 39.) * .35);
  return vec3(1., .05, .025) * sum;
}

/**
 * 젖은 거친 면의 반사. 비스듬히 보면 반사 방향이 위아래로 넓게 퍼지므로 화면에서 세로로 길게 늘여 모은다.
 */
vec3 wetReflection(vec3 p, vec3 n, float roughness) {
  vec4 q = uReflectionMatrix * vec4(p, 1.);
  vec2 uv = q.xy / q.w;
  vec3 v = normalize(cameraPosition - p);
  float dist = length(cameraPosition - p);
  // 법선이 기운 만큼 비치는 곳이 옮겨간다.
  uv += vec2(n.x * viewMatrix[0][0] + n.z * viewMatrix[2][0], (n.x * v.x + n.z * v.z)) * vec2(-.29, .58) * min(1., 8. / dist);
  // 고인 물은 완전히 평평하지 않다. 비친 건물의 모서리가 자로 그은 듯 떨어지지 않게 옆으로 일렁인다
  uv.x += (noise(p.xz * 2.7) - .5) * .003 * min(1., 8. / dist);
  roughness += .05 * smoothstep(12., 45., dist); // 먼 반사는 화소보다 잘아 어른거리므로 더 풀어 준다
  // 젖은 골재의 반사는 등에서 보는 쪽으로 길게 이어진 띠다. 화소마다 흩지 않고, 세로로 긴 표본(비등방 밉맵)을 이어 붙인다.
  float reach = .010 + roughness * .92, step_ = reach * 2. / 5.;
  vec2 wide_ = vec2((.0012 + roughness * .017), 0.), tall_ = vec2(0., step_ * 1.1);
  vec3 streak = vec3(0.);
  float all = 0.;
  for (int i = 0; i < 5; i++) {
    float t = (float(i) - 2.) / 2.5, w = 1. / (1. + t * t * 7.);
    streak += min(textureGrad(uReflection, uv + vec2(0., t * reach), wide_, tall_).rgb, vec3(24.)) * w;
    all += w;
  }
  return streak / all;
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
  // 무늬마다 한 화소보다 잘아지기 전에 거두어 달릴 때 지글거리지 않게 한다(1m에 드는 수 × 화소의 폭)
  float dot_ = fwidth(at.x) + fwidth(at.y), stones = clamp(1.4 - dot_ * 28., 0., 1.);
  float grit = .5;
  if (stones > 0.) {
    // 굵은 골재는 저마다 떨어진 알이다. 열에 넷만 밝은 돌이고 나머지는 역청에 묻혔다
    vec2 bed = at * 28., pebble = floor(bed);
    vec3 stone_ = hash32(pebble);
    float size_ = .22 + .24 * stone_.z, edge_ = dot_ * 14. + .06, pebble_ = smoothstep(size_ + edge_, size_ - edge_, length(fract(bed) - .5 - (stone_.xy - .5) * .4));
    grit = smoothstep(.2, .8, .5 + (noise(at * 59.) - .5) * .7 * clamp(1.3 - dot_ * 59., 0., 1.) + (pebble_ * (step(.6, fract(stone_.x * 7.)) * 1.5 - .5) - .06) * .32 * stones);
  }
  diffuseColor.rgb = base * vec3(${tint}) * mix(.95, 1.04, blotch) * mix(1., .70 + .60 * grit, stones);
  // 크고 완만한 얼룩만 써서 작은 조각이 외따로 생기지 않게 하고, 가장자리는 젖은 아스팔트로 넓게 풀어 준다.
  float pool = noise(at * .15 + 3.) * .72 + noise(at * .34 + 9.) * .28;
  nightPuddle = smoothstep(${(0.6 - puddles * 0.2).toFixed(3)}, ${(0.86 - puddles * 0.2).toFixed(3)}, pool + (.5 - detail.b) * .05) * smoothstep(.95, .985, vNightNormal.y); // 비탈에는 물이 고이지 않는다
  nightWet = mix(.88, 1., smoothstep(.3, .6, pool));
  nightHone = 1.;
  vec2 lane = at;
  ${extra}
  diffuseColor.rgb *= mix(1., .48, nightWet);
  float slope = mix(.55, .0, nightPuddle);
  vec2 bump = (detail.rg * 2. - 1.) * slope;
  vec2 ripple = (vec2(noise(at * 3.7 + uTime * .5), noise(at * 3.7 + 40. - uTime * .4)) - .5) * .0025 * nightPuddle;
  if (uRain > 0. && nightPuddle > .02) ripple += rainRings(at, fwidth(at.x) + fwidth(at.y)) * .055 * nightPuddle * uRain;
  nightNormal = normalize(nightNormal + vec3(bump.x + ripple.x, 0., -bump.y + ripple.y));
  nightRoughness = mix(${rough.toFixed(3)} * mix(1.25, .85, nightWet) * nightHone, .09, nightPuddle);${graphics.roughnessMaps ? '' : `
  nightRoughness = ${rough.toFixed(3)};`}
  detailGrain = mix(detail.b, 1., nightPuddle);
  nightGap = carGap(vNightPosition);
  nightRoughness *= mix(.5, 1., smoothstep(.2, 1.6, nightGap));
`;

/** ambient: 구름에 되비친 도심의 빛. */
const wetLight = (ambient: string) => /* glsl */ `
  {
    vec3 toEye = normalize(cameraPosition - vNightPosition);
    float facing = clamp(dot(toEye, mix(vec3(0., 1., 0.), nightNormal, .35)), 0., 1.);
    float fresnel = .022 + .978 * pow(1. - facing, 5.);
    vec3 flatNormal = vec3(nightNormal.x, 0., nightNormal.z) * mix(.22, 1., nightPuddle);
    ${graphics.planarReflection ? 'vec3 mirrored = wetReflection(vNightPosition, flatNormal, nightRoughness);' : `vec3 mirrored = vec3(0.);
    #ifdef USE_ENVMAP
      mirrored = getIBLRadiance(geometryViewDir, normal, nightRoughness);
    #endif`}
    // 띠 안에는 굵은 골재와 얕은 굴곡 때문에 가로로 끊기는 밝은 결이 있다
    float near_ = clamp(1.6 - dot_ * 37., 0., 1.), ridge = near_ > 0. ? noise(at * 37.) * .6 + mix(.5, noise(at * 83. + 5.), clamp(1.6 - dot_ * 83., 0., 1.)) * .4 : .5;
    float broken = mix(mix(1., smoothstep(.25, .75, ridge) * .6 + .70, near_ * .8), 1., nightPuddle);
    // 젖은 골재는 꼭대기의 작은 물막만 반짝인다. 멀면 노면의 얕은 굴곡이 띠를 토막 낸다
    vec3 waves = clamp(1.6 - dot_ * vec3(1.9, 5.3, 12.7), 0., 1.);
    float swell = 1. + .60 * dot(waves * vec3(.35, .35, .30), vec3(noise(mat2(.8, .6, -.6, .8) * at * 1.9), noise(mat2(.6, -.8, .8, .6) * at * 5.3), noise(at * 12.7)) - .5);
    mirrored *= broken * mix(swell * mix(1., .58 + .76 * grit * grit, stones), 1., nightPuddle);
    // 거친 면은 골이 서로 가려 비스듬한 각도의 반사가 약하다.
    float rough = clamp(nightRoughness * 1.6, 0., 1.);
    reflectedLight.indirectSpecular = mirrored * mix(fresnel, fresnel * .85 + .03, rough) * mix(nightShade, 1., .12) * nightWet * smoothstep(.88, .98, vNightNormal.y);
    // 차 바로 둘레에는 차체와 등이 옅게라도 비쳐야 노면에 붙어 보인다.
    reflectedLight.indirectSpecular *= mix(2., 1., smoothstep(.2, 1.6, nightGap));
    reflectedLight.indirectSpecular += tailGlow(vNightPosition) * mix(.026, .09, detailGrain) * broken * mix(1., .6 + .8 * grit, stones);
    // 구름에 되비친 도심의 빛. 가게와 가로등에서 먼 차로 가운데도 아스팔트의 결이 보인다.
    reflectedLight.indirectDiffuse += material.diffuseColor * vec3(${ambient}) * nightShade;
    reflectedLight.indirectDiffuse *= mix(1., .85, nightPuddle);
    ${graphics.softShadows ? `float lampless = lampShadow(vNightPosition);
    reflectedLight.indirectDiffuse *= 1. - lampless;
    reflectedLight.indirectSpecular *= 1. - .35 * lampless; // 젖은 막에 맺힌 등빛의 번짐` : ''}
  }
`;

/** 매장 앞의 흰 칠이 화면의 흰색을 훌쩍 넘으면 MSAA와 알파가 만든 중간값까지 하얘져 가장자리가 계단진다. 칠의 얼룩은 남도록 받는 빛에서 밝은 쪽만 누른다. */
const SOFT_PAINT = /* glsl */ `
  {
    float lit_ = max(reflectedLight.indirectDiffuse.r / max(material.diffuseColor.r, .01), .6), over = lit_ - .6;
    reflectedLight.indirectDiffuse *= (.6 + over / (1. + over * 1.5)) / lit_;
  }
`;

/** 시부야의 차도: 등 바로 밑의 아스팔트가 콘크리트처럼 하얘지지 않게 밝은 쪽을 누른다. */
const SOFT_ROAD = /* glsl */ `
  {
    float peak = max(reflectedLight.indirectDiffuse.r, .024), over = peak - .024;
    reflectedLight.indirectDiffuse *= (.024 + over / (1. + over * 34.)) / peak;
  }
`;

/** 노면 글자의 닳은 도색. 칠은 고르게 남고 군데군데 작은 자리만 옅게 벗겨진다. */
const WORN = `float scuff = smoothstep(.56, .8, noise(at * 1.7) * .45 + noise(at * 9.) * .35 + noise(at * 29.) * .2);
  float worn = 1. - .30 * scuff - .06 * noise(at * 5.);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.3, 1.28, 1.22), worn * .86);`;

/** 닳은 칠: 튀어나온 골재의 꼭대기부터 벗겨진다. 멀어지면 벗겨진 비율만 남는다. */
const chipped = (amount: number, paint: string) => `float wear = clamp((noise(at * .55) * .5 + noise(at * 2.3) * .35 + noise(at * 7.) * .15 - .34) * ${(amount * 11).toFixed(2)}, .03, .85);
  float top_ = noise(at * 53.) * .6 + noise(at * 109.) * .4, bare = mix(wear, smoothstep(-.09, .09, top_ - mix(.82, .30, wear)), clamp(1.6 - dot_ * 62., 0., 1.));
  // 바퀴의 고무와 흙탕물이 스며 얼룩덜룩하고, 칠 밑의 골재가 비쳐 오톨도톨하다
  float grime = smoothstep(.22, .78, noise(at * .9 + 31.) * .45 + noise(at * 4.1) * .33 + noise(at * 15.) * .22);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${paint}) * mix(.46, .92, grime) * mix(1., .62 + .70 * grit, stones), (1. - bare * .9) * .92);`;

/** 출발선: uv는 (옆으로, 진행 방향으로) 잰 거리(m). 반 미터 칸을 엇갈려 칠하고, 멀어져 칸이 화소보다 작아지면 평균색이 된다. */
const CHECKER = `vec2 cell = vRoadAt / .5, wide_ = fwidth(cell), wave = clamp((abs(fract(cell * .5) * 2. - 1.) - .5) / max(wide_, .02) + .5, 0., 1.) * 2. - 1.;
  wave *= clamp(1.6 - wide_ * 1.3, 0., 1.);
  float white_ = .5 + .5 * wave.x * wave.y;
  ${chipped(0.16, 'mix(vec3(.028), vec3(.74), white_)')}`;

/** 길의 방향 번호(tools/city/seoul/paint.py의 bearing, 3도 단위)로 돌린 바닥 좌표. */
const TURNED = `vec2 turned(vec2 at, float index) { float a = floor(index + .5) * ${(Math.PI / 60).toFixed(8)}; return vec2(at.x * cos(a) + at.y * sin(a), at.y * cos(a) - at.x * sin(a)); }\n`;

/** 서울의 칠은 uv의 가로가 색을 고른다(tools/city/seoul/paint.py). 흰색, 노랑, 버스전용차로의 파랑, 유도선의 분홍, 점자 블록(줄), 물받이 콘크리트, 붉은 자전거도로, 둥근 맨홀, 네모 덮개, 빗물받이, 점자 블록(점). uv의 세로는 길의 방향이다. */
const PAINTS = `vec3 tone = vPaintKind < .5 ? vec3(.98, .97, .93) : vPaintKind < 1.5 ? vec3(.66, .37, .045) : vPaintKind < 2.5 ? vec3(.10, .38, .70) : vPaintKind < 3.5 ? vec3(.74, .26, .31) : vPaintKind < 4.5 || vPaintKind > 9.5 ? vec3(.80, .49, .075) : vPaintKind < 5.5 ? vec3(.42, .41, .39) : vPaintKind < 6.5 ? vec3(.62, .13, .09) : vec3(.075, .072, .07);
  if (vPaintKind > 3.5 && vPaintKind < 5.5 || vPaintKind > 6.5) {
    vec2 p = turned(at, vPaintTurn), w = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
    bool gutter = vPaintKind > 4.5 && vPaintKind < 5.5;
    if (vPaintKind < 5.5 || vPaintKind > 9.5) {
      // 점자 블록: 0.3m 판마다 길을 따라 난 네 줄이나 서른여섯 개의 점. 물받이는 1m마다의 이음매만 있다
      vec2 cell = gutter ? vec2(1.) : vec2(.3), f = fract(p / cell) * cell, seen = clamp(1.4 - w / cell * 2., 0., 1.);
      tone *= mix(1., mix(.55, 1., band(f.x, .006, cell.x - .006, w.x)), seen.x) * mix(1., mix(.55, 1., gutter ? 1. : band(f.y, .006, cell.y - .006, w.y)), seen.y) * mix(.85, 1.08, blotch);
      if (!gutter) {
        tone *= .9 + .16 * hash12(floor(p / .3)) * seen.x;
        // 돌기: 윗면은 닳아 밝고 둘레에는 때와 물이 고인다
        vec2 g = vPaintKind < 4.5 ? vec2(0., (fract(f.y / .075) - .5) * .075) : (fract(f / .05) - .5) * .05;
        if (vPaintKind < 4.5) g.x = max(abs(f.x - .15) - .125, 0.);
        float r = length(g), wide = max(w.x, w.y), knob = smoothstep(.019 + wide * .5, .013 - wide * .5, r), fine = clamp(1.5 - w.y * 34., 0., 1.);
        tone *= mix(1., mix(.60, 1.22, knob), fine);
        nightNormal = normalize(nightNormal + vec3(g.x, 0., g.y) * 22. * step(.010, r) * step(r, .020) * clamp(1.3 - wide * 90., 0., 1.));
      }
    } else {
      // 주철 덮개: 테두리, 미끄럼 막는 돌기, 손잡이 구멍. 빗물받이는 살이다
      vec2 f = fract(p) - .5;
      float wide = max(w.x, w.y), fine = clamp(1.4 - wide * 26., 0., 1.);
      if (vPaintKind < 8.5) {
        float rim = vPaintKind < 7.5 ? length(f) - .33 : max(abs(f.x), abs(f.y)) - .42;
        vec2 knob = abs(fract(p / .06 + .5 * mod(floor(p.y / .06), 2.) * vec2(1., 0.)) - .5);
        tone *= mix(1., mix(.62, 1.5, smoothstep(.36, .28, max(knob.x, knob.y))), fine);
        tone = mix(vec3(.21, .205, .195), tone, smoothstep(-.045 + wide, -.045 - wide, rim));
        tone *= 1. - .75 * smoothstep(.012 + wide, .004, abs(rim + .05)) * clamp(1.3 - wide * 12., 0., 1.);
        if (vPaintKind > 7.5) tone *= 1. - .6 * smoothstep(.010 + wide, .003, abs(f.x)) * clamp(1.3 - wide * 14., 0., 1.);
      } else tone *= mix(.55, mix(.10, 1.7, band(fract(p.x / .05) * .05, .012, .038, w.x)), clamp(1.4 - w.x * 34., 0., 1.));
      nightPuddle *= .2;
    }
  }
  ${chipped(0.10, 'tone')}`;

/**
 * 바퀴 자국: 차로마다 두 줄로 얕게 팬 자리의 기울기를 법선에 더하고, 그 가운데에 고무가 묻은 짙고 매끈한 줄을 남긴다.
 * 팬 방향은 코스 좌표(lane.x)가 땅 위에서 커지는 쪽이다.
 */
const ruts = () => /* glsl */ `
    {
      vec3 px = dFdx(vNightPosition), py = dFdy(vNightPosition), across = dFdx(lane.x) * cross(py, vNightNormal) + dFdy(lane.x) * cross(vNightNormal, px);
      float turn = (lane.x / 3.2 * 2. + .5) * 6.2832, worn = .55 + .9 * noise(vec2(lane.x * .8, lane.y * .06) + 5.), fine = clamp(1.4 - fwidth(lane.x) * 2.5, 0., 1.);
      ${graphics.normalMaps ? 'nightNormal = normalize(nightNormal - normalize(across + 1e-6) * sin(turn) * .014 * worn * fine * (1. - .9 * nightPuddle));' : ''}
      // 타이어 폭의 줄: 가늘게 여러 번 겹쳐 지난 자국이라 결이 길을 따라 난다
      float tread = pow(rut, 5.) * worn * (.55 + .45 * noise(vec2(lane.x * 14., lane.y * .35))) * fine;
      // 바퀴가 지나는 넓은 띠는 역청이 벗겨져 골재의 회색이 드러나고 반들거린다. 차로 가운데에는 떨어진 기름이 검게 남는다
      float path = smoothstep(.45, .95, rut) * worn, oil = smoothstep(.10, .0, rut) * smoothstep(.3, .7, noise(vec2(lane.x * 1.7, lane.y * .11) + 33.));
      diffuseColor.rgb *= (1. + .42 * path) * (1. - .38 * oil) * (1. - .30 * tread);
      nightHone *= 1. - .22 * path - .20 * tread;
    }`;

/** 차로 가운데에 드문드문 난 주철 뚜껑. 테두리의 콘크리트와 미끄럼 막는 돌기가 있다. 서울의 뚜껑은 칠(PAINTS)이 그린다. */
const MANHOLE = /* glsl */ `
    {
      vec2 span = vec2(3.2, 34.), slot = floor(lane / span);
      vec3 luck = hash32(slot + 51.);
      vec2 f = (fract(lane / span) - vec2(.5, .15 + .7 * luck.y)) * span - vec2((luck.z - .5) * 1.1, 0.);
      if (luck.x < .55 && dot(f, f) < .6) {
        float rim = length(f) - .33, wide = max(fwidth(rim), .003), lid = smoothstep(wide, -wide, rim), ring = smoothstep(.10 + wide, .10 - wide, rim) * (1. - lid), slit = smoothstep(.012 + wide, .004, abs(rim)) * min(1., .02 / wide);
        vec2 knob = abs(fract(f / .06 + .5 * mod(floor(f.y / .06), 2.) * vec2(1., 0.)) - .5);
        vec3 iron = vec3(.060, .056, .052) * mix(1., mix(.6, 1.6, smoothstep(.36, .28, max(knob.x, knob.y))), clamp(1.4 - wide * 26., 0., 1.));
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(.115, .112, .105), ring * .7), iron, lid) * (1. - .7 * slit);
        nightHone *= mix(1., .55, lid);
        nightPuddle *= 1. - .85 * max(lid, ring);
        detail.rg = mix(detail.rg, vec2(.5), lid);
      }
    }`;

/**
 * 차도. 물이 얕게 깔린 자리 사이로 거친 아스팔트가 드러난다: 골재의 윗면은 물 밖으로 나와 빛을 흩고, 바퀴가 지나는 자리는 닳아 매끈하다.
 * 군데군데 네모나게 덧씌운 자국은 바탕과 색과 거칠기가 조금 다르다.
 */
const ASPHALT = (road: boolean, seoul: boolean) => /* glsl */ `
  {
    ${road ? 'lane = vRoadAt;' : ''}
    // 물은 바퀴에 눌려 팬 자리(차로마다 두 줄)와 굴곡을 따라 길쭉하게 고인다. 가장자리는 반쯤 젖은 넓은 띠로 풀린다
    float rut = .5 + .5 * cos((lane.x / 3.2 * 2. + .5) * 6.2832), long_ = noise(vec2(lane.x * .42, lane.y * .045) + 3.) * .55 + noise(vec2(lane.x * .9, lane.y * .13) + 17.) * .30 + noise(at * .8 + 9.) * .15;
    float low = long_ + ${road ? '.085 * rut' : '0.'}${seoul ? '' : ' + .05'} + (.5 - detail.b) * .05;
    // 고인 물은 가장자리가 또렷하다. 물가는 굵은 골재를 따라 들쭉날쭉하고, 그 밖은 젖기만 한 아스팔트다
    float shore = low + (grit - .5) * .035 * stones + (noise(at * 7.) - .5) * .05, brim = fwidth(low) * 1.5;
    nightPuddle = smoothstep(.635 - brim, .655 + brim, shore) * .94 * smoothstep(.95, .985, vNightNormal.y);
    float damp = smoothstep(.36, .60, low), dry = smoothstep(.40, .66, noise(lane * vec2(.30, .05) + 20.) * .55 + detail.b * .15 + .15) * (1. - damp);
    // 덧씌운 자국: 차로를 따라 난 네모. 둘레에 역청으로 메운 줄이 남는다
    vec2 yard = lane / vec2(3.2, 13.), lot = floor(yard);
    vec3 pick = hash32(lot + 3.);
    vec2 inside = (abs(fract(yard) - .5) - vec2(.26 + .20 * pick.y, .16 + .26 * pick.z)) * vec2(3.2, 13.);
    float has = step(.80, pick.x), rim = length(max(inside + .5, 0.)) - .5 + (noise(at * 1.3 + 7.) - .5) * .34 + (noise(at * 5.) - .5) * .12, fine = max(fwidth(rim), .004), torn = smoothstep(.35, .7, noise(at * .9 + 40.));
    float mend = has * smoothstep(.05 + .12 * torn + fine, -.05 - .12 * torn - fine, rim), tar = has * smoothstep(.022 + fine, .0, abs(rim)) * min(1., .03 / fine) * (1. - torn);
    diffuseColor.rgb *= mix(1., ${seoul ? '1.35' : '.72'}, dry) * mix(1., pick.y < .6 ? .82 : 1.16, mend) * (1. - .22 * tar);
    nightWet *= mix(1., .86, dry);
    nightHone = mix(mix(1., .62, damp), 1.25, dry) * mix(1., pick.y < .6 ? .90 : 1.12, mend) * mix(1., .85, tar);
    detail.rg = mix(vec2(.5), detail.rg, mix(1.15, 1.7, dry) * mix(1., .7, mend) * (1. - .7 * tar));
    // 역청으로 메운 금: 길을 따라 구불거리며 이어지다 끊긴다. 차로 사이의 포장 이음매는 군데군데만 옅게 드러난다
    float vein = noise(lane * vec2(.55, .16) + 60.) + (noise(at * 2.3) - .5) * .028, veinWide = max(fwidth(vein), 1e-4), seam_ = (fract(lane.x / 3.2 + .5) - .5) * 3.2 + (noise(vec2(lane.y * .5, 3.)) - .5) * .12, seamWide = max(fwidth(seam_), .004);
    float crack = smoothstep(.016 + dot_, .008, abs(vein - .5) * dot_ / veinWide) * min(1., .03 / dot_) * smoothstep(.50, .62, noise(lane * vec2(.22, .035) + 81.));
    float sealed = max(crack, ${road ? 'smoothstep(.024 + seamWide, .012, abs(seam_)) * min(1., .036 / seamWide) * .4 * smoothstep(.45, .65, noise(vec2(lane.y * .05, floor(lane.x / 3.2 + .5) * 7.))) * smoothstep(.35, .6, noise(vec2(lane.y * .45, lane.x * .3 + 13.)))' : '0.'}) * (1. - mend);
    diffuseColor.rgb *= 1. - .50 * sealed;
    nightHone *= 1. - .40 * sealed;
    detail.rg = mix(detail.rg, vec2(.5), .7 * sealed);
    ${road ? ruts() : ''}${road && !seoul ? MANHOLE : ''}
  }`;

export interface WetMaterials {
  road: THREE.MeshStandardMaterial;
  carriageway: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  marking: THREE.MeshStandardMaterial;
  marking_yellow: THREE.MeshStandardMaterial;
  lettering: THREE.MeshStandardMaterial;
  /** 출발선의 체커 무늬. */
  finish: THREE.MeshStandardMaterial;
}

/**
 * 서울의 바닥돌. 광화문광장, 서울광장, 청계광장은 밝고 큰 화강석 판(1.2×0.6m), 보도는 길을 따라 놓은 회색 판석(0.6×0.3m)이다.
 * 줄눈이 화소보다 가늘어지면 그만큼 옅어지고, 판이 몇 화소로 줄면 판마다의 차이도 평균으로 섞인다.
 */
const GRANITE = /* glsl */ `
  {
    float plaza = max(max(max(band(at.x, -80., 13., .5) * band(at.y, -640., -20., .5), band(at.x, -62., 70., .5) * band(at.y, -668., -606., .5)), max(band(at.x, 38., 112., .5) * band(at.y, 45., 92., .5), band(at.x, 570., 620., .5) * band(at.y, -25., 40., .5))), band(at.x, 30., 160., .5) * band(at.y, 372., 560., .5));
    vec2 size = plaza > .5 ? vec2(1.2, .6) : vec2(.6, .3), p = turned(at, vWalkTurn), q = p / size, w = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
    q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = fract(q) * size, clear = smoothstep(vec2(.6), vec2(.14), w / size);
    float gap = plaza > .5 ? .006 : .005;
    // 줄눈은 가로와 세로를 따로 흐린다. 비스듬히 보면 길을 가로지르는 줄눈이 먼저 사라진다
    float open = mix(.96, band(f.x, gap, size.x - gap, w.x), clear.x) * mix(.94, band(f.y, gap, size.y - gap, w.y), clear.y);
    float seen = min(clear.x, clear.y);
    // 먼 데서도 읽히는 큰 짜임: 판 여러 장마다 난 신축 줄눈과, 묶음마다 다른 밝기
    vec2 bay_ = plaza > .5 ? vec2(4.8, 4.8) : vec2(4.8, 2.4), big = p / bay_, inBay = fract(big) * bay_, far_ = smoothstep(vec2(.5), vec2(.10), w / bay_);
    float seam_ = mix(.97, band(inBay.x, .02, bay_.x - .02, w.x), far_.x) * mix(.95, band(inBay.y, .02, bay_.y - .02, w.y), far_.y);
    vec3 lot_ = hash32(floor(p / vec2(1.2, 2.4)) + 71.);
    float batch = mix(1., .80 + .36 * lot_.x, smoothstep(.55, .12, max(w.x / 1.2, w.y / 2.4)));
    vec3 stone = hash32(floor(q));
    vec3 granite = mix(vec3(.40, .395, .385), vec3(.52, .51, .49), mix(.5, stone.x, seen)) * mix(vec3(1.), vec3(1.04, .985, .93), stone.y * seen);
    // 보도의 판석은 회색 두세 가지가 섞이고 몇 장은 짙거나 붉다. 4.8m마다 짙은 띠가 건너간다
    if (plaza < .5) {
      granite = mix(vec3(.265, .26, .25), vec3(.375, .365, .35), mix(.5, stone.x, seen)) * mix(vec3(1.), stone.y < .12 ? vec3(.74, .75, .78) : stone.y > .9 ? vec3(1.06, .98, .93) : vec3(1.), seen);
      granite *= 1. - .30 * band(fract(p.x / 4.8) * 4.8, 0., .3, w.x);
      // 껌 자국과 얼룩
      vec2 spot = floor(p / .45); vec3 k = hash32(spot + 31.);
      granite *= 1. - .35 * step(.86, k.z) * smoothstep(.022, .014, length((fract(p / .45) - .2 - .6 * k.xy) * .45)) * clamp(1.4 - w.y * 40., 0., 1.);
    }
    nightNormal = normalize(nightNormal + vec3(stone.z - .5, 0., stone.x - .5) * .035 * seen);        // 판마다 아주 조금씩 기울어 반사가 갈린다
    detail.rg = mix(vec2(.5), detail.rg, .22);                                                       // 아스팔트의 거친 결은 돌에 없다
    // 감사의 정원 둘레의 줄무늬: 기둥마다 짙고 밝은 띠가 동서로 지난다
    float lines = band(at.x, -52., -14., .3) * band(at.y, -384., -353., .3);
    granite *= mix(1., mix(.62, 1.12, band(fract(at.y / 2.04) * 2.04, 0., 1.02, w.y)), lines);
    granite *= mix(1., .9 + .2 * grit, stones) * mix(.86, 1.06, blotch);
    diffuseColor.rgb = granite * .66 * batch * mix(.30, 1., open) * mix(.45, 1., seam_);
    nightHone = mix(1., mix(.62, 1.45, stone.z), seen);                                              // 닳아 매끈한 돌과 거친 돌
    float soak = smoothstep(.42, .70, noise(at * .22 + 40.) * .6 + noise(at * .9 + 11.) * .4);         // 판이 꺼진 자리에 남은 얇은 물
    nightPuddle = max(nightPuddle * .15, soak * .62 * smoothstep(.95, .985, vNightNormal.y)) * mix(.5, 1., open);
    nightWet *= mix(.82, .70, plaza) + .18 * soak;
  }`;

/**
 * 도쿄의 보도: 길을 따라 깐 30cm 콘크리트 평판. 구간마다 회색 두세 가지를 섞고, 찻길 쪽에는 노란 점자 블록 한 줄이 지난다.
 * uv는 (길의 방향 번호, 연석에서 안쪽으로 잰 거리)이고 walkways()가 적는다.
 */
const PAVERS = /* glsl */ `
  {
    vec2 p = turned(at, vWalkTurn), w = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
    vec2 big = floor(p / 1.2), size = hash12(floor(at / 60.) + 3.) < .5 ? vec2(.3) : vec2(.6, .3), q = p / size;
    q.x += .5 * mod(floor(q.y), 2.) * step(.5, size.x);
    vec2 f = fract(q) * size, clear = smoothstep(vec2(.6), vec2(.14), w / size);
    float seen = min(clear.x, clear.y);
    float open = mix(.95, band(f.x, .004, size.x - .004, w.x), clear.x) * mix(.95, band(f.y, .004, size.y - .004, w.y), clear.y);
    vec3 stone = hash32(floor(q) + 5.);
    vec3 slab = mix(vec3(.30, .295, .29), stone.x < .22 ? vec3(.19, .19, .20) : stone.x > .82 ? vec3(.40, .37, .335) : vec3(.29, .285, .28) * (.92 + .16 * stone.y), seen);
    slab *= mix(1., .88 + .24 * hash12(big + 71.), smoothstep(.55, .12, max(w.x, w.y) / 1.2)) * (1. - .22 * band(fract(p.x / 6.) * 6., 0., .3, w.x));
    // 껌 자국
    vec3 k = hash32(floor(p / .45) + 31.);
    slab *= 1. - .35 * step(.88, k.z) * smoothstep(.022, .014, length((fract(p / .45) - .2 - .6 * k.xy) * .45)) * clamp(1.4 - w.y * 40., 0., 1.);
    // 점자 블록: 연석에서 0.9m 들어간 30cm 줄. 길게 난 돌기 네 줄
    float wide = fwidth(vWalkAway) + 1e-4, strip = band(vWalkAway, .9, 1.2, wide), bar = (vWalkAway - .9) / .075;
    vec3 tactile = vec3(.62, .40, .045) * mix(1., mix(.62, 1.15, smoothstep(.36, .2, abs(fract(bar) - .5))), clamp(1.4 - wide * 34., 0., 1.)) * mix(1., .55 + .45 * band(fract(p.x / .3) * .3, .005, .295, w.x), clear.x);
    slab = mix(slab * mix(.36, 1., open), tactile * (.8 + .25 * blotch), strip);
    nightNormal = normalize(nightNormal + vec3(stone.z - .5, 0., stone.y - .5) * .035 * seen);
    detail.rg = mix(vec2(.5), detail.rg, .25);
    diffuseColor.rgb = slab * .72 * mix(1., .9 + .2 * grit, stones) * mix(.82, 1.06, blotch);
    nightHone = mix(1., mix(.62, 1.4, stone.z), seen);
    float soak = smoothstep(.42, .70, noise(at * .22 + 40.) * .6 + noise(at * .9 + 11.) * .4);
    nightPuddle = max(nightPuddle * .2, soak * .62 * smoothstep(.95, .985, vNightNormal.y)) * mix(.5, 1., open);
    nightWet *= .8 + .2 * soak;
  }`;

/** 시부야 보도의 uv를 (길의 방향 번호, 연석에서의 거리)로 바꾼다. 방향은 삼각형마다 하나라 정점을 나눈다. */
export function walkways(geometry: THREE.BufferGeometry, course: CourseData): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry, position = flat.getAttribute('position'), line = course.centerline, n = line.length;
  const uv = new Float32Array(position.count * 2);
  const nearest = (x: number, z: number) => {
    let best = Infinity, near = 0;
    const look = (i: number) => { const k = (i + n) % n, d = (line[k].x - x) ** 2 + (line[k].z - z) ** 2; if (d < best) [best, near] = [d, k]; };
    for (let i = 0; i < n; i += 8) look(i);
    for (let i = near - 8, end = near + 8; i <= end; i++) look(i);
    return near;
  };
  for (let t = 0; t < position.count; t += 3) {
    const [x, z] = [(position.getX(t) + position.getX(t + 1) + position.getX(t + 2)) / 3, (position.getZ(t) + position.getZ(t + 1) + position.getZ(t + 2)) / 3];
    const i = nearest(x, z), a = line[i], b = line[(i + 1) % n], index = Math.round((Math.atan2(b.z - a.z, b.x - a.x) * 60) / Math.PI);
    for (let k = t; k < t + 3; k++) {
      const px = position.getX(k), pz = position.getZ(k), p = line[nearest(px, pz)], q = line[(line.indexOf(p) + 1) % n], length = Math.hypot(q.x - p.x, q.z - p.z);
      const across = ((px - p.x) * -(q.z - p.z) + (pz - p.z) * (q.x - p.x)) / length;
      uv.set([index, Math.abs(across) - (across > 0 ? p.widthRight : p.widthLeft)], k * 2);
    }
  }
  return flat.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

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
    float joint = alley && pick.x < .55 ? 1. : mix(.95, mix(.32, 1., open), seen);
    vec2 bay_ = fract(at / vec2(5.4, 3.6)) * vec2(5.4, 3.6);
    if (!alley) joint *= mix(.95, mix(.42, 1., band(bay_.x, .03, 5.37, w.x) * band(bay_.y, .03, 3.57, w.y)), smoothstep(.8, .12, max(w.x, w.y) / 3.6)) * mix(1., .82 + .34 * hash12(floor(at / vec2(1.8, 1.2)) + 9.), smoothstep(.55, .12, max(w.x / 1.8, w.y / 1.2)));
    diffuseColor.rgb = slab * (alley ? 1. : .62) * joint * mix(1., .88 + .24 * grit, stones) * mix(.78, 1.08, blotch);
    if (!alley) detail.rg = mix(vec2(.5), detail.rg, .3);
    float soak = smoothstep(.45, .72, noise(at * .2 + 40.) * .6 + noise(at * .8 + 11.) * .4);
    nightWet *= .72 + .22 * soak;
    nightPuddle = max(nightPuddle * .25, soak * (alley ? .55 : .85) * smoothstep(.95, .985, vNightNormal.y)) * mix(.5, 1., joint);
  }`;

export async function createWetMaterials(id: CourseId): Promise<WetMaterials> {
  const seoul = id === 'gwanghwamun';
  const [asphaltColor, asphaltDetail] = await Promise.all([
    loadTexture('asphalt_c.webp', { srgb: true, repeat: true }), loadTexture('asphalt_n.webp', { repeat: true }),
  ]);
  const make = (options: Options, parameters: THREE.MeshStandardMaterialParameters = {}) =>
    lightByNight(new THREE.MeshStandardMaterial({ name: options.key, roughness: 1, ...parameters }), {
      key: `wet-${options.key}${seoul ? '-seoul' : ''}`,
      uniforms: { ...reflection, ...lampShadowUniforms, uColorMap: { value: asphaltColor }, uDetailMap: { value: asphaltDetail } },
      ...(options.vertex && { vertexHead: options.vertex[0], vertexMain: options.vertex[1] }),
      fragmentHead: (options.vertex ? options.vertex[0] : '') + HEAD + BAND + TURNED + LAMP_SHADOW_GLSL,
      surface: surface(options),
      street: options.extra === GRANITE ? 2 : seoul ? 1.7 : 1,
      light: options.key.startsWith('marking') || options.key === 'lettering' ? wetLight(seoul ? '.22, .24, .30' : '.16, .16, .22') + SOFT_PAINT : options.extra === GRANITE ? wetLight('.07, .085, .12') : seoul && (options.key === 'road' || options.key === 'carriageway') ? wetLight('.62, .67, .82') : options.key === 'curb' ? wetLight(seoul ? '.62, .68, .84' : '.42, .40, .50') : seoul ? wetLight('.20, .23, .31') : options.key === 'road' || options.key === 'carriageway' ? wetLight('1.55, 1.45, 1.75') + SOFT_ROAD : wetLight('.13, .13, .19'), // 광장은 가로등 밑이 가장 밝다
    });
  const road = (main: boolean): Partial<Options> => ({ extra: ASPHALT(main, seoul), ...(main && { vertex: ['varying vec2 vRoadAt;\n', 'vRoadAt = uv;'] }) });
  return {
    road: make({ key: 'road', tile: 2.6, tint: seoul ? '2.1' : '1.75', rough: 0.3, puddles: 0.5, ...road(true) }),
    carriageway: make({ key: 'carriageway', tile: 2.6, tint: '2.2', rough: 0.32, puddles: 0.45, ...road(false) }),
    sidewalk: seoul ? make({ key: 'granite', tile: 2.6, tint: '1.', rough: 0.34, puddles: 0.2, extra: GRANITE, vertex: ['flat varying float vWalkTurn;\n', 'vWalkTurn = uv.x;'] }) : make({ key: 'sidewalk', tile: 2.6, tint: '1.', rough: 0.34, puddles: 0.2, extra: PAVERS, vertex: ['flat varying float vWalkTurn;\nvarying float vWalkAway;\n', 'vWalkTurn = uv.x; vWalkAway = uv.y;'] }),
    ground: make({ key: 'ground', tile: 3.1, tint: seoul ? '2.3' : '.9', rough: 0.45, puddles: seoul ? 0.02 : 0.2, ...(seoul && { extra: YARD, vertex: ['flat varying float vYardKind;\n', 'vYardKind = uv.x;'] as [string, string] }) }),
    // 연석: 옆면은 길이 방향과 높이로 펴고, 0.6m마다 이음매를 둔다.
    curb: make({
      key: 'curb', tile: 1.9, tint: '3.4', rough: 0.45, puddles: 0,
      plane: 'vNightNormal.y > .5 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(vNightNormal.z, -vNightNormal.x) + 1e-5)), vNightPosition.y)',
      // 화강석: 회색 바탕에 잔 알갱이. 바퀴와 물이 닿는 아래쪽은 때가 탄다
      extra: `diffuseColor.rgb = vec3(.36, .355, .345) * mix(.82, 1.08, blotch) * mix(1., .72 + .56 * grit, stones);
        if (vNightNormal.y < .5) diffuseColor.rgb *= (smoothstep(0., .02, abs(fract(at.x / .6) - .5) * .6) * .5 + .5) * .92;${seoul ? '\n        diffuseColor.rgb *= mix(1., .4, vCurbAside); // 옆길과 광장 안쪽의 연석은 둘레의 판석과 같은 회색이다' : ''}`,
      ...(seoul && { vertex: ['flat varying float vCurbAside;\n', 'vCurbAside = uv.x;'] as [string, string] }),
    }),
    // 도색은 군데군데 닳아 아스팔트가 드러난다. 노면 글자는 읽히도록 물이 고이지 않게 한다.
    marking: make({ key: 'marking', tile: 2.6, tint: '1.', rough: 0.24, puddles: 0.12, ...(seoul ? { extra: PAINTS, vertex: ['flat varying float vPaintKind;\nflat varying float vPaintTurn;\n', 'vPaintKind = uv.x; vPaintTurn = uv.y;'] } : { extra: chipped(0.075, 'vec3(.90, .89, .85)') }) }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    marking_yellow: make({ key: 'marking_yellow', tile: 2.6, tint: '1.', rough: 0.24, puddles: 0.12, extra: chipped(0.18, 'vec3(.95, .55, .06)') }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    finish: make({ key: 'marking-finish', tile: 2.6, tint: '1.', rough: 0.26, puddles: -2, extra: CHECKER, vertex: ['varying vec2 vRoadAt;\n', 'vRoadAt = uv;'] }, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -24 }),
    lettering: make({ key: 'lettering', tile: 2.6, tint: '1.', rough: 0.34, puddles: -2, extra: `${WORN}
      // 글자의 가장자리를 화소 한 개 반 폭으로 편다. 밝은 칠은 톤매핑을 거치면 반쯤 투명해도 하얘지므로 제곱해 고르게 옅어지게 한다.
      float cover = 0.;
      for (int i = 0; i < 9; i++) cover += texture2D(map, vMapUv + (float(i % 3) - 1.) * .7 * dFdx(vMapUv) + (float(i / 3) - 1.) * .7 * dFdy(vMapUv)).a;
      diffuseColor.a = pow(cover / 9., 1.8);` }, { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -64, transparent: true, depthWrite: false }),
  };
}
