import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { graphics } from '../core/graphics';
import { duskDefine, mood } from '../world/dusk';
import { AmbientOcclusion, OCCLUSION_GLSL } from './ambientOcclusion';
import { DepthOfField } from './depthOfField';
import { Haze, HAZE_GLSL } from './haze';
import { createLut, LUT_GLSL } from './lut';
import { Motion, MOTION_GLSL } from './motionBlur';

const LEVELS = 6;
const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** HDR 장면 → 틈새의 그늘 → 블룸 → 톤매핑과 색 보정. 안티앨리어싱은 장면 타깃의 MSAA가 한다. */
export class Post {
  readonly scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) });
  private readonly haze = new Haze(this.scene.depthTexture!);
  private readonly occlusion = new AmbientOcclusion(this.scene.depthTexture!);
  private readonly lens = new DepthOfField(this.scene.texture, this.scene.depthTexture!);
  private readonly chain = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
  private readonly down = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel; uniform float uFirst;
        // 장면의 알파에는 눌리기 전의 세기가 실려 있다(night.ts). 흰 벽이나 창처럼 흰색 언저리인 것은 거의 번지지 않고, 등과 간판은 세기만큼 번진다.
        vec3 at(float x, float y) {
          vec4 s = max(texture2D(uMap, vUv + vec2(x, y) * uTexel), 0.);
          if (uFirst < .5) return s.rgb;
          float peak = max(s.r, max(s.g, s.b)), over = max(s.a - 1., 0.);
          return min(s.rgb * (.05 + .5 * smoothstep(.9, 2., peak) + over), vec3(60.));
        }
        float weight(vec3 c) { return 1. / (1. + max(c.r, max(c.g, c.b)) * uFirst * .12); }
      void main() {
        vec3 a = (at(-1., -1.) + at(1., -1.) + at(-1., 1.) + at(1., 1.)) * .25;
        vec3 mid = at(0., 0.), low = at(0., -2.), high = at(0., 2.), left = at(-2., 0.), right = at(2., 0.);
        vec3 b = (at(-2., -2.) + low + left + mid) * .25, c = (at(2., -2.) + low + right + mid) * .25;
        vec3 d = (at(-2., 2.) + high + left + mid) * .25, e = (at(2., 2.) + high + right + mid) * .25;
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
      void main() { gl_FragColor = vec4((at(0., 0.) * 4. + (at(1., 0.) + at(-1., 0.) + at(0., 1.) + at(0., -1.)) * 2. + at(1., 1.) + at(-1., 1.) + at(1., -1.) + at(-1., -1.)) / 16., 1.); }`,
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
  }));
  readonly motion = new Motion();
  private readonly lut = createLut(mood.dusk);
  private readonly grade = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uScene: { value: this.scene.texture }, uBloom: { value: this.chain[0].texture }, uLut: { value: this.lut }, ...this.motion.uniforms, ...this.haze.uniforms, ...this.occlusion.uniforms },
    defines: duskDefine(),
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uScene, uBloom;
      ${HAZE_GLSL}
      ${OCCLUSION_GLSL}
      ${MOTION_GLSL}
      ${LUT_GLSL}
      #include <tonemapping_pars_fragment>
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        vec4 s = ${graphics.motionBlur ? 'blurred(uScene, vUv, hash(gl_FragCoord.xy))' : 'max(texture2D(uScene, vUv), 0.)'};
        vec3 c = s.rgb, glow = texture2D(uBloom, vUv).rgb;
        ${graphics.ambientOcclusion ? `// 1보다 작은 알파는 확산광이 아닌 몫이다(night.ts)
        float take = saturate(1. - s.a);
        if (take > .01) c *= mix(1., occlusion(), take);` : ''}
        // 아주 센 등은 가운데가 희게 탄다
        c = mix(c, vec3(max(c.r, max(c.g, c.b))), .8 * smoothstep(.8, 9., s.a - 1.));
        vec4 air = haze();
        c = c * air.a + air.rgb;
        // 네 귀는 렌즈처럼 살짝 어둡다
        vec2 away = (vUv - .5) * vec2(1., .82);
        #ifdef DUSK
          c = (c + glow * .07) * (1. - .40 * smoothstep(.14, .56, dot(away, away) * 1.25));
        #else
          c = (c + glow * .055) * (1. - .34 * smoothstep(.16, .58, dot(away, away) * 1.25));
        #endif
        ${graphics.colorGrade ? 'c = ACESFilmicToneMapping(c);' : 'c = min(c * toneMappingExposure, 1.);'}
        c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
        ${graphics.colorGrade ? 'c = graded(c);' : ''}
        gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
      }`,
    depthTest: false, depthWrite: false,
  }));

  /** 얕은 심도의 타깃은 처음 쓸 때 만든다. */
  private readonly lensSize = new THREE.Vector2(1, 1);

  setSize(width: number, height: number): void {
    this.scene.setSize(width, height);
    this.haze.setSize(width, height);
    this.occlusion.setSize(width, height);
    this.lensSize.set(width, height);
    this.chain.forEach((target, i) => target.setSize(Math.max(1, width >> (i + 1)), Math.max(1, height >> (i + 1))));
  }

  /** 셰이더 셋을 첫 프레임에 한꺼번에 만들면 화면이 멈춘다. 쓸 타깃에 하나씩 그려 미리 만들고, 그 사이에 pause를 기다린다. */
  async prepare(renderer: THREE.WebGLRenderer, pause: () => Promise<void>): Promise<void> {
    for (const [quad, target] of [[this.down, this.scene], [this.up, this.scene], ...[...this.haze.passes, ...this.occlusion.passes, this.lens.quad].map((quad) => [quad, this.scene] as const), [this.grade, null]] as const) {
      renderer.setRenderTarget(target);
      quad.render(renderer);
      await pause();
    }
    renderer.setRenderTarget(null);
  }

  /** blur는 얕은 심도의 세기(0이면 그리지 않는다), focus는 초점까지의 거리(m)다. */
  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, blur: number, focus: number): void {
    const { uScene } = (this.grade.material as THREE.ShaderMaterial).uniforms;
    uScene.value = blur > 0 ? this.lens.target.texture : this.scene.texture;
    if (blur > 0) {
      this.lens.target.setSize(this.lensSize.x, this.lensSize.y);
      this.lens.render(renderer, camera, focus, blur);
    }
    if (graphics.ambientOcclusion) this.occlusion.render(renderer, camera);
    if (graphics.volumetricLight) this.haze.render(renderer, camera);
    const { chain } = this;
    const run = (quad: FullScreenQuad, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) => {
      const { uniforms } = quad.material as THREE.ShaderMaterial;
      uniforms.uMap.value = from.texture;
      uniforms.uTexel.value.set(1 / from.width, 1 / from.height);
      renderer.setRenderTarget(to);
      quad.render(renderer);
    };
    const { uFirst } = (this.down.material as THREE.ShaderMaterial).uniforms;
    if (graphics.bloom) chain.forEach((target, i) => {
      uFirst.value = i === 0 ? 1 : 0;
      run(this.down, i === 0 ? this.scene : chain[i - 1], target);
    });
    // 지우지 않고 더해야 좁은 번짐이 남는다.
    renderer.autoClear = false;
    if (graphics.bloom) for (let i = LEVELS - 1; i > 0; i--) run(this.up, chain[i], chain[i - 1]);
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
    this.grade.render(renderer);
  }

  dispose(): void {
    this.haze.dispose();
    this.occlusion.dispose();
    this.lens.dispose();
    this.lut.dispose();
    this.scene.dispose();
    for (const target of this.chain) target.dispose();
    for (const quad of [this.down, this.up, this.grade]) {
      (quad.material as THREE.Material).dispose();
      quad.dispose();
    }
  }
}
