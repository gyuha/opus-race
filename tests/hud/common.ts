/** HUD·터치·소리 점검 공통. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Browser, Page } from 'playwright-core';
import { readCourse, ROOT, waitForHook } from '../lib.ts';
import { installPad } from '../raceDriver.ts';

/** 복사본에서 돌릴 때는 QA_OUT으로 본 저장소의 폴더를 준다. */
const OUT = process.env.QA_OUT ?? join(ROOT, '.cache/preview/hud/qa');
export const dir = (name: string) => {
  const path = join(OUT, name);
  mkdirSync(path, { recursive: true });
  return path;
};
export const save = (name: string, data: object) => writeFileSync(join(dir('json'), `${name}.json`), JSON.stringify(data, null, 2));
export const course = readCourse();

export async function open(browser: Browser, url: string, width: number, height: number, touch = false, query = 'qa=1&seed=1&course=shibuya') {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`exception: ${e.message}`));
  await page.addInitScript(installPad, course);
  await page.goto(`${url}?${query}`);
  await page.locator('[data-screen="menu"]').waitFor({ state: 'visible', timeout: 120_000 });
  await waitForHook(page);
  return { page, context, errors };
}

export const phase = (page: Page, wanted: string, timeout = 20_000) =>
  page.waitForFunction((p) => window.__qa!.read().phase === p, wanted, { timeout, polling: 50 });
export const autopilot = (page: Page) => page.evaluate(() => (window as any).__pad.start());

/** 화면에 보이는 요소의 잘림·겹침·화면 밖·작은 누름 영역. */
export const layout = (page: Page) =>
  page.evaluate(() => {
    const selector = '.hud-place,.minimap,.street,.hud-time,.hud-tools button,.speed,.wrong-way,.lap-notice,.countdown,.touch button,.panel-box,.panel h2,.panel button,.volume input,.result th,.result td,.my-laps span';
    const items = [...document.querySelectorAll<HTMLElement>(selector)].filter((e) => e.checkVisibility());
    const name = (e: HTMLElement) => `${e.className || e.tagName.toLowerCase()}:${e.textContent!.trim().replace(/\s+/g, ' ').slice(0, 10)}`;
    const r = items.map((e) => e.getBoundingClientRect());
    const issues: string[] = [];
    items.forEach((e, i) => {
      if (r[i].left < -0.5 || r[i].top < -0.5 || r[i].right > innerWidth + 0.5 || r[i].bottom > innerHeight + 0.5) issues.push(`화면 밖 ${name(e)}`);
      if (e.clientWidth && e.scrollWidth > e.clientWidth + 1) issues.push(`가로 넘침 ${name(e)} ${e.scrollWidth}>${e.clientWidth}`);
      if (e.matches('.panel-box') && e.scrollHeight > e.clientHeight + 1) issues.push(`세로 스크롤 ${name(e)} ${e.scrollHeight}>${e.clientHeight}`);
      if (e.matches('button') && Math.min(r[i].width, r[i].height) < 44) issues.push(`44px 미만 ${name(e)} ${Math.round(r[i].width)}x${Math.round(r[i].height)}`);
      items.forEach((o, j) => {
        if (j <= i || e.contains(o) || o.contains(e)) return;
        const x = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left);
        const y = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top);
        if (x > 1 && y > 1) issues.push(`겹침 ${name(e)} / ${name(o)} ${Math.round(x)}x${Math.round(y)}`);
      });
    });
    return issues;
  });
