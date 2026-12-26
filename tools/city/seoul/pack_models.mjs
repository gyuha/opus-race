// landmarks.py가 만든 모형을 public/data/gwanghwamun/landmarks.glb 하나로 묶는다.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { MeshoptEncoder } from 'meshoptimizer';

const root = new URL('../../../', import.meta.url);
const source = new URL('.cache/seoul/work/models/', root);
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const VIEWS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

await MeshoptEncoder.ready;
const used = ['KHR_mesh_quantization', 'EXT_meshopt_compression'];
const doc = {
  asset: { version: '2.0', generator: 'opus-race tools/city/seoul' }, extensionsUsed: used, extensionsRequired: used, scene: 0, scenes: [{ nodes: [] }],
  nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [{ byteLength: 0 }, { byteLength: 0, extensions: { EXT_meshopt_compression: { fallback: true } } }],
};
const chunks = [];
let length = 0, fallback = 0;
function accessor(data, componentType, type, count, stride, extra = {}) {
  const mode = type === 'SCALAR' ? 'TRIANGLES' : 'ATTRIBUTES';
  const packed = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), count, stride, mode, 1);
  doc.bufferViews.push({
    buffer: 1, byteOffset: fallback, byteLength: count * stride, target: mode === 'ATTRIBUTES' ? 34962 : 34963, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}),
    extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: length, byteLength: packed.length, byteStride: stride, count, mode } },
  });
  const padded = new Uint8Array(Math.ceil(packed.length / 4) * 4);
  padded.set(packed);
  chunks.push(padded);
  length += padded.length;
  fallback += Math.ceil((count * stride) / 4) * 4;
  doc.accessors.push({ bufferView: doc.bufferViews.length - 1, componentType, type, count, ...extra });
  return doc.accessors.length - 1;
}
for (const file of readdirSync(source).filter((f) => f.endsWith('.json')).sort()) {
  const { name, origin, step, vertices: n, indices: count, lamps } = JSON.parse(readFileSync(new URL(file, source)));
  const bin = readFileSync(new URL(file.replace('.json', '.bin'), source));
  const raw = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
  const width = lamps ? 12 : 15; // 동상의 청동은 투광등(lamps)을 셰이더에서 비춘다
  const rows = new Float32Array(raw, 0, n * width);
  const indices = new Uint32Array(raw.slice(n * width * 4, n * width * 4 + count * 4));
  const [remap] = MeshoptEncoder.reorderMesh(indices, true, true);
  const pick = (componentType, type, from, size, stride, extra) => {
    const out = new VIEWS[componentType]((n * stride) / BYTES[componentType]);
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) out[(remap[i] * stride) / BYTES[componentType] + k] = rows[i * width + from + k];
    return accessor(out, componentType, type, n, stride, extra);
  };
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    min[k] = Math.min(min[k], rows[i * width + k]);
    max[k] = Math.max(max[k], rows[i * width + k]);
  }
  if (Math.max(...max, ...min.map((v) => -v)) > 32767) throw new Error(`${name}: 양자화 범위 초과`);
  const short = n < 65535;
  doc.meshes.push({ name, primitives: [{
    attributes: {
      POSITION: pick(5122, 'VEC3', 0, 3, 8, { min, max }), NORMAL: pick(5120, 'VEC3', 3, 3, 4, { normalized: true }),
      ...(lamps ? {
        TEXCOORD_0: pick(5123, 'VEC2', 6, 2, 4, { normalized: true }), _SEEN: pick(5121, 'VEC4', 8, 4, 4, { normalized: true }),
      } : {
        TEXCOORD_0: pick(5122, 'VEC2', 6, 2, 4), COLOR_0: pick(5121, 'VEC4', 8, 4, 4, { normalized: true }), _FLOOD: pick(5121, 'VEC3', 12, 3, 4, { normalized: true }),
      }),
    },
    indices: accessor(short ? new Uint16Array(indices) : indices, short ? 5123 : 5125, 'SCALAR', count, short ? 2 : 4),
  }] });
  doc.nodes.push({ name, mesh: doc.meshes.length - 1, translation: origin, scale: [step, step, step], ...(lamps ? { extras: { lamps } } : {}) });
  doc.scenes[0].nodes.push(doc.nodes.length - 1);
}
doc.buffers[0].byteLength = length;
doc.buffers[1].byteLength = fallback;
let text = JSON.stringify(doc);
text += ' '.repeat((4 - (Buffer.byteLength(text) % 4)) % 4);
const json = Buffer.from(text), header = Buffer.alloc(20), binary = Buffer.alloc(8);
header.write('glTF', 0);
[2, 28 + json.length + length, json.length].forEach((v, i) => header.writeUInt32LE(v, 4 + i * 4));
header.write('JSON', 16);
binary.writeUInt32LE(length, 0);
binary.write('BIN\0', 4);
writeFileSync(new URL('public/data/gwanghwamun/landmarks.glb', root), Buffer.concat([header, json, binary, ...chunks]));
console.log(`landmarks.glb ${((28 + json.length + length) / 1e6).toFixed(2)}MB`);
