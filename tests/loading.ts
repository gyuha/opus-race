/**
 * 로딩 화면의 진행률이 멈추는 구간과 메뉴가 처음 뜰 때의 프레임 끊김을 잰다. 매번 새 브라우저(빈 캐시).
 *   node tests/loading.ts [--load]     --load: 상한을 푼 게임 창을 하나 더 띄워 GPU를 나눠 쓰는 상태에서 잰다.
 */
import { launch, machineLoad, openPage, serve, VEHICLES, writeResult } from './lib.ts';

const LOAD = process.argv.includes('--load');
const server = await serve('loading', 5456);
const runs: object[] = [];
let other: Awaited<ReturnType<typeof launch>> | undefined;
try {
  if (LOAD) {
    other = await launch({ headless: false, uncapped: true });
    const page = await other.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(`${server.url}?qa=1&seed=2&autopilot=1&start=1&hud=0`);
    await page.waitForFunction(() => window.__qa, undefined, { timeout: 120_000 });
  }
  for (const vehicle of VEHICLES) {
    const browser = await launch({ headless: false });
    const { page, errors } = await openPage(browser, 1920, 1080);
    let bytes = 0;
    let counting = true;
    page.on('requestfinished', async (request) => {
      const size = (await request.sizes()).responseBodySize;
      if (counting) bytes += size;
    });
    await page.addInitScript(() => {
      const w = window as any;
      w.__rows = [];
      const tick = () => {
        const percent = document.querySelector('.loading-percent')?.textContent ?? '';
        const loading = document.querySelector('[data-screen="loading"]');
        w.__rows.push([performance.now(), percent, loading?.classList.contains('done') ? 1 : 0]);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const load = machineLoad();
    await page.goto(`${server.url}?qa=1&seed=1&vehicle=${vehicle}`);
    await page.waitForFunction(() => document.querySelector('[data-screen="loading"].done'), undefined, { timeout: 120_000, polling: 100 });
    counting = false;
    const atMenu = bytes;
    await page.waitForTimeout(8000);
    const rows = await page.evaluate(() => (window as any).__rows as [number, string, number][]);
    const doneAt = rows.findIndex((r) => r[2] === 1);
    // 같은 진행률이 화면에 머문 시간. 메인 스레드가 멈춰 rAF가 오지 않은 시간도 포함된다.
    const stalls: { percent: string; ms: number }[] = [];
    let start = 0;
    for (let i = 1; i <= doneAt; i++) {
      if (rows[i][1] === rows[start][1] && i < doneAt) continue;
      const ms = Math.round(rows[i][0] - rows[start][0]);
      if (ms > 500) stalls.push({ percent: rows[start][1], ms });
      start = i;
    }
    const gaps = (from: number, to: number) => rows.slice(from, to).map((r, i, a) => (i ? r[0] - a[i - 1][0] : 0));
    const menuStart = rows[doneAt][0];
    // 진행률이 뒤로 간 곳과, 로딩 화면이 사라질 때의 값.
    const percents = rows.slice(0, doneAt + 1).filter((r) => r[1] !== '').map((r) => parseInt(r[1], 10));
    const backwards = percents.filter((p, i) => i > 0 && p < percents[i - 1]).length;
    const percentAtDone = parseInt(rows[doneAt][1], 10);
    const full = rows.findIndex((r) => r[1] === '100%');
    const after = rows.map((r, i) => ({ at: Math.round(r[0] - menuStart), ms: i ? Math.round(r[0] - rows[i - 1][0]) : 0 }))
      .filter((r) => r.at >= -200 && r.ms > 50);
    const run = {
      vehicle, load1: load.load1, loadingMs: Math.round(menuStart), stalls,
      backwards, percentAtDone, msAt100BeforeDone: full >= 0 ? Math.round(menuStart - rows[full][0]) : null,
      longestFrameWhileLoading: Math.round(Math.max(...gaps(0, doneAt))),
      framesOver50msFromMenu: after, megabytesToMenu: +(atMenu / 1e6).toFixed(2), errors,
    };
    runs.push(run);
    console.log(JSON.stringify(run));
    await browser.close();
  }
} finally {
  await other?.close();
  writeResult(LOAD ? 'loading-load' : 'loading', { runs });
  await server.close();
}
