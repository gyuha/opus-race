/**
 * C6. 코스 등간격 10지점의 HUD 없는 화면을 맥락 없는 AI(`claude -p`)가 한 장씩 판정한다.
 *   npm run check:blind -- [--images <dir>] [--concurrency 5]
 * --images를 주면 캡처하지 않고 그 폴더의 PNG를 판정한다(고장 주입용).
 * 종료 코드 1: 도쿄 응답 8장 미만, 심각 결함 1건 이상, AI 호출 실패.
 * 질문(PROMPT)은 고정이다. 결과를 보고 고치지 않는다.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { type Answer, type Judged, verdict } from './blindVerdict.ts';
import { FAULT, type JudgeCall, JUDGE_MODEL, judgeImages, RESULTS, ROOT, writeResult } from './lib.ts';

const MODEL = FAULT === 'judge-fail' ? 'claude-no-such-model' : JUDGE_MODEL;
const SYSTEM = 'You are looking at one image file in the current folder.';
const PROMPT = `Read the image file {file} in the current folder and look at it carefully. Answer two questions about what you see.

1. Which city does this scene look like? Name the single most plausible city, your confidence from 0 to 1, and the visual evidence. If you cannot tell, answer "unknown".
2. List the visual defects you notice, each with a severity. "severe" means something that looks broken at a glance: objects floating or intersecting each other, missing or corrupted textures, a large part of the screen left empty, z-fighting, and similar. "minor" means anything less than that. If there are no defects, return an empty list.

Reply in JSON.`;
const SCHEMA = {
  type: 'object',
  properties: {
    city: { type: 'string' },
    confidence: { type: 'number' },
    evidence: { type: 'string' },
    defects: {
      type: 'array',
      items: { type: 'object', properties: { description: { type: 'string' }, severity: { enum: ['severe', 'minor'] } }, required: ['description', 'severity'] },
    },
  },
  required: ['city', 'confidence', 'evidence', 'defects'],
};

const { values } = parseArgs({ options: { images: { type: 'string' }, concurrency: { type: 'string', default: '5' } } });
const concurrency = Number(values.concurrency);
if (!Number.isInteger(concurrency) || concurrency < 1) throw new Error(`--concurrency가 잘못되었습니다: ${values.concurrency}`);

const out = join(RESULTS, 'blind', new Date().toISOString().replace(/[:.]/g, '-'));
const shots = join(out, 'images');
mkdirSync(shots, { recursive: true });
if (values.images) {
  for (const file of readdirSync(resolve(values.images)).filter((f) => f.endsWith('.png'))) copyFileSync(join(resolve(values.images), file), join(shots, file));
} else {
  const capture = spawnSync(process.execPath, [join(ROOT, 'tests/capture.ts'), '--count', '10', '--width', '1600', '--height', '900', '--vehicle', 'ioniq5n', '--out', shots], { stdio: 'inherit' });
  if (capture.status !== 0) throw new Error('캡처가 실패했습니다');
}
const files = readdirSync(shots).filter((f) => f.endsWith('.png')).sort();
if (!files.length) throw new Error(`판정할 PNG가 없습니다: ${values.images}`);

type Call = Omit<JudgeCall<Answer>, 'answer' | 'error'> & { judged: Judged };

async function judge(file: string): Promise<Call> {
  const { answer, error, ...call } = await judgeImages<Answer>([join(shots, file)], ([name]) => PROMPT.replace('{file}', name), SYSTEM, SCHEMA, MODEL);
  return { judged: { file, answer, ...(error ? { error } : {}) }, ...call };
}

const calls = new Array<Call>(files.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, async () => {
  while (next < files.length) {
    const i = next++;
    calls[i] = await judge(files[i]);
    const { answer, error } = calls[i].judged;
    console.log(`${files[i]} ${calls[i].seconds}s ${answer ? `${answer.city} (${answer.confidence}) 심각 ${answer.defects.filter((d) => d.severity === 'severe').length} 경미 ${answer.defects.filter((d) => d.severity === 'minor').length}` : `호출 실패: ${error}`}`);
  }
}));

const summary = verdict(calls.map((call) => call.judged));
const report = {
  model: MODEL, system: SYSTEM, prompt: PROMPT, promptSha256: createHash('sha256').update(SYSTEM + PROMPT + JSON.stringify(SCHEMA)).digest('hex'), schema: SCHEMA,
  imageDir: shots, source: values.images ? resolve(values.images) : 'capture', ...summary,
  calls: calls.map(({ judged, ...call }) => ({ ...judged, ...call })),
};
writeFileSync(join(out, 'blind.json'), JSON.stringify(report, null, 2));
console.log(`\n도쿄 ${summary.tokyo}/${summary.total}, 심각 결함 ${summary.severe}건, 호출 실패 ${summary.failed}건`);
for (const image of summary.images) if (image.reasons.length) console.log(`  ${image.file}: ${image.reasons.join(' / ')}`);
console.log(`→ ${join(out, 'blind.json')}\n→ ${writeResult(FAULT || values.images ? 'check-blind-fault' : 'check-blind', report)}`);
console.log(summary.pass ? '통과' : `실패: ${summary.failures.join(', ')}`);
if (!summary.pass) process.exitCode = 1;
