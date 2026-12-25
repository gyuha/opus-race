/**
 * HUD·소리를 각각 켜고 끈 네 조건을 같은 브라우저에서 순서를 돌려 가며 잰다(vsync, 1920×1080).
 * 다른 작업 없이 단독으로 돌린다. `node tests/hud/perf.ts [--load]`
 * --load: 상한을 푼 게임 창을 하나 더 띄워 GPU를 일부러 나눠 쓰는 상태에서 잰다.
 */
import { join } from 'node:path';
import { build, preview } from 'vite';
import { launch, machineLoad, ROOT } from '../lib.ts';
import { save } from './common.ts';

// 끈 쪽의 갱신을 건너뛸 수 있는 것만 다른 프로덕션 빌드(게임 소스는 그대로).
const outDir = join(ROOT, 'tests/results/dist-hud-perf');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-ui-switch', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/main.ts')) return;
      const out = code.replace(/const updateUi = \(\) => \{[\s\S]*?\n\};/, `const updateUi = () => {
        const g = globalThis as any;
        const t0 = performance.now();
        if (!g.__noHud) updateScreens();
        if (!g.__noSound) audio.update();
        (g.__ui ??= []).push(performance.now() - t0);
      };`);
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5454, host: '127.0.0.1' } });
const url = server.resolvedUrls!.local[0];
const runs: Record<string, unknown>[] = [];
const LOAD = process.argv.includes('--load');
let other: Awaited<ReturnType<typeof launch>> | undefined;

try {
  const conditions = [
    { name: 'both', hud: true, sound: true },
    { name: 'hud', hud: true, sound: false },
    { name: 'sound', hud: false, sound: true },
    { name: 'none', hud: false, sound: false },
  ];
  const browser = await launch({ headless: false });
  if (LOAD) {
    other = await launch({ headless: false, uncapped: true });
    const page = await other.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(`${url}?qa=1&seed=2&autopilot=1&start=1&hud=0`);
    await page.waitForFunction(() => window.__qa, undefined, { timeout: 120_000 });
  }
  for (let round = 1; round <= 4; round++) {
    // 순서에 따른 치우침을 줄이려고 시작 조건을 한 칸씩 돌린다.
    for (let k = 0; k < 4; k++) {
      const condition = conditions[(round - 1 + k) % 4];
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(({ hud, sound }) => {
        const w = window as any;
        w.__noHud = !hud;
        w.__noSound = !sound;
        w.__sources = 0;
        const start = AudioScheduledSourceNode.prototype.start;
        AudioScheduledSourceNode.prototype.start = function (...args: any[]) { w.__sources++; return start.apply(this, args as []); };
      }, condition);
      await page.goto(`${url}?qa=1&seed=1&autopilot=1&start=1${condition.hud ? '' : '&hud=0'}`);
      await page.waitForFunction(() => window.__qa, undefined, { timeout: 120_000 });
      await page.evaluate(() => window.__qa!.ready);
      // 첫 입력이 있어야 soundscape가 만들어진다. 소리를 끈 조건에서는 입력을 주지 않는다.
      if (condition.sound) await page.keyboard.press('KeyK');
      await page.waitForFunction(() => window.__qa!.read().phase === 'racing' && window.__qa!.read().raceTime > 2, undefined, { timeout: 30_000 });
      const load = machineLoad();
      const data = await page.evaluate(async () => {
        const w = window as any;
        const stamps: number[] = [];
        let done = false;
        const tick = (t: number) => { stamps.push(t); if (!done) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        w.__ui = [];
        await new Promise((r) => setTimeout(r, 10_000));
        done = true;
        const gaps = stamps.slice(1).map((t, i) => t - stamps[i]);
        const mean = (list: number[]) => list.reduce((s, x) => s + x, 0) / list.length;
        const p95 = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length * 0.95)];
        return { fps: +(1000 / mean(gaps)).toFixed(1), p95: +p95.toFixed(1), ui: +mean(w.__ui).toFixed(3), sources: w.__sources as number };
      });
      const run = { condition: condition.name, round, hud: await page.locator('.hud').isVisible(), ...data, load1: load.load1, errors: errors.length };
      runs.push(run);
      console.log(JSON.stringify(run));
      await context.close();
    }
  }
  await browser.close();
} finally {
  await other?.close();
  save(LOAD ? 'perf_split_load' : 'perf_split', { runs });
  await server.close();
}
