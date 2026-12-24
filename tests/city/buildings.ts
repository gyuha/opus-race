/** C3-2. 도로변 50m 건물을 PLATEAU 원본 타일의 gml_id와 위치로 대조한다. 실패하면 종료 코드 1. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import draco3d from 'draco3d';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { CourseData } from '../../src/core/course.ts';
import { FAULT, RESULTS, ROOT, json, nearest, osmWays, projection } from './geo.ts';

const NEAR = 50;
/** 원본과 게임 지오메트리의 외곽 상자가 이 거리(m) 안에서 일치해야 한다. */
const TOLERANCE = 1.5;
const TILES = join(ROOT, '.cache/city/tiles');

const course = json<CourseData>('public/data/course.json');
const p = projection();
const centerline: [number, number][] = [...course.centerline, course.centerline[0]].map((c) => [c.x, c.z]);

// 코스 50m 근처를 빠르게 거르는 10m 격자.
const corridor = new Set<string>();
for (const [x, z] of centerline) {
  for (let i = Math.floor((x - NEAR) / 10); i <= Math.floor((x + NEAR) / 10); i++) {
    for (let j = Math.floor((z - NEAR) / 10); j <= Math.floor((z + NEAR) / 10); j++) corridor.add(`${i},${j}`);
  }
}

interface Box { min: number[]; max: number[]; near: boolean }
const box = (): Box => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], near: false });
function grow(b: Box, x: number, y: number, z: number): void {
  [x, y, z].forEach((v, k) => {
    b.min[k] = Math.min(b.min[k], v);
    b.max[k] = Math.max(b.max[k], v);
  });
  if (!b.near && corridor.has(`${Math.floor(x / 10)},${Math.floor(z / 10)}`)) b.near = nearest(centerline, x, z).distance <= NEAR;
}
/** 긴 벽이 꼭짓점 사이로 도로를 스쳐도 잡도록 삼각형 변을 5m 간격으로 넣는다. */
function growTriangle(b: Box, t: number[][]): void {
  for (let e = 0; e < 3; e++) {
    const a = t[e];
    const c = t[(e + 1) % 3];
    const n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[2] - a[2]) / 5));
    for (let i = 0; i < n; i++) grow(b, a[0] + ((c[0] - a[0]) * i) / n, a[1] + ((c[1] - a[1]) * i) / n, a[2] + ((c[2] - a[2]) * i) / n);
  }
}

/** ECEF → 게임 좌표. */
function toGame(x: number, y: number, z: number): number[] {
  const a = 6378137;
  const f = 1 / 298.257223563;
  const e2 = f * (2 - f);
  const r = Math.hypot(x, y);
  let lat = Math.atan2(z, r * (1 - e2));
  let h = 0;
  for (let i = 0; i < 4; i++) {
    const n = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
    h = r / Math.cos(lat) - n;
    lat = Math.atan2(z, r * (1 - (e2 * n) / (n + h)));
  }
  const deg = 180 / Math.PI;
  return [(Math.atan2(y, x) * deg - p.originLon) * p.metersPerLon, h - p.geoidHeight - p.originElevation, -(lat * deg - p.originLat) * p.metersPerLat];
}

const draco = await draco3d.createDecoderModule({});
const decoder = new draco.Decoder();

