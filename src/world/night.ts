import * as THREE from 'three';
import { graphics } from '../core/graphics';
import { download } from './download';
import { AIR, mood } from './dusk';

/** 카메라·반사 카메라가 그릴 것을 고르는 레이어. 젖은 노면에 비칠 것은 REFLECTED도 켠다. */
export const REFLECTED = 1;
export const MAX_CARS = 6;

/** 모든 재질이 함께 쓰는 uniform. */
export const night = {
  /** rgb = 간판·매장·가로등이 지면에 주는 조도, a = 지면의 높이. */
  uLightMap: { value: null as THREE.Texture | null },
  /** 조명 지도의 (최소 x, 최소 z, 1/폭, 1/높이). */
  uLightRect: { value: new THREE.Vector4() },
  /** 물체가 닿는 곳과 나무 밑의 그늘(1이 밝다). 자리는 조명 지도와 같다. */
  uShadeMap: { value: null as THREE.Texture | null },
  /** 차량 바닥 중앙(xyz)과 전조등 켜짐(w). */
  uCarPosition: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4(0, -1e4, 0, 0)) },
  /** 차량 전방(xyz)과 후미등 밝기(w). */
  uCarForward: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4(0, 0, -1, 0)) },
  /** 축간거리, 윤거, 길이, 폭의 절반. */
  uCarBody: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4()) },
  uTime: { value: 0 },
  /** 흰색을 넘는 빛을 누르는 세기. 0이면 그대로다. */
  uShoulder: { value: 0.75 },
  /** 비의 세기. 0이면 그친 뒤다. createStage가 코스마다 정한다. */
  uRain: { value: 1 },
  /** 시부야의 공기를 물들이는 두 색(dusk.ts). */
  uAir: { value: [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, 1)] },
};

