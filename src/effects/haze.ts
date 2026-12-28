import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { duskDefine, mood } from '../world/dusk';
import { MAX_CARS, night, NIGHT_GLSL } from '../world/night';

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** 안개 그림을 화면에 합치는 GLSL. 가장자리에 테가 생기지 않도록 깊이가 비슷한 이웃만 섞는다. */
export const HAZE_GLSL = /* glsl */ `
uniform sampler2D uHaze;
uniform sampler2D uDepth;
uniform vec2 uClip;
float metres(float z) { return uClip.x * uClip.y / (uClip.y - z * (uClip.y - uClip.x)); }
/** rgb = 공기가 내는 빛, a = 뒤의 것이 남는 비율. */
vec4 haze() {
  float here = min(metres(texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r), 400.), total = 0.;
  vec2 at = gl_FragCoord.xy * .5 - .5, f = fract(at);
  ivec2 base = ivec2(floor(at)), edge = textureSize(uHaze, 0) - 1;
  vec3 sum = vec3(0.);
  for (int i = 0; i < 4; i++) {
    ivec2 o = ivec2(i & 1, i >> 1);
    vec4 s = texelFetch(uHaze, clamp(base + o, ivec2(0), edge), 0);
    float w = (o.x > 0 ? f.x : 1. - f.x) * (o.y > 0 ? f.y : 1. - f.y) / (.02 + abs(s.a - here) / here) + 1e-4;
    sum += s.rgb * w; total += w;
  }
  return vec4(sum / total, exp(-min(here, 160.) * .0009));
}
`;

/**
 * 젖은 공기. 절반 해상도에서 시선을 10걸음 따라가며 지면의 조명 지도를 높이에 따라 줄여 읽어, 가로등과 가게 앞의 공기가 제 색으로 빛난다.
 * 시작 위치는 4×4 격자로 어긋나게 하고 같은 크기로 평균해 없앤다. 난수를 쓰지 않으므로 같은 시각이면 같은 그림이고 지글거리지 않는다.
 */
export class Haze {
  private readonly raw = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private readonly smooth = this.raw.clone();
  private readonly march: FullScreenQuad;
  private readonly blur: FullScreenQuad;
  /** 합치는 쪽이 쓰는 uniform. */
  readonly uniforms: Record<'uHaze' | 'uDepth' | 'uClip', THREE.IUniform>;
  private readonly inverse = new THREE.Matrix4();
  private readonly eye = new THREE.Vector3();

