import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { duskDefine } from '../world/dusk';
import { Haze, HAZE_GLSL } from './haze';

const LEVELS = 6;
const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** HDR 장면 → 블룸 → 톤매핑과 색 보정. 안티앨리어싱은 장면 타깃의 MSAA가 한다. */
export class Post {
  readonly scene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) });
  private readonly haze = new Haze(this.scene.depthTexture!);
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
  private readonly grade = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uScene: { value: this.scene.texture }, uBloom: { value: this.chain[0].texture }, uExposure: { value: 1.3 }, uStrength: { value: 0.1 }, uRush: { value: 0 }, ...this.haze.uniforms },
    defines: duskDefine(),
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uScene, uBloom; uniform float uExposure, uStrength, uRush;
      ${HAZE_GLSL}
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
        vec4 s = max(texture2D(uScene, vUv), 0.);
        // 빠르게 달리면 화면의 가장자리만 소실점에서 바깥으로 번진다
        vec2 out_ = vUv - vec2(.5, .55);
        float rush = uRush * smoothstep(.27, .62, length(out_ * vec2(1., .85)));
        if (rush > .01) {
          float jitter = hash(gl_FragCoord.xy);
          for (int i = 0; i < 6; i++) s += max(texture2D(uScene, vUv - out_ * rush * .0075 * (float(i) + jitter)), 0.);
          s /= 7.;
        }
        vec3 c = s.rgb, glow = texture2D(uBloom, vUv).rgb;
        // 아주 센 등은 가운데가 희게 탄다
        c = mix(c, vec3(max(c.r, max(c.g, c.b))), .8 * smoothstep(.8, 9., s.a - 1.));
        vec4 air = haze();
        c = c * air.a + air.rgb;
        #ifdef DUSK
          c += glow * uStrength * .7;
        #else
          c += glow * uStrength * .55;
        #endif
        c = tone(c * uExposure);
        #ifdef DUSK
          // 필름처럼: 어두운 곳은 청록, 밝은 곳은 호박색으로 조금 가르고 중간 대비를 올린다. 네 귀는 살짝 어둡다
          c = min(c, 1.);
          float level = dot(c, vec3(.2126, .7152, .0722)), shade = 1. - smoothstep(0., .16, level), high = smoothstep(.22, .85, level);
          c *= mix(vec3(1.), vec3(.86, 1.02, 1.09), shade) * mix(vec3(1.), vec3(1.035, 1.0, .945), high);
          vec3 curve = sqrt(c);
          c = mix(curve, curve * curve * (3. - 2. * curve), .27);
          c *= c;
          vec2 away = (vUv - .5) * vec2(1., .82);
          c *= 1. - .40 * smoothstep(.14, .56, dot(away, away) * 1.25);
        #else
          // 깊은 밤: 바닥은 검게 떨어지고 네온은 제 색을 지킨다. 그늘에는 남보라가, 살아 있는 색에는 채도가 조금 더해진다
          c = min(c, 1.);
          float level = dot(c, vec3(.2126, .7152, .0722)), most = max(c.r, max(c.g, c.b)), vivid = (most - min(c.r, min(c.g, c.b))) / (most + .02);
          c = max(mix(vec3(level), c, 1.06 + .22 * vivid * (1. - smoothstep(.5, .95, most))), 0.);
          c *= mix(vec3(1.), vec3(.93, .94, 1.16), 1. - smoothstep(0., .10, level));
          vec3 curve = sqrt(c);
          c = mix(curve, curve * curve * (3. - 2. * curve), .40);
          c *= c;
          vec2 away = (vUv - .5) * vec2(1., .82);
          c *= 1. - .34 * smoothstep(.16, .58, dot(away, away) * 1.25);
        #endif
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
    this.haze.setSize(width, height);
    this.chain.forEach((target, i) => target.setSize(Math.max(1, width >> (i + 1)), Math.max(1, height >> (i + 1))));
  }

  /** 셰이더 셋을 첫 프레임에 한꺼번에 만들면 화면이 멈춘다. 쓸 타깃에 하나씩 그려 미리 만들고, 그 사이에 pause를 기다린다. */
  async prepare(renderer: THREE.WebGLRenderer, pause: () => Promise<void>): Promise<void> {
    for (const [quad, target] of [[this.down, this.scene], [this.up, this.scene], ...this.haze.passes.map((quad) => [quad, this.scene] as const), [this.grade, null]] as const) {
      renderer.setRenderTarget(target);
      quad.render(renderer);
      await pause();
    }
    renderer.setRenderTarget(null);
  }

  /** rush는 속도감 0~1. */
  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, rush: number): void {
    this.haze.render(renderer, camera);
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
    // 지우지 않고 더해야 좁은 번짐이 남는다.
    renderer.autoClear = false;
    for (let i = LEVELS - 1; i > 0; i--) run(this.up, chain[i], chain[i - 1]);
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
    (this.grade.material as THREE.ShaderMaterial).uniforms.uRush.value = rush;
    this.grade.render(renderer);
  }

  dispose(): void {
    this.haze.dispose();
    this.scene.dispose();
    for (const target of this.chain) target.dispose();
    for (const quad of [this.down, this.up, this.grade]) {
      (quad.material as THREE.Material).dispose();
      quad.dispose();
    }
  }
}