export const NIGHT_GLSL = /* glsl */ `
uniform sampler2D uLightMap;
uniform vec4 uLightRect;
uniform vec4 uCarPosition[${MAX_CARS}];
uniform vec4 uCarForward[${MAX_CARS}];
uniform vec4 uCarBody[${MAX_CARS}];
uniform float uTime;
uniform float uShoulder;
uniform float uRain;

float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 hash32(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}

/** 거리의 빛. 법선 쪽으로 조금 옮겨 읽어, 밝은 가게를 향한 면이 더 밝다. */
vec3 streetIrradiance(vec3 p, vec3 n) {
  vec4 s = textureLod(uLightMap, (p.xz + n.xz * 2.4 - uLightRect.xy) * uLightRect.zw, 0.);
  float h = max(p.y - s.a, 0.);
#ifdef DUSK
  float fade = exp(-max(h - 4., 0.) / 3.4);
#else
  float fade = exp(-max(h - 3.5, 0.) / 7.);
#endif
  return s.rgb * fade * mix(.62, 1., clamp(n.y * .5 + .5, 0., 1.));
}

uniform sampler2D uShadeMap;
${AIR}
/** 지면에서는 구운 그늘을 읽고, 선 면은 밑동이 어둡다. */
float contactShade(vec3 p, vec3 n) {
#ifdef NO_CONTACT
  return 1.;
#endif
  vec2 at = (p.xz - uLightRect.xy) * uLightRect.zw;
  float h = p.y - textureLod(uLightMap, at, 0.).a;
  float lying = mix(1., textureLod(uShadeMap, at, 0.).r, smoothstep(.5, .15, abs(h)));
  return mix(mix(.55, 1., smoothstep(-.1, 1.3, h)), lying, smoothstep(.4, .8, n.y));
}

/** 차 여섯 대의 전조등(하향등)과 후미등. shade에는 차 밑의 그늘이 곱해진다. */
vec3 carIrradiance(vec3 p, vec3 n, inout float shade) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < ${MAX_CARS}; i++) {
    vec4 c = uCarPosition[i], f = uCarForward[i];
    vec3 r = p - c.xyz;
    // 하향등은 위로 가지 않고 50m 너머에서는 보이지 않는다.
    float far2 = dot(r, r);
    if (far2 > 2500. || abs(r.y) > 5.) continue;
    float ahead = dot(r, f.xyz);
    vec3 rightward = normalize(vec3(-f.z, 0., f.x));
    float side = dot(r, rightward);
    float up = r.y - ahead * f.y;
    // 차체 밑의 부드러운 그늘과, 타이어 네 개가 닿는 자리의 짙은 그늘. 차 자신의 옆면은 어두워지지 않는다.
#ifndef NO_CONTACT
    if (far2 < 20.) {
      vec4 b = uCarBody[i];
      vec2 at = abs(vec2(side, ahead)), q = at - b.wz + .2, w = abs(at - b.yx) - vec2(.1, .1);
      float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
      float level = smoothstep(.2, .7, abs(n.y));
      shade *= mix(1., mix(.05, 1., smoothstep(-.3, .95, edge)), level * smoothstep(.6, .15, abs(up)));
      shade *= mix(1., mix(.08, 1., smoothstep(0., .32, length(max(w, 0.)))), level * smoothstep(.2, .08, abs(up)));
    }
#endif
    // 자기 범퍼는 비추지 않는다. 앞 끝은 가장 긴 차가 2.49m이고 바닥에서 0.14m 넘게 떠 있다.
    if (c.w > 0. && ahead > (up > .12 ? 2.55 : 2.) && abs(side) < ahead * 1.2 + 2.) {
      float d = ahead - 2.1;
      for (int k = -1; k <= 1; k += 2) {
        vec3 l = vec3(side - float(k) * .68, up - .68, d);
        float dist2 = dot(l, l) + .4;
        float inv = inversesqrt(dist2);
        float yaw = l.x / (d + .6), pitch = l.y / (d + .6);
        // 하향등: 수평선 바로 아래가 가장 밝고 그 위는 급히 어두워진다. 왼쪽 통행이라 왼쪽 끝이 조금 올라간다.
        float cut = -.012 + .03 * smoothstep(0., .25, -yaw);
        float beam = exp(-yaw * yaw * 7.) * mix(.008, 1., smoothstep(cut + .02, cut - .012, pitch)) * exp(-max(-pitch - .03, 0.) * 4.2);
        vec3 toLamp = -(rightward * l.x + vec3(0., l.y, 0.) + f.xyz * d) * inv;
        // 노면은 거의 스치듯 비추므로 람베르트로는 너무 어둡다. 거친 아스팔트와 도색의 되비침을 근사한다.
        float facing = max(dot(n, toLamp), 0.);
        // 바짝 붙은 뒤차의 빛에 앞차 범퍼가 하얗게 날아가지 않도록 선 면의 빛은 어느 밝기부터 눌러 준다.
        float near = 420. * facing / dist2;
        near /= 1. + near * beam * mix(1.5, .1, smoothstep(30., 400., dist2));
        sum += vec3(1., .95, .86) * beam * c.w * mix(near, 3400. * sqrt(facing) / (dist2 + 45.), smoothstep(.5, .9, n.y));
      }
    }
    if (ahead < -1.9 && far2 < 200.) {
      vec3 l = vec3(max(abs(side) - .65, 0.), up - .85, ahead + 2.1);
      float dist2 = dot(l, l) + .25;
      vec3 toLamp = normalize(-(rightward * sign(side) * l.x + vec3(0., l.y, 0.) + f.xyz * l.z));
      sum += vec3(1., .045, .02) * f.w * 1.6 * smoothstep(1.9, 3.4, -ahead) / dist2 * max(dot(n, toLamp), .0);
    }
  }
  return sum;
}
`;

/** 구간 [a, b]가 화소(폭 w)를 덮는 비율. */
export const BAND = /* glsl */ `
float band(float x, float a, float b, float w) { return clamp((min(x + w * .5, b) - max(x - w * .5, a)) / w, 0., 1.); }
`;

