/** 터치: CDP로 손가락을 여러 개 눌러 입력과 차의 반응을 본다. `node tests/hud/touch.ts` */
import { join } from 'node:path';
import { build, preview } from 'vite';
import { launch, ROOT } from '../lib.ts';
import { dir, open, phase, save } from './common.ts';

// UI가 보낸 touchInput 값을 남기는 것만 다른 프로덕션 빌드(게임 소스는 그대로).
const outDir = join(ROOT, 'tests/results/dist-hud-touch');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-touch-input', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/core/events.ts')) return;
      const out = code.replace('const set = this.listeners[type];', "if (type === 'touchInput') (globalThis as any).__touch = payload[0]; if (type === 'respawn' && (payload[0] as { vehicle?: number } | undefined)?.vehicle === 0) (globalThis as any).__respawns = ((globalThis as any).__respawns ?? 0) + 1; const set = this.listeners[type];");
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const vite = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5452, host: '127.0.0.1' } });
const server = { url: vite.resolvedUrls!.local[0], close: () => vite.close() };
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
    return { phase: s.phase, paused: s.paused, speed: +c.speed.toFixed(2), throttle: c.throttle, brake: c.brake, yawRate: +c.yawRate.toFixed(3), sent: JSON.stringify((window as any).__touch ?? null),
      down: [...document.querySelectorAll<HTMLElement>('[data-touch].down')].map((e) => e.dataset.touch).join(',') };
  });
  const log = async (name: string, ok: (c: Awaited<ReturnType<typeof car>>) => boolean, wait = 500) => {
    await page.waitForTimeout(wait);
    const now = await car();
    results.push({ tag, name, ok: ok(now), ...now });
    console.log(tag, ok(now) ? '통과' : '실패', name, JSON.stringify(now));
  };
  /** 손가락을 모두 뗀다. 하나만 뗄 때는 touchEnd에 그 손가락을 준다. */
  const release = () => touch('touchEnd');
  const input = (throttle: number, brake: number, steer: number) => JSON.stringify({ throttle, brake, steer, handbrake: false });
  const center2 = async (selector: string, id: number) => {
    const box = (await page.locator(selector).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
  };

  await page.locator('.start').tap();
  await phase(page, 'racing', 30_000);
  const gas = await center('throttle', 1), right = await center('right', 2), left = await center('left', 2);

  await touch('touchStart', [gas]);
  await log('가속만', (c) => c.throttle === 1 && c.sent === input(1, 0, 0) && c.speed > 2, 1500);
  await touch('touchStart', [gas, right]);
  await log('가속 + 오른쪽 함께', (c) => c.sent === input(1, 0, -1) && c.yawRate < -0.03 && c.down.includes('right') && c.down.includes('throttle'), 600);
  await touch('touchMove', [gas, left]);
  await log('누른 채 왼쪽으로 밀기', (c) => c.sent === input(1, 0, 1) && c.down.includes('left') && !c.down.includes('right'), 900);
  await touch('touchEnd', [left]);
  await log('조향 손가락만 뗌', (c) => c.throttle === 1 && c.sent === input(1, 0, 0) && c.down === 'throttle', 800);
  await release();
  await log('모두 뗌', (c) => c.throttle === 0 && c.brake === 0 && c.sent === input(0, 0, 0) && c.down === '');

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
  const pressed2 = () => page.locator('.hud .sound').getAttribute('aria-pressed');
  const note = (name: string, ok: boolean, detail: string) => {
    results.push({ tag, name, ok, detail });
    console.log(tag, ok ? '통과' : '실패', name, detail);
  };
  const resume = async () => {
    if ((await car()).paused) await page.locator('[data-screen="pause"] [data-do="resume"]').tap();
    await page.waitForTimeout(400);
  };
  await touch('touchStart', [gas]);
  await page.waitForTimeout(500);
  const pauseAt = await center2('.pause-button', 3);
  await touch('touchStart', [gas, pauseAt]);
  await page.waitForTimeout(100);
  await touch('touchEnd', [pauseAt]);
  await log('가속 중 둘째 손가락으로 일시정지', (c) => c.paused, 500);
  await release();
  await resume();
  await log('둘째 손가락 일시정지 → 계속 뒤 남은 입력 없음', (c) => !c.paused && c.throttle === 0 && c.down === '', 300);

  // 가속만 계속하면 벽에 부딪혀 리타이어하고 조작이 막힌다. 달리며 누르는 항목은 출발선에서 다시 시작해 본다.
  const restart = async () => {
    await page.locator('.pause-button').tap();
    await page.locator('[data-screen="pause"] [data-do="restart"]').tap();
    await phase(page, 'countdown');
    await phase(page, 'racing', 30_000);
  };

  if (width > height) {
    // 휴대폰 가로: 음소거는 HUD에 없고 일시정지 창에 있다. 한 번 탭하면 한 번만 바뀐다.
    note('가로 HUD에는 음소거 버튼 없음', !(await page.locator('.hud .sound').isVisible()), '');
    await page.locator('.pause-button').tap();
    const sound = page.locator('[data-screen="pause"] .sound');
    const muteBefore = await sound.getAttribute('aria-pressed');
    await sound.tap();
    await page.waitForTimeout(400);
    const muteAfter = await sound.getAttribute('aria-pressed');
    note('일시정지 창에서 음소거는 한 번만', muteAfter !== muteBefore, `${muteBefore} → ${muteAfter}`);
    await log('음소거해도 일시정지 유지', (c) => c.paused, 0);
    if (muteAfter === 'true') await sound.tap();
    await resume();
  } else {
    await restart();
    await touch('touchStart', [gas]);
    await page.waitForTimeout(500);
    const muteAt = await center2('.hud .sound', 3);
    const muteBefore = await pressed2();
    await touch('touchStart', [gas, muteAt]);
    await page.waitForTimeout(100);
    await touch('touchEnd', [muteAt]);
    await page.waitForTimeout(300);
    note('가속 중 둘째 손가락으로 음소거', (await pressed2()) !== muteBefore, `${muteBefore} → ${await pressed2()}`);
    await log('음소거한 뒤에도 가속 유지', (c) => c.throttle === 1, 100);
    await release();

    // 한 손가락 탭이 두 번 눌리지 않는다(touchend와 click이 겹치지 않는다).
    const once = await pressed2();
    await page.locator('.hud .sound').tap();
    await page.waitForTimeout(400);
    note('한 손가락 음소거는 한 번만', (await pressed2()) !== once, `${once} → ${await pressed2()}`);
    if ((await pressed2()) === 'true') await page.locator('.hud .sound').tap();
  }

  // 버튼을 누른 손가락을 밖으로 밀어서 떼면 눌리지 않는다.
  await touch('touchStart', [pauseAt]);
  await touch('touchMove', [{ ...pauseAt, x: width / 2, y: height / 2 }]);
  await touch('touchEnd');
  await log('일시정지 버튼에서 밖으로 밀어 떼면 취소', (c) => !c.paused, 500);
  await resume();
  await page.waitForTimeout(600);
  // 달리는 중에는 6m 뒤로 옮긴 것을 진행 거리로 볼 수 없어 플레이어의 respawn 이벤트를 센다.
  const respawns = () => page.evaluate(() => ((window as any).__respawns ?? 0) as number);
  await restart();
  await touch('touchStart', [gas]);
  await page.waitForTimeout(500);
  const respawnAt = await center('respawn', 3);
  const from = await respawns();
  await touch('touchStart', [gas, respawnAt]);
  await page.waitForTimeout(100);
  await touch('touchEnd', [respawnAt]);
  await page.waitForTimeout(300);
  const to = await respawns();
  results.push({ tag, name: '가속 중 둘째 손가락으로 복귀', ok: to === from + 1, from, to });
  console.log(tag, to === from + 1 ? '통과' : '실패', '가속 중 둘째 손가락으로 복귀', from, to);
  await release();
  await page.waitForTimeout(3000);

  // 한 손가락 일시정지 → 계속
  if (!(await car()).paused) await page.locator('.pause-button').tap();
  await log('일시정지(한 손가락)', (c) => c.paused);
  await page.locator('[data-screen="pause"] [data-do="resume"]').tap();
  await log('계속 뒤 남은 입력 없음', (c) => !c.paused && c.throttle === 0 && c.down === '', 600);

  // 누른 채 일시정지(P 키) → 그대로 계속 → 손가락은 아직 화면에 있다.
  await touch('touchStart', [gas, right]);
  await page.waitForTimeout(400);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyP');
  await log('누른 채 일시정지·계속', (c) => !c.paused && c.throttle === 0 && c.down === '', 600);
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
  const before = await respawns();
  await page.locator('[data-touch="respawn"]').tap();
  await page.waitForTimeout(600);
  const after = await respawns();
  results.push({ tag, name: '복귀 버튼', ok: after === before + 1, before, after });
  console.log(tag, after === before + 1 ? '통과' : '실패', '복귀 버튼', before, after);
  results.push({ tag, name: '콘솔', errors });
  console.log(tag, '콘솔', errors.length, errors.slice(0, 3));
  await browser.close();
}

try {
  await run(844, 390);
  await run(390, 844);
  if ((results as { ok?: boolean }[]).some((r) => r.ok === false)) process.exitCode = 1;
} finally {
  save('touch', results);
  await server.close();
}
