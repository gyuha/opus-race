import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import type { CourseData } from '../core/course';
import { REFLECTED } from './night';

const SPACING = 55;

/** 코스를 따라 거리의 주변광과 반사를 미리 구워 두고, 달리는 동안 가까운 둘을 섞는다. */
export class Probes {
  private readonly maps: THREE.WebGLRenderTarget[] = [];
  /** 두 프로브를 섞은 것. 굽는 결과와 같은 모양(밉이 있는 큐브맵)이다. */
  private readonly blended: THREE.WebGLRenderTarget;
  private last = -1;
  private readonly quad: FullScreenQuad;
  private readonly length: number;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, course: CourseData, prepare: (at: THREE.Vector3) => void) {
    this.length = course.length;
    const count = Math.round(course.length / SPACING);
    const cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType });
    const eye = new THREE.CubeCamera(0.5, 900, cube);
    eye.layers.set(REFLECTED);
    for (const side of eye.children) side.layers.set(REFLECTED);
    const pmrem = new THREE.PMREMGenerator(renderer);
    for (let i = 0; i < count; i++) {
      const p = course.centerline[Math.round((i / count) * course.centerline.length)];
      eye.position.set(p.x, p.y + 2, p.z);
      prepare(eye.position);
      eye.update(renderer, scene);
      this.maps.push(pmrem.fromCubemap(cube.texture));
    }
    this.blended = pmrem.fromCubemap(cube.texture);
    pmrem.dispose();
    cube.dispose();
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uFace: { value: 0 }, uLod: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform samplerCube uA, uB; uniform float uMix, uLod; uniform int uFace;
        void main() {
          vec2 q = vUv * 2. - 1.;
          vec3 d = uFace == 0 ? vec3(1., -q.y, -q.x) : uFace == 1 ? vec3(-1., -q.y, q.x) : uFace == 2 ? vec3(q.x, 1., q.y) : uFace == 3 ? vec3(q.x, -1., -q.y) : uFace == 4 ? vec3(q.x, -q.y, 1.) : vec3(-q.x, -q.y, -1.);
          gl_FragColor = mix(textureLod(uA, d, uLod), textureLod(uB, d, uLod), uMix);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }

  get texture(): THREE.Texture {
    return this.blended.texture;
  }

  update(renderer: THREE.WebGLRenderer, s: number): void {
    const n = this.maps.length;
    const at = ((((s % this.length) + this.length) % this.length) / this.length) * n;
    // 섞는 비율이 눈에 띄게 달라졌을 때만 다시 그린다(약 1m).
    if (Math.abs(at - this.last) < 0.02) return;
    this.last = at;
    const { blended, quad } = this;
    const { uniforms } = quad.material as THREE.ShaderMaterial;
    uniforms.uA.value = this.maps[Math.floor(at) % n].texture;
    uniforms.uB.value = this.maps[(Math.floor(at) + 1) % n].texture;
    uniforms.uMix.value = at % 1;
    for (let lod = 0; lod < blended.texture.mipmaps!.length; lod++) {
      uniforms.uLod.value = lod;
      blended.viewport.set(0, 0, blended.width >> lod, blended.height >> lod);
      for (let face = 0; face < 6; face++) {
        uniforms.uFace.value = face;
        renderer.setRenderTarget(blended, face, lod);
        quad.render(renderer);
      }
    }
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    for (const map of this.maps) map.dispose();
    this.blended.dispose();
    (this.quad.material as THREE.Material).dispose();
    this.quad.dispose();
  }
}
