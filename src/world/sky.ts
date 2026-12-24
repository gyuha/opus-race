import * as THREE from 'three';
import { night, REFLECTED } from './night';

/** 비구름이 걷히는 도심의 밤하늘. 아래쪽은 거리의 불빛에 물들고 위로 갈수록 어두운 남보라다. */
export function createSky(): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: night.uTime },
    vertexShader: `varying vec3 vDirection;
      void main() { vDirection = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDirection;
      uniform float uTime;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
      void main() {
        vec3 d = normalize(vDirection);
        float up = max(d.y, 0.);
        vec2 at = d.xz / (up + .16) * 1.5 + uTime * .004;
        float cloud = fbm(at + fbm(at * .7) * .8);
        vec3 zenith = vec3(.011, .013, .024), low = vec3(.085, .064, .068), lit = vec3(.07, .06, .074);
        vec3 color = mix(low, zenith, smoothstep(0., .62, up));
        color += lit * smoothstep(.38, .78, cloud) * mix(1., .28, smoothstep(.1, .8, up));
        // 지평선 아래는 환경맵에만 보인다. 젖은 노면의 어두운 빛이다.
        color = mix(color, vec3(.022, .019, .02) + vec3(.05, .036, .028) * exp(d.y * 5.), smoothstep(0., -.03, d.y));
        gl_FragColor = vec4(color, 1.);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), material);
  sky.name = 'sky';
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  sky.layers.enable(REFLECTED);
  return sky;
}
