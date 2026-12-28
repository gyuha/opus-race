import * as THREE from 'three';
import type { CourseId } from '../core/course';
import { AIR, duskDefine } from './dusk';
import { night, REFLECTED } from './night';

/** 지평선 위의 색(선형). 시부야는 거리의 불빛에 밑면이 물든 낮은 구름, 광화문은 비구름이 덮였고 지평선에만 노을이 남아 그 아랫단에 얇은 구름 띠가 걸렸다. */
const ABOVE = {
  shibuya: /* glsl */ `
        // 낮은 구름의 울퉁불퉁한 밑면이 거리의 불빛을 받고, 그 사이의 틈은 검다. 지평선 쪽으로는 습기에 뭉개진다
        vec2 at = d.xz / (up + .13) * .85 + uTime * .003;
        float lump = fbm(at + fbm(at * .55 + 4.) * 1.3), belly = smoothstep(.36, .74, lump), torn = smoothstep(.30, .46, fbm(at * .45 + 11.));
        float below = exp(-up * 2.4);
        vec3 tint = mix(airTint(d), vec3(.62, .52, .60), .35);
        vec3 color = skyLight(d) + tint * belly * torn * (.052 * below + .007) + tint * vec3(.5, .55, .8) * (1. - belly) * torn * .012 * below;`,
  gwanghwamun: /* glsl */ `
        vec3 color = skyLight(d);
        vec2 at = d.xz / (up + .07);
        // 옆으로 길게 늘어진 층구름. 아랫면이 노을을 받고 위쪽은 하늘보다 조금 어둡다.
        float streak = fbm(vec2(at.x * .16 + at.y * .1, at.y * .5 - at.x * .28) + fbm(at * .12) * 1.4 + uTime * .001);
        float veil = smoothstep(.44, .70, streak) * smoothstep(.05, .16, up) * smoothstep(.6, .12, up), hem = veil * (1. - veil) * 4.;
        float west = pow(clamp(.5 - .5 * d.x / max(length(d.xz), 1e-4), 0., 1.), 2.);
        // 머리 위를 덮은 두꺼운 비구름. 아랫면이 울퉁불퉁하고, 지평선 쪽의 터진 틈에 가까울수록 노을을 받는다
        vec2 over = d.xz / (up + .22) * .9 + uTime * .003;
        float lump = fbm(over + fbm(over * .6 + 4.) * 1.1), cover = smoothstep(.10, .34, up + (lump - .5) * .22);
        vec3 belly = mix(vec3(.020, .036, .062), vec3(.105, .150, .215), smoothstep(.30, .72, lump)) + vec3(.046, .062, .046) * west * smoothstep(.55, .10, up) * smoothstep(.35, .75, lump);
        color = mix(color, belly, cover * .86);
        color = color * mix(vec3(1.), mix(vec3(.80, .82, .86), vec3(.62, .68, .72), west), veil) + mix(vec3(.008, .010, .014), vec3(.074, .062, .038), west) * hem * smoothstep(.45, .05, up);`,
};
/** 환경맵에만 보이는 지평선 아래의 빛 [어둠, 지평선 가까이]. */
const BELOW = { shibuya: ['.010, .009, .012', '.030, .022, .024'], gwanghwamun: ['.018, .019, .023', '.045, .042, .043'] };

/** 도심의 하늘. 시부야는 비가 거의 그친 깊은 밤이고, 광화문은 해가 진 직후 약한 비가 내린다. */
export function createSky(id: CourseId): THREE.Mesh {
  const [ground, bounce] = BELOW[id];
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: night.uTime, uAir: night.uAir },
    defines: duskDefine(),
    vertexShader: `varying vec3 vDirection;
      void main() { vDirection = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDirection;
      uniform float uTime;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      ${AIR}
      float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
      void main() {
        vec3 d = normalize(vDirection);
        float up = max(d.y, 0.);
        ${ABOVE[id]}
        // 지평선 아래는 환경맵에만 보인다. 젖은 노면의 어두운 빛이다.
        color = mix(color, vec3(${ground}) + vec3(${bounce}) * exp(d.y * 5.), smoothstep(0., -.03, d.y));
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
