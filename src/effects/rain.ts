import * as THREE from 'three';
import { mood } from '../world/dusk';
import { MAX_CARS, night } from '../world/night';

/** 빗줄기 겹마다 [감싸는 상자의 크기(m), 개수]. 가까운 겹은 굵고 드물다. */
const LAYERS = [[7, 700], [20, 2400], [52, 5200]] as const;
const SPLASHES = 1500;
/** 간판 하나의 아랫단에서 떨어지는 물방울 수. */
const DRIPS = 3;
/** 김 한 줄기를 이루는 덩이 수. */
const PUFFS = 18;

/** 물방울이 받는 빛: 구운 거리의 빛과 차들의 등. ray는 카메라에서 물방울로 가는 방향이다. */
export const LIT_WATER = /* glsl */ `
      uniform sampler2D uLightMap;
      uniform vec4 uLightRect, uCarPosition[${MAX_CARS}], uCarForward[${MAX_CARS}];
      vec4 street(vec2 xz) { return textureLod(uLightMap, (xz - uLightRect.xy) * uLightRect.zw, 0.); }
      vec3 hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yzz) * p.zyx); }
      vec3 carLights(vec3 p, vec3 ray) {
        vec3 light = vec3(0.);
        for (int i = 0; i < ${MAX_CARS}; i++) {
          vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
          if (dot(r, r) > 1600.) continue;
          float ahead = dot(r, f), side = dot(r, normalize(vec3(-f.z, 0., f.x))), up = r.y - ahead * f.y - .68;
          if (ahead > 2.2) {
            float d = ahead - 1.6, yaw = side / d, pitch = up / d;
            light += vec3(1., .95, .86) * 420. * exp(-yaw * yaw * 8. - max(pitch - .03, 0.) * 22.) / (d * d + 18.) * (.5 + 3. * pow(max(-dot(ray, f), 0.), 4.));
          } else if (ahead < -2.) light += vec3(1., .045, .02) * uCarForward[i].w * 1.6 * pow(max(-ahead, 0.) / length(r), 4.) / (side * side + up * up + (ahead + 2.2) * (ahead + 2.2) + .8);
        }
        return light;
      }
`;

/**
 * 약한 비. 세기 uRain은 줄기의 수를 정한다. 자리는 시각과 카메라만으로 정해져 화면이 재현되고, 가로등과 전조등이 닿는 곳에서만 빛난다.
 * eaves는 물방울이 맺히는 단의 [x, y, z, yaw, 폭], vents는 김이 오르는 맨홀과 환기구의 [x, y, z]다.
 */
