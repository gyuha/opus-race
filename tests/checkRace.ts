/**
 * C2. 프로덕션 빌드에서 모든 차종을 검사한다. 차종마다 Chrome을 따로 띄워 --concurrency대씩 동시에 돌린다.
 *   npm run check:race -- [--vehicle <id>[,<id>]] [--concurrency 4] [--timeout 480] [--course shibuya|gwanghwamun]
 * 1) 메뉴에서 마우스·키보드로 차종·색 선택  2) 실제 키보드 이벤트로 가속·조향·제동  3) 메뉴 → 카운트다운 → 2랩 완주 → 결과 화면, 콘솔 오류 0건.
 * 3)의 자동 운전은 게임패드 입력 경로만 쓴다(raceDriver.ts).
 * 첫 차종에서는 코스 선택 → 읽는 중의 출발 누름 무시 → 코스 다시 고르기도 본다.
 *
 * UI에는 data-screen="menu"와 data-screen="result" 요소가 있어야 한다(docs/qa.md).
 */
import { parseArgs } from 'node:util';
import type { Browser, Locator, Page } from 'playwright-core';
import { COURSE_IDS, type CourseId } from '../src/core/course.ts';
import { courseOption, FAULT, launch, openPage, readCourse, requireGpu, serve, VEHICLES, waitForHook, waitStartReady, writeResult } from './lib.ts';
import { installPad, type Telemetry } from './raceDriver.ts';

const { values } = parseArgs({
  options: { vehicle: { type: 'string' }, concurrency: { type: 'string', default: '4' }, timeout: { type: 'string', default: '480' }, course: { type: 'string', default: 'shibuya' } },
});
const timeout = Number(values.timeout);
const concurrency = Number(values.concurrency);
// 0이면 아무 차도 돌리지 않고 통과가 된다.
if (!Number.isInteger(concurrency) || concurrency < 1) throw new Error(`--concurrency는 1 이상의 정수여야 합니다: ${values.concurrency}`);
const vehicles: string[] = values.vehicle ? values.vehicle.split(',') : VEHICLES;
const track = courseOption(values.course);
const course = readCourse(track.id);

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
  if (FAULT === 'no-select') {
    // 메뉴의 라디오 변경이 게임에 전달되지 않는다.
    await page.addInitScript(() => addEventListener('change', (e) => e.stopImmediatePropagation(), true));
  }
  await page.goto(`${url}?qa=1&seed=1&vehicle=${vehicle}${track.query}`);
  await requireGpu(page);
  await waitForHook(page);
  return { page, errors };
}

/** 메뉴에서 고른 차종·색이 차에 반영되고, 그대로 출발하고, 메뉴에 돌아와도 남는지 본다. */
async function selection(page: Page, vehicle: string, check: (name: string, ok: boolean, detail: string) => void): Promise<void> {
  const menu = page.locator('[data-screen="menu"]');
  const radio = (name: string, value: string) => menu.locator(`input[name="${name}"][value="${value}"]`);
  const picked = () =>
    page.evaluate(() => {
      const state = window.__qa!.read();
      const { model, color } = state.vehicles[state.playerIndex];
      const checked = [...document.querySelectorAll<HTMLInputElement>('[data-screen="menu"] input[name="model"]:checked, [data-screen="menu"] input[name="color"]:checked')].map((i) => i.value);
      return { phase: state.phase, car: `${model} ${color}`, checked: checked.join(' ') };
    });
  const expect = async (name: string, wanted: string, phase = 'menu') => {
    await page.waitForTimeout(200);
    const now = await picked();
    check(name, now.phase === phase && now.car === wanted && (phase !== 'menu' || now.checked === wanted),
      `차 ${now.car}, 선택 표시 ${now.checked}, phase=${now.phase} (기대 ${wanted})`);
  };
  await menu.waitFor({ state: 'visible' });
  const values = (name: string) => menu.locator(`input[name="${name}"]`).evaluateAll((all) => all.map((i) => (i as HTMLInputElement).value));
  const colors = await values('color');
  // 라디오 순서에서 검사 차종의 바로 앞. 여기서 오른쪽 방향키를 누르면 검사 차종이 된다.
  const models = await values('model');
  const other = models.at(models.indexOf(vehicle) - 1)!;

  // 라디오는 견본에 덮여 있으므로 사용자처럼 label을 누른다.
  const label = (name: string, value: string) => menu.locator(`label:has(input[name="${name}"][value="${value}"])`);
  await label('model', other).click();
  await label('color', colors[2]).click();
  await expect('마우스로 차종·색 선택', `${other} ${colors[2]}`);
  await radio('model', other).focus();
  await page.keyboard.press('ArrowRight');
  await radio('color', colors[2]).focus();
  await page.keyboard.press('ArrowRight');
  const chosen = `${vehicle} ${colors[3]}`;
  await expect('방향키로 차종·색 선택', chosen);
  await waitStartReady(page);
  await page.keyboard.press('Enter');
  await waitForPhase(page, 'countdown', 3000);
  await expect('고른 차로 출발', chosen, 'countdown');
  await page.keyboard.press('KeyP');
  await page.locator('[data-screen="pause"] [data-do="exit"]').click();
  await waitForPhase(page, 'menu', 3000);
  await expect('메뉴 복귀 후 선택 유지', chosen);
}

