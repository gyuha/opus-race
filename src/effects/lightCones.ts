import * as THREE from 'three';
import { mood } from '../world/dusk';
import { night } from '../world/night';

/** 등에서 바닥까지의 높이와 바닥에서의 반지름(m). */
const DROP = 8.4;
const SPREAD = 4.6;
/** 이보다 먼 등(m)의 빛줄기는 그리지 않는다. */
const FAR = 130;

/**
 * 비와 물안개에 드러난 가로등의 빛줄기. 반투명한 원뿔을 등마다 인스턴스로 그린다.
 * 옆으로 스치는 면일수록 투명해져 테두리가 보이지 않고, 아래로 갈수록 풀린다. 전조등의 빛줄기는 haze.ts가 그린다.
 */
export function createLightCones(lamps: readonly THREE.Vector3[]): THREE.Mesh {
  const cone = new THREE.CylinderGeometry(0.25, SPREAD, DROP, 24, 1, true).translate(0, -DROP / 2, 0);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = cone.index;
  geometry.setAttribute('position', cone.getAttribute('position'));
  geometry.setAttribute('normal', cone.getAttribute('normal'));
  geometry.setAttribute('aLamp', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap((lamp) => lamp.toArray())), 3));
  geometry.instanceCount = lamps.length;
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms: { uTime: night.uTime, uRain: night.uRain },
    vertexShader: /* glsl */ `
      attribute vec3 aLamp;
      varying vec3 vAt, vOut;
      varying float vDown;
      flat varying float vShown;
      void main() {
        vec3 at = position + aLamp;
        float far = distance(aLamp, cameraPosition);
        vAt = at; vOut = normal; vDown = -position.y / ${DROP.toFixed(1)};
        // 원뿔 안으로 들어가면 화면이 뿌옇게 덮이고, 가까운 것은 뒤의 나무를 알갱이처럼 들뜨게 하므로 그 전에 걷는다
        vShown = smoothstep(${FAR.toFixed(1)}, 70., far) * smoothstep(${(SPREAD + 4).toFixed(1)}, ${(SPREAD + 26).toFixed(1)}, distance(aLamp.xz, cameraPosition.xz));
        gl_Position = vShown > 0. ? projectionMatrix * viewMatrix * vec4(at, 1.) : vec4(0., 0., -2., 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vAt, vOut;
      varying float vDown;
      flat varying float vShown;
      uniform float uTime, uRain;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        float down = clamp(vDown, 0., 1.); // MSAA는 가장자리에서 보간값을 범위 밖으로 넘긴다. 그대로 쓰면 exp가 터진다
        float through = abs(dot(normalize(vOut.xz), normalize(cameraPosition.xz - vAt.xz)));
        float drift = .7 + .6 * noise(vec2(vAt.x + vAt.z, vAt.y * .7 + uTime * .5) * .6);
        float light = through * through * exp(-down * 2.1) * smoothstep(1., .55, down) * drift * vShown * (.55 + .45 * uRain);
        gl_FragColor = vec4(${mood.dusk ? 'vec3(1., .90, .72) * .075' : 'vec3(1., .86, .66) * .085'} * light, 0.);
      }`,
    // 알파에는 블룸이 쓰는 빛의 세기가 실려 있으므로 건드리지 않는다
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false,
  }));
  mesh.name = 'light_cones';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.add(createHalos(lamps));
  return mesh;
}

/** 등 둘레의 젖은 공기에 번진 빛무리. 물방울이 앞으로 흩은 빛이라 가운데가 밝고 멀리까지 옅게 꼬리를 끈다. */
function createHalos(lamps: readonly THREE.Vector3[]): THREE.Mesh {
  const quad = new THREE.PlaneGeometry(2, 2), geometry = new THREE.InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute('position', quad.getAttribute('position'));
  geometry.setAttribute('aLamp', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap((lamp) => lamp.toArray())), 3));
  geometry.instanceCount = lamps.length;
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms: { uRain: night.uRain },
    vertexShader: /* glsl */ `
      attribute vec3 aLamp;
      varying vec2 vAt;
      flat varying float vShown;
      void main() {
        vAt = position.xy;
        vec4 at = viewMatrix * vec4(aLamp - vec3(0., .15, 0.), 1.);
        float far = length(at.xyz);
        vShown = smoothstep(260., 150., far) * smoothstep(5., 14., far);
        at.xyz *= 1. - .7 / far;                               // 등갓과 기둥에 잘리지 않게 앞으로 당긴다
        at.xy += position.xy * (2.1 + far * .012);
        gl_Position = vShown > 0. ? projectionMatrix * at : vec4(0., 0., -2., 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      flat varying float vShown;
      uniform float uRain;
      void main() {
        float r = length(vAt), edge = max(1. - r, 0.);
        gl_FragColor = vec4(${mood.dusk ? 'vec3(1., .88, .68) * .18' : 'vec3(1., .84, .62) * .17'} * edge * edge * (.035 / (r * r + .035) + .22) * vShown * (.5 + .5 * uRain), 0.);
      }`,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false,
  }));
  mesh.name = 'light_halos';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}
