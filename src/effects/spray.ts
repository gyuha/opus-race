import * as THREE from 'three';
import type { VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { mood } from '../world/dusk';
import { lightByNight } from '../world/night';

const COUNT = 900;
const LIFE = 0.75;

/** 젖은 노면에서 뒷바퀴가 튀기는 물보라. 물방울의 위치는 차의 현재 상태와 시각만으로 정해져 화면이 재현된다. */
export function createSpray(): { mesh: THREE.InstancedMesh; update(car: VehicleState, time: number, camera: THREE.Camera): void } {
  const material = lightByNight(new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1 }), {
    key: 'spray',
    vertexHead: 'attribute float aAlpha;\nvarying float vAlpha;\nvarying vec2 vPuff;',
    vertexMain: 'vAlpha = aAlpha; vPuff = uv - .5;',
    fragmentHead: 'varying float vAlpha;\nvarying vec2 vPuff;',
    surface: 'nightNormal = vec3(0., 1., 0.); diffuseColor = vec4(vec3(.34, .36, .39), vAlpha * smoothstep(.5, .0, length(vPuff)) * smoothstep(.1, .9, noise(vPuff * 7. + vNightPosition.xz * 3.)));',
  });
  const geometry = new THREE.PlaneGeometry(1, 1);
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(COUNT), 1);
  geometry.setAttribute('aAlpha', alpha);
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
  mesh.name = 'spray';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  const random = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const p = new THREE.Vector3(), scale = new THREE.Vector3(), q = new THREE.Quaternion();
  const matrix = new THREE.Matrix4();
  return {
    mesh,
    update(car, time, camera) {
      const speed = Math.hypot(car.velocity.x, car.velocity.z);
      const strength = THREE.MathUtils.smoothstep(speed, 6, 32) + car.slip * 0.4;
      mesh.visible = strength > 0.02;
      if (!mesh.visible) return;
      const spec = VEHICLE_SPECS[car.model];
      q.copy(car.orientation);
      for (let i = 0; i < COUNT; i++) {
        const turn = time / LIFE + i / COUNT;
        const age = (turn % 1) * LIFE, wave = Math.floor(turn) % 64;
        const r = (k: number) => random(i + wave * COUNT, k);
        p.set((i % 2 ? 0.5 : -0.5) * spec.trackWidth + (r(1) - 0.5) * 0.3, 0.05, spec.wheelbase / 2 + 0.25).applyQuaternion(q);
        const drag = 1 - Math.exp(-age * 2.2);
        // 바퀴를 떠난 물방울은 차를 따라오다 공기에 붙들린다.
        const carried = 0.45 + r(2) * 0.35;
        p.x += car.position.x - car.velocity.x * (age - (drag / 2.2) * carried) + (r(3) - 0.5) * age * (1.2 + speed * 0.06);
        p.z += car.position.z - car.velocity.z * (age - (drag / 2.2) * carried) + (r(4) - 0.5) * age * (1.2 + speed * 0.06);
        p.y += car.position.y + (1 + r(5) * 2) * strength * age - 2.4 * age * age;
        const size = (0.1 + age * (1.6 + r(6) * 1.4)) * (0.6 + strength * 0.5);
        mesh.setMatrixAt(i, matrix.compose(p, camera.quaternion, scale.setScalar(size)));
        // 카메라 바로 앞을 지나는 물방울은 화면을 하얗게 덮으므로 거둔다.
        alpha.setX(i, (mood.dusk ? 0.075 : 0.048) * Math.min(strength, 1.2) * (1 - age / LIFE) * Math.min(1, age * 14) * THREE.MathUtils.smoothstep(p.distanceTo(camera.position), 1.5, 5));
      }
      mesh.instanceMatrix.needsUpdate = alpha.needsUpdate = true;
    },
  };
}