/** b3dm 원본 타일 하나의 건물별 외곽 상자를 out에 더한다. */
function readTile(file: string, out: Map<string, Box>): void {
  const data = readFileSync(file);
  if (data.toString('latin1', 0, 4) !== 'b3dm') throw new Error(`b3dm이 아닙니다: ${file}`);
  const [fj, fb, bj, bb] = [12, 16, 20, 24].map((o) => data.readUInt32LE(o));
  const feature = JSON.parse(data.toString('utf8', 28, 28 + fj)) as { RTC_CENTER?: number[] };
  const ids = (JSON.parse(data.toString('utf8', 28 + fj + fb, 28 + fj + fb + bj)) as { gml_id: string[] }).gml_id;
  const glb = data.subarray(28 + fj + fb + bj + bb);
  const length = glb.readUInt32LE(12);
  const doc = JSON.parse(glb.toString('utf8', 20, 20 + length));
  const binary = glb.subarray(28 + length);
  const gltfRtc: number[] = doc.extensions?.CESIUM_RTC?.center ?? [0, 0, 0];
  const rtc = [0, 1, 2].map((k) => (feature.RTC_CENTER?.[k] ?? 0) + gltfRtc[k]);

  for (const node of doc.nodes) {
    if (node.matrix || node.rotation || node.scale) throw new Error(`처리하지 않는 노드 변환: ${file}`);
    const shift: number[] = node.translation ?? [0, 0, 0];
    for (const primitive of node.mesh === undefined ? [] : doc.meshes[node.mesh].primitives) {
      const ext = primitive.extensions.KHR_draco_mesh_compression;
      const view = doc.bufferViews[ext.bufferView];
      const bytes = new Int8Array(binary.buffer, binary.byteOffset + (view.byteOffset ?? 0), view.byteLength);
      const buffer = new draco.DecoderBuffer();
      buffer.Init(bytes, bytes.length);
      const mesh = new draco.Mesh();
      if (!decoder.DecodeBufferToMesh(buffer, mesh).ok()) throw new Error(`Draco 해제 실패: ${file}`);
      const read = (name: string) => {
        const values = new draco.DracoFloat32Array();
        decoder.GetAttributeFloatForAllPoints(mesh, decoder.GetAttributeByUniqueId(mesh, ext.attributes[name]), values);
        const array = Array.from({ length: values.size() }, (_, i) => values.GetValue(i));
        draco.destroy(values);
        return array;
      };
      const position = read('POSITION');
      const batch = read('_BATCHID');
      const vertex = (i: number) => {
        const [x, y, z] = [0, 1, 2].map((k) => position[i * 3 + k] + shift[k]);
        // glTF의 +Y 위를 3D Tiles의 +Z 위로 돌린 뒤 중심을 더한다.
        return toGame(x + rtc[0], -z + rtc[1], y + rtc[2]);
      };
      const cache = new Map<number, number[]>();
      const at = (i: number) => cache.get(i) ?? cache.set(i, vertex(i)).get(i)!;
      const face = new draco.DracoInt32Array();
      for (let f = 0; f < mesh.num_faces(); f++) {
        decoder.GetFaceFromMesh(mesh, f, face);
        const corners = [face.GetValue(0), face.GetValue(1), face.GetValue(2)];
        const id = ids[Math.round(batch[corners[0]])];
        let target = out.get(id);
        if (!target) out.set(id, (target = box()));
        growTriangle(target, corners.map(at));
      }
      for (const object of [face, mesh, buffer]) draco.destroy(object);
    }
  }
}

const original = { lod1: new Map<string, Box>(), lod2: new Map<string, Box>() };
let tiles = 0;
for (const dir of readdirSync(TILES)) {
  const lod = /_bldg_(lod[12])$/.exec(dir)?.[1] as 'lod1' | 'lod2' | undefined;
  if (!lod) continue;
  for (const file of readdirSync(join(TILES, dir))) {
    if (!file.endsWith('.b3dm')) continue;
    readTile(join(TILES, dir, file), original[lod]);
    tiles++;
  }
}

// 게임이 배포하는 건물: GLB의 지물별 외곽 상자와 buildings*.json의 gml_id.
const ids = json<{ tiles: Record<string, [string][]> }>('public/data/buildings.json').tiles;
const farIds = json<Record<string, string[]>>('public/data/buildings_far.json');
const city = json<{ tiles: { file: string }[] }>('public/data/city.json');
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const shipped = new Map<string, Box & { id: string; far: boolean }>();
for (const { file } of city.tiles) {
  const bytes = readFileSync(join(ROOT, 'public/data/city', file));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  scene.updateMatrixWorld(true);
  const name = file.replace('.glb', '');
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const surface = (object.material as THREE.Material).name;
    if (!/^(building|far)_(wall|roof)$/.test(surface)) return;
    const far = surface.startsWith('far');
    const position = object.geometry.getAttribute('position');
    const feature = object.geometry.getAttribute('_feature');
    const index = object.geometry.index!;
    const v = new THREE.Vector3();
    for (let t = 0; t < index.count; t += 3) {
      const f = feature.getX(index.getX(t));
      const key = `${name}#${f}`;
      let entry = shipped.get(key);
      if (!entry) {
        const id = (far ? farIds[name]?.[f] : ids[name]?.[f]?.[0]) ?? `(id 없음) ${key}`;
        shipped.set(key, (entry = { ...box(), id, far }));
      }
      growTriangle(entry, [0, 1, 2].map((k) => v.fromBufferAttribute(position, index.getX(t + k)).applyMatrix4(object.matrixWorld).toArray()));
    }
  });
}

