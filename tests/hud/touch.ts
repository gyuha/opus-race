/** 터치: CDP로 손가락을 여러 개 눌러 입력과 차의 반응을 본다. `node tests/hud/touch.ts` */
import { launch, serve } from '../lib.ts';
import { dir, open, phase, save } from './common.ts';

const server = await serve('hud-touch', 5452);
const results: object[] = [];

async function run(width: number, height: number) {
  const tag = `${width}x${height}`;
  const browser = await launch({ headless: true });
  const { page, errors } = await open(browser, server.url, width, height, true);
  const cdp = await page.context().newCDPSession(page);
  const center = async (name: string, id: number) => {
    const box = (await page.locator(`[data-touch="${name}"]`).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
  };
  const touch = (type: string, touchPoints: object[] = []) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: touchPoints as never });
  const car = () => page.evaluate(() => {
    const s = window.__qa!.read();
    const c = s.vehicles[s.playerIndex];
    return { phase: s.phase, paused: s.paused, speed: +c.speed.toFixed(2), throttle: c.throttle, brake: c.brake, steer: Math.abs(c.steerAngle) < 0.01 ? 0 : +c.steerAngle.toFixed(3), yawRate: +c.yawRate.toFixed(3),
      down: [...document.querySelectorAll<HTMLElement>('[data-touch].down')].map((e) => e.dataset.touch).join(',') };
  });
  const log = async (name: string, ok: (c: Awaited<ReturnType<typeof car>>) => boolean, wait = 500) => {
    await page.waitForTimeout(wait);
    const now = await car();
    results.push({ tag, name, ok: ok(now), ...now });
    console.log(tag, ok(now) ? '통과' : '실패', name, JSON.stringify(now));
  };
  /** 가운데 화면을 누르지 않고 손가락을 모두 뗀다. */
  const release = () => touch('touchEnd');
  const center2 = async (selector: string, id: number) => {
    const box = (await page.locator(selector).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
  };

  await page.locator('.start').tap();
  await phase(page, 'racing', 30_000);
  const gas = await center('throttle', 1), right = await center('right', 2), left = await center('left', 2);

  await touch('touchStart', [gas]);
  await log('가속만', (c) => c.throttle === 1 && c.steer === 0 && c.speed > 2, 1500);
  await touch('touchStart', [gas, right]);
  await log('가속 + 오른쪽 함께', (c) => c.throttle === 1 && c.steer < 0 && c.yawRate < -0.03 && c.down.includes('right') && c.down.includes('throttle'), 600);
  await touch('touchMove', [gas, left]);
  await log('누른 채 왼쪽으로 밀기', (c) => c.throttle === 1 && c.steer > 0 && c.down.includes('left') && !c.down.includes('right'), 900);
  await touch('touchMove', [gas]);
  await log('조향 손가락만 뗌', (c) => c.throttle === 1 && c.steer === 0 && c.down === 'throttle', 800);
  await release();
  await log('모두 뗌', (c) => c.throttle === 0 && c.steer === 0 && c.brake === 0 && c.down === '');

  await touch('touchStart', [gas]);
  await page.waitForTimeout(500);
  await touch('touchMove', [await center('brake', 1)]);
  await log('가속에서 제동으로 밀기', (c) => c.brake === 1 && c.throttle === 0, 200);
  await release();
  await log('밀기 뒤 뗌', (c) => c.throttle === 0 && c.brake === 0 && c.down === '');

  await touch('touchStart', [gas]);
  await page.waitForTimeout(300);
  await touch('touchCancel');
  await log('touchCancel', (c) => c.throttle === 0 && c.down === '');

  await touch('touchStart', [gas]);
  await page.waitForTimeout(300);
  await page.evaluate(() => dispatchEvent(new Event('blur')));
  await log('창 포커스 잃음(누른 채)', (c) => c.throttle === 0 && c.down === '');
  await release();

  // 가속을 누른 채 다른 손가락으로 일시정지·음소거 버튼을 누른다.
  await touch('touchStart', [gas]);
  await page.waitForTimeout(500);
  const pauseAt = await center2('.pause-button', 3);
  await touch('touchStart', [gas, pauseAt]);
  await page.waitForTimeout(100);
  await touch('touchMove', [gas]);
  await log('가속 중 둘째 손가락으로 일시정지', (c) => c.paused, 500);
  const muteBefore = await page.locator('.hud .sound').getAttribute('aria-pressed').catch(() => null);
  if (!(await car()).paused) {
    const muteAt = await center2('.hud .sound', 3);
    await touch('touchStart', [gas, muteAt]);
    await page.waitForTimeout(100);
    await touch('touchMove', [gas]);
    await page.waitForTimeout(300);
    const muteAfter = await page.locator('.hud .sound').getAttribute('aria-pressed');
    results.push({ tag, name: '가속 중 둘째 손가락으로 음소거', ok: muteBefore !== muteAfter, muteBefore, muteAfter });
    console.log(tag, muteBefore !== muteAfter ? '통과' : '실패', '가속 중 둘째 손가락으로 음소거', muteBefore, muteAfter);
  }
  await release();
  await page.waitForTimeout(300);

  // 한 손가락 일시정지 → 계속
  if (!(await car()).paused) await page.locator('.pause-button').tap();
  await log('일시정지(한 손가락)', (c) => c.paused);
  await page.locator('[data-screen="pause"] [data-do="resume"]').tap();
  await log('계속 뒤 남은 입력 없음', (c) => !c.paused && c.throttle === 0 && c.steer === 0 && c.down === '', 600);

  // 누른 채 일시정지(P 키) → 그대로 계속 → 손가락은 아직 화면에 있다.
  await touch('touchStart', [gas, right]);
  await page.waitForTimeout(400);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyP');
  await log('누른 채 일시정지·계속', (c) => !c.paused && c.throttle === 0 && c.steer === 0 && c.down === '', 600);
  await release();
  await touch('touchStart', [gas]);
  await log('계속 뒤 다시 누르면 가속', (c) => c.throttle === 1, 500);
  await release();
  await log('다시 뗌', (c) => c.throttle === 0 && c.down === '');

  // 누른 채 일시정지하고, 멈춘 동안 뗀 뒤 계속
  await touch('touchStart', [gas]);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  await release();
  await page.locator('[data-screen="pause"] [data-do="resume"]').tap();
  await log('멈춘 동안 뗀 뒤 계속', (c) => !c.paused && c.throttle === 0 && c.down === '', 600);

  await page.screenshot({ path: `${dir('touch')}/${tag}.png` });
  await touch('touchStart', [await center('handbrake', 1)]);
  await page.waitForTimeout(200);
  const pressed = await car();
  await release();
  results.push({ tag, name: '핸드브레이크 버튼 표시', ok: pressed.down === 'handbrake', ...pressed });
  const progress = () => page.evaluate(() => { const s = window.__qa!.read(); return s.vehicles[s.playerIndex].progress; });
  const before = await progress();
  await page.locator('[data-touch="respawn"]').tap();
  await page.waitForTimeout(600);
  const after = await progress();
  results.push({ tag, name: '복귀 버튼', ok: after < before, before, after });
  console.log(tag, after < before ? '통과' : '실패', '복귀 버튼', before.toFixed(1), after.toFixed(1));
  results.push({ tag, name: '콘솔', errors });
  console.log(tag, '콘솔', errors.length, errors.slice(0, 3));
  await browser.close();
}

try {
  await run(844, 390);
  await run(390, 844);
} finally {
  save('touch', results);
  await server.close();
}
