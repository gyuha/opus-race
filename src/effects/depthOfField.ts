import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

/** 초점에서 앞뒤로 또렷한 거리(m). 차 한 대가 다 들어간다. */
const SHARP = 2.6;
/** 아주 먼 것의 번진 원의 반지름. 화면 높이에 대한 비율이다. */
const BLUR = 0.0062;

/** 렌즈의 얕은 심도. 메뉴와 결과 화면에서만 그린다. 또렷한 차의 색이 흐린 배경으로 번지지 않게, 표본은 제 번진 원이 닿을 때만 더한다. */
export class DepthOfField {
  readonly target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  private readonly clip = new THREE.Vector2();
  readonly quad: FullScreenQuad;

  constructor(scene: THREE.Texture, depth: THREE.DepthTexture) {
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { uScene: { value: scene }, uDepth: { value: depth }, uClip: { value: this.clip }, uFocus: { value: 7 }, uAmount: { value: 0 } },
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D uScene;
        uniform highp sampler2D uDepth;
        uniform vec2 uClip;
        uniform float uFocus, uAmount;
        /** 번진 원의 반지름(화소). */
        float circle(ivec2 px, float high) {
          float z = uClip.x * uClip.y / (uClip.y - texelFetch(uDepth, px, 0).r * (uClip.y - uClip.x));
          return max(abs(z - uFocus) - ${SHARP.toFixed(1)}, 0.) / z * ${BLUR} * uAmount * high;
        }
        void main() {
          ivec2 px = ivec2(gl_FragCoord.xy), size = textureSize(uScene, 0), edge = size - 1;
          float high = float(size.y), here = circle(px, high), total = 1.;
          vec4 own = max(texelFetch(uScene, px, 0), 0.);
          vec3 sum = own.rgb;
          if (here > .5) for (int i = 0; i < 40; i++) {
            float r = sqrt((float(i) + .5) / 40.) * here, a = float(i) * 2.39996;
            ivec2 at = clamp(px + ivec2(round(vec2(cos(a), sin(a)) * r)), ivec2(0), edge);
            float w = smoothstep(r - 1.5, r, circle(at, high));
            sum += max(texelFetch(uScene, at, 0).rgb, 0.) * w; total += w;
          }
          gl_FragColor = vec4(sum / total, own.a);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }

  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, focus: number, amount: number): void {
    const { uniforms } = this.quad.material as THREE.ShaderMaterial;
    this.clip.set(camera.near, camera.far);
    uniforms.uFocus.value = focus;
    uniforms.uAmount.value = amount;
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer);
  }

  dispose(): void {
    this.target.dispose();
    (this.quad.material as THREE.Material).dispose();
    this.quad.dispose();
  }
}