export function createRain(eaves: number[][], vents: number[][]): { mesh: THREE.Mesh; update(camera: THREE.PerspectiveCamera, velocity: { x: number; y: number; z: number }, height: number, rush: number): void } {
  const random = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const seed: number[] = [], kind: number[] = [], place: number[] = [];
  const push = (code: number, size: number, x = 0, y = 0, z = 0) => {
    const i = seed.length / 4;
    seed.push(random(i, 1), random(i, 2), random(i, 3), random(i, 4));
    kind.push(code, size);
    place.push(x, y, z);
  };
  LAYERS.forEach(([size, count]) => { for (let i = 0; i < count; i++) push(0, size); });
  for (let i = 0; i < SPLASHES; i++) push(1, 30);
  eaves.forEach(([x, y, z, yaw, width], e) => {
    for (let k = 0; k < DRIPS; k++) {
      const along = (random(e * DRIPS + k, 5) - 0.5) * width;
      push(2, 0, x + Math.sin(yaw) * 0.32 + Math.cos(yaw) * along, y, z + Math.cos(yaw) * 0.32 - Math.sin(yaw) * along);
    }
  });
  for (const [x, y, z] of vents) for (let k = 0; k < PUFFS; k++) push(3, 0, x, y, z);
  const quad = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute('position', quad.getAttribute('position'));
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seed), 4));
  geometry.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(kind), 2));
  geometry.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 3));
  geometry.instanceCount = seed.length / 4;
  const uniforms = { ...night, uEye: { value: new THREE.Vector3() }, uLook: { value: new THREE.Vector3() }, uVelocity: { value: new THREE.Vector3() }, uPixel: { value: 0.001 }, uRush: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      attribute vec2 aKind;
      attribute vec3 aPlace;
      uniform float uTime, uRain, uPixel, uRush;
      uniform vec3 uEye, uLook, uVelocity;
      varying vec2 vAt;
      varying vec3 vLight;
      flat varying float vSplash;
      flat varying vec2 vPuff;
      ${LIT_WATER}
      void main() {
        vAt = position.xy * 2.;
        vSplash = aKind.x > .5 && aKind.x < 1.5 ? 1. : 0.;
        gl_Position = vec4(0., 0., -2., 1.);
        vLight = vec3(0.);
        if (aKind.x > 2.5) {
          // 김: 솟을수록 부풀고 바람에 밀리며 풀린다. 둘레의 간판 빛으로만 보인다
          float turn = uTime / (4. + aSeed.x * 2.) + aSeed.y, age = fract(turn), wide = .28 + 1.5 * age;
          vec3 h = hash(vec3(aSeed.xy * 97., floor(turn)));
          vec3 at = aPlace + vec3((h.x - .5) * .5 + age * age * 1.1, .1 + 4.8 * (1. - (1. - age) * (1. - age)) * (.6 + .5 * h.z), (h.y - .5) * .5 + age * age * .7), away = at - uEye;
          float far = length(away);
          if (uRain <= 0. || far > 150.) return;
          vec3 lit = street(at.xz).rgb, right = normalize(vec3(-away.z, 0., away.x));
          vSplash = 2.; vPuff = vec2(h.x * 40. + aSeed.z * 9., uTime * .22);
          vLight = (lit / (1. + dot(lit, vec3(.3, .5, .2)) * .35) + vec3(.03, .03, .045)) * .85 * smoothstep(0., .12, age) * (1. - age) * (1. - age) * smoothstep(2., 7., far);
          gl_Position = projectionMatrix * viewMatrix * vec4(at + (right * position.x + vec3(0., position.y, 0.)) * 2. * wide, 1.);
          return;
        }
        vec3 p, run;
        float width = .0036, dim = 1., size = aKind.y;
        if (aKind.x < .5) {
          vec3 fall = vec3(1.3, -8.4 - aSeed.w * 1.6, .8), middle = uEye + uLook * size * .42;
          p = mod(aSeed.xyz * size + fall * uTime - middle, size) - size * .5 + middle;
          run = (fall - uVelocity * .8) * (.026 + .010 * uRush);         // 셔터가 열린 동안 카메라에서 본 길이와 기울기. 빠를수록 길게 눕는다
          vec3 rim = abs(p - middle) / size;
          dim = smoothstep(.5, .38, max(rim.x, max(rim.y, rim.z))) * pow(.16 / length(run), mix(1.25, .8, uRush));   // 길어진 만큼 옅다
        } else if (aKind.x < 1.5) {
          float turn = uTime / .20 + aSeed.w * 7., age = fract(turn);
          vec3 h = hash(vec3(aSeed.xy * 97., floor(turn)));
          vec2 middle = uEye.xz + uLook.xz * size * .42;
          p.xz = mod(h.xy * size + aSeed.zx * size - middle, size) - size * .5 + middle;
          p.y = street(p.xz).a + .015;
          float reach = .025 + .055 * age;
          run = vec3(0., reach, 0.);
          p.y += reach * .5;
          width = reach * 1.7;
          dim = (1. - age) * .8 * smoothstep(.5, .3, length((p.xz - middle) / size));
        } else {
          float turn = uTime / (1.2 + aSeed.x * 1.6) + aSeed.y, age = fract(turn) * (1.2 + aSeed.x * 1.6);
          p = aPlace; p.y -= 4.9 * age * age;
          run = vec3(0., -9.8 * age * .020 - .012, 0.) - uVelocity * .020;
          width = .006; dim = 1.6;
        }
        vec3 to = p - uEye;
        float far = length(to);
        vec4 lit = street(p.xz);
        float high = p.y - lit.a;
        if (uRain <= 0. || high < 0. || far > 60. || aKind.x < 1.5 && fract(aSeed.x * 7. + aSeed.w * 3.) > uRain) return;
        vec3 ray = to / far, light = lit.rgb * exp(-max(high - 5.5, 0.) / 1.6) + vec3(.05, .065, .09);
        // 물방울은 둘레의 빛을 고루 모아 거의 제 색이 없다. 등에서 먼 빗줄기는 하늘빛으로만 옅게 보인다
        float glare = dot(light, vec3(.3, .5, .2));
        light = mix(vec3(.80, .93, 1.1) * glare, light, ${mood.dusk ? '.30' : '.75'}) * smoothstep(.0, 1.6, glare) * .9 / (1. + glare * .12);
        vec3 beam = carLights(p, ray);
        light += beam * (beam.r > beam.g * 3. ? .25 : 1.);              // 후미등에 물든 줄기는 드물다
        // 화소보다 가는 줄은 한 화소로 그리되 그만큼 옅게 한다
        // 카메라 코앞의 줄기는 초점이 맞지 않아 굵고 옅게 풀린다
        float shown = max(width + (aKind.x < .5 ? max(4.5 - far, 0.) * .0042 : 0.), uPixel * far * 1.15);
        dim *= min(width / shown, 1.) * smoothstep(.5, 1.6, far);
        vec3 aside = normalize(cross(run, ray) + 1e-6);
        vLight = light * dim * (vSplash > .5 ? .075 : .165);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + run * position.y + aside * shown * position.x * (vSplash > .5 ? 1. : 1.6), 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vLight;
      flat varying float vSplash;
      flat varying vec2 vPuff;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        if (vSplash > 1.5) {
          vec2 q = vAt * 1.7 + vPuff.x - vec2(0., vPuff.y);
          float wisp = noise(q) * .6 + noise(q * 2.7 + 7.) * .4;
          gl_FragColor = vec4(vLight * smoothstep(1., .1, length(vAt)) * smoothstep(.25, .8, wisp) * 2., 0.);
          return;
        }
        // 빗줄기는 가운데가 밝고 양 끝이 풀린다. 튄 물은 바닥의 납작한 물거품과 그 위로 튀어 오른 물알 셋이다
        float line = (1. - vAt.x * vAt.x) * (1. - abs(vAt.x)) * (1. - vAt.y * vAt.y) * 1.2;
        vec2 foam = vec2(vAt.x, (vAt.y + .7) * 3.4), a = vAt - vec2(-.55, .15), b = vAt - vec2(.1, .6), c = vAt - vec2(.62, -.05);
        float crown = .7 * exp(-dot(foam, foam) * 3.) + exp(-dot(a, a) * 40.) + exp(-dot(b, b) * 40.) + exp(-dot(c, c) * 40.);
        gl_FragColor = vec4(vLight * (vSplash > .5 ? crown : line), 0.);
      }`,
    // 알파에는 블룸이 쓰는 빛의 세기가 실려 있으므로 건드리지 않는다
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'rain';
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return {
    mesh,
    update(camera, velocity, height, rush) {
      uniforms.uRush.value = rush;
      mesh.visible = night.uRain.value > 0;
      uniforms.uEye.value.copy(camera.position);
      camera.getWorldDirection(uniforms.uLook.value);
      uniforms.uVelocity.value.set(velocity.x, velocity.y, velocity.z);
      uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / height;
    },
  };
}
