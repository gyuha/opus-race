/** 흐름: 마우스만 / 키보드만. `node tests/menu/flow.ts` */
import { launch, openPage, VEHICLES, waitStartReady } from '../lib.ts';
import { dir, info, save, serveCounted, waitMenu } from './common.ts';
import type { Page } from 'playwright-core';

const server = await serveCounted('flow', 5441);
const out = dir('flow');
const log: object[] = [];
const browser = await launch({ headless: false });

async function open() {
  const { page, errors } = await openPage(browser, 1280, 720);
  await page.addInitScript(() => ((window as any).__emits = []));
  await page.goto(`${server.url}?qa=1&seed=1&course=shibuya`);
  await waitMenu(page);
  await page.waitForTimeout(500);
  return { page, errors };
}
const step = async (page: Page, flow: string, name: string) => {
  await page.waitForTimeout(150);
  const s = await info(page);
  const row = { flow, name, ...s, speed: +s.speed.toFixed(1) };
  log.push(row);
  console.log(JSON.stringify(row));
  return row;
};
const racing = (page: Page) => page.waitForFunction(() => window.__qa!.read().phase === 'racing', undefined, { timeout: 15_000 });
const hold = async (page: Page, key: string, ms: number) => {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  const s = await info(page);
  await page.keyboard.up(key);
  return s;
};
const errors: string[] = [];

try {
  { // 마우스
    const { page, errors: e } = await open();
    const f = '마우스';
    await step(page, f, '메뉴 첫 화면');
    await page.locator(`.models label:has(input[value=${VEHICLES[1]}])`).click();
    await step(page, f, '둘째 차종 클릭');
    await page.locator('label[title="핑크"]').click();
    await step(page, f, '핑크 클릭');
    for (const id of ['controls', 'credits']) {
      await page.locator(`[data-open="${id}"]`).click();
      await step(page, f, `${id} 열기`);
      await page.screenshot({ path: `${out}/mouse_${id}.png` });
      await page.mouse.click(10, 10);
      await step(page, f, `${id} 바깥 클릭`);
      await page.locator(`dialog[data-dialog="${id}"] form button`).click();
      await step(page, f, `${id} 닫기`);
    }
    await waitStartReady(page);
    await page.locator('.start').dblclick();
    await step(page, f, '시작 더블클릭');
    await racing(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/mouse_race.png` });
    await step(page, f, '레이스');
    const gas = await hold(page, 'ArrowUp', 1500);
    log.push({ flow: f, name: '마우스로 출발한 뒤 방향키 가속', speed: gas.speed, focus: gas.focus });
    console.log('가속', gas.speed.toFixed(1), gas.focus);
    await page.locator('.pause-button').click();
    await page.locator('[data-screen="pause"] [data-do="exit"]').click();
    await waitMenu(page);
    await step(page, f, '일시정지 → 메뉴로');
    await page.screenshot({ path: `${out}/mouse_back.png` });
    await page.locator('.start').click();
    await step(page, f, '다시 시작');
    await racing(page);
    await step(page, f, '두 번째 레이스');
    errors.push(...e);
    await page.context().close();
  }
  { // 키보드
    const { page, errors: e } = await open();
    const f = '키보드';
    await step(page, f, '메뉴 첫 화면');
    const press = async (key: string, name = key) => {
      await page.keyboard.press(key);
      return step(page, f, name);
    };
    const toMenu = async (name: string) => {
      await page.keyboard.press('KeyP');
      await page.locator('[data-screen="pause"]').waitFor({ state: 'visible' });
      for (let i = 0; i < 8 && !(await info(page)).focus.includes('메뉴로'); i++) await page.keyboard.press('Tab');
      await press('Enter', name);
      await waitMenu(page);
    };
    // 한 바퀴 돌며 초점 순서를 본다.
    for (let i = 0; i < 8; i++) {
      await press('Tab', `Tab ${i + 1}`);
    }
    const tabTo = async (prefix: string, key = 'Tab') => {
      for (let i = 0; i < 12; i++) {
        if ((await info(page)).focus.startsWith(prefix)) return;
        await page.keyboard.press(key);
      }
      throw new Error(`초점이 ${prefix}에 가지 않음`);
    };
    await tabTo('input[model', 'Shift+Tab');
    await step(page, f, '차종에 초점');
    await page.screenshot({ path: `${out}/kb_focus_model.png` });
    await press('ArrowRight');
    await tabTo('input[color');
    await press('ArrowRight');
    await press('ArrowRight', 'ArrowRight 2');
    await page.screenshot({ path: `${out}/kb_focus_color.png` });
    await tabTo('button"레이스');
    await page.screenshot({ path: `${out}/kb_focus_start.png` });
    for (const id of ['controls', 'credits']) {
      await tabTo(`button[open=${id}]`);
      await page.screenshot({ path: `${out}/kb_focus_${id}_button.png` });
      for (const openKey of ['Enter', 'Space']) {
        await press(openKey, `${id} ${openKey}로 열기`);
        await page.screenshot({ path: `${out}/kb_${id}_${openKey}.png` });
        if (openKey === 'Enter') {
          await press('Tab', `${id} 안 Tab`);
          await press('Shift+Tab', `${id} 안 Shift+Tab`);
          await press('Escape', `${id} Escape`);
        } else {
          for (let i = 0; i < 8 && !(await info(page)).focus.includes('닫기'); i++) await page.keyboard.press('Tab');
          await press('Enter', `${id} 닫기에서 Enter`);
        }
      }
      // 대화상자 글을 누른 뒤의 Enter
      await press('Enter', `${id} 다시 열기`);
      await page.locator(`dialog[data-dialog="${id}"] h2`).click();
      await press('Enter', `${id} 열린 채 본문 초점 Enter`);
      await press('Escape', `${id} Escape 2`);
    }
    // 시작 버튼에서 Enter를 오래 누른다.
    await tabTo('button"레이스', 'Shift+Tab');
    await waitStartReady(page);
    await page.keyboard.down('Enter');
    for (let i = 0; i < 6; i++) await page.keyboard.down('Enter'); // 자동 반복
    await page.keyboard.up('Enter');
    await step(page, f, '시작 버튼 Enter(반복 포함)');
    await racing(page);
    await step(page, f, '레이스');
    const gas = await hold(page, 'ArrowUp', 1500);
    console.log('가속', gas.speed.toFixed(1), gas.focus);
    log.push({ flow: f, name: '키보드로 출발한 뒤 방향키 가속', speed: gas.speed, focus: gas.focus });
    await toMenu('메뉴 복귀');
    await step(page, f, '복귀 후');
    await press('Space', '시작 버튼 Space');
    await racing(page);
    await toMenu('메뉴 복귀 2');
    await tabTo('input[model', 'Shift+Tab');
    await press('Enter', '차종 라디오에서 Enter');
    await racing(page);
    await toMenu('메뉴 복귀 3');
    await tabTo('input[color');
    await press('Space', '색 라디오에서 Space');
    errors.push(...e);
    await page.context().close();
  }
} finally {
  save('flow', { log, errors });
  console.log('콘솔 오류', errors.length, errors.slice(0, 5));
  await browser.close();
  await server.close();
}
