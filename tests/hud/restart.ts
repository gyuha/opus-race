/** 완주 직후 순위 글자가 떠 있는 동안 Space·Enter로 재시작되지 않고, 결과표가 뜬 뒤에는 된다. `node tests/hud/restart.ts` */
import { join } from 'node:path';
import { build, preview } from 'vite';
import { launch, ROOT } from '../lib.ts';
import { open, phase, save } from './common.ts';

// 2랩을 돌지 않도록 플레이어를 바로 완주시키는 것만 다른 프로덕션 빌드(게임 소스는 그대로).
const outDir = join(ROOT, 'tests/results/dist-hud-restart');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-finish', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/gameplay/race.ts')) return;
      const out = code.replace('if (player.finishTime === null) return;', 'if ((globalThis as any).__finish) { (globalThis as any).__finish = false; player.finishTime = state.raceTime; } if (player.finishTime === null) return;');
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const vite = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5454, host: '127.0.0.1' } });
const results: { name: string; ok: boolean; detail: string }[] = [];
const note = (name: string, ok: boolean, detail = '') => {
  results.push({ name, ok, detail });
  console.log(ok ? '통과' : '실패', name, detail);
};

const browser = await launch({ headless: true });
try {
  const { page } = await open(browser, vite.resolvedUrls!.local[0], 1280, 720);
  const now = () => page.evaluate(() => window.__qa!.read().phase);
  const finish = async () => {
    await phase(page, 'racing', 30_000);
    await page.evaluate(() => ((window as any).__finish = true));
    await page.locator('.result[data-wait]').waitFor({ state: 'attached' });
  };
  // 누른 순간 순위 글자가 떠 있었는지 남긴다. 늦게 눌렀다면 검사가 성립하지 않는다.
  await page.evaluate(() => addEventListener('keydown', () => ((window as any).__waited ??= []).push(!!document.querySelector('.result[data-wait]')), true));

  await page.locator('.start').click();
  for (const key of ['Enter', 'Space']) {
    await finish();
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const waited = await page.evaluate(() => ((window as any).__waited as boolean[]).splice(0));
    note('순위 글자가 떠 있는 동안 Space·Enter 무시', (await now()) === 'finished' && waited.length === 2 && waited.every(Boolean), `phase=${await now()} data-wait=${waited}`);
    await page.locator('.result:not([data-wait])').waitFor();
    await page.keyboard.press(key);
    await page.waitForTimeout(300);
    note(`결과표가 뜬 뒤 ${key}로 재시작`, (await now()) === 'countdown', `phase=${await now()}`);
    await page.evaluate(() => ((window as any).__waited = []));
  }
} finally {
  save('restart', { results });
  await browser.close();
  await vite.close();
}
if (results.length !== 4 || results.some((r) => !r.ok)) process.exitCode = 1;
