import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const VERTEX = 'void main() { gl_Position = vec4(position.xy, 0., 1.); }';

/** 음영을 화면에 합치는 GLSL. haze.ts의 uDepth와 metres를 쓴다. 가장자리에 테가 생기지 않도록 깊이가 비슷한 이웃만 섞는다. */
export const OCCLUSION_GLSL = /* glsl */ `
uniform sampler2D uOcclusion;
float occlusion() {
  float here = metres(texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r), total = 0., sum = 0.;
  if (here > 90.) return 1.;
  vec2 at = gl_FragCoord.xy * .5 - .5, f = fract(at);
  ivec2 base = ivec2(floor(at)), edge = textureSize(uOcclusion, 0) - 1;
  for (int i = 0; i < 4; i++) {
    ivec2 o = ivec2(i & 1, i >> 1);
    vec2 s = texelFetch(uOcclusion, clamp(base + o, ivec2(0), edge), 0).rg;
    float w = (o.x > 0 ? f.x : 1. - f.x) * (o.y > 0 ? f.y : 1. - f.y) * exp(-abs(s.g - here) / (here * .02 + .04)) + 1e-5;
    sum += (abs(s.g - here) < here * .1 + .2 ? s.r : 1.) * w; total += w;
  }
  return sum / total;
}
`;

/**
 * 화면 깊이로 구한 틈새와 접지의 그늘(McGuire의 Scalable Ambient Obscurance를 8표본으로 줄인 것). 절반 해상도로 구해 깊이가 비슷한 이웃끼리 4×4로 평균한다.
 * 표본의 각도는 4×4 격자로 어긋나게 하므로 난수가 없고 지글거리지 않는다. 얼마나 어둡게 할지는 장면의 알파가 정한다(night.ts): 확산광이 차지하는 몫만 어두워지고 등, 간판, 창, 젖은 반사는 그대로다.
 */
export class AmbientOcclusion {
  private readonly raw = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private readonly smooth = this.raw.clone();
  private readonly clip = new THREE.Vector2();
  private readonly lens = new THREE.Vector2();
  readonly uniforms = { uOcclusion: { value: this.smooth.texture } };
  private readonly gather: FullScreenQuad;
  private readonly blur: FullScreenQuad;

  constructor(depth: THREE.DepthTexture) {
    this.gather = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { uDepth: { value: depth }, uClip: { value: this.clip }, uLens: { value: this.lens } },
      vertexShader: VERTEX,
      fragmentShader: /* glsl */ `
        uniform highp sampler2D uDepth;
        uniform vec2 uClip, uLens;
        const float RADIUS = 1.1;
        vec2 whole;
        float metres(float z) { return uClip.x * uClip.y / (uClip.y - z * (uClip.y - uClip.x)); }
        vec3 at(ivec2 p) {
          p = clamp(p, ivec2(0), ivec2(whole) - 1);
          float z = metres(texelFetch(uDepth, p, 0).r);
          return vec3(((vec2(p) + .5) / whole * 2. - 1.) * uLens * z, -z);
        }
        void main() {
          whole = vec2(textureSize(uDepth, 0));
          ivec2 half_ = ivec2(gl_FragCoord.xy), px = half_ * 2;
          vec3 p = at(px);
          float far = -p.z;
          if (far > 90.) { gl_FragColor = vec4(1., far, 0., 1.); return; }
          // 법선은 양쪽 이웃 가운데 깊이가 덜 뛰는 쪽으로 구한다. 모서리에서 테가 생기지 않는다
          vec3 l = p - at(px - ivec2(1, 0)), r = at(px + ivec2(1, 0)) - p, d = p - at(px - ivec2(0, 1)), u = at(px + ivec2(0, 1)) - p;
          vec3 n = normalize(cross(px.x > 0 && abs(l.z) < abs(r.z) ? l : r, px.y > 0 && abs(d.z) < abs(u.z) ? d : u));
          float reach = min(RADIUS * whole.y * .5 / (uLens.y * far), whole.y * .09), sum = 0.;
          ivec2 b = half_ & 3;
          int order = ((b.x ^ b.y) & 1) * 8 + (b.y & 1) * 4 + (((b.x ^ b.y) >> 1) & 1) * 2 + ((b.y >> 1) & 1);   // 4×4 베이어
          float turn = float(order) / 16. * 6.2832;
          for (int i = 0; i < 8; i++) {
            float k = (float(i) + .5) / 8., a = turn + float(i) * 2.4;
            vec3 v = at(px + ivec2(vec2(cos(a), sin(a)) * max(reach * k * k, 1.5 + float(i) * .5))) - p;
            float vv = dot(v, v), f = max(RADIUS * RADIUS - vv, 0.);
            sum += f * f * f * max(dot(v, n) - .015 - far * .0022, 0.) / (vv + .012);
          }
          float open = max(0., 1. - sum * (3.6 / (RADIUS * RADIUS * RADIUS * RADIUS * RADIUS * RADIUS)) / 8. * RADIUS);
          gl_FragColor = vec4(mix(open, 1., smoothstep(45., 88., far)), far, 0., 1.);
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
          float here = texelFetch(uMap, px, 0).g, total = 0., sum = 0.;
          for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
            vec2 s = texelFetch(uMap, clamp(px + ivec2(x, y), ivec2(0), edge), 0).rg;
            float w = exp(-abs(s.g - here) / (here * .025 + .05)) + 1e-4;
            sum += s.r * w; total += w;
          }
          gl_FragColor = vec4(sum / total, here, 0., 1.);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }

  /** 미리 컴파일할 화면 조각. */
  get passes(): FullScreenQuad[] { return [this.gather, this.blur]; }

  setSize(width: number, height: number): void {
    for (const target of [this.raw, this.smooth]) target.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
  }

  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera): void {
    this.clip.set(camera.near, camera.far);
    this.lens.set(camera.projectionMatrixInverse.elements[0], camera.projectionMatrixInverse.elements[5]);
    renderer.setRenderTarget(this.raw);
    this.gather.render(renderer);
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
