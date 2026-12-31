/**
 * 주행 화면 10장이 실사진에 얼마나 가까운지 맥락 없는 AI(`claude -p`)가 채점한다.
 *   npm run check:visual                              화면을 찍는다(tests/results/visual)
 *   npm run check:photo -- [--images <폴더>] [--out <json>] [--concurrency 5]
 * 참고 실사진은 .cache/real(git 제외)에 있어야 한다. 합격 기준은 없다. 종료 코드 1: AI 호출 실패.
 * 질문, 항목, 화면과 참고 사진의 짝은 고정이다. 결과를 보고 고치지 않는다(rubricSha256).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { FAULT, JUDGE_MODEL, judgeImages, ROOT, writeResult } from './lib.ts';

const ITEMS = {
  lighting: 'lighting and exposure',
  shadows: 'shadows and ambient occlusion in creases and contact areas',
  road: 'road surface and wet reflections',
  buildings: 'materials of building walls and glass',
  vegetation: 'trees and leaves',
  vehicles: 'vehicle materials and contact with the ground',
  people: 'people and street props',
  atmosphere: 'air, haze and sense of depth',
  color: 'color and contrast',
  overall: 'how much the image as a whole passes for a photograph',
} as const;
type Item = keyof typeof ITEMS;
const KEYS = Object.keys(ITEMS) as Item[];

/** 화면마다 참고 실사진 두 장(.cache/real 아래). */
const SHOTS: [string, string, string][] = [
  ['drive_00', 'rain/09.jpg', 'shibuya/05.jpg'],
  ['drive_02', 'rain/shibuya07.jpg', 'rain/09.jpg'],
  ['drive_05', 'rain/03.jpg', 'shibuya/05.jpg'],
  ['drive_07', 'rain/09.jpg', 'shibuya/03.jpg'],
  ['drive_09', 'rain/03.jpg', 'shibuya/05.jpg'],
  ['drive_gwanghwamun_admiral', 'course/0300_2024_012.jpg', 'rain/09.jpg'],
  ['drive_gwanghwamun_king', 'course/0300_2024_012.jpg', 'rain/03.jpg'],
  ['drive_gwanghwamun_gate', 'course/0300_2024_012.jpg', 'rain/09.jpg'],
  ['drive_gwanghwamun_euljiro', 'course/2100_2020_096.jpg', 'rain/09.jpg'],
  ['drive_gwanghwamun_cityhall', 'course/2100_2020_096.jpg', 'rain/03.jpg'],
];

const SYSTEM = 'You are a strict photography and rendering critic looking at image files in the current folder.';
const PROMPT = `Read these three image files in the current folder: {target}, {ref1}, {ref2}.
{target} is the image you score. {ref1} and {ref2} are real photographs of city streets, given only as a reference for what reality looks like. They show other places and framings, so do not score similarity of content or composition. Score only {target}.

Score each item from 0 to 10 for how close {target} is to a real photograph:
10 = indistinguishable from a real photograph. 7 = convincing at a glance, flaws visible on inspection. 5 = plausible scene but clearly not a photograph. 3 = obviously artificial. 0 = missing all realism or broken.
Use null only if the thing the item is about does not appear in {target} at all.

Items:
${KEYS.map((key) => `- ${key}: ${ITEMS[key]}`).join('\n')}

For each item give the score and one sentence of reason. Then list the three things in {target} that look most fake, the worst first, each with the item key it belongs to (not "overall") and a short concrete description.
Write the reasons and descriptions in Korean. Reply in JSON.`;

const SCORE = { type: 'object', properties: { score: { type: ['number', 'null'], minimum: 0, maximum: 10 }, reason: { type: 'string' } }, required: ['score', 'reason'] };
const SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'object', properties: Object.fromEntries(KEYS.map((key) => [key, SCORE])), required: KEYS },
    fakest: {
      type: 'array', minItems: 3, maxItems: 3,
      items: { type: 'object', properties: { item: { enum: KEYS.filter((k) => k !== 'overall') }, description: { type: 'string' } }, required: ['item', 'description'] },
    },
  },
  required: ['items', 'fakest'],
};

interface Answer { items: Record<Item, { score: number | null; reason: string }>; fakest: { item: Item; description: string }[] }

