/**
 * 차종별 구동음이 실제 게임 출력에서 다른지 잰다(귀로 듣지 않는다). `node tests/vehicles/engine.ts`
 * drive 갈래의 주파수 스펙트럼을 1/3 옥타브 띠로 모아, 정지 상태와 가속 중(30~65km/h)에 차종끼리 비교한다.
 * 첫 차종은 두 번 재서 같은 차의 흔들림을 기준으로 삼는다.
 */
import { join } from 'node:path';
import { build, preview } from 'vite';
import { launch, openPage, ROOT, VEHICLES, waitForHook, writeResult } from '../lib.ts';

const outDir = join(ROOT, 'tests/results/dist-engine');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-drive-bus', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/audio/soundscape.ts')) return;
      const out = code.replace('return {\n    buses,', '(globalThis as any).__buses = buses;\n  return {\n    buses,');
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5462, host: '127.0.0.1' } });
const url = server.resolvedUrls!.local[0];
/** 1/3 옥타브 중심 주파수 31.5Hz~8kHz. */
const BANDS = Array.from({ length: 25 }, (_, i) => 31.5 * 2 ** (i / 3));

async function measure(vehicle: string) {
  const browser = await launch({ headless: false });
  try {
    const { page, errors } = await openPage(browser, 1280, 720);
    await page.goto(`${url}?qa=1&seed=1&course=shibuya&vehicle=${vehicle}`);
    await waitForHook(page);
    await page.locator('[data-screen="menu"]').waitFor({ state: 'visible' });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__qa!.read().phase === 'racing', undefined, { timeout: 30_000 });
    /** 조건을 만족하는 동안 50ms마다 스펙트럼을 모은다. */
    const collect = (minSpeed: number, maxSpeed: number, ms: number) =>
      page.evaluate(async ({ minSpeed, maxSpeed, ms, bands }) => {
        const w = window as any;
        const bus = w.__buses.drive as GainNode;
        w.__tap ??= (() => { const a = new AnalyserNode(bus.context, { fftSize: 8192, smoothingTimeConstant: 0 }); bus.connect(a); return a; })();
        const analyser = w.__tap as AnalyserNode;
        const data = new Float32Array(analyser.frequencyBinCount);
        const step = analyser.context.sampleRate / analyser.fftSize;
        const power = new Array<number>(data.length).fill(0);
        let n = 0;
        for (const end = performance.now() + ms; performance.now() < end; ) {
          await new Promise((r) => setTimeout(r, 50));
          const s = window.__qa!.read();
          const speed = s.vehicles[s.playerIndex].speed;
          if (speed < minSpeed || speed > maxSpeed) { if (n && speed > maxSpeed) break; continue; }
          analyser.getFloatFrequencyData(data);
          data.forEach((db, i) => (power[i] += 10 ** (db / 10)));
          n++;
        }
        const levels = bands.map((f) => {
          let sum = 0;
          for (let i = 1; i < power.length; i++) if (i * step >= f / 2 ** (1 / 6) && i * step < f * 2 ** (1 / 6)) sum += power[i] / n;
          return 10 * Math.log10(sum + 1e-12);
        });
        const low = power.map((p, i) => [i * step, p]).filter(([f]) => f > 25 && f < 4000);
        const peaks = low.filter(([, p], i) => i > 0 && i < low.length - 1 && p > low[i - 1][1] && p >= low[i + 1][1])
          .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f]) => Math.round(f));
        return { frames: n, levels, peaks };
      }, { minSpeed, maxSpeed, ms, bands: BANDS });
    // 상대가 멀어진 뒤의 정지 상태.
    await page.waitForTimeout(9000);
    const idle = await collect(-1, 0.5, 3000);
    await page.keyboard.down('ArrowUp');
    const drive = await collect(8, 18, 15_000);
    await page.keyboard.up('ArrowUp');
    return { vehicle, idle, drive, errors };
  } finally {
    await browser.close();
  }
}

/** 띠별 차이(dB)의 평균. 가장 큰 띠보다 40dB 넘게 작은 띠는 빼고 잰다. */
const distance = (a: number[], b: number[]) => {
  const floor = Math.max(...a, ...b) - 40;
  const used = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x > floor || y > floor);
  return +(used.reduce((sum, [x, y]) => sum + Math.abs(x - y), 0) / used.length).toFixed(1);
};
try {
  const runs: Awaited<ReturnType<typeof measure>>[] = [];
  for (const vehicle of [...VEHICLES, VEHICLES[0]]) runs.push(await measure(vehicle));
  const repeat = runs.pop()!;
  const pairs = runs.flatMap((a, i) => runs.slice(i + 1).map((b) => ({ pair: `${a.vehicle}-${b.vehicle}`, idle: distance(a.idle.levels, b.idle.levels), drive: distance(a.drive.levels, b.drive.levels) })));
  const baseline = { idle: distance(runs[0].idle.levels, repeat.idle.levels), drive: distance(runs[0].drive.levels, repeat.drive.levels) };
  for (const r of runs) console.log(r.vehicle, '정지 봉우리Hz', r.idle.peaks.join(' '), '| 가속', r.drive.peaks.join(' '), `| 표본 ${r.idle.frames}/${r.drive.frames}`, '오류', r.errors.length);
  console.log('같은 차 두 번(dB)', JSON.stringify(baseline));
  for (const p of pairs) console.log(JSON.stringify(p));
  writeResult('engine', { bands: BANDS, baseline, pairs, runs });
} finally {
  await server.close();
}
