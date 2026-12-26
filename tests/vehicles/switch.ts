/**
 * 차 바꾸기: 메뉴에서 빠르게 연속으로 바꾸기, 차를 다 읽기 전에 출발하기, 재시작 반복. `node tests/vehicles/switch.ts`
 * 화면에 나온 차와 상태의 차종이 같은지 보려고 garage와 renderer를 window에 내놓는 계측 빌드를 쓴다.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { build, preview } from 'vite';
import { launch, openPage, ROOT, VEHICLES, waitForHook } from '../lib.ts';

const OUT = join(ROOT, '.cache/preview/vehicles/qa/switch');
mkdirSync(OUT, { recursive: true });
const outDir = join(ROOT, 'tests/results/dist-switch');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-expose', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/main.ts')) return;
      const out = code.replace('// 메뉴에서 보이지 않는 가로수나', '(globalThis as any).__scene = { garage, renderer, scene: stage.scene };\n// 메뉴에서 보이지 않는 가로수나');
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5461, host: '127.0.0.1' } });
const url = server.resolvedUrls!.local[0];
const results: { name: string; ok: boolean; detail: string }[] = [];
const check = (name: string, ok: boolean, detail: string) => { results.push({ name, ok, detail }); console.log(ok ? '통과' : '실패', name, detail); };

const snapshot = (page: Page) => page.evaluate(() => {
  const s = window.__qa!.read();
  const { garage, renderer, scene } = (window as any).__scene;
  const wrong = s.vehicles.filter((v, i) => garage.shown[i]?.model !== v.model).map((v) => v.index);
  return {
    phase: s.phase, pending: s.startPending, player: s.vehicles[s.playerIndex].model,
    cars: s.vehicles.map((v) => v.model).join(' '), shown: s.vehicles.map((_, i) => garage.shown[i]?.model).join(' '), wrong,
    inScene: scene.children.filter((c: any) => c.isLOD).length,
    geometries: renderer.info.memory.geometries as number, textures: renderer.info.memory.textures as number, programs: renderer.info.programs.length as number,
  };
});
const pick = (page: Page, model: string) => page.locator(`label:has(input[name="model"][value="${model}"])`).click();

async function open(browser: Awaited<ReturnType<typeof launch>>, delayMs: number, vehicle = 'ioniq5n') {
  const opened = await openPage(browser, 1280, 720);
  if (delayMs) await opened.page.route('**/*.glb', async (route) => { await new Promise((r) => setTimeout(r, delayMs)); await route.continue(); });
  await opened.page.goto(`${url}?qa=1&seed=1&course=shibuya&vehicle=${vehicle}`);
  await opened.page.waitForFunction(() => (window as any).__scene, undefined, { timeout: 60_000 });
  await opened.page.locator('[data-screen="menu"]').waitFor({ state: 'visible', timeout: 120_000 });
  await opened.page.locator('.preload').waitFor({ state: 'hidden', timeout: 120_000 });
  return opened;
}