const { values } = parseArgs({
  options: { images: { type: 'string', default: 'tests/results/visual' }, out: { type: 'string' }, concurrency: { type: 'string', default: '5' } },
});
const concurrency = Number(values.concurrency);
if (!Number.isInteger(concurrency) || concurrency < 1) throw new Error(`--concurrency가 잘못되었습니다: ${values.concurrency}`);
const images = resolve(values.images);
const shots = SHOTS.map(([name, ...refs]) => ({ name, files: [join(images, `${name}.jpg`), ...refs.map((ref) => join(ROOT, '.cache/real', ref))] }));
const missing = [...new Set(shots.flatMap((shot) => shot.files))].filter((file) => !existsSync(file));
if (missing.length) throw new Error(`파일이 없습니다:\n${missing.join('\n')}`);

const sha = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
const rubricSha256 = sha(JSON.stringify([SYSTEM, PROMPT, SCHEMA, SHOTS, SHOTS.flatMap(([, ...refs]) => refs.map((ref) => sha(readFileSync(join(ROOT, '.cache/real', ref)))))]));

const mean = (numbers: number[]) => (numbers.length ? +(numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(2) : null);
const scoresOf = (answer: Answer, keys: Item[]) => keys.flatMap((key) => answer.items[key].score ?? []);

async function judge({ name, files }: (typeof shots)[number]) {
  const call = await judgeImages<Answer>(files, ([target, ref1, ref2]) => PROMPT.replaceAll('{target}', target).replaceAll('{ref1}', ref1).replaceAll('{ref2}', ref2),
    SYSTEM, SCHEMA, FAULT === 'judge-fail' ? 'claude-no-such-model' : JUDGE_MODEL);
  const scores = call.answer ? mean(scoresOf(call.answer, KEYS)) : null;
  const total = scores === null ? null : +(scores * 10).toFixed(1);
  console.log(`${name} ${call.seconds}s ${total ?? `호출 실패: ${call.error}`}`);
  return { name, total, imageSha256: sha(readFileSync(files[0])), ...call };
}

const calls = new Array<Awaited<ReturnType<typeof judge>>>(shots.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(concurrency, shots.length) }, async () => {
  while (next < shots.length) {
    const i = next++;
    calls[i] = await judge(shots[i]);
  }
}));

const answered = calls.flatMap((call) => (call.answer ? [call.answer] : []));
const items = Object.fromEntries(KEYS.map((key) => {
  const scores = answered.flatMap((answer) => scoresOf(answer, [key]));
  return [key, { mean: mean(scores), scored: scores.length }];
})) as Record<Item, { mean: number | null; scored: number }>;
const fakestCounts = Object.fromEntries(KEYS.map((key) => [key, answered.flatMap((a) => a.fakest).filter((f) => f.item === key).length] as const)
  .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]));
const report = {
  model: JUDGE_MODEL, rubricSha256, system: SYSTEM, prompt: PROMPT, schema: SCHEMA, shots: SHOTS, imageDir: images,
  total: mean(calls.flatMap((call) => call.total ?? [])),
  courses: {
    shibuya: mean(calls.filter((c) => !c.name.includes('gwanghwamun')).flatMap((c) => c.total ?? [])),
    gwanghwamun: mean(calls.filter((c) => c.name.includes('gwanghwamun')).flatMap((c) => c.total ?? [])),
  },
  failed: calls.length - answered.length,
  items, fakestCounts, calls,
};

console.log(`\n총점 ${report.total}/100 (시부야 ${report.courses.shibuya}, 광화문 ${report.courses.gwanghwamun}), 호출 실패 ${report.failed}건`);
for (const key of KEYS) console.log(`  ${key} ${items[key].mean} (${items[key].scored}장)`);
console.log(`가짜 같은 것: ${Object.entries(fakestCounts).map(([k, n]) => `${k} ${n}`).join(', ')}`);
const file = values.out ? resolve(values.out) : writeResult('check-photo', report);
if (values.out) writeFileSync(file, JSON.stringify({ at: new Date().toISOString(), fault: FAULT || null, ...report }, null, 2));
console.log(`rubric ${rubricSha256.slice(0, 12)}\n→ ${file}`);
if (report.failed) process.exitCode = 1;
