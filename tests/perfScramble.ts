/**
 * 1920×1080 화면에 보이는 Chrome에서 HUD·소리를 켜고 Enter로 출발해, 자동 운전이 스크램블 구간(s=375~985)을
 * 지나는 동안의 프레임 간격을 잰다. 다른 작업 없이 단독으로 돌린다.
 *   node tests/perfScramble.ts          모든 차종 DPR 1, 첫 차종 DPR 2 (vsync)
 *   node tests/perfScramble.ts --cost   기본 차종으로 HUD·소리·도장 셰이더·차 모델을 하나씩 끄고 비교(상한 해제)
 * 끄는 스위치는 계측용 빌드에만 넣는다. 게임 소스는 바꾸지 않는다.
 */
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { build, preview } from 'vite';
import { launch, machineLoad, ROOT, VEHICLES, writeResult } from './lib.ts';

const { values } = parseArgs({ options: { cost: { type: 'boolean', default: false }, rounds: { type: 'string', default: '2' } } });
const FROM = 375;
const TO = 985;

function swap(code: string, from: string | RegExp, to: string): string {
  const out = code.replace(from, to);
  if (out === code) throw new Error(`계측 지점을 찾지 못했습니다: ${from}`);
  return out;
}
const outDir = join(ROOT, 'tests/results/dist-scramble');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-switches', enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('/src/main.ts')) {
        const loop = swap(code, /const updateUi = \(\) => \{[\s\S]*?\n\};/, `const updateUi = () => {
  const off = (globalThis as any).__off;
  if (!off?.hud) updateScreens();
  if (!off?.sound) audio.update();
};`);
        return swap(loop, 'show: ({ object }) => stage.scene.add(object),', 'show: ({ object }) => (globalThis as any).__off?.cars || stage.scene.add(object),');
      }
      if (id.endsWith('/src/world/stage.ts')) {
        return swap(code, "if (material.name === 'paint') ", "if (material.name === 'paint' && !(globalThis as any).__off?.paint) ");
      }
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5455, host: '127.0.0.1' } });
const url = server.resolvedUrls!.local[0];

type Off = 'hud' | 'sound' | 'paint' | 'cars';
async function measure(vehicle: string, scale: number, uncapped: boolean, off?: Off) {
  const browser = await launch({ headless: false, uncapped });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((off) => { (window as any).__off = off ? { [off]: true } : {}; }, off);
    await page.goto(`${url}?qa=1&seed=1&course=shibuya&autopilot=1&vehicle=${vehicle}${off === 'hud' ? '&hud=0' : ''}`);
    await page.waitForFunction(() => window.__qa, undefined, { timeout: 120_000 });
    await page.evaluate(() => window.__qa!.ready);
    await page.waitForTimeout(2000);
    // 소리를 끄는 조건에서는 soundscape가 만들어지지 않게 입력 없이 출발한다(?start=1과 같은 상태).
    if (off === 'sound') await page.evaluate(() => (document.querySelector<HTMLElement>('.start')!).click());
    else await page.keyboard.press('Enter');
    const progress = () => page.evaluate(() => { const s = window.__qa!.read(); return s.vehicles[s.playerIndex].progress; });
    await page.waitForFunction((from) => { const s = window.__qa!.read(); return s.vehicles[s.playerIndex].progress >= from; }, FROM, { timeout: 90_000, polling: 100 });
    const load = machineLoad();
    await page.evaluate(() => {
      const w = window as any;
      w.__frames = [];
      const tick = (t: number) => { if (!w.__frames) return; w.__frames.push(t); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    while ((await progress()) < TO) await page.waitForTimeout(1000);
    const { frames, size } = await page.evaluate(() => {
      const w = window as any;
      const frames = w.__frames as number[];
      w.__frames = null;
      const view = document.querySelector<HTMLCanvasElement>('#view')!;
      return { frames, size: `${view.width}x${view.height}` };
    });
    const gaps = frames.slice(1).map((t, i) => t - frames[i]);
    const sorted = [...gaps].sort((a, b) => a - b);
    const at = (q: number) => +sorted[Math.floor(q * (sorted.length - 1))].toFixed(1);
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    return {
      vehicle, scale, uncapped, off: off ?? null, size, fps: +(1000 / mean).toFixed(1), ms: +mean.toFixed(2), p95: at(0.95), p99: at(0.99), max: at(1),
      over20: gaps.filter((g) => g > 20).length, over72: gaps.filter((g) => g > 72).map((g) => +g.toFixed(0)), frames: gaps.length, load1: load.load1, errors,
    };
  } finally {
    await browser.close();
  }
}

const runs: unknown[] = [];
const log = async (run: ReturnType<typeof measure>) => {
  const result = await run;
  runs.push(result);
  console.log(JSON.stringify(result));
};
try {
  if (values.cost) {
    const car = 'ioniq5n';
    const conditions = [undefined, 'hud', 'sound', 'paint', 'cars'] as const;
    for (let round = 0; round < Number(values.rounds); round++) {
      for (const off of round % 2 ? [...conditions].reverse() : conditions) await log(measure(car, 1, true, off));
    }
  } else {
    for (const vehicle of VEHICLES) await log(measure(vehicle, 1, false));
    await log(measure(VEHICLES[0], 2, false));
  }
} finally {
  writeResult(values.cost ? 'scramble-cost' : 'scramble', { runs });
  await server.close();
}
