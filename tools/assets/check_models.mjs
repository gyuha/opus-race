// public/models의 차량 GLB가 예산과 노드 규칙을 지키는지 검사한다: node tools/assets/check_models.mjs [모델 폴더]
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NODES = ['body', 'glass', 'wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR', 'headlight', 'taillight'];
const TRI_BUDGET = [120_000, 25_000, 5_000];
const DRAW_BUDGET = 25;
/** 차 한 대의 LOD0과 LOD 세 개 합계(바이트). */
const LOD0_SIZE = 3.5e6;
const CAR_SIZE = 4.5e6;
const folder = process.argv[2] ?? fileURLToPath(new URL('../../public/models', import.meta.url));
const errors = [];
const rows = [];
let total = 0;

for (const car of ['creta', 'elantran', 'ioniq5n', 'ioniq6', 'kona']) {
  let carSize = 0;
  for (let lod = 0; lod < 3; lod++) {
    const name = `${car}_lod${lod}`;
    const path = join(folder, `${name}.glb`);
    const buf = readFileSync(path);
    const gltf = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString());
    const size = statSync(path).size;
    carSize += size;
    if (lod === 0 && size > LOD0_SIZE) errors.push(`${name}: ${size} 바이트`);
    let triangles = 0;
    let drawCalls = 0;
    const byName = new Map();
    for (const node of gltf.nodes) {
      byName.set(node.name, node);
      if (node.mesh === undefined) continue;
      for (const p of gltf.meshes[node.mesh].primitives) {
        drawCalls++;
        triangles += gltf.accessors[p.indices].count / 3;
      }
    }
    for (const n of NODES) if (!byName.has(n)) errors.push(`${name}: 노드 ${n} 없음`);
    if (!gltf.asset.extras?.license) errors.push(`${name}: 원본 출처 정보(asset.extras) 없음`);
    if (!gltf.materials.some((m) => m.name === 'paint')) errors.push(`${name}: paint 재질 없음`);
    if (triangles > TRI_BUDGET[lod]) errors.push(`${name}: 삼각형 ${triangles}`);
    if (drawCalls > DRAW_BUDGET) errors.push(`${name}: 드로우콜 ${drawCalls}`);

    // 바퀴: 앞은 −Z, 왼쪽은 −X, 중심 높이는 반지름과 같아야 하고 네 바퀴가 대칭이어야 한다.
    const pos = Object.fromEntries(NODES.slice(2, 6).map((n) => [n.slice(6), byName.get(n)?.translation ?? [0, 0, 0]]));
    const [x, y, z] = pos.FR;
    const expected = { FL: [-x, y, z], FR: [x, y, z], RL: [-x, y, -z], RR: [x, y, -z] };
    if (!(x > 0 && y > 0 && z < 0)) errors.push(`${name}: 바퀴 배치 방향 오류 ${pos.FR}`);
    for (const [k, e] of Object.entries(expected))
      if (e.some((v, i) => Math.abs(v - pos[k][i]) > 1e-4)) errors.push(`${name}: ${k} 위치 ${pos[k]}`);
    rows.push({ name, triangles, drawCalls, KB: Math.round(size / 1024), images: gltf.images?.length ?? 0, wheelbase: +(2 * -z).toFixed(4), track: +(2 * x).toFixed(4), radius: +y.toFixed(4) });
  }
  total += carSize;
  if (carSize > CAR_SIZE) errors.push(`${car}: 합계 ${carSize} 바이트`);
}
console.table(rows);
console.log(`합계 ${(total / 1e6).toFixed(2)} MB`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('예산·노드 검사 통과');
