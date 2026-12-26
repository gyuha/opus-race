/** 화면: 해상도별 로딩·오류·메뉴·대화상자, 6색, 카메라 위상. `node tests/menu/screens.ts` */
import type { Browser, Page } from 'playwright-core';
import { launch, serve, VEHICLES } from '../lib.ts';
import { dir, save, waitMenu } from './common.ts';

const server = await serve('menu-screens', 5443);
const SIZES = [[1920, 1080], [1280, 720], [844, 390], [390, 844], [1024, 768], [2560, 1080]] as const;
const result: Record<string, unknown> = {};
const errors: string[] = [];

async function open(browser: Browser, w: number, h: number, expected = false) {
  const mobile = Math.min(w, h) < 500;
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  if (!expected) {
    page.on('console', (m) => m.type() === 'error' && errors.push(`${w}x${h} ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${w}x${h} ${e.message}`));
  }
  return page;
}

/** 잘림·화면 밖·서로 겹침·작은 누름 영역을 DOM에서 잰다. */
const layout = (page: Page, root: string) =>
  page.evaluate((root) => {
    const box = document.querySelector<HTMLElement>(root)!;
    const items = [...box.querySelectorAll<HTMLElement>('h1,h2,h2+p,.route,.models label,.specs div,.colors label,.start,[data-open],.credit-line,dl.keys div,ul li,form button')].filter((e) => e.getClientRects().length);
    const name = (e: HTMLElement) => `${e.tagName.toLowerCase()}.${e.className}:${(e.textContent || e.title).trim().slice(0, 10)}`;
    const r = items.map((e) => e.getBoundingClientRect());
    const issues: string[] = [];
    items.forEach((e, i) => {
      if (r[i].left < -0.5 || r[i].top < -0.5 || r[i].right > innerWidth + 0.5 || r[i].bottom > innerHeight + 0.5) issues.push(`화면 밖 ${name(e)} ${Math.round(r[i].right)},${Math.round(r[i].bottom)}`);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) issues.push(`가로 넘침 ${name(e)} ${e.scrollWidth}>${e.clientWidth}`);
      if (e.matches('button,label') && Math.min(r[i].width, r[i].height) < 44) issues.push(`44px 미만 ${name(e)} ${Math.round(r[i].width)}x${Math.round(r[i].height)}`);
      items.forEach((o, j) => {
        if (j <= i || e.contains(o) || o.contains(e)) return;
        const x = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left);
        const y = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top);
        if (x > 1 && y > 1) issues.push(`겹침 ${name(e)} / ${name(o)} ${Math.round(x)}x${Math.round(y)}`);
      });
    });
    const fonts = items.map((e) => parseFloat(getComputedStyle(e).fontSize));
    return { scroll: `${box.scrollHeight}/${box.clientHeight}`, minFont: Math.min(...fonts), issues };
  }, root);

async function size(browser: Browser, w: number, h: number) {
  const tag = `${w}x${h}`;
  const out = dir(`screens/${tag}`);
  { // 로딩: 도시 타일 응답을 붙잡는다.
    const page = await open(browser, w, h);
    await page.route('**/data/city/*', () => {});
    await page.goto(`${server.url}?course=shibuya`);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/loading.png` });
    await page.context().close();
  }
  {
    const page = await open(browser, w, h, true);
    await page.route('**/data/course.json', (route) => route.abort());
    await page.goto(`${server.url}?course=shibuya`);
    await page.locator('.loading-error').waitFor({ state: 'visible' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/error.png` });
    await page.context().close();
  }
  const page = await open(browser, w, h);
  await page.goto(`${server.url}?qa=1&seed=1&course=shibuya`);
  await waitMenu(page);
  await page.waitForTimeout(1200);
  for (const model of VEHICLES) {
    await page.locator(`.models label:has(input[value=${model}])`).click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/menu_${model}.png` });
  }
  const layouts: Record<string, unknown> = { menu: await layout(page, '.menu') };
  for (const id of ['controls', 'credits']) {
    await page.locator(`[data-open="${id}"]`).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${id}.png` });
    const dialog = `dialog[data-dialog="${id}"]`;
    const scroll = await page.locator(dialog).evaluate((d) => ({ sh: d.scrollHeight, ch: d.clientHeight }));
    if (scroll.sh > scroll.ch) {
      await page.locator(dialog).evaluate((d) => (d.scrollTop = d.scrollHeight));
      await page.screenshot({ path: `${out}/${id}_scrolled.png` });
    }
    layouts[id] = { ...scroll, ...(scroll.sh > scroll.ch ? {} : await layout(page, dialog)) };
    await page.locator(`${dialog} form button`).click();
  }
  result[tag] = layouts;
  console.log(tag, JSON.stringify(layouts));
  await page.context().close();
}

async function colors(browser: Browser) {
  const out = dir('colors');
  const page = await open(browser, 1280, 720);
  await page.goto(`${server.url}?qa=1&seed=1&time=0`);
  await waitMenu(page);
  for (const model of VEHICLES) {
    await page.locator(`.models label:has(input[value=${model}])`).click();
    for (const [i, label] of (await page.locator('.colors label').all()).entries()) {
      await label.click();
      await page.mouse.move(1200, 700);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/${model}_${i}.png`, clip: { x: 500, y: 280, width: 640, height: 340 } });
    }
    await page.screenshot({ path: `${out}/${model}_full.png` });
  }
  await page.context().close();
}

async function sway(browser: Browser) {
  const out = dir('sway');
  for (const [w, h] of [[1920, 1080], [390, 844], [2560, 1080]] as const) {
    for (const time of [12, 36]) {
      const page = await open(browser, w, h);
      await page.goto(`${server.url}?qa=1&seed=1&time=${time}`);
      await waitMenu(page);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/${w}x${h}_t${time}.png` });
      await page.context().close();
    }
  }
}

const a = await launch({ headless: true });
const b = await launch({ headless: true });
try {
  await Promise.all([
    (async () => { for (const [w, h] of SIZES) await size(a, w, h); })(),
    (async () => { await colors(b); await sway(b); })(),
  ]);
} finally {
  save('screens', { result, errors });
  console.log('콘솔 오류', errors.length, errors.slice(0, 5));
  await a.close();
  await b.close();
  await server.close();
}
