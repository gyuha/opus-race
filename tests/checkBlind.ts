/**
 * C6. 코스 등간격 10지점의 HUD 없는 화면을 맥락 없는 AI(`claude -p`)가 한 장씩 판정한다.
 *   npm run check:blind -- [--images <dir>] [--concurrency 5]
 * --images를 주면 캡처하지 않고 그 폴더의 PNG를 판정한다(고장 주입용).
 * 종료 코드 1: 도쿄 응답 8장 미만, 심각 결함 1건 이상, AI 호출 실패.
 * 질문(PROMPT)은 고정이다. 결과를 보고 고치지 않는다.
 */
import { execFile, spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { type Answer, type Judged, verdict } from './blindVerdict.ts';
import { FAULT, RESULTS, ROOT, writeResult } from './lib.ts';

const MODEL = FAULT === 'judge-fail' ? 'claude-no-such-model' : 'claude-opus-5-6';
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

interface Call { judged: Judged; raw: string; seconds: number; reads: string[]; init: unknown; costUsd: number | null }

/** 저장소 밖의 새 폴더에 무작위 이름의 이미지 한 장만 두고, 설정·지침·메모리·MCP·훅 없이 한 번 부른다. */
function judge(file: string): Promise<Call> {
  const room = mkdtempSync(join(tmpdir(), 'img-'));
  const name = `${randomBytes(8).toString('hex')}.png`;
  copyFileSync(join(shots, file), join(room, name));
  const args = [
    '-p', PROMPT.replace('{file}', name), '--model', MODEL, '--system-prompt', SYSTEM,
    '--safe-mode', '--restricted', '--strict-mcp-config', '--no-session-persistence', '--permission-prompts', 'none',
    '--json-schema', JSON.stringify(SCHEMA), '--output-format', 'stream-json', '--verbose', '--tools', 'Read', '--allowedTools', 'Read',
  ];
  // 부모 세션의 환경 변수를 물려주지 않는다. 로그인에 필요한 것만 남긴다.
  const env = { HOME: process.env.HOME, PATH: process.env.PATH, USER: process.env.USER, TMPDIR: process.env.TMPDIR, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' };
  const started = Date.now();
  return new Promise((done) => {
    const child = execFile('claude', args, { cwd: room, env, timeout: 300_000, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      rmSync(room, { recursive: true, force: true });
      const events = stdout.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
      const init = events.find((e) => e.type === 'system' && e.subtype === 'init');
      const result = events.find((e) => e.type === 'result');
      const reads = events.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content)
        .filter((c) => c.type === 'tool_use' && c.name === 'Read').map((c) => basename(String(c.input.file_path)));
      const tools: string[] = init?.tools ?? [];
      const problem = error || !result || result.is_error
        ? String(result?.result ?? (stderr.trim() || error?.message)).slice(0, 300)
        : !String(init?.model).startsWith('claude-opus-5-6') ? `다른 모델이 답했습니다: ${init?.model}`
        : init.mcp_servers.length || tools.some((t) => t !== 'Read' && t !== 'StructuredOutput') ? `격리가 깨졌습니다: tools ${tools.join(',')}`
        : !reads.includes(name) ? '이미지를 읽지 않고 답했습니다'
        : !result.structured_output ? 'JSON 답이 없습니다' : null;
      done({
        judged: { file, answer: problem ? null : (result.structured_output as Answer), ...(problem ? { error: problem } : {}) },
        raw: result ? String(result.structured_output ? JSON.stringify(result.structured_output) : result.result) : stderr.slice(0, 2000),
        seconds: +((Date.now() - started) / 1000).toFixed(1),
        reads,
        init: init && { model: init.model, tools: init.tools, mcp_servers: init.mcp_servers },
        costUsd: result?.total_cost_usd ?? null,
      });
    });
    child.stdin?.end();
  });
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
