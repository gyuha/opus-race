/** 로딩·메뉴 점검 공통. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { build, preview } from 'vite';
import { ROOT, waitForHook } from '../lib.ts';

export const OUT = join(ROOT, '.cache/preview/menu/qa');
export const dir = (name: string) => {
  const path = join(OUT, name);
  mkdirSync(path, { recursive: true });
  return path;
};
export const save = (name: string, data: object) => writeFileSync(join(dir('json'), `${name}.json`), JSON.stringify(data, null, 2));

/** 프로덕션 빌드. 내보낸 명령 이름을 window.__emits에 남기는 것만 다르다(게임 소스는 그대로). */
export async function serveCounted(name: string, port: number) {
  const outDir = join(ROOT, `tests/results/dist-menu-${name}`);
  await build({
    root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
    plugins: [{
      name: 'qa-count-emits', enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/src/core/events.ts')) return;
        const out = code.replace('const set = this.listeners[type];', '(globalThis as any).__emits?.push(type); const set = this.listeners[type];');
        if (out === code) throw new Error('emit 계측 지점을 찾지 못했습니다');
        return out;
      },
    }],
  });
  const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port, host: '127.0.0.1' } });
  return { url: server.resolvedUrls!.local[0], close: () => server.close() };
}

export const menu = (page: Page) => page.locator('[data-screen="menu"]');
/** 차량 선택이 보이고 3D도 준비된 뒤. 메뉴는 도시를 읽는 동안에도 보인다. */
export async function waitMenu(page: Page): Promise<void> {
  await menu(page).waitFor({ state: 'visible', timeout: 60_000 });
  await page.locator('.preload').waitFor({ state: 'hidden', timeout: 120_000 });
  if (page.url().includes('qa=1')) await waitForHook(page);
}

export const info = (page: Page) =>
  page.evaluate(() => {
    const state = window.__qa!.read();
    const car = state.vehicles[state.playerIndex];
    const a = document.activeElement as HTMLInputElement | null;
    return {
      phase: state.phase, model: car.model, color: car.color, speed: car.speed, selection: state.selection,
      starts: ((window as any).__emits as string[]).filter((t) => t === 'start').length,
      focus: !a || a === document.body ? 'body' : `${a.tagName.toLowerCase()}${a.name ? `[${a.name}=${a.value}]` : a.dataset.open ? `[open=${a.dataset.open}]` : `"${a.textContent!.trim().slice(0, 14)}"`}`,
      focusVisible: !!a && a !== document.body && a.matches(':focus-visible'),
      dialog: document.querySelector<HTMLElement>('dialog[open]')?.dataset.dialog ?? null,
      checked: [...document.querySelectorAll<HTMLInputElement>('.menu input:checked')].map((i) => i.value),
    };
  });
