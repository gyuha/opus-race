/** AI 5대와 함께 s=375~985를 달리는 동안의 프레임 시간. 화면에 보이는 실제 Chrome, 자동 운전. */
import { machineLoad } from '../lib.ts';
import { course, FROM, save, session, TO } from './common.ts';
import { launch, requireGpu, waitForHook } from '../lib.ts';

const { server } = await session('perf', 5490);

async function measure(vehicle: string, uncapped: boolean, scale: number) {
  const browser = await launch({ headless: false, uncapped });
  try {
    const { errors } = { errors: [] as string[] };
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const w = window as unknown as { __frames: number[] | null; __gl?: unknown };
      w.__frames = null;
      const original = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
        const c = original.apply(this, a);
        if (c && a[0] === 'webgl2' && this.id === 'view') w.__gl = c;
        return c;
      } as typeof HTMLCanvasElement.prototype.getContext;
      const tick = (now: number) => { w.__frames?.push(now); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await page.goto(`${server.url}?qa=1&seed=1&autopilot=1&start=1&hud=0&vehicle=${vehicle}`);
    const renderer = await requireGpu(page);
    await waitForHook(page);
    const where = () => page.evaluate((length) => {
      const state = window.__qa!.read();
      const car = state.vehicles[state.playerIndex];
      const gaps = state.vehicles.map((v) => v.progress - car.progress).filter((d) => d > 0 && d < 100);
      return { progress: car.progress, near: gaps.length, s: car.progress % length };
    }, course.length);
    await page.waitForFunction((from) => { const s = window.__qa!.read(); return s.vehicles[s.playerIndex].progress >= from; }, FROM, { timeout: 90_000, polling: 100 });
    const load = machineLoad();
    await page.evaluate(() => ((window as unknown as { __frames: number[] }).__frames = []));
    const near: number[] = [];
    for (;;) {
      await page.waitForTimeout(1000);
      const d = await where();
      near.push(d.near);
      if (d.progress >= TO) break;
    }
    const frames = await page.evaluate(() => (window as unknown as { __frames: number[] }).__frames);
    const size = await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#view')!; return `${c.width}x${c.height}`; });
    const intervals = frames.slice(1).map((t, i) => t - frames[i]).sort((a, b) => a - b);
    const at = (q: number) => +intervals[Math.floor(q * (intervals.length - 1))].toFixed(2);
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return { vehicle, uncapped, scale, size, renderer, fps: +(1000 / mean).toFixed(1), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: at(1),
      over20ms: intervals.filter((v) => v > 20).length, frames: intervals.length, aiAhead100m: near, load, errors };
  } finally {
    await browser.close();
  }
}

try {
  const runs = [];
  for (const [vehicle, uncapped, scale] of [['ioniq5', false, 1], ['nexo', false, 1], ['ioniq5', true, 1], ['nexo', true, 1], ['ioniq5', false, 1], ['ioniq5', false, 2], ['ioniq5', true, 2]] as const) {
    const r = await measure(vehicle, uncapped, scale);
    runs.push(r);
    console.log(JSON.stringify({ ...r, renderer: undefined, aiAhead100m: r.aiAhead100m.join(''), errors: r.errors.length }));
  }
  save(`perf-${process.argv[2] ?? 'run'}.json`, { runs });
} finally {
  await server.close();
}
