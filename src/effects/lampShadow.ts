import * as THREE from 'three';

/** 그림자를 만드는 등의 수. 플레이어에게 가장 가까운 등들이다. */
const LAMPS = 2;
/** 등 하나가 쓰는 깊이 그림의 한 변. */
const SIZE = 512;
/** 플레이어 둘레로 그림자를 만드는 범위의 반지름(m). */
const REACH = 7.5;
const NEAR = 1;
const FAR = 45;

const uniforms = {
  uLampDepth: { value: null as THREE.Texture | null },
  /** 월드 → 등마다의 깊이 그림 좌표. */
  uLampMatrix: { value: Array.from({ length: LAMPS }, () => new THREE.Matrix4()) },
  /** 등마다의 짙기와, 1m 거리에서 1m가 차지하는 그림 좌표의 폭. */
  uLampWeight: { value: Array.from({ length: LAMPS }, () => new THREE.Vector2()) },
};
export const lampShadowUniforms = uniforms;

/**
 * PCSS: 가리는 것까지의 거리로 반그림자의 폭을 정한다. 타이어 곁은 또렷하고 지붕의 그림자는 풀린다.
 * 가리는 것이 없으면(화면의 대부분) 다섯 번만 읽고 끝난다.
 */
export const LAMP_SHADOW_GLSL = /* glsl */ `
uniform highp sampler2D uLampDepth;
uniform mat4 uLampMatrix[${LAMPS}];
uniform vec2 uLampWeight[${LAMPS}];
float lampMetres(float z) { return ${(NEAR * FAR).toFixed(1)} / (${FAR.toFixed(1)} - z * ${(FAR - NEAR).toFixed(1)}); }
/** 등불이 가려진 비율 0~1. */
float lampShadow(vec3 p) {
  float dark = 0., turn = hash12(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < ${LAMPS}; i++) {
    if (uLampWeight[i].x <= 0.) continue;
    vec4 q = uLampMatrix[i] * vec4(p, 1.);
    if (q.w < ${NEAR.toFixed(1)} || q.w > ${(FAR - 1).toFixed(1)}) continue;
    vec2 uv = q.xy / q.w, rim = abs(uv - .5);
    float edge = smoothstep(.5, .42, max(rim.x, rim.y));
    if (edge <= 0.) continue;
    // 등갓의 폭은 0.9m로 본다. 깊이 그림에서 차지하는 폭은 거리에 반비례한다
    float here = q.w, bias = .05 + here * .004, found = 0., sum = 0.;
    float spread = uLampWeight[i].y, search = .30 * spread / here;
    for (int k = 0; k < 5; k++) {
      float a = turn + float(k) * 2.4, r = sqrt((float(k) + .5) / 5.) * search;
      float z = lampMetres(textureLod(uLampDepth, vec2((clamp(uv.x + cos(a) * r, .002, .998) + float(i)) / ${LAMPS.toFixed(1)}, uv.y + sin(a) * r), 0.).r);
      if (z < here - bias) { sum += z; found++; }
    }
    if (found < .5) continue;
    float blocker = sum / found, soft = max((here - blocker) / blocker * .45, .035) * spread / here, lit = 0.;
    for (int k = 0; k < 8; k++) {
      float a = turn + float(k) * 2.4, r = sqrt((float(k) + .5) / 8.) * soft;
      lit += step(here - bias, lampMetres(textureLod(uLampDepth, vec2((clamp(uv.x + cos(a) * r, .002, .998) + float(i)) / ${LAMPS.toFixed(1)}, uv.y + sin(a) * r), 0.).r));
    }
    dark += (1. - lit / 8.) * uLampWeight[i].x * edge;
  }
  return min(dark, .8);
}
`;

/**
 * 가로등이 만드는 차의 그림자. 달리면 그림자가 차 앞뒤로 돌며 등에서 등으로 넘어간다. 움직이지 않는 것의 그늘은 조명 지도에 구워져 있으므로 차만 그린다.
 * three의 SpotLight 그림자는 모든 표준 재질의 셰이더에 등을 더해 건물까지 느려지므로, 깊이 그림을 따로 그려 노면만 읽는다.
 */
export class LampShadow {
  private readonly target = new THREE.WebGLRenderTarget(SIZE * LAMPS, SIZE, { depthTexture: new THREE.DepthTexture(SIZE * LAMPS, SIZE, THREE.UnsignedIntType) });
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 1, NEAR, FAR);
  private readonly material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  private readonly cars: { car: THREE.LOD; from: THREE.Object3D[]; copies: THREE.Mesh[] }[] = [];

  constructor() {
    this.scene.matrixWorldAutoUpdate = false;
    uniforms.uLampDepth.value = this.target.depthTexture;
  }

  /** 차의 가장 가벼운 모델을 그림자용으로 쓴다. */
  add(car: THREE.LOD): void {
    const from: THREE.Object3D[] = [], copies: THREE.Mesh[] = [];
    car.levels.at(-1)!.object.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const copy = new THREE.Mesh(node.geometry, this.material);
      copy.frustumCulled = false;
      from.push(node);
      copies.push(copy);
    });
    this.scene.add(...copies);
    this.cars.push({ car, from, copies });
  }

  /** near는 가까운 순서의 등이다. */
  render(renderer: THREE.WebGLRenderer, near: readonly THREE.Vector3[], player: { x: number; y: number; z: number }): void {
    const { camera, target } = this;
    for (const { car, from, copies } of this.cars) {
      const shown = car.parent !== null && Math.hypot(car.position.x - player.x, car.position.z - player.z) < REACH + 2;
      if (shown) car.updateMatrixWorld();
      copies.forEach((copy, i) => {
        copy.visible = shown;
        if (shown) copy.matrixWorld.copy(from[i].matrixWorld);
      });
    }
    const far = (lamp: THREE.Vector3) => Math.hypot(lamp.x - player.x, lamp.z - player.z);
    // 다음으로 가까운 등과 거리가 같아질 때 0이 되게 하여, 그림자를 만드는 등이 바뀌어도 튀지 않는다
    const next = near[LAMPS] ? far(near[LAMPS]) : 40;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.autoClear = false;
    for (let i = 0; i < LAMPS; i++) {
      const lamp = near[i];
      uniforms.uLampWeight.value[i].x = 0;
      if (!lamp) continue;
      const d = far(lamp), away = Math.hypot(d, lamp.y - player.y);
      camera.fov = 2 * THREE.MathUtils.radToDeg(Math.asin(Math.min(REACH / away, 0.8)));
      camera.position.copy(lamp);
      camera.lookAt(player.x, player.y, player.z);
      camera.updateProjectionMatrix();
      uniforms.uLampWeight.value[i].set((0.72 * THREE.MathUtils.smoothstep(next - d, 0, 9)) / (1 + (d / 16) ** 3) - 0.05, camera.projectionMatrix.elements[0] / 2);
      camera.updateMatrixWorld();
      target.viewport.set(i * SIZE, 0, SIZE, SIZE);
      renderer.setRenderTarget(target);
      renderer.render(this.scene, camera);
      uniforms.uLampMatrix.value[i].set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    }
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.target.dispose();
    this.material.dispose();
  }
}
