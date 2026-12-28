/** 시작 버튼 잠금: 느린 회선의 네 순간, 잠긴 동안의 입력 무시, 열린 뒤 한 번에 출발, 내려받기 재시도와 오류 화면 뒤 다시 불러오기. `node tests/menu/startLock.ts` */
import { launch } from '../lib.ts';
import { dir, info, serveCounted } from './common.ts';

const OUT = dir('startlock');
/** DevTools의 Fast 4G 값(tests/menu/load.ts와 같다). */
const FAST4G = { offline: false, latency: 165, downloadThroughput: (9e6 * 0.9) / 8, uploadThroughput: (1.5e6 * 0.9) / 8 };
const server = await serveCounted('startlock', 5445);
const browser = await launch({ headless: true });
let failed = 0;
const check = (tag: string, name: string, ok: boolean, detail = '') => {
  if (!ok) failed++;
  console.log(`${tag} ${ok ? '통과' : '실패'} ${name} ${detail}`);
};

async function open(width: number, height: number, query: string, slow: boolean) {
  const touch = width < 1000;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (m: any) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e: Error) => errors.push(e.message));
  await page.addInitScript(() => ((window as any).__emits = []));
  if (slow) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', FAST4G);
  }
  await page.goto(`${server.url}?qa=1&seed=1${query}`);
  return { page, context, errors, touch };
}
const button = (page: any) =>
  page.evaluate(() => {
    const b = document.querySelector<HTMLButtonElement>('.menu .start')!;
    const s = window.__qa!.read();
    return { text: b.querySelector('span')!.textContent, disabled: b.getAttribute('aria-disabled'), busy: b.getAttribute('aria-busy'), wait: b.hasAttribute('data-wait'),
      cursor: getComputedStyle(b).cursor, focus: document.activeElement === b, ready: s.startReady, progress: s.loadProgress, pending: s.startPending, phase: s.phase };
  });

/** 잠긴 버튼에 모든 방법으로 누른다. */
async function hammer(page: any, touch: boolean) {
  const box = (await page.locator('.menu .start').boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.click(x, y);
  await page.mouse.dblclick(x, y);
  if (touch) for (let i = 0; i < 3; i++) await page.touchscreen.tap(x, y);
  await page.locator('.menu .start').focus();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Enter');
    await page.keyboard.press('NumpadEnter');
    await page.keyboard.press('Space');
  }
}

