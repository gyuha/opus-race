import * as THREE from 'three';
import { REFLECTED } from './night';

/** JR 고가의 두 선로(OSM). [x, z]. 고가 상판의 높이는 도로 위에서 재었다. */
const TRACKS: [number, number][][] = [
  [[70, -281], [65, -194], [56, -73], [53, -40], [52, -13], [54, 18], [60, 80], [70, 150], [84, 230]],
  [[106, 156], [86, 108], [72, 59], [64, 18], [61, -14], [62, -40], [64, -73], [73, -194], [78, -281]],
];
const DECK = 7.35;
const CARS = 11;
const CAR_LENGTH = 20;

/** 녹색 띠 통근 열차 두 편성이 번갈아 고가를 지나간다. 위치는 게임 시간만으로 정해진다. */
export function createTrains(geometry: THREE.BufferGeometry, material: THREE.Material): { mesh: THREE.InstancedMesh; update(time: number): void } {
  const mesh = new THREE.InstancedMesh(geometry, material, CARS * TRACKS.length);
  mesh.name = 'trains';
  mesh.frustumCulled = false;
  mesh.layers.enable(REFLECTED);
  const curves = TRACKS.map((points) => new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, DECK, z))));
  const lengths = curves.map((curve) => curve.getLength());
  const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const matrix = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    mesh,
    update(time) {
      curves.forEach((curve, k) => {
        const period = 34, run = lengths[k] + CARS * CAR_LENGTH;
        // 평균 시속 50km. 두 편성이 어긋나게 지나간다.
        const head = (((time + 14 + k * 21) % period) / period) * 14 * period - (14 * period - run) * 0.3;
        for (let i = 0; i < CARS; i++) {
          const front = (head - i * CAR_LENGTH) / lengths[k], back = (head - (i + 0.98) * CAR_LENGTH) / lengths[k];
          if (back <= 0 || front >= 1) {
            mesh.setMatrixAt(k * CARS + i, hidden);
            continue;
          }
          curve.getPointAt(front, a);
          curve.getPointAt(back, b);
          matrix.lookAt(a, b, up).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
          mesh.setMatrixAt(k * CARS + i, matrix);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
