// 실물 대조 점수 합계. 사용: node tests/realism/score.mjs tests/realism/scores/<파일>.json
// 항목값은 0 / 0.5 / 1, 근거가 없으면 null(분모에서 뺀다).
import { readFileSync } from 'node:fs';

const BUILDING = { height: 2, mass: 3, wall: 2, windows: 2, topBase: 1 };
const GROUP = { B: 15, C: 10, D: 10, E: 5 };
const { buildings, groups } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** photoOnly면 벽·덩어리·창 가운데 하나도 못 본 건물(높이만 있는 건물)을 뺀다. */
function buildingScore(list) {
  let earned = 0, judged = 0;
  for (const b of list) for (const [key, weight] of Object.entries(BUILDING)) {
    if (b[key] === null) continue;
    earned += b.share * weight * b[key];
    judged += b.share * weight;
  }
  return { score: (60 * earned) / judged, coverage: judged / (10 * sum(buildings.map((b) => b.share))), judged };
}

const A = buildingScore(buildings);
const lost = [];
for (const b of buildings) for (const [key, weight] of Object.entries(BUILDING)) {
  if (b[key] !== null && b[key] < 1) lost.push({ what: `A ${b.rank}. ${b.name ?? b.id} / ${key}`, building: b, points: (60 * b.share * weight * (1 - b[key])) / A.judged });
}
const result = { A: { max: 60, score: A.score, coverage: A.coverage } };
for (const [name, max] of Object.entries(GROUP)) {
  const judged = groups[name].filter((i) => i.score !== null);
  result[name] = { max, score: (max * sum(judged.map((i) => i.score))) / judged.length, coverage: judged.length / groups[name].length };
  for (const i of judged) if (i.score < 1) lost.push({ what: `${name} ${i.id}`, points: (max * (1 - i.score)) / judged.length });
}

const parts = Object.values(result);
console.log(`합계 ${sum(parts.map((p) => p.score)).toFixed(1)} / 100, 확인한 비율 ${((100 * sum(parts.map((p) => p.max * p.coverage))) / 100).toFixed(0)}%`);
for (const [name, p] of Object.entries(result)) console.log(`  ${name} ${p.score.toFixed(1)} / ${p.max} (확인 ${(100 * p.coverage).toFixed(0)}%)`);
const seen = buildingScore(buildings.filter((b) => [b.mass, b.wall, b.windows].some((v) => v !== null)));
console.log(`참고: 사진으로 식별한 건물만의 A ${seen.score.toFixed(1)} / 60 (합계 ${(sum(parts.map((p) => p.score)) - A.score + seen.score).toFixed(1)})`);

// 건물은 건물 단위로, 나머지는 항목 단위로 묶어 많이 잃은 순서
const by = new Map();
for (const l of lost) {
  const key = l.building ? `A ${l.building.rank}. ${l.building.name ?? l.building.id}` : l.what;
  const e = by.get(key) ?? { points: 0, items: [] };
  e.points += l.points;
  if (l.building) e.items.push(l.what.split(' / ')[1]);
  by.set(key, e);
}
console.log('많이 잃은 20곳');
for (const [key, e] of [...by].sort((a, b) => b[1].points - a[1].points).slice(0, 20)) console.log(`  -${e.points.toFixed(2)} ${key}${e.items.length ? ` (${e.items.join(', ')})` : ''}`);
