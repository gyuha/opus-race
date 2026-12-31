/**
 * 차량 미리보기: npm run dev 후 /tools/vehicles/index.html. 네 차종을 가까이 하나씩, 멀리 두 대를 더 세운다.
 *   ?car=kona  그 차종만 메뉴의 여섯 색으로 나란히 세운다
 *     &view=chase|line|front|rear|row|rowrear|wheel|far  카메라  &brake=1 제동등  &head=0 전조등 끔  &steer=0.5 조향(rad)  &spin=1 바퀴 회전
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { quatFromYaw } from '../../src/core/conventions';
import type { VehicleModelId } from '../../src/core/vehicle';
import { PLAYER_COLORS } from '../../src/ui/colors';
import { VehicleModel } from '../../src/vehicles/vehicleModel';

const q = new URLSearchParams(location.search);
const VIEWS: Record<string, [number[], number[]]> = {
  chase: [[0, 2.4, 7], [0, 0.9, 0]],
  line: [[-8, 5, 14], [2, 0.5, -4]],
  front: [[-4.5, 1.6, -6.5], [0.5, 0.6, 0]],
  rear: [[3.2, 1.8, 6.5], [0, 0.7, 0]],
  row: [[-9, 3.2, -10], [0, 0.4, 0]],
  rowrear: [[8, 3.2, 10], [0, 0.4, 0]],
  wheel: [[-3.2, 0.7, -2.4], [-0.8, 0.4, -1.4]],
  far: [[0, 3, 75], [0, 0.5, 0]],
};

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a0e18');

// 야간 거리의 반사를 흉내 낸 환경맵: 어두운 하늘과 네온 띠
const street = new THREE.Scene();
street.background = new THREE.Color('#0c1322');
const strip = (color: string, power: number, pos: [number, number, number], size: [number, number, number]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
  m.position.set(...pos);
  street.add(m);
};
strip('#ffd9a8', 14, [-4, 9, 0], [0.6, 0.2, 30]);
strip('#ffd9a8', 14, [4, 9, 0], [0.6, 0.2, 30]);
strip('#ff3d7f', 5, [-14, 4, -6], [0.3, 4, 6]);
strip('#39b7ff', 5, [14, 5, 4], [0.3, 5, 8]);
strip('#ffffff', 5, [-14, 3, 8], [0.3, 3, 5]);
strip('#ffffff', 4, [4, 4, 16], [8, 3, 0.3]);
strip('#8a5bff', 5, [0, 5, -16], [9, 3, 0.3]);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(street, 0.02).texture;

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.75 }),
);
const lamp = new THREE.DirectionalLight('#ffe2bd', 1.6);
lamp.position.set(6, 12, 8);
scene.add(road, lamp);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
const controls = new OrbitControls(camera, renderer.domElement);
const view = VIEWS[q.get('view') ?? 'line'];
camera.position.fromArray(view[0]);
controls.target.fromArray(view[1]);
controls.update();

const resize = () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
};
addEventListener('resize', resize);
resize();

const only = q.get('car') as VehicleModelId | null;
const CARS: [VehicleModelId, string, number, number][] = only
  ? PLAYER_COLORS.map(([color], i) => [only, color, (i - 2.5) * 2.6, 0])
  : [
      ['ioniq5n', '#c8ccd0', 0, 0],
      ['creta', '#f26a1b', 3.2, -1],
      ['elantran', '#6e1423', -3.2, -1],
      ['kona', '#a8d62a', 6.4, -2],
      ['elantran', '#19c2c9', 0, -28],
      ['ioniq5n', '#ee4f8f', -3.2, -70],
    ];
const cars = await Promise.all(CARS.map(([model, color]) => VehicleModel.load(model, color)));
cars.forEach((car) => {
  car.setHeadlights(q.get('head') !== '0');
  scene.add(car.object);
});

const info = document.querySelector('#info')!;
renderer.setAnimationLoop((now) => {
  const spin = q.get('spin') ? now / 300 : 0;
  cars.forEach((car, i) =>
    car.update({
      position: { x: CARS[i][2], y: 0, z: CARS[i][3] },
      orientation: quatFromYaw(0),
      steerAngle: Number(q.get('steer') ?? 0),
      wheelSpin: [spin, spin, spin, spin],
      brake: Number(q.get('brake') ?? 0),
      accelForward: 0,
      accelLeft: 0,
    }),
  );
  renderer.render(scene, camera);
  const { calls, triangles } = renderer.info.render;
  info.textContent =
    cars.map((car, i) => `${CARS[i][0].padEnd(8)} ${CARS[i][1]} ${car.object.position.distanceTo(camera.position).toFixed(1).padStart(5)}m LOD${car.object.getCurrentLevel()}`).join('\n') +
    `\n드로우콜 ${calls}  삼각형 ${triangles.toLocaleString()}`;
});