  constructor(depth: THREE.DepthTexture) {
    this.uniforms = { uHaze: { value: this.smooth.texture }, uDepth: { value: depth }, uClip: { value: new THREE.Vector2() } };
    this.march = new FullScreenQuad(new THREE.ShaderMaterial({
      defines: duskDefine(),
      uniforms: { ...night, uDepth: { value: depth }, uInverse: { value: this.inverse }, uEye: { value: this.eye } },
      vertexShader: VERTEX,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform highp sampler2D uDepth;
        uniform mat4 uInverse;
        uniform vec3 uEye;
        ${NIGHT_GLSL}
        const int STEPS = 10;
        /** 전조등과 후미등이 공기를 비춘 빛. */
        vec3 carAir(vec3 p, vec3 ray, bool near[${MAX_CARS}]) {
          vec3 sum = vec3(0.);
          for (int i = 0; i < ${MAX_CARS}; i++) {
            if (!near[i]) continue;
            vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
            float ahead = dot(r, f), side = dot(r, normalize(vec3(-f.z, 0., f.x))), up = r.y - ahead * f.y - .68;
            if (ahead > 2.) {
              float d = ahead - 1.6, yaw = side / d, pitch = up / d;
              // 마주 오는 전조등은 보는 쪽으로 곧장 흩어져 더 밝다
              sum += vec3(1., .95, .86) * 260. * exp(-yaw * yaw * 8. - max(pitch - .02, 0.) * 26. - max(-pitch - .03, 0.) * 7.) / (d * d + 14.) * (.6 + 3. * pow(max(-dot(ray, f), 0.), 6.)) * exp(-d * .045);
            } else if (ahead < -1.6) {
              vec3 l = vec3(max(abs(side) - .6, 0.), up - .17, ahead + 2.2);
              sum += vec3(1., .045, .02) * uCarForward[i].w * 1.0 / (dot(l, l) + .5);
            }
          }
          return sum;
        }
        void main() {
          ivec2 px = ivec2(gl_FragCoord.xy);
          vec4 h = uInverse * vec4(vec3(vUv, texelFetch(uDepth, min(px * 2, textureSize(uDepth, 0) - 1), 0).r) * 2. - 1., 1.);
          vec3 ray = h.xyz / h.w - uEye;
          float far = length(ray), reach = min(far, 160.);
          ray /= far;
          bool near[${MAX_CARS}];
          for (int i = 0; i < ${MAX_CARS}; i++) {
            vec3 to = uCarPosition[i].xyz + uCarForward[i].xyz * 9. - uEye;
            float along = clamp(dot(to, ray), 0., reach);
            vec3 miss = to - ray * along;
            near[i] = dot(miss, miss) < 320.;
          }
          ivec2 b = px & 3;
          int order = ((b.x ^ b.y) & 1) * 8 + (b.y & 1) * 4 + (((b.x ^ b.y) >> 1) & 1) * 2 + ((b.y >> 1) & 1);   // 4×4 베이어
          float start = (float(order) + .5) / 16.;
          vec3 air = airLight(vec3(ray.x, 0., ray.z)) * .8, sum = vec3(0.);
          for (int i = 0; i < STEPS; i++) {
            float a = (float(i) + start) / float(STEPS), t = reach * a * a, width = reach * 2. * a / float(STEPS);
            vec3 p = uEye + ray * t;
            vec4 lit = textureLod(uLightMap, (p.xz - uLightRect.xy) * uLightRect.zw, 0.);
            float high = max(p.y - lit.a, 0.);
            float amount = dot(lit.rgb, vec3(.3, .5, .2));
            #ifdef DUSK
              // 가게가 이어진 길의 공기가 갈색으로 흐려지지 않도록, 센 빛은 누르고 색은 반쯤 뺀다
              lit.rgb = mix(vec3(.92, .98, 1.05) * amount, lit.rgb, .5) / (1. + amount * .30);
              float lit_ = exp(-max(high - 5.5, 0.) / 2.4);
            #else
              // 네온은 건물 높이까지 걸려 있어 빛나는 공기도 높다. 가게의 노란빛은 그 구간의 공기 색으로 끌어당겨 탁해지지 않게 한다
              vec3 hue = airTint(vec3(p.x - uEye.x, 0., p.z - uEye.z) + .01);
              lit.rgb = mix(hue * amount * 1.15, max(mix(vec3(amount), lit.rgb, 1.35), 0.), .34) / (1. + amount * .55);
              float lit_ = exp(-max(high - 7., 0.) / 7.) * .8;
            #endif
            // 낮게 깔린 물안개는 바람에 밀리며 뭉치고, 위로는 고르고 옅다
            float mist = exp(-high / 2.6) * mix(.35, 1.65, noise(p.xz * .085 + vec2(uTime * .22, uTime * .10) + high * .15));
            float dense = .55 * exp(-high / 26.) + 1.15 * mist;
            sum += (lit.rgb * lit_ + carAir(p, ray, near) + air) * dense * width * exp(-t * .007);
          }
          gl_FragColor = vec4(min(sum * ${mood.dusk ? '.00094' : '.00145'}, vec3(4.)), min(dot(h.xyz / h.w - uEye, ray) , 400.));
        }`,
      depthTest: false, depthWrite: false,
    }));
    this.blur = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { uMap: { value: this.raw.texture } },
      vertexShader: VERTEX,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        void main() {
          ivec2 px = ivec2(gl_FragCoord.xy), edge = textureSize(uMap, 0) - 1;
          float here = texelFetch(uMap, px, 0).a, total = 0.;
          vec3 sum = vec3(0.);
          for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
            vec4 s = texelFetch(uMap, clamp(px + ivec2(x, y), ivec2(0), edge), 0);
            float w = exp(-abs(s.a - here) / (here * .08 + .3)) + 1e-3;
            sum += s.rgb * w; total += w;
          }
          gl_FragColor = vec4(sum / total, here);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }

  /** 미리 컴파일할 화면 조각. */
  get passes(): FullScreenQuad[] { return [this.march, this.blur]; }

  setSize(width: number, height: number): void {
    for (const target of [this.raw, this.smooth]) target.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
  }

  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera): void {
    this.inverse.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    this.uniforms.uClip.value.set(camera.near, camera.far);
    renderer.setRenderTarget(this.raw);
    this.march.render(renderer);
    renderer.setRenderTarget(this.smooth);
    this.blur.render(renderer);
  }

  dispose(): void {
    this.raw.dispose();
    this.smooth.dispose();
    for (const quad of this.passes) {
      (quad.material as THREE.Material).dispose();
      quad.dispose();
    }
  }
}