const near = [...shipped.values()].filter((b) => b.near);
if (FAULT === 'city-moved') {
  for (const k of [0, 2]) { near[0].min[k] += 5; near[0].max[k] += 5; }
  near[1].id = 'bldg_00000000-fault';
}

/** 외곽 상자의 좌우·앞뒤·꼭대기 차이 중 가장 큰 값. 바닥은 게임이 땅속까지 늘이므로 보지 않는다. */
const difference = (a: Box, b: Box) => Math.max(...[[a.min[0], b.min[0]], [a.max[0], b.max[0]], [a.min[2], b.min[2]], [a.max[2], b.max[2]], [a.max[1], b.max[1]]].map(([u, w]) => Math.abs(u - w)));

const osm = osmWays();
const exceptions: object[] = [];
const unknown: object[] = [];
const moved: object[] = [];
let matched = 0;
const where = (b: Box) => ({ x: +((b.min[0] + b.max[0]) / 2).toFixed(1), z: +((b.min[2] + b.max[2]) / 2).toFixed(1) });
for (const b of near) {
  if (b.id.startsWith('osm_way_')) {
    const way = osm.find((w) => `osm_way_${w.id}` === b.id);
    const footprint = way && box();
    way?.points.forEach(([x, z]) => grow(footprint!, x, b.max[1], z));
    const name = way?.tags.name ?? '';
    // 알려진 예외는 OSM 윤곽과 일치하는 하라카도 1동뿐이다.
    if (/ハラカド|Harakado/i.test(`${name} ${way?.tags.alt_name} ${way?.tags['alt_name:en']}`) && difference(b, footprint!) <= TOLERANCE) exceptions.push({ id: b.id, name, ...where(b) });
    else unknown.push({ id: b.id, name, ...where(b) });
    continue;
  }
  const source = (b.far ? original.lod1 : original.lod2).get(b.id) ?? original.lod1.get(b.id) ?? original.lod2.get(b.id);
  if (!source) unknown.push({ id: b.id, ...where(b) });
  else if (difference(b, source) > TOLERANCE) moved.push({ id: b.id, meters: +difference(b, source).toFixed(2), ...where(b) });
  else matched++;
}

const shippedIds = new Set([...shipped.values()].map((b) => b.id));
const originals = new Map([...original.lod1, ...original.lod2]);
const missing = [...originals].filter(([id, b]) => b.near && !shippedIds.has(id)).map(([id, b]) => ({ id, height: +(b.max[1] - b.min[1]).toFixed(1), ...where(b) }));

const ok = unknown.length === 0 && moved.length === 0 && exceptions.length <= 1 && matched >= 100;
writeFileSync(join(RESULTS, 'city-buildings.json'), JSON.stringify({ ok, fault: FAULT || null, tiles, near: near.length, matched, exceptions, unknown, moved, missing }, null, 2));
console.log(`[건물] ${ok ? '통과' : '실패'}: 원본 타일 ${tiles}개, 50m 안 게임 건물 ${near.length}동 중 일치 ${matched}, 원본에 없음 ${unknown.length}, 위치 불일치 ${moved.length}, OSM 예외 ${exceptions.length}`);
for (const item of [...unknown, ...moved].slice(0, 8)) console.log(`[건물]   ${JSON.stringify(item)}`);
console.log(`[건물] 참고: 원본에는 50m 안에 있는데 게임에 없는 건물 ${missing.length}동 (판정에 넣지 않음)`);
if (!ok) process.exitCode = 1;
