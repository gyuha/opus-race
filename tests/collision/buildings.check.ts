/**
 * 배포하는 도시 GLB의 건물 삼각형이 노면 위 5m 안을 침범하는지 센다. 교량(bridge)은 따로 알리기만 한다.
 * 광화문은 건물 덩어리와 따로 만든 랜드마크 모형(landmarks.glb)도 본다.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { expect, test } from 'vitest';
import { COURSE_IDS, coursePath, type CourseData } from '../../src/core/course';
import { Track } from '../../src/physics/track';
import { roadArea } from './road';

const CLEARANCE = 5;
/** 삼각형 위의 검사점 간격(m). */
const STEP = 0.4;
/** 경계선에서 이만큼 안쪽까지 들어와야 침범으로 센다. */
const EDGE = 0.1;
const BUILDINGS = ['building_wall', 'building_roof', 'far_wall', 'far_roof'];

test.each(COURSE_IDS)('%s: 노면 위 5m를 침범한 건물 0건', async (courseId) => {
  const json = <T>(file: string) => JSON.parse(readFileSync(`public/${coursePath(courseId, file)}`, 'utf8')) as T;
  const course = json<CourseData>('course.json');
  const city = json<{ tiles: { file: string; center: [number, number]; size: number }[] }>('city.json');
  const ids = json<{ tiles: Record<string, unknown[][]> }>('buildings.json').tiles;
  const farIds = json<Record<string, string[]>>('buildings_far.json');
  const track = new Track(course);
  const road = roadArea(course);

  // 코스 근처인지 거르는 10m 격자. 칸마다 가장 가까운 중심선 지점의 s를 둔다.
  const near = new Map<string, { s: number; distance: number }>();
  for (const p of course.centerline) {
    for (let i = Math.floor(p.x / 10) - 3; i <= Math.floor(p.x / 10) + 3; i++) {
      for (let j = Math.floor(p.z / 10) - 3; j <= Math.floor(p.z / 10) + 3; j++) {
        const distance = Math.hypot(i * 10 + 5 - p.x, j * 10 + 5 - p.z);
        const key = `${i},${j}`;
        if (distance < (near.get(key)?.distance ?? Infinity)) near.set(key, { s: p.s, distance });
      }
    }
  }

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const found = new Map<string, { surface: string; tile: string; points: number; s: number; lowest: number; x: number; z: number }>();
  const inspect = (surface: string, tile: string, id: string, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
    const n = Math.max(1, Math.ceil(longest / STEP));
    const p = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n - i; j++) {
        p.copy(a).multiplyScalar(i / n).addScaledVector(b, j / n).addScaledVector(c, (n - i - j) / n);
        const cell = near.get(`${Math.floor(p.x / 10)},${Math.floor(p.z / 10)}`);
        if (!cell || !road.contains(p.x, p.z) || road.edgeDistance(p.x, p.z) < EDGE) continue;
        const s = track.project(p.x, p.z, cell.s);
        const height = p.y - track.pointAt(s).y;
        if (height < 0.05 || height > CLEARANCE) continue;
        const entry = found.get(id) ?? { surface, tile, points: 0, s, lowest: height, x: p.x, z: p.z };
        entry.points++;
        entry.lowest = Math.min(entry.lowest, height);
        found.set(id, entry);
      }
    }
  };

  let triangles = 0;
  for (const tile of city.tiles) {
    const bytes = readFileSync(`public/${coursePath(courseId, `city/${tile.file}`)}`);
    const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
    scene.updateMatrixWorld(true);
    const name = tile.file.replace('.glb', '');
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const surface = (object.material as THREE.Material).name;
      if (!BUILDINGS.includes(surface) && surface !== 'bridge') return;
      const position = object.geometry.getAttribute('position');
      const feature = object.geometry.getAttribute('_feature');
      const index = object.geometry.index!;
      const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      for (let t = 0; t < index.count; t += 3) {
        v.forEach((point, k) => point.fromBufferAttribute(position, index.getX(t + k)).applyMatrix4(object.matrixWorld));
        if (BUILDINGS.includes(surface)) triangles++;
        const f = feature ? feature.getX(index.getX(t)) : -1;
        // 교량의 지물 번호는 건물 목록이 아니므로 gml_id를 붙이지 않는다.
        const building = BUILDINGS.includes(surface) ? (ids[name]?.[f]?.[0] ?? farIds[name]?.[f]) : undefined;
        const id = String(building ?? `${name}:${surface}#${f}`);
        inspect(surface, name, id, v[0], v[1], v[2]);
      }
    });
  }

  let landmarks = 0;
  if (courseId === 'gwanghwamun') {
    const bytes = readFileSync(`public/${coursePath(courseId, 'landmarks.glb')}`);
    const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      landmarks++;
      const position = object.geometry.getAttribute('position');
      const index = object.geometry.index!;
      const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      for (let t = 0; t < index.count; t += 3) {
        v.forEach((point, k) => point.fromBufferAttribute(position, index.getX(t + k)).applyMatrix4(object.matrixWorld));
        inspect('landmark', 'landmarks', `landmark:${object.name}`, v[0], v[1], v[2]);
      }
    });
    expect(landmarks, '읽은 랜드마크 모형').toBeGreaterThan(10);
  }

  // 고장 주입: 출발선 위 2m에 건물 벽 하나를 세운다.
  if (process.env.QA_FAULT === 'building') {
    const p = track.pointAt(20);
    inspect('building_wall', 'fault', 'QA_FAULT', new THREE.Vector3(p.x - 2, p.y + 1, p.z), new THREE.Vector3(p.x + 2, p.y + 1, p.z), new THREE.Vector3(p.x, p.y + 3, p.z));
  }

  const all = [...found].map(([id, v]) => ({ id, ...v, lowest: +v.lowest.toFixed(2), s: +v.s.toFixed(0), x: +v.x.toFixed(1), z: +v.z.toFixed(1) }));
  const buildings = all.filter((f) => f.surface !== 'bridge');
  const bridges = all.filter((f) => f.surface === 'bridge');
  mkdirSync('tests/results', { recursive: true });
  writeFileSync(`tests/results/collision-buildings-${courseId}.json`, JSON.stringify({ fault: process.env.QA_FAULT ?? null, triangles, landmarks, buildings, bridges }, null, 2));
  console.log(`${courseId}: 건물 삼각형 ${triangles}, 랜드마크 모형 ${landmarks}, 침범 건물 ${buildings.length}, (참고) 5m 아래 교량 지물 ${bridges.length}`);
  expect(triangles, '읽은 건물 삼각형').toBeGreaterThan(1000);
  expect(buildings.map((b) => `${b.id} s=${b.s} 높이 ${b.lowest}m`)).toEqual([]);
});
