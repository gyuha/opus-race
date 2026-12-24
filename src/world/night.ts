import * as THREE from 'three';
import { download } from './download';

/** 카메라·반사 카메라가 그릴 것을 고르는 레이어. 젖은 노면에 비칠 것은 REFLECTED도 켠다. */
export const REFLECTED = 1;
export const MAX_CARS = 6;

/** 모든 재질이 함께 쓰는 uniform. */
export const night = {
  /** rgb = 간판·매장·가로등이 지면에 주는 조도, a = 지면의 높이. */
  uLightMap: { value: null as THREE.Texture | null },
  /** 조명 지도의 (최소 x, 최소 z, 1/폭, 1/높이). */
  uLightRect: { value: new THREE.Vector4() },
  /** 차량 바닥 중앙(xyz)과 전조등 켜짐(w). */
  uCarPosition: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4(0, -1e4, 0, 0)) },
  /** 차량 전방(xyz)과 후미등 밝기(w). */
  uCarForward: { value: Array.from({ length: MAX_CARS }, () => new THREE.Vector4(0, 0, -1, 0)) },
  uTime: { value: 0 },
};

export const NIGHT_GLSL = /* glsl */ `
uniform sampler2D uLightMap;
uniform vec4 uLightRect;
uniform vec4 uCarPosition[${MAX_CARS}];
uniform vec4 uCarForward[${MAX_CARS}];
uniform float uTime;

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
  float fade = exp(-max(h - 3.5, 0.) / 7.);
  return s.rgb * fade * mix(.62, 1., clamp(n.y * .5 + .5, 0., 1.));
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
    // 차체 바로 밑과 둘레의 그늘
    if (far2 < 14.) {
      vec2 q = abs(vec2(side, ahead)) - vec2(.78, 2.15);
      float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
      shade *= mix(mix(.1, 1., smoothstep(-.25, .75, edge)), 1., smoothstep(.15, .6, abs(up)));
    }
    if (c.w > 0. && ahead > 2. && abs(side) < ahead * 1.2 + 2.) {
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
        sum += vec3(1., .95, .86) * beam * c.w * mix(420. * facing / dist2, 3400. * sqrt(facing) / (dist2 + 45.), smoothstep(.5, .9, n.y));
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

export interface Patch {
  key: string;
  uniforms?: Record<string, THREE.IUniform>;
  /** 전역 선언과 main 안에 끼울 코드. vertexMain에서는 transformed와 objectNormal을, vertexNormal에서는 objectNormal을 바꿀 수 있다. */
  vertexHead?: string;
  vertexNormal?: string;
  vertexMain?: string;
  fragmentHead?: string;
  /** 바탕색·거칠기·법선·발광을 정한다. diffuseColor, nightRoughness, nightNormal(월드), nightGlow, nightShade를 바꾼다. */
  surface?: string;
  /** 거리의 빛을 받는 비율. 환경맵에도 같은 간판이 비치는 광택 재질에서 줄인다. */
  street?: number;
  /** 빛을 다 더한 뒤. outgoing 전에 reflectedLight를 바꾼다. */
  light?: string;
}

/** MeshStandardMaterial에 거리의 빛과 전조등을 더한다. 차량처럼 외부에서 온 재질에는 key만 주면 된다. */
export function lightByNight<T extends THREE.MeshStandardMaterial>(material: T, patch: Patch): T {
  const { key, uniforms, vertexHead = '', vertexNormal = '', vertexMain = '', fragmentHead = '', surface = '', light = '', street = 1 } = patch;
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
      .replace('#include <common>', `#include <common>\nvarying vec3 vNightPosition;\nvarying vec3 vNightNormal;\n${NIGHT_GLSL}\n${fragmentHead}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float nightRoughness = roughnessFactor;
        vec3 nightNormal = inverseTransformDirection(normal, viewMatrix);
        vec3 nightGlow = vec3(0.);
        float nightShade = 1.;
        ${surface}
        roughnessFactor = nightRoughness;
        ${surface.includes('nightNormal') ? 'normal = normalize((viewMatrix * vec4(nightNormal, 0.)).xyz);' : ''}
        totalEmissiveRadiance += nightGlow;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          vec3 carLight = carIrradiance(vNightPosition, nightNormal, nightShade);
          reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * (streetIrradiance(vNightPosition, nightNormal) * ${street.toFixed(2)} + carLight);
          reflectedLight.indirectDiffuse *= nightShade;
        }
        ${light}`);
  };
  material.customProgramCacheKey = () => `night-${key}`;
  material.name ||= key;
  material.needsUpdate = true;
  return material;
}

/** 그림을 받아 load에 넘긴다. <img>로 바로 읽으면 받은 양을 알 수 없다. */
async function loadImage<T>(name: string, load: (url: string) => Promise<T>): Promise<T> {
  const url = URL.createObjectURL(await (await download(`textures/${name}`)).blob());
  return load(url).finally(() => URL.revokeObjectURL(url));
}

export async function loadTexture(name: string, { srgb = false, repeat = false } = {}): Promise<THREE.Texture> {
  const texture = await loadImage(name, (url) => new THREE.TextureLoader().loadAsync(url));
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** 정사각형 그림을 세로로 이어 붙인 이미지를 텍스처 배열로 나눈다. */
export async function loadTextureArray(name: string, srgb: boolean): Promise<THREE.DataArrayTexture> {
  const image = await loadImage(name, (url) => new THREE.ImageLoader().loadAsync(url));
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
