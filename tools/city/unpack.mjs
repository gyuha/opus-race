// 검사용: public/data/city/*.glb를 풀어 월드 좌표 삼각형을 .cache/city/work/published에 쓴다.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer';

const root = new URL('../../', import.meta.url);
const source = new URL('public/data/city/', root);
const target = new URL('.cache/city/work/published/', root);
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
await MeshoptDecoder.ready;
const TYPES = { 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const index = [];
for (const file of readdirSync(source).sort()) {
  const glb = readFileSync(new URL(file, source));
  const jsonLength = glb.readUInt32LE(12);
  const doc = JSON.parse(glb.subarray(20, 20 + jsonLength).toString());
  const bin = glb.subarray(28 + jsonLength);
  const read = (id, width) => {
    const a = doc.accessors[id];
    const e = doc.bufferViews[a.bufferView].extensions.EXT_meshopt_compression;
    const out = new Uint8Array(e.count * e.byteStride);
    MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, bin.subarray(e.byteOffset, e.byteOffset + e.byteLength), e.mode, e.filter);
    return { data: new TYPES[a.componentType](out.buffer), stride: e.byteStride / TYPES[a.componentType].BYTES_PER_ELEMENT, count: a.count, width };
  };
  for (const node of doc.nodes) {
    const { name, primitives: [p] } = doc.meshes[node.mesh];
    const position = read(p.attributes.POSITION);
    const indices = read(p.indices);
    const feature = p.attributes._FEATURE === undefined ? null : read(p.attributes._FEATURE);
    const out = new Float64Array(indices.count * 3);
    const owner = new Int32Array(indices.count / 3).fill(-1);
    for (let i = 0; i < indices.count; i++) {
      const v = indices.data[i];
      for (let k = 0; k < 3; k++) out[i * 3 + k] = position.data[v * position.stride + k] * node.scale[k] + node.translation[k];
      if (feature && i % 3 === 0) owner[i / 3] = feature.data[v * feature.stride];
    }
    const id = `${file.replace('.glb', '')}__${name}`;
    writeFileSync(new URL(`${id}.bin`, target), Buffer.concat([Buffer.from(out.buffer), Buffer.from(owner.buffer)]));
    index.push({ tile: file.replace('.glb', ''), name, id, triangles: owner.length });
  }
}
writeFileSync(new URL('index.json', target), JSON.stringify(index));
