/**
 * 메뉴에서 첫 입력을 줄 때의 프레임 멈춤. 매번 새 브라우저. 다른 작업 없이 단독으로 돌린다. `node tests/firstInput.ts`
 * 목표는 50ms 이하.
 */
import { launch, machineLoad, openPage, serve, waitForHook, writeResult } from './lib.ts';

const server = await serve('first-input', 5457);
const runs: object[] = [];
try {
  for (let round = 1; round <= 3; round++) {
    for (const input of ['click', 'key', 'enter'] as const) {
      const browser = await launch({ headless: false });
      const { page, errors } = await openPage(browser, 1920, 1080);
      await page.addInitScript(() => {
        const w = window as any;
        const Native = AudioContext;
        w.AudioContext = class extends Native { constructor(o?: AudioContextOptions) { super(o); w.__context = this; } };
      });
      await page.goto(`${server.url}?qa=1&seed=1&course=shibuya`);
      await page.locator('[data-screen="menu"]').waitFor({ state: 'visible', timeout: 120_000 });
      await waitForHook(page);
      await page.waitForTimeout(5000);
      await page.evaluate(() => {
        const w = window as any;
        w.__frames = [];
        const tick = (t: number) => { w.__frames.push(t); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => (w.__input ??= performance.now()), { capture: true });
      });
      await page.waitForTimeout(1500);
      if (input === 'click') await page.mouse.click(1500, 900);
      else await page.keyboard.press(input === 'key' ? 'KeyK' : 'Enter');
      await page.waitForTimeout(2000);
      const data = await page.evaluate(() => {
        const w = window as any;
        const frames = w.__frames as number[];
        const gaps = frames.slice(1).map((t, i) => ({ t, gap: t - frames[i] }));
        const max = (list: { gap: number }[]) => Math.round(Math.max(0, ...list.map((g) => g.gap)));
        return {
          before: max(gaps.filter((g) => g.t < w.__input)),
          after: max(gaps.filter((g) => g.t >= w.__input && g.t < w.__input + 1500)),
          audio: w.__context?.state as string,
        };
      });
      const run = { input, round, ...data, load1: machineLoad().load1, errors };
      runs.push(run);
      console.log(JSON.stringify(run));
      await browser.close();
    }
  }
} finally {
  writeResult('first-input', { runs });
  await server.close();
}