try {
  for (const [w, h] of [[1440, 810], [844, 390], [390, 844]]) {
    const tag = `${w}x${h}`;
    const { page, context, errors, touch } = await open(w, h, '&course=shibuya', true);
    await page.locator('.menu .start').waitFor({ state: 'visible', timeout: 120_000 });
    await page.waitForFunction(() => window.__qa);
    const moment = async (name: string, wait: () => boolean) => {
      await page.waitForFunction(wait, undefined, { timeout: 300_000, polling: 'raf' });
      await page.screenshot({ path: `${OUT}/${tag}_${name}.png` });
      const b = await button(page);
      console.log(tag, name, JSON.stringify(b));
      return b;
    };
    const zero = await moment('1_start', () => true);
    check(tag, '처음부터 잠김', zero.disabled === 'true' && zero.busy === 'true' && zero.wait && zero.cursor === 'progress' && zero.focus, zero.text);
    await hammer(page, touch);
    await moment('2_half', () => window.__qa!.read().loadProgress >= 0.5);
    await hammer(page, touch);
    const car = await moment('3_car', () => window.__qa!.read().loadProgress === 1 && !window.__qa!.read().startReady);
    check(tag, '도시 완료 뒤 차 대기', car.text === '차 준비 중…' && car.disabled === 'true', car.text);
    await hammer(page, touch);
    let now = await info(page);
    check(tag, '잠긴 동안 start를 보내지 않음', now.starts === 0 && now.phase === 'menu' && !(await button(page)).pending, `start ${now.starts}회`);
    check(tag, '초점 유지', (await button(page)).focus);
    // 잠긴 동안 누른 Space를 풀린 뒤에 뗀다.
    const held = !(await button(page)).ready;
    await page.keyboard.down('Space');
    await page.waitForFunction(() => window.__qa!.read().startReady, undefined, { timeout: 300_000 });
    await page.keyboard.up('Space');
    await page.waitForTimeout(1200);
    const open_ = await moment('4_ready', () => true);
    now = await info(page);
    check(tag, '예약 출발 없음', now.starts === 0 && now.phase === 'menu', `${held ? 'Space를 누른 채 열림, ' : ''}start ${now.starts}회`);
    check(tag, '열리면 레이스 시작', open_.text === '레이스 시작' && open_.disabled === 'false' && !open_.wait && open_.cursor === 'pointer', open_.text);

    // 새 차를 고른 바로 그 순간(화면이 아직 안 바뀐 때)의 누름도 무시한다.
    const instant = await page.evaluate(() => {
      document.querySelector<HTMLInputElement>('.menu input[value="creta"]')!.click();
      const ready = window.__qa!.read().startReady;
      document.querySelector<HTMLButtonElement>('.menu .start')!.click();
      return { ready, starts: (window as any).__emits.filter((t: string) => t === 'start').length, phase: window.__qa!.read().phase };
    });
    check(tag, '새 차를 고르면 즉시 잠김', !instant.ready && instant.starts === 0 && instant.phase === 'menu', JSON.stringify(instant));
    const pick = async (model: string) => {
      await page.locator(`.menu label:has(input[value="${model}"])`).click();
      await page.waitForFunction(() => window.__qa!.read().startReady, undefined, { timeout: 300_000 });
      await page.waitForTimeout(400);
    };
    // 두 차를 한 번씩 받아 둔 뒤에, 오가며 모습이 바뀌는지 센다.
    for (const model of ['creta', 'ioniq5n']) await pick(model);
    await page.evaluate(() => {
      const b = document.querySelector('.menu .start')!;
      (window as any).__looks = 0;
      new MutationObserver(() => b.hasAttribute('data-wait') && (window as any).__looks++).observe(b, { attributes: true, attributeFilter: ['data-wait'] });
    });
    for (const model of ['creta', 'ioniq5n', 'creta', 'ioniq5n']) await pick(model);
    const looks = await page.evaluate(() => (window as any).__looks);
    check(tag, '받은 차로 바꿀 때 깜빡임 없음', looks === 0, `잠긴 모습 ${looks}회`);

    await page.locator('.menu .start').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__qa!.read().phase === 'countdown', undefined, { timeout: 10_000 }).catch(() => {});
    now = await info(page);
    check(tag, '열린 뒤 Enter 한 번에 출발', now.phase === 'countdown' && now.starts === 1, `${now.phase}, start ${now.starts}회`);
    await page.keyboard.press('KeyP');
    await page.locator('[data-screen="pause"] [data-do="exit"]').click();
    await page.waitForTimeout(400);
    const back = await button(page);
    check(tag, '메뉴로 돌아오면 바로 열림', back.text === '레이스 시작' && back.disabled === 'false' && !back.wait, back.text);
    check(tag, '콘솔 오류 없음', errors.length === 0, errors.slice(0, 3).join(' | '));
    await context.close();
  }
  // start=1은 지금처럼 저절로 출발한다.
  const direct = await open(1440, 810, '&course=gwanghwamun&start=1', false);
  await direct.page.waitForFunction(() => window.__qa?.read().phase === 'racing', undefined, { timeout: 180_000 }).catch(() => {});
  check('direct', 'start=1 바로 출발', (await direct.page.evaluate(() => window.__qa!.read().phase)) === 'racing');
  check('direct', '콘솔 오류 없음', direct.errors.length === 0, direct.errors.slice(0, 3).join(' | '));
  await direct.context.close();

  // 도시 파일 하나가 두 번 끊기면 세 번째에 받고, 계속 끊기면 세 번 뒤 오류 화면. '다시 불러오기' 뒤에는 정상 출발.
  for (const failures of [2, Infinity]) {
    const tag = failures === 2 ? 'retry' : 'error';
    const context = await browser.newContext({ viewport: { width: 1440, height: 810 } });
    const page = await context.newPage();
    const exceptions: string[] = [];
    let target = '';
    let tries = 0;
    await page.addInitScript(() => ((window as any).__emits = []));
    await page.route('**/city/*.glb', (route) => {
      target ||= route.request().url();
      if (route.request().url() === target && tries++ < failures) return route.abort('failed');
      return route.continue();
    });
    await page.goto(`${server.url}?qa=1&seed=1&course=shibuya`);
    if (failures === Infinity) {
      const panel = page.locator('.loading-error');
      await panel.waitFor({ state: 'visible', timeout: 120_000 });
      check(tag, '세 번 받아 보고 오류 화면', tries === 3, `시도 ${tries}회`);
      // 초점이 '다시 불러오기'에 있어 Enter·Space는 그 버튼을 누른다. 초점을 뺀 뒤 눌러도 출발하지 않아야 한다.
      check(tag, "초점은 '다시 불러오기'", await panel.locator('button').evaluate((b) => b === document.activeElement));
      await panel.locator('button').evaluate((b) => (b as HTMLElement).blur());
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      let state = await info(page);
      check(tag, '오류 화면에서는 start를 보내지 않음', state.starts === 0 && state.phase === 'menu', `start ${state.starts}회`);
      await page.unroute('**/city/*.glb');
      await Promise.all([page.waitForEvent('load'), panel.locator('button').click()]);
    }
    page.on('pageerror', (e) => exceptions.push(e.message));
    await page.waitForFunction(() => window.__qa?.read().startReady, undefined, { timeout: 180_000 });
    if (failures === 2) check(tag, '두 번 끊겨도 받음', tries === 3 && !(await page.locator('.loading-error').isVisible()), `시도 ${tries}회`);
    await page.locator('.menu .start').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__qa!.read().phase === 'countdown', undefined, { timeout: 10_000 }).catch(() => {});
    const state = await info(page);
    check(tag, failures === 2 ? '재시도 뒤 출발' : '다시 불러온 뒤 출발', state.phase === 'countdown' && state.starts === 1, `${state.phase}, start ${state.starts}회`);
    check(tag, '예외 없음', exceptions.length === 0, exceptions.slice(0, 3).join(' | '));
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
  console.log('실패', failed);
  if (failed) process.exitCode = 1;
}
