/** 메뉴 끊김: 60초 관찰 + 차종·색 전환 순간. 단독으로 돌린다. `node tests/menu/stutter.ts` */
import { launch, machineLoad, serve, VEHICLES } from '../lib.ts';
import { save, waitMenu } from './common.ts';

const server = await serve('menu-stutter', 5444);
const result: Record<string, unknown> = {};
try {
  for (const dpr of [1, 2]) {
    const browser = await launch({ headless: false });
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dpr });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${server.url}?course=shibuya`);
    await waitMenu(page);
    await page.waitForTimeout(3000);
    const load = machineLoad();
    await page.evaluate(() => {
      const w = window as any;
      w.__frames = [];
      let last = performance.now();
      const tick = (now: number) => { w.__frames.push([now, now - last]); last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      addEventListener('change', () => (w.__changed = performance.now()), true);
    });
    await page.waitForTimeout(60_000);
    const watch = await page.evaluate(() => {
      const f = ((window as any).__frames as [number, number][]).slice(1);
      const d = f.map((x) => x[1]).sort((a, b) => a - b);
      return { frames: d.length, fps: +(1000 / (d.reduce((s, x) => s + x, 0) / d.length)).toFixed(1), p99: +d[Math.floor(d.length * 0.99)].toFixed(1), max: +d.at(-1)!.toFixed(1), over40: f.filter((x) => x[1] > 40).map((x) => [+((x[0] - f[0][0]) / 1000).toFixed(1), +x[1].toFixed(1)]) };
    });
    const switches: [string, number][] = [];
    const press = async (label: string, selector: string) => {
      await page.locator(selector).click();
      await page.waitForTimeout(1000);
      const max = await page.evaluate(() => {
        const w = window as any;
        return Math.max(...(w.__frames as [number, number][]).filter((x) => x[0] >= w.__changed && x[0] < w.__changed + 900).map((x) => x[1]));
      });
      switches.push([label, +max.toFixed(1)]);
    };
    for (const round of [1, 2]) {
      for (const model of [...VEHICLES.slice(1), VEHICLES[0]]) await press(`${round}회 ${model}`, `.models label:has(input[value=${model}])`);
      for (const i of [1, 2, 3, 4, 5, 0]) await press(`${round}회 색${i}`, `.colors label >> nth=${i}`);
    }
    result[`dpr${dpr}`] = { load, watch, switches, errors };
    console.log(`dpr${dpr}`, JSON.stringify(result[`dpr${dpr}`]));
    await browser.close();
  }
} finally {
  save('stutter', result);
  await server.close();
}
