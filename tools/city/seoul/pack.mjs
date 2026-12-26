// tools/city/pack.mjs와 같은 일을 서울 자료로 한다. 노란 차선과 잔디가 더 있다.
// 위치는 step(m) 간격의 정수로 양자화한다. 구역 원점이 정수라서 이웃 구역과 이음매가 벌어지지 않는다.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { MeshoptEncoder } from 'meshoptimizer';

const root = new URL('../../../', import.meta.url);
const source = new URL('.cache/seoul/work/pack/', root);
const target = new URL('public/data/gwanghwamun/city/', root);

const MATERIALS = {
  road: ['#3a3c40', 0.9], carriageway: ['#404246', 0.92], sidewalk: ['#77736c', 0.95], curb: ['#a09c94', 0.9],
  ground: ['#4a4a48', 1], lawn: ['#2c3a1c', 1], barrier: ['#c9c9c4', 0.8], marking: ['#e6e6e0', 0.8], marking_yellow: ['#e0b020', 0.8],
  building_wall: ['#8d8f94', 0.85], building_roof: ['#63656a', 0.95], bridge: ['#8a8c8e', 0.85], furniture: ['#7c8288', 0.6],
  far_wall: ['#7c7f86', 0.9], far_roof: ['#5a5c62', 0.95], far_ground: ['#444543', 1],
};
const linear = (hex) => [1, 3, 5].map((i) => {
  const c = parseInt(hex.slice(i, i + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

await MeshoptEncoder.ready;
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
let total = 0;
for (const file of readdirSync(source).filter((f) => f.endsWith('.json')).sort()) {
  const { origin, step, meshes } = JSON.parse(readFileSync(new URL(file, source)));
  const bin = readFileSync(new URL(file.replace('.json', '.bin'), source));
  const raw = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
  const doc = {
    asset: { version: '2.0', generator: 'opus-race tools/city' },
    extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [],
    buffers: [{ byteLength: 0 }, { byteLength: 0, extensions: { EXT_meshopt_compression: { fallback: true } } }],
  };
  const chunks = [];
  let length = 0;
  let fallback = 0;
  const view = (data, count, stride, mode, targetId) => {
    const packed = MeshoptEncoder.encodeGltfBuffer(data, count, stride, mode);
    doc.bufferViews.push({
      buffer: 1, byteOffset: fallback, byteLength: count * stride, target: targetId,
      ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}),
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: length, byteLength: packed.length, byteStride: stride, count, mode } },
    });
    const padded = new Uint8Array(Math.ceil(packed.length / 4) * 4);
    padded.set(packed);
    chunks.push(padded);
    length += padded.length;
    fallback += Math.ceil((count * stride) / 4) * 4;
    return doc.bufferViews.length - 1;
  };

  for (const mesh of meshes) {
    const n = mesh.vertices;
    const vertices = new Float32Array(raw, mesh.offset, n * 8);
    const featureOffset = mesh.offset + n * 32;
    const features = new Uint16Array(raw, featureOffset, n);
    const indexOffset = featureOffset + Math.ceil((n * 2) / 4) * 4;
    let indices = new Uint32Array(raw.slice(indexOffset, indexOffset + mesh.indices * 4));
    const [remap, used] = MeshoptEncoder.reorderMesh(indices, true, true);
    if (used !== n) throw new Error(`${file} ${mesh.name}: 쓰지 않는 정점 ${n - used}`);
    const position = new Int16Array(n * 4);
    const normal = new Int16Array(n * 4);
    const uv = new Float32Array(n * 2);
    const feature = new Uint16Array(n * 2);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      const o = remap[i];
      for (let k = 0; k < 3; k++) {
        const q = Math.round(vertices[i * 8 + k] / step);
        if (Math.abs(q) > 32767) throw new Error(`${file} ${mesh.name}: 양자화 범위 초과 ${vertices[i * 8 + k]}`);
        position[o * 4 + k] = q;
        min[k] = Math.min(min[k], q);
        max[k] = Math.max(max[k], q);
        normal[o * 4 + k] = Math.round(vertices[i * 8 + 3 + k] * 32767);
      }
      uv[o * 2] = Math.round(vertices[i * 8 + 6] * 64) / 64;
      uv[o * 2 + 1] = Math.round(vertices[i * 8 + 7] * 64) / 64;
      feature[o * 2] = features[i];
    }
    const accessor = (bufferView, componentType, type, count, extra = {}) => {
      doc.accessors.push({ bufferView, componentType, type, count, ...extra });
      return doc.accessors.length - 1;
    };
    const attributes = {
      POSITION: accessor(view(position, n, 8, 'ATTRIBUTES', 34962), 5122, 'VEC3', n, { min, max }),
      NORMAL: accessor(view(normal, n, 8, 'ATTRIBUTES', 34962), 5122, 'VEC3', n, { normalized: true }),
      TEXCOORD_0: accessor(view(uv, n, 8, 'ATTRIBUTES', 34962), 5126, 'VEC2', n),
    };
    if (mesh.wall) {
      const wall = new Uint16Array(raw, indexOffset + mesh.indices * 4, n * 4);
      const moved = new Uint16Array(n * 4);
      for (let i = 0; i < n; i++) moved.set(wall.subarray(i * 4, i * 4 + 4), remap[i] * 4);
      attributes._WALL = accessor(view(moved, n, 8, 'ATTRIBUTES', 34962), 5123, 'VEC4', n);
    }
    if (mesh.feature) attributes._FEATURE = accessor(view(feature, n, 4, 'ATTRIBUTES', 34962), 5123, 'SCALAR', n);
    const short = n < 65535;
    const packedIndices = short ? new Uint16Array(indices) : indices;
    const material = doc.materials.length;
    const [color, roughnessFactor] = MATERIALS[mesh.name];
    doc.materials.push({ name: mesh.name, pbrMetallicRoughness: { baseColorFactor: [...linear(color), 1], metallicFactor: 0, roughnessFactor } });
    doc.meshes.push({
      name: mesh.name,
      primitives: [{
        attributes, material,
        indices: accessor(view(packedIndices, indices.length, short ? 2 : 4, 'TRIANGLES', 34963), short ? 5123 : 5125, 'SCALAR', indices.length),
      }],
    });
    doc.nodes.push({ name: mesh.name, mesh: doc.meshes.length - 1, translation: origin, scale: [step, step, step] });
    doc.scenes[0].nodes.push(doc.nodes.length - 1);
  }
  doc.buffers[0].byteLength = length;
  doc.buffers[1].byteLength = fallback;
  let text = JSON.stringify(doc);
  text += ' '.repeat((4 - (Buffer.byteLength(text) % 4)) % 4);
  const json = Buffer.from(text);
  const header = Buffer.alloc(20);
  header.write('glTF', 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + length, 8);
  header.writeUInt32LE(json.length, 12);
  header.write('JSON', 16);
  const binary = Buffer.alloc(8);
  binary.writeUInt32LE(length, 0);
  binary.write('BIN\0', 4);
  const glb = Buffer.concat([header, json, binary, ...chunks]);
  writeFileSync(new URL(file.replace('.json', '.glb'), target), glb);
  total += glb.length;
}
console.log(`GLB 합계 ${(total / 1e6).toFixed(2)}MB`);
