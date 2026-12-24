// 도시 데이터 확인용 화면(낮 조명). 주소: /tools/city/index.html?view=aerial | ?s=코스거리 | ?eye=x,y,z&target=x,y,z
import * as THREE from 'three';
import { Track } from '../../src/physics/track';
import { loadCity, loadCourse } from '../../src/world/city';

const query = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>('#view')!, antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9bccd');
scene.add(new THREE.HemisphereLight('#e6efff', '#8f897c', 2.6));
const sun = new THREE.DirectionalLight('#fff1dc', 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.3;
scene.add(sun, sun.target);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 6000);

const [course, city] = await Promise.all([loadCourse(), loadCity()]);
const track = new Track(course);
city.root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
scene.add(city.root);

function look(eye: THREE.Vector3, target: THREE.Vector3, range: number): void {
  camera.position.copy(eye);
  camera.lookAt(target);
  sun.target.position.copy(target);
  sun.position.copy(target).add(new THREE.Vector3(-0.45, 0.9, 0.55).multiplyScalar(range * 2));
  Object.assign(sun.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 1, far: range * 4 });
  sun.shadow.camera.updateProjectionMatrix();
  renderer.info.reset();
  renderer.render(scene, camera);
  for (const mark of city.index.landmarks) {
    const at = new THREE.Vector3(mark.x, mark.top, mark.z).project(camera);
    if (at.z > 1 || Math.abs(at.x) > 1 || Math.abs(at.y) > 1.6) continue;
    const label = document.body.appendChild(document.createElement('div'));
    label.className = 'mark';
    label.textContent = `▼ ${mark.nameKo}`;
    label.style.left = `${((at.x + 1) / 2) * innerWidth}px`;
    label.style.top = `${Math.max(20, ((1 - at.y) / 2) * innerHeight - 16)}px`;
  }
  const { calls, triangles } = renderer.info.render;
  document.querySelector('#info')!.textContent = `${query} | draw ${calls} tri ${triangles}`;
}
const point = (text: string) => new THREE.Vector3(...(text.split(',').map(Number) as [number, number, number]));

if (query.get('view') === 'aerial') {
  look(new THREE.Vector3(150, 900, 620), new THREE.Vector3(480, 0, -400), 900);
} else if (query.has('eye')) {
  look(point(query.get('eye')!), point(query.get('target')!), 250);
} else {
  const s = Number(query.get('s') ?? 0);
  const a = track.pointAt(s);
  const b = track.pointAt(s + 30);
  look(new THREE.Vector3(a.x, a.y + 1.6, a.z), new THREE.Vector3(b.x, b.y + 2.6, b.z), 250);
}
document.title = 'ready';