const browser = await launch({ headless: false });
const errors: string[] = [];
try {
  // 1. 다른 차를 미리 읽기 전과 뒤에 빠르게 바꾼다.
  for (const delay of [0, 800]) {
    const { page, errors: found } = await open(browser, delay);
    for (let i = 0; i < 40; i++) await pick(page, VEHICLES[(i * 3 + 1) % VEHICLES.length]);
    const last = VEHICLES[2];
    await pick(page, last);
    await page.waitForFunction(() => { const s = window.__qa!.read(); const g = (window as any).__scene.garage; return s.vehicles.every((v, i) => g.shown[i]?.model === v.model); }, undefined, { timeout: 90_000 });
    await page.waitForTimeout(1000);
    const s = await snapshot(page);
    check(`연속 41회 바꾸기 (GLB 지연 ${delay}ms)`, s.player === last && s.wrong.length === 0 && s.inScene === 6 && s.phase === 'menu', JSON.stringify(s));
    await page.screenshot({ path: join(OUT, `rapid_${delay}.png`) });
    errors.push(...found);
    await page.context().close();
  }

  // 2. 읽기 전에 출발. GLB를 늦추고 차를 바꾼 직후 Enter.
  for (const model of VEHICLES) {
    const first = model === 'ioniq5n' ? 'kona' : 'ioniq5n';
    const { page, errors: found } = await open(browser, 2500, first);
    await pick(page, model);
    await page.locator('.start').click();
    await page.waitForTimeout(300);
    const before = await snapshot(page);
    await page.screenshot({ path: join(OUT, `pending_${model}.png`) });
    const started = Date.now();
    await page.waitForFunction(() => window.__qa!.read().phase !== 'menu', undefined, { timeout: 90_000, polling: 50 });
    const at = await snapshot(page);
    check(`읽기 전 출발 ${first}→${model}`, at.phase === 'countdown' && at.wrong.length === 0 && at.player === model && at.inScene === 6,
      `누른 직후 phase=${before.phase} pending=${before.pending} 미준비 ${before.wrong.length}대, ${Date.now() - started}ms 뒤 ${at.phase} 미준비 ${at.wrong.length}대 (${at.shown})`);
    errors.push(...found);
    await page.context().close();
  }

  // 3. 일시정지 → 다시 시작 10회, 메뉴 → 다른 차 → 출발 8회. GPU 자원과 장면의 차 수가 늘지 않아야 한다.
  {
    const { page, errors: found } = await open(browser, 0);
    await waitForHook(page);
    await page.waitForTimeout(4000);
    await page.keyboard.press('Enter');
    const marks: Awaited<ReturnType<typeof snapshot>>[] = [];
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(i === 0 ? 4500 : 900);
      await page.keyboard.press('KeyP');
      await page.locator('[data-screen="pause"] [data-do="restart"]').click();
      await page.waitForTimeout(400);
      marks.push(await snapshot(page));
    }
    // 처음 화면에 잡히는 LOD는 그때 GPU에 올라가므로, 뒤 10회에서 더 늘지 않는지를 본다.
    const a = marks[19], b = marks.at(-1)!;
    console.log('geometries', marks.map((m) => m.geometries).join(' '));
    check('다시 시작 30회(뒤 10회 증가 없음)', marks.every((m) => m.phase === 'countdown' && m.wrong.length === 0 && m.inScene === 6) && b.geometries <= a.geometries && b.textures <= a.textures && b.programs <= a.programs,
      `geometries ${a.geometries}→${b.geometries} textures ${a.textures}→${b.textures} programs ${a.programs}→${b.programs} 장면의 차 ${b.inScene}`);
    const menus: Awaited<ReturnType<typeof snapshot>>[] = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('KeyP');
      await page.locator('[data-screen="pause"] [data-do="exit"]').click();
      await pick(page, VEHICLES[i % VEHICLES.length]);
      await page.locator('.start').click();
      await page.waitForFunction(() => window.__qa!.read().phase === 'countdown', undefined, { timeout: 30_000 });
      await page.waitForTimeout(400);
      menus.push(await snapshot(page));
    }
    const c = menus[3], d = menus[7];
    check('메뉴 → 차 바꾸기 → 출발 8회', menus.every((m) => m.wrong.length === 0 && m.inScene === 6) && d.geometries <= c.geometries && d.textures <= c.textures && d.programs <= c.programs,
      `4회째→8회째 geometries ${c.geometries}→${d.geometries} textures ${c.textures}→${d.textures} programs ${c.programs}→${d.programs}`);
    errors.push(...found);
    await page.context().close();
  }
} finally {
  check('콘솔 오류 0건', errors.length === 0, errors.slice(0, 5).join(' | ') || '0건');
  writeFileSync(join(OUT, 'switch.json'), JSON.stringify(results, null, 2));
  await browser.close();
  await server.close();
}
