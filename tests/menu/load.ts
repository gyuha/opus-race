/** 로딩: JS 지연, Fast 4G 진행률, 요청 차단과 다시 불러오기. `node tests/menu/load.ts` */
import { launch, openPage, serve, VEHICLES } from '../lib.ts';
import { dir, save, waitMenu } from './common.ts';

const server = await serve('menu-load', 5442);
const out = dir('loading');
const browser = await launch({ headless: true });
const result: Record<string, unknown> = {};
const shot = (page: import('playwright-core').Page, name: string) => page.screenshot({ path: `${out}/${name}.png` });
/** DevTools의 Fast 4G 값. */
const FAST4G = { offline: false, latency: 165, downloadThroughput: (9e6 * 0.9) / 8, uploadThroughput: (1.5e6 * 0.9) / 8 };

async function sampled(label: string, size: [number, number], throttle: boolean) {
  const { page, errors } = await openPage(browser, ...size);
  if (throttle) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', FAST4G);
  }
  // 100ms마다 화면의 진행률을 적는다. 메인 스레드가 막힌 구간은 표본 간격으로 드러난다.
  await page.addInitScript(() => {
    const samples: [number, number | null, boolean][] = [];
    (window as any).__samples = samples;
    setInterval(() => {
      const bar = document.querySelector('.preload [role="progressbar"]');
      const menu = document.querySelector<HTMLElement>('[data-screen="menu"]');
      samples.push([Math.round(performance.now()), bar ? Number(bar.getAttribute('aria-valuenow')) : null, !!menu && !menu.hidden && !!document.querySelector('.preload[hidden]')]);
    }, 100);
  });
  const started = Date.now();
  await page.goto(`${server.url}?course=shibuya`, { waitUntil: 'commit' });
  const shots = throttle ? [700, 2500, 8000, 16000, 24000] : [];
  for (const at of shots) {
    await page.waitForTimeout(Math.max(0, at - (Date.now() - started)));
    if (await page.locator('.preload[hidden]').count()) break;
    await shot(page, `${label}_${at}ms`);
  }
  await page.locator('.preload').waitFor({ state: 'hidden', timeout: 180_000 });
  // 완료 직후에는 다음 표본이 아직 없을 수 있다.
  await page.waitForFunction(() => ((window as any).__samples as unknown[][]).some((s) => s[2]));
  const data = await page.evaluate(() => {
    const samples = (window as any).__samples as [number, number | null, boolean][];
    const paint = performance.getEntriesByType('paint').map((e) => [e.name, Math.round(e.startTime)]);
    const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    return {
      paint, samples,
      bytes: res.reduce((s, r) => s + r.transferSize, 0),
      resources: res.map((r) => [r.name.replace(location.origin, ''), Math.round(r.startTime), Math.round(r.responseEnd), r.transferSize]).filter((r) => (r[3] as number) > 300_000),
    };
  });
  const end = data.samples.find((s) => s[2])![0];
  const run = data.samples.filter((s) => s[1] !== null && s[0] <= end) as [number, number, boolean][];
  let decreases = 0;
  const stalls: { from: number; to: number; value: number }[] = [];
  let since = run[0];
  for (let i = 1; i < run.length; i++) {
    if (run[i][1] < run[i - 1][1]) decreases++;
    if (run[i][1] !== since[1] || i === run.length - 1) {
      if (run[i][0] - since[0] > 1000) stalls.push({ from: since[0], to: run[i][0], value: since[1] });
      since = run[i];
    }
  }
  result[label] = { menuAtMs: end, paint: data.paint, decreases, stalls, bytes: data.bytes, large: data.resources, errors, series: run.map((s) => `${s[0]}:${s[1]}`) };
  console.log(label, JSON.stringify({ menuAtMs: end, paint: data.paint, decreases, stalls, MB: +(data.bytes / 1e6).toFixed(1), errors: errors.length }));
  console.log('  큰 파일', JSON.stringify(data.resources));
  await page.context().close();
}

try {
  // 1) JS가 6초 늦게 온다.
  for (const [label, w, h] of [['latejs_1920', 1920, 1080], ['latejs_390', 390, 844]] as const) {
    const { page, errors } = await openPage(browser, w, h);
    await page.route('**/*.js', async (route) => {
      await new Promise((r) => setTimeout(r, 6000));
      await route.continue();
    });
    const started = Date.now();
    await page.goto(`${server.url}?course=shibuya`, { waitUntil: 'commit' });
    await page.waitForTimeout(1000);
    await shot(page, `${label}_1s`);
    const visible = await page.locator('[data-screen="loading"]').isVisible();
    await waitMenu(page);
    result[label] = { visibleAt1s: visible, ms: Date.now() - started, errors };
    console.log(label, visible, Date.now() - started, errors.length);
    await page.context().close();
  }
  // 2) 진행률
  await sampled('fast4g', [1280, 720], true);
  await sampled('local', [1280, 720], false);

  // 3) 요청 차단
  const blocks: [string, string, 'abort' | 404][] = [
    ['course', '**/data/course.json', 'abort'],
    ['course404', '**/data/course.json', 404],
    ['tiles', '**/data/city/*', 'abort'],
    ['one_tile', '**/data/city/detail_-1_0.glb', 404],
    ...VEHICLES.map((v): [string, string, 'abort'] => [v, `**/models/${v}_*.glb`, 'abort']),
    ['dress', '**/data/dress.json', 'abort'],
    ['js', '**/assets/*.js', 'abort'],
  ];
  for (const [label, pattern, mode] of blocks) {
    const { page, errors } = await openPage(browser, 1280, 720);
    let hits = 0;
    await page.route(pattern, (route) => {
      hits++;
      return mode === 'abort' ? route.abort() : route.fulfill({ status: 404, body: 'no' });
    });
    const started = Date.now();
    await page.goto(`${server.url}?course=shibuya`);
    const alert = page.locator('.loading-error');
    const shown = await alert.waitFor({ state: 'visible', timeout: 30_000 }).then(() => true, () => false);
    const atMs = Date.now() - started;
    await page.waitForTimeout(2500);
    await shot(page, `error_${label}`);
    const text = shown ? (await alert.innerText()).replace(/\n+/g, ' | ') : null;
    const focus = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20));
    const still = await alert.isVisible();
    let recovered: boolean | null = null;
    await page.unroute(pattern);
    if (shown) {
      await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: '다시 불러오기' }).click()]);
      recovered = await waitMenu(page).then(() => true, () => false);
    }
    result[`block_${label}`] = { hits, shown, still, atMs, text, focus, recovered, errors: errors.slice(0, 6) };
    console.log(label, JSON.stringify({ hits, shown, still, atMs, text, focus, recovered }));
    await page.context().close();
  }
} finally {
  save('load', result);
  await browser.close();
  await server.close();
}