export interface Patch {
  key: string;
  uniforms?: Record<string, THREE.IUniform>;
  /** 전역 선언과 main 안에 끼울 코드. vertexMain에서는 transformed와 objectNormal을, vertexNormal에서는 objectNormal을 바꿀 수 있다. */
  vertexHead?: string;
  vertexNormal?: string;
  vertexMain?: string;
  fragmentHead?: string;
  /** 바탕색·거칠기·법선·발광을 정한다. diffuseColor, nightRoughness, nightNormal(월드), nightGlow, nightShade와, 화면 깊이로 구한 그늘을 받는 비율 nightCrevice를 바꾼다. */
  surface?: string;
  /** 거리의 빛을 받는 비율. 환경맵에도 같은 간판이 비치는 광택 재질에서 줄인다. */
  street?: number;
  /** 이 조건(GLSL)이 거짓인 화소는 바닥의 그늘, 거리의 빛, 전조등, 환경 반사를 받지 않는다. 겹쳐 그리는 나뭇잎의 비용을 줄이는 데 쓴다. */
  near?: string;
  /** 빛을 다 더한 뒤. outgoing 전에 reflectedLight를 바꾼다. */
  light?: string;
}

/** MeshStandardMaterial에 거리의 빛과 전조등을 더한다. 차량처럼 외부에서 온 재질에는 key만 주면 된다. */
export function lightByNight<T extends THREE.MeshStandardMaterial>(material: T, patch: Patch): T {
  const { key, uniforms, vertexHead = '', vertexNormal = '', vertexMain = '', fragmentHead = '', surface = '', light = '', street = 1, near } = patch;
  const { dusk } = mood;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, night, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vNightPosition;\nvarying vec3 vNightNormal;\n${vertexHead}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${vertexNormal}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertexMain}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 nightPosition = vec4(transformed, 1.);
        vec3 nightN = objectNormal;
        #ifdef USE_INSTANCING
          nightPosition = instanceMatrix * nightPosition;
          nightN = mat3(instanceMatrix) * nightN;
        #endif
        vNightPosition = (modelMatrix * nightPosition).xyz;
        vNightNormal = normalize(mat3(modelMatrix) * nightN);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vNightPosition;\nvarying vec3 vNightNormal;\n${dusk ? '#define DUSK\n' : ''}${graphics.contactShade ? '' : '#define NO_CONTACT\n'}${NIGHT_GLSL}\n${fragmentHead}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float nightRoughness = roughnessFactor;
        vec3 nightNormal = inverseTransformDirection(normal, viewMatrix);
        vec3 nightGlow = vec3(0.);
        float nightShade = 1., nightCrevice = 1.;
        ${surface}
        roughnessFactor = nightRoughness;
        ${surface.includes('nightNormal') ? 'normal = normalize((viewMatrix * vec4(nightNormal, 0.)).xyz);' : ''}
        totalEmissiveRadiance += nightGlow;`)
      .replace('#include <lights_fragment_maps>', near ? THREE.ShaderChunk.lights_fragment_maps.replace('vec3 iblRadiance = getIBLRadiance(', `vec3 iblRadiance = !(${near}) ? vec3(0.) : getIBLRadiance(`) : '#include <lights_fragment_maps>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        ${near ? `if (${near}) ` : ''}{
          nightShade *= contactShade(vNightPosition, nightNormal);
          vec3 carLight = carIrradiance(vNightPosition, nightNormal, nightShade);
          reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * (streetIrradiance(vNightPosition, nightNormal) * ${street.toFixed(2)} + carLight);
          reflectedLight.indirectDiffuse *= nightShade;
        }
        ${light}`);
    // 멀수록 그쪽 지평선의 빛에 묻힌다.
    shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', `
        // MSAA는 톤매핑 전의 값을 평균한다. 흰색을 훌쩍 넘는 빛은 화소의 4분의 1만 덮어도 하얘져 가장자리가 계단지므로, 넘는 만큼 눌러 상한에 가깝게 한다. 빛무리처럼 거의 투명한 것은 더해지는 양으로 잰다.
        // 눌린 세기는 불투명한 것의 알파(1 + 넘친 양)에 실어, 후처리가 번짐에만 쓴다.
        // 1보다 작은 알파는 확산광이 아닌 몫이다. 후처리의 틈새 그늘(ambientOcclusion.ts)이 등, 간판, 창, 반사를 어둡게 하지 않는 데 쓴다.
        float nightOver = 0., nightMatte = nightCrevice * saturate(dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.3, .5, .2)) / max(dot(gl_FragColor.rgb, vec3(.3, .5, .2)), 1e-4));
        {
          float peak = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)) * gl_FragColor.a, over = peak - 1.;
          if (over > 0.) { gl_FragColor.rgb *= (1. + over / (1. + over * uShoulder)) / peak; nightOver = min(over, 80.); }
        }
        #ifdef USE_FOG
          vec3 nightRay = vNightPosition - cameraPosition;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, airFar(nightRay), airFade(length(nightRay)));
          nightMatte *= 1. - airFade(length(nightRay));
        #endif
        #ifdef OPAQUE
          gl_FragColor.a = nightOver > 0. ? 1. + nightOver : 1. - nightMatte;
        #endif`);
  };
  material.customProgramCacheKey = () => `night-${key}${dusk ? '-dusk' : ''}`;
  material.name ||= key;
  material.needsUpdate = true;
  return material;
}

