/**
 * C2. 프로덕션 빌드에서 두 차종을 동시에 검사한다.
 *   npm run check:race -- [--vehicle nexo] [--timeout 480]
 * 1) 실제 키보드 이벤트로 가속·조향·제동  2) 메뉴 → 카운트다운 → 2랩 완주 → 결과 화면, 콘솔 오류 0건.
 * 2)의 자동 운전은 게임패드 입력 경로만 쓴다(raceDriver.ts).
 *
 * UI에는 data-screen="menu"와 data-screen="result" 요소가 있어야 한다(docs/qa.md).
 */
import { parseArgs } from 'node:util';
import type { Browser, Page } from 'playwright-core';
import { FAULT, launch, openPage, readCourse, requireGpu, serve, waitForHook, writeResult } from './lib.ts';
import { installPad, type Telemetry } from './raceDriver.ts';

const { values } = parseArgs({
  options: { vehicle: { type: 'string' }, timeout: { type: 'string', default: '480' } },
});
const timeout = Number(values.timeout);
const vehicles = values.vehicle ? [values.vehicle] : ['ioniq5', 'nexo'];
const course = readCourse();

interface Check { name: string; ok: boolean; detail: string }

const sample = (page: Page) =>
  page.evaluate(() => {
    const state = window.__qa!.read();
    const car = state.vehicles[state.playerIndex];
    return {
      phase: state.phase,
      raceTime: state.raceTime,
      cars: state.vehicles.length,
      speed: car.speed,
      yawRate: car.yawRate,
      lap: car.lap,
      progress: car.progress,
      lapTimes: [...car.lapTimes],
      finishTime: car.finishTime,
      rank: car.rank,
    };
  });

const waitForPhase = (page: Page, phase: string, ms: number) =>
  page.waitForFunction((wanted) => window.__qa!.read().phase === wanted, phase, { timeout: ms });

async function open(browser: Browser, url: string, vehicle: string) {
  const { page, errors } = await openPage(browser, 1280, 720);
  await page.addInitScript(installPad, course);
  if (FAULT === 'no-keyboard') {
    // 게임보다 먼저 등록한 리스너가 방향 입력을 삼킨다.
    await page.addInitScript(() => addEventListener('keydown', (e) => /^(Arrow|Key[WASD])/.test(e.code) && e.stopImmediatePropagation(), true));
  }
  await page.goto(`${url}?qa=1&seed=1&vehicle=${vehicle}`);
  await requireGpu(page);
  await waitForHook(page);
  return { page, errors };
}

/** 키를 누른 동안의 변화를 본다. */
async function keyboard(page: Page, check: (name: string, ok: boolean, detail: string) => void): Promise<void> {
  await page.keyboard.press('Enter');
  await waitForPhase(page, 'racing', 10_000);
  const hold = async (keys: string[], ms: number) => {
    const before = await sample(page);
    for (const key of keys) await page.keyboard.down(key);
    await page.waitForTimeout(ms);
    const after = await sample(page);
    for (const key of keys) await page.keyboard.up(key);
    return { before, after };
  };
  for (const [label, up, left, right, down] of [
    ['방향키', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'],
    ['WASD', 'KeyW', 'KeyA', 'KeyD', 'KeyS'],
  ]) {
    const gas = await hold([up], 1500);
    check(`${label} 가속`, gas.after.speed > gas.before.speed + 2, `${gas.before.speed.toFixed(1)} → ${gas.after.speed.toFixed(1)}m/s`);
    const l = await hold([up, left], 350);
    check(`${label} 좌회전`, l.after.yawRate > 0.05, `yawRate ${l.after.yawRate.toFixed(3)}rad/s`);
    const r = await hold([up, right], 700);
    check(`${label} 우회전`, r.after.yawRate < -0.05, `yawRate ${r.after.yawRate.toFixed(3)}rad/s`);
    const brake = await hold([down], 500);
    check(`${label} 제동`, brake.after.speed < brake.before.speed - 2, `${brake.before.speed.toFixed(1)} → ${brake.after.speed.toFixed(1)}m/s`);
  }
}

async function race(page: Page, check: (name: string, ok: boolean, detail: string) => void) {
  const screen = (name: string) => page.locator(`[data-screen="${name}"]`).isVisible();
  check('메뉴 화면', (await sample(page)).phase === 'menu' && (await screen('menu')), 'phase=menu, [data-screen=menu] 표시');
  await page.keyboard.press('Enter');
  await waitForPhase(page, 'countdown', 3000);
  check('카운트다운', true, 'phase=countdown');
  await waitForPhase(page, 'racing', 10_000);
  await page.waitForTimeout(1000);
  const idle = await sample(page);
  check('AI 5대', idle.cars === 6, `차량 ${idle.cars}대`);
  check('입력 전 정지', Math.abs(idle.speed) < 0.5, `${idle.speed.toFixed(2)}m/s (플레이어가 내부 자동 운전이 아님)`);
  await page.evaluate(() => (window as unknown as { __pad: { start(): void } }).__pad.start());

  const started = Date.now();
  let best = idle.progress;
  let movedAt = started;
  let state = idle;
  while (state.phase === 'racing' && Date.now() - started < timeout * 1000) {
    await page.waitForTimeout(1000);
    state = await sample(page);
    if (state.progress > best + 5) {
      best = state.progress;
      movedAt = Date.now();
    } else if (Date.now() - movedAt > 30_000) break;
  }
  check('2랩 완주', state.phase === 'finished' && state.lapTimes.length === 2 && state.finishTime !== null,
    `phase=${state.phase} 랩 ${state.lapTimes.map((t) => t.toFixed(1)).join(' + ')} 진행 ${state.progress.toFixed(0)}m / ${(course.length * 2).toFixed(0)}m`);
  await page.waitForTimeout(500);
  check('결과 화면', state.phase === 'finished' && (await screen('result')), '[data-screen=result] 표시');
  const telemetry = await page.evaluate(() => (window as unknown as { __pad: { telemetry: Telemetry } }).__pad.telemetry);
  return { rank: state.rank, finishTime: state.finishTime, lapTimes: state.lapTimes, ...telemetry };
}

async function run(url: string, vehicle: string) {
  const checks: Check[] = [];
  const check = (name: string, ok: boolean, detail: string) => {
    checks.push({ name, ok, detail });
    console.log(`[${vehicle}] ${ok ? '통과' : '실패'} ${name}: ${detail}`);
  };
  const browser = await launch({ headless: true });
  const errors: string[] = [];
  let summary: object | null = null;
  try {
    const keys = await open(browser, url, vehicle);
    await keyboard(keys.page, check);
    errors.push(...keys.errors);
    await keys.page.context().close();

    const full = await open(browser, url, vehicle);
    summary = await race(full.page, check);
    errors.push(...full.errors);
  } catch (error) {
    check('실행', false, error instanceof Error ? error.message.split('\n')[0] : String(error));
  } finally {
    await browser.close();
  }
  check('콘솔 오류 0건', errors.length === 0, errors.length ? errors.slice(0, 5).join(' | ') : '0건');
  return { vehicle, checks, summary, errors };
}

const server = await serve('race', 5430);
try {
  const runs = await Promise.all(vehicles.map((vehicle) => run(server.url, vehicle)));
  const failed = runs.flatMap((r) => r.checks.filter((c) => !c.ok).map((c) => `${r.vehicle}: ${c.name}`));
  console.log(`→ ${writeResult('race', { runs, failed })}`);
  console.log(failed.length ? `실패 ${failed.length}건: ${failed.join(', ')}` : '모두 통과');
  if (failed.length) process.exitCode = 1;
} finally {
  await server.close();
}