type Report = (name: string, ok: boolean, detail: string) => void;

/** 코스 선택 → 도시를 읽는 중에 차를 바꾸고 출발을 눌러도 무시 → 다 읽은 뒤 출발 → 코스 다시 고르기. 코스 매개변수 없이 연다. */
async function courseFlow(browser: Browser, url: string, vehicle: string, check: Report): Promise<string[]> {
  const { page, errors } = await openPage(browser, 1280, 720);
  const data: string[] = [];
  page.on('request', (request) => new URL(request.url()).pathname.includes('/data/') && data.push(request.url()));
  // 도시 타일을 붙잡아 두어, '읽는 중'이 기계 속도와 무관하게 유지되게 한다.
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  await page.route('**/city/*.glb', async (route) => {
    await held;
    await route.continue();
  });
  if (FAULT === 'no-select') {
    await page.addInitScript(() => addEventListener('change', (e) => e.stopImmediatePropagation(), true));
  }
  const chooser = page.locator('[data-screen="course"]');
  const menu = page.locator('[data-screen="menu"]');
  const card = (id: string) => chooser.locator(`button[data-id="${id}"]`);
  const car = () =>
    page.evaluate(() => {
      const state = window.__qa!.read();
      const { model, color } = state.vehicles[state.playerIndex];
      const checked = [...document.querySelectorAll<HTMLInputElement>('[data-screen="menu"] input[name="model"]:checked, [data-screen="menu"] input[name="color"]:checked')].map((i) => i.value);
      return { car: `${model} ${color}`, checked: checked.join(' '), phase: state.phase, pending: state.startPending, progress: state.loadProgress };
    });
  const shows = async (name: string, id: CourseId) => {
    const shown = await menu.locator('.route-name').innerText();
    const km = await menu.locator('[data-km]').innerText();
    const wanted = (readCourse(id).length / 1000).toFixed(2);
    check(name, shown === names[id] && km === wanted, `${shown} ${km}km (기대 ${names[id]} ${wanted}km)`);
  };

  await page.goto(`${url}?qa=1&seed=1&vehicle=${vehicle}`);
  await chooser.waitFor({ state: 'visible' });
  await page.waitForLoadState('networkidle');
  const names = Object.fromEntries(await Promise.all(COURSE_IDS.map(async (id) => [id, await card(id).locator('b').innerText()]))) as Record<CourseId, string>;
  const idle = async () => (await chooser.isVisible()) && data.length === 0 && (await page.evaluate(() => !window.__qa));
  check('코스 선택이 도시 자료 없이 뜸', await idle(), `도시 자료 요청 ${data.length}건`);
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(key);
  await page.waitForTimeout(500);
  check('방향키만으로는 넘어가지 않음', await idle(), `도시 자료 요청 ${data.length}건, ${page.url()}`);

  await card(track.id).click();
  await menu.waitFor({ state: 'visible' });
  await page.waitForFunction(() => window.__qa);
  await shows('고른 코스의 차량 선택', track.id);
  const models = await menu.locator('input[name="model"]').evaluateAll((all) => all.map((i) => (i as HTMLInputElement).value));
  const model = models.find((id) => id !== vehicle)!;
  const color = await menu.locator('input[name="color"]').nth(2).getAttribute('value');
  await menu.locator(`label:has(input[name="model"][value="${model}"])`).click();
  await menu.locator(`label:has(input[name="color"][value="${color}"])`).click();
  // 잠긴 버튼은 aria-disabled라 Playwright의 대기를 건너뛰고 누른다.
  await menu.locator('.start').click({ force: true });
  await menu.locator('.start').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  const waiting = await car();
  check('읽는 중의 클릭·Enter·Space는 무시',
    waiting.phase === 'menu' && !waiting.pending && waiting.progress < 1 && (await menu.locator('.start').getAttribute('aria-disabled')) === 'true',
    `phase=${waiting.phase} 출발 대기=${waiting.pending} 진행 ${(waiting.progress * 100).toFixed(0)}%`);
  release();
  await waitStartReady(page);
  await page.waitForTimeout(1000);
  const opened = await car();
  check('다 읽어도 저절로 출발하지 않음', opened.phase === 'menu' && !opened.pending, `phase=${opened.phase} 출발 대기=${opened.pending}`);
  await menu.locator('.start').click();
  await waitForPhase(page, 'countdown', 5000);
  const gone = await car();
  check('읽은 뒤 누르면 고른 차로 출발', gone.car === `${model} ${color}`, `차 ${gone.car} (기대 ${model} ${color})`);

  await page.keyboard.press('KeyP');
  await page.locator('[data-screen="pause"] [data-do="exit"]').click();
  await waitForPhase(page, 'menu', 3000);
  await page.keyboard.press('KeyM');
  const muted = (screen: Locator) => screen.locator('.sound').getAttribute('aria-pressed');
  await page.waitForTimeout(200);
  check('음소거', (await muted(menu)) === 'true', 'M 키');

  const before = errors.length;
  await Promise.all([page.waitForURL((u) => !u.searchParams.has('course'), { waitUntil: 'commit' }), menu.locator('.route').click()]);
  // 이전 화면이 읽던 파일이 페이지 이동으로 끊긴 것은 오류로 세지 않는다.
  errors.push(...errors.splice(before).filter((e) => !e.includes('net::ERR_ABORTED')));
  await chooser.waitFor({ state: 'visible' });
  check('코스 다시 고르기 → 코스 선택, 음소거 유지', (await muted(chooser)) === 'true', page.url());
  const other = COURSE_IDS.find((id) => id !== track.id)!;
  await card(other).click();
  await menu.waitFor({ state: 'visible' });
  await waitForHook(page);
  await shows('다른 코스의 차량 선택', other);
  const kept = await car();
  check('코스를 바꿔도 차종·색·음소거 유지',
    kept.car === `${model} ${color}` && kept.checked === kept.car && (await muted(menu)) === 'true',
    `차 ${kept.car}, 선택 표시 ${kept.checked}, 음소거 ${await muted(menu)} (기대 ${model} ${color}, true)`);
  await page.context().close();
  return errors;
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
  // 순위 결과가 확정될 때까지 기다려, 완주하지 못한 차가 없는지 본다.
  await page.waitForFunction(() => window.__qa!.read().resultsFinal, undefined, { timeout: 90_000 }).catch(() => {});
  await page.waitForTimeout(500);
  const rows = await page.locator('[data-screen="result"] tbody tr').allInnerTexts();
  const table = rows.map((row) => row.replace(/\s+/g, ' ').trim());
  check('결과표 6대 모두 완주', table.length === 6 && table.every((row) => !/미완주|주행 중/.test(row)), table.join(' / '));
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
    const picks = await open(browser, url, vehicle);
    await selection(picks.page, vehicle, check);
    errors.push(...picks.errors);
    await picks.page.context().close();

    if (vehicle === vehicles[0]) {
      errors.push(...(await courseFlow(browser, url, vehicle, check)));
    }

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
  const runs: Awaited<ReturnType<typeof run>>[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, vehicles.length) }, async () => {
      while (next < vehicles.length) {
        const i = next++;
        runs[i] = await run(server.url, vehicles[i]);
      }
    }),
  );
  const failed = runs.flatMap((r) => r.checks.filter((c) => !c.ok).map((c) => `${r.vehicle}: ${c.name}`));
  console.log(`→ ${writeResult(`race${track.suffix}`, { runs, failed })}`);
  console.log(failed.length ? `실패 ${failed.length}건: ${failed.join(', ')}` : '모두 통과');
  if (failed.length) process.exitCode = 1;
} finally {
  await server.close();
}