/** 다음 작업 전에 화면을 그릴 틈을 주고, 시킨 일을 GPU가 끝낼 때까지 기다린다. 기다리지 않으면 밀린 일이 마지막에 화면을 한꺼번에 멈춘다. */
export async function rest(renderer: THREE.WebGLRenderer): Promise<void> {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!;
  gl.flush();
  do await new Promise((resolve) => setTimeout(resolve)); while (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED);
  gl.deleteSync(fence);
}

/** loadTexture가 만든 것. stage가 처음 그리기 전에 하나씩 GPU에 올린다. */
export const loadedTextures: THREE.Texture[] = [];

/** 꺼 둔 텍스처는 평균색 한 점으로 줄인다. rows는 세로로 이어 붙인 그림의 수다. */
const flattened = (name: string, rows = 1): ImageBitmapOptions =>
  /^(asphalt|walls)_c/.test(name) && !graphics.textures || /^(asphalt|walls)_n/.test(name) && !graphics.normalMaps ? { resizeWidth: 1, resizeHeight: rows, resizeQuality: 'high' } : {};

export async function loadTexture(name: string, { srgb = false, repeat = false, folder = 'textures' } = {}): Promise<THREE.Texture> {
  // <img>는 GPU에 올릴 때 메인 스레드를 멈추고 압축을 푼다. ImageBitmap은 미리 밖에서 푼다.
  const image = await createImageBitmap(await (await download(`${folder}/${name}`)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...flattened(name) });
  const texture = new THREE.Texture(image);
  texture.flipY = false;
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = name === 'signs.webp' ? 16 : 8; // 비스듬히 보는 간판과 노면 글자가 뭉개지지 않게 한다
  texture.needsUpdate = true;
  loadedTextures.push(texture);
  return texture;
}

/** 정사각형 그림을 세로로 이어 붙인 이미지를 텍스처 배열로 나눈다. */
export async function loadTextureArray(name: string, srgb: boolean): Promise<THREE.DataArrayTexture> {
  const options = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' } as const;
  let image = await createImageBitmap(await (await download(`textures/${name}`)).blob(), options);
  image = await createImageBitmap(image, { ...options, ...flattened(name, image.height / image.width) });
  const size = image.width;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  const texture = new THREE.DataArrayTexture(new Uint8Array(context.getImageData(0, 0, size, image.height).data.buffer), size, size, image.height / size);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
