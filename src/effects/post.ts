import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const LEVELS = 6;
const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** HDR 장면 → 블룸 → 톤매핑과 색 보정. 안티앨리어싱은 장면 타깃의 MSAA가 한다. */
export class Post {
  readonly scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  private readonly chain = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
  private readonly down = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel; uniform float uFirst;
      vec3 at(float x, float y) { return min(texture2D(uMap, vUv + vec2(x, y) * uTexel).rgb, vec3(40.)); }
      float weight(vec3 c) { return 1. / (1. + max(c.r, max(c.g, c.b)) * uFirst); }
      void main() {
        vec3 a = (at(-1., -1.) + at(1., -1.) + at(-1., 1.) + at(1., 1.)) * .25;
        vec3 b = (at(-2., -2.) + at(0., -2.) + at(-2., 0.) + at(0., 0.)) * .25, c = (at(2., -2.) + at(0., -2.) + at(2., 0.) + at(0., 0.)) * .25;
        vec3 d = (at(-2., 2.) + at(0., 2.) + at(-2., 0.) + at(0., 0.)) * .25, e = (at(2., 2.) + at(0., 2.) + at(2., 0.) + at(0., 0.)) * .25;
        // 첫 단계는 밝은 점 하나가 번쩍이지 않도록 밝기로 가중한다.
        float wa = weight(a) * .5, wb = weight(b) * .125, wc = weight(c) * .125, wd = weight(d) * .125, we = weight(e) * .125;
        gl_FragColor = vec4((a * wa + b * wb + c * wc + d * wd + e * we) / (wa + wb + wc + wd + we), 1.);
      }`,
    depthTest: false, depthWrite: false,
  }));
  private readonly up = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uTexel: { value: new THREE.Vector2() } },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel;
      vec3 at(float x, float y) { return texture2D(uMap, vUv + vec2(x, y) * uTexel).rgb; }
      void main() { gl_FragColor = vec4((at(0., 0.) * 4. + (at(1., 0.) + at(-1., 0.) + at(0., 1.) + at(0., -1.)) * 2. + at(1., 1.) + at(-1., 1.) + at(1., -1.) + at(-1., -1.)) / 16. * .9, 1.); }`,
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
  }));
  private readonly grade = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uScene: { value: this.scene.texture }, uBloom: { value: this.chain[0].texture }, uExposure: { value: 1.3 }, uStrength: { value: 0.1 } },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uScene, uBloom; uniform float uExposure, uStrength;
      // 밝은 색의 색상을 지키며 하얗게 눌러 주는 곡선(Khronos PBR Neutral을 어깨만 부드럽게 바꾼 것)
      vec3 tone(vec3 c) {
        float peak = max(c.r, max(c.g, c.b));
        const float start = .55;
        if (peak > start) {
          float over = peak - start, range = 1. - start;
          float to = start + range * (1. - 1. / (1. + over / range * 1.0));
          c *= to / peak;
          c = mix(c, vec3(to), 1. - 1. / (1. + .11 * (peak - to)));
        }
        return c;
      }
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        vec3 c = max(texture2D(uScene, vUv).rgb, 0.);
        vec3 glow = texture2D(uBloom, vUv).rgb;
        c = mix(c, glow, uStrength) + glow * uStrength * .5;
        c = tone(c * uExposure);
        // 검은 부분에 살짝 남색, 중간은 그대로
        float luma = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(luma), c, 1.08);
        c = pow(max(c, 0.), vec3(1.13)) + vec3(.0006, .0008, .0018) * (1. - luma);
        c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
        gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
      }`,
    depthTest: false, depthWrite: false,
  }));

  setSize(width: number, height: number): void {
    this.scene.setSize(width, height);
    this.chain.forEach((target, i) => target.setSize(Math.max(1, width >> (i + 1)), Math.max(1, height >> (i + 1))));
  }

  render(renderer: THREE.WebGLRenderer): void {
    const { chain } = this;
    const run = (quad: FullScreenQuad, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) => {
      const { uniforms } = quad.material as THREE.ShaderMaterial;
      uniforms.uMap.value = from.texture;
      uniforms.uTexel.value.set(1 / from.width, 1 / from.height);
      renderer.setRenderTarget(to);
      quad.render(renderer);
    };
    const { uFirst } = (this.down.material as THREE.ShaderMaterial).uniforms;
    chain.forEach((target, i) => {
      uFirst.value = i === 0 ? 1 : 0;
      run(this.down, i === 0 ? this.scene : chain[i - 1], target);
    });
    for (let i = LEVELS - 1; i > 0; i--) run(this.up, chain[i], chain[i - 1]);
    renderer.setRenderTarget(null);
    this.grade.render(renderer);
  }

  dispose(): void {
    this.scene.dispose();
    for (const target of this.chain) target.dispose();
    for (const quad of [this.down, this.up, this.grade]) {
      (quad.material as THREE.Material).dispose();
      quad.dispose();
    }
  }
}
