/**
 * 리타이어를 실제 키보드로 낸다. 두 코스에서 가속만 해 벽에 부딪힌 뒤, 기본값(1초)으로 화면 표시·복귀 뒤 주행·소리를 본다.
 * R 연타는 누를 시간이 있게 메뉴에서 5초를 골라 본다. 이어서 메뉴에서 리타이어를 끄고 같은 식으로 부딪혀, 리타이어 없이 계속 달리는지 본다. `node tests/hud/wreck.ts`
 */
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { build, preview } from 'vite';
import { COURSE_IDS, type CourseId } from '../../src/core/course.ts';
import { launch, readCourse, ROOT } from '../lib.ts';
import { installPad } from '../raceDriver.ts';
import { dir, open, phase, save } from './common.ts';

// 이벤트와 소리 함수 호출을 window.__log에 남기는 것만 다른 프로덕션 빌드(게임 소스는 그대로).
const PATCHES: [string, string, string][] = [
  ['/src/core/events.ts', 'const set = this.listeners[type];', "(globalThis as any).__log?.push(['event:' + type, (payload[0] as any)?.vehicle]); const set = this.listeners[type];"],
  ['/src/audio/soundscape.ts', 'function wreck(model: VehicleModelId): void {', "function wreck(model: VehicleModelId): void { (globalThis as any).__log?.push(['sound:crash']);"],
  ['/src/audio/soundscape.ts', 'function ignite(model: VehicleModelId): void {', "function ignite(model: VehicleModelId): void { (globalThis as any).__log?.push(['sound:restart']);"],
  // 플레이어의 벽 충돌이 리타이어 기준을 넘었다(설정과 무관).
  ['/src/gameplay/race.ts', 'entry.wallLoad += impact.speed;', "entry.wallLoad += impact.speed; if (car.index === 0 && entry.wallLoad > WRECK_LOAD) (globalThis as any).__over = true;"],
  ['/src/audio/soundscape.ts', 'set(blinkGain.gain,', "(globalThis as any).__hazard = stalled && !paused; set(blinkGain.gain,"],
];
const outDir = join(ROOT, 'tests/results/dist-hud-wreck');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-wreck-log', enforce: 'pre',
    transform(code, id) {
      let out = code;
      for (const [file, from, to] of PATCHES) {
        if (!id.endsWith(file)) continue;
        if (!out.includes(from)) throw new Error(`계측 지점을 찾지 못했습니다: ${from}`);
        out = out.replace(from, to);
      }
      return out === code ? undefined : out;
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5456, host: '127.0.0.1' } });
const results: { name: string; ok: boolean; detail: string }[] = [];
const note = (course: CourseId, name: string, ok: boolean, detail = '') => {
  results.push({ name: `${course} ${name}`, ok, detail });
  console.log(course, ok ? '통과' : '실패', name, detail);
};

const read = (page: Page) =>
  page.evaluate(() => {
    const state = window.__qa!.read();
    const car = state.vehicles[state.playerIndex];
    const panel = document.querySelector<HTMLElement>('.hud .wreck')!;
    return {
      phase: state.phase, raceTime: state.raceTime, wreckTime: car.wreckTime, speed: car.speed, progress: car.progress,
      panel: panel.checkVisibility(), text: panel.innerText.replace(/\s+/g, ' '), dimmed: document.body.classList.contains('wrecked'),
      hazard: (window as any).__hazard === true,
    };
  });
/** 플레이어(0번)의 이벤트와 소리 호출 횟수. */
const count = (page: Page, name: string) =>
  page.evaluate((wanted) => ((window as any).__log as [string, number?][]).filter(([n, v]) => n === wanted && (v === undefined || v === 0)).length, name);

async function start(course: CourseId) {
  const opened = await open(browser, server.resolvedUrls!.local[0], 1280, 720, false, `qa=1&seed=1&course=${course}`);
  const { page } = opened;
  // open은 시부야 중심선의 게임패드를 심는다. 이 코스의 것으로 바꿔 다시 연다.
  await page.addInitScript(installPad, readCourse(course));
  await page.addInitScript(() => ((window as any).__log = []));
  await page.reload();
  await page.waitForFunction(() => window.__qa?.read().startReady, undefined, { timeout: 120_000 });
  return opened;
}

/** 메뉴에서 5초를 골라 부딪힌 뒤 R을 0.1초마다 누른다. 남은 시간은 경기 시간만큼만 줄어야 하고, 복귀는 한 번뿐이어야 한다. */
async function mashed(course: CourseId) {
  const { page, context, errors } = await start(course);
  await page.locator('.menu .wreck-choice input[value="5"]').click();
  await page.locator('.start').click();
  await phase(page, 'racing', 30_000);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(() => window.__qa!.read().vehicles[0].wreckTime > 0, undefined, { timeout: 90_000, polling: 'raf' }).catch(() => {});
  await page.keyboard.up('ArrowUp');
  const hit = await read(page);
  let drift = 0;
  let last = hit;
  let presses = 0;
  while (last.wreckTime > 0.3) {
    await page.keyboard.press('KeyR');
    presses++;
    await page.waitForTimeout(100);
    const now = await read(page);
    if (now.wreckTime > 0) drift = Math.max(drift, Math.abs(hit.wreckTime - now.wreckTime - (now.raceTime - hit.raceTime)));
    last = now;
  }
  await page.waitForFunction(() => window.__qa!.read().vehicles[0].wreckTime === 0, undefined, { timeout: 10_000, polling: 'raf' });
  const commands = await page.evaluate(() => ((window as any).__log as [string, number?][]).filter(([n, v]) => n === 'event:respawn' && v === undefined).length);
  const respawns = (await count(page, 'event:respawn')) - commands;
  note(course, 'R 연타에도 시간이 줄지 않음', presses > 20 && drift < 0.05 && respawns === 1, `R ${presses}회, 경기 시간과의 차이 최대 ${drift.toFixed(3)}초, respawn ${respawns}회`);
  note(course, '5초: 콘솔 오류·경고 0건', errors.length === 0, errors.slice(0, 3).join(' | '));
  await context.close();
}

/** 메뉴에서 끄고 출발해, 리타이어 기준을 넘게 부딪힌 뒤에도 그대로 달리는지 본다. */
async function disabled(course: CourseId) {
  const { page, context, errors } = await start(course);
  await page.locator('.menu .wreck-choice input[value="0"]').click();
  const seconds = await page.evaluate(() => window.__qa!.read().wreckSeconds);
  note(course, '메뉴에서 끄기', seconds === 0, `wreckSeconds ${seconds}`);
  await page.locator('.start').click();
  await phase(page, 'racing', 30_000);
  // 매 프레임 리타이어 흔적을 모은다.
  await page.evaluate(() => {
    const seen = ((window as any).__seen = { wreckTime: 0, marks: 0 });
    const tick = () => {
      const state = window.__qa!.read();
      seen.wreckTime = Math.max(seen.wreckTime, ...state.vehicles.map((car) => car.wreckTime));
      if (document.body.classList.contains('wrecked') || document.querySelector<HTMLElement>('.hud .wreck')!.checkVisibility() || getComputedStyle(document.querySelector('#view')!).filter !== 'none') seen.marks++;
      requestAnimationFrame(tick);
    };
    tick();
  });
  await page.keyboard.down('ArrowUp');
  const over = await page.waitForFunction(() => (window as any).__over, undefined, { timeout: 90_000 }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  await page.keyboard.up('ArrowUp');
  const hit = await read(page);
  await page.screenshot({ path: `${dir('wreck')}/${course}_off.png` });
  await page.evaluate(() => (window as any).__pad.start());
  await page.waitForTimeout(12_000);
  const driven = await read(page);
  const seen = await page.evaluate(() => (window as any).__seen as { wreckTime: number; marks: number });
  const wrecks = await page.evaluate(() => ((window as any).__log as [string][]).filter(([n]) => n === 'event:wreck').length);
  note(course, '끄면 벽에 박아도 리타이어 없음', over && seen.wreckTime === 0 && wrecks === 0, `기준 초과 충돌 ${over}, wreckTime 최대 ${seen.wreckTime}, wreck 이벤트 ${wrecks}회, 직후 ${hit.speed.toFixed(1)}m/s`);
  note(course, '끄면 리타이어 표시·채도 변화 없음', seen.marks === 0, `표시된 프레임 ${seen.marks}`);
  note(course, '끄면 계속 주행', driven.progress > hit.progress + 100 && driven.phase === 'racing', `12초에 ${(driven.progress - hit.progress).toFixed(0)}m`);
  note(course, '끔: 콘솔 오류·경고 0건', errors.length === 0, errors.slice(0, 3).join(' | '));
  await context.close();
}

const browser = await launch({ headless: true });
try {
  for (const course of COURSE_IDS) {
    const { page, context, errors } = await start(course);
    const chosen = await page.evaluate(() => [window.__qa!.read().wreckSeconds, document.querySelector<HTMLInputElement>('.menu .wreck-choice input:checked')?.value]);
    note(course, '저장한 설정이 없으면 1초', chosen[0] === 1 && chosen[1] === '1', `wreckSeconds ${chosen[0]}, 메뉴 선택 ${chosen[1]}`);

    await page.keyboard.press('Enter');
    await phase(page, 'racing', 30_000);
    await page.keyboard.down('ArrowUp');
    const from = Date.now();
    await page.waitForFunction(() => window.__qa!.read().vehicles[0].wreckTime > 0, undefined, { timeout: 90_000, polling: 'raf' }).catch(() => {});
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(250);
    const hit = await read(page);
    note(course, '가속만 해서 벽에 부딪히면 리타이어', hit.wreckTime > 0, `출발 ${((Date.now() - from) / 1000).toFixed(1)}초 뒤, 진행 ${hit.progress.toFixed(0)}m, wreckTime ${hit.wreckTime.toFixed(2)}`);
    if (!(hit.wreckTime > 0)) {
      await context.close();
      continue;
    }
    note(course, '리타이어 화면', hit.panel && hit.dimmed && hit.text.includes('리타이어'), hit.text);
    await page.screenshot({ path: `${dir('wreck')}/${course}.png` });
    note(course, '사고음·비상등', (await count(page, 'sound:crash')) === 1 && hit.hazard, `crash ${await count(page, 'sound:crash')}회, 비상등 ${hit.hazard}`);

    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(() => window.__qa!.read().vehicles[0].wreckTime === 0, undefined, { timeout: 10_000, polling: 'raf' });
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(200);
    const back = await read(page);
    const respawns = await count(page, 'event:respawn');
    const commands = await page.evaluate(() => ((window as any).__log as [string, number?][]).filter(([n, v]) => n === 'event:respawn' && v === undefined).length);
    note(course, '복귀는 한 번, 화면 해제', respawns - commands === 1 && !back.panel && !back.dimmed && !back.hazard, `respawn ${respawns - commands}회(R ${commands}회), 표시 ${back.panel}, 비상등 ${back.hazard}`);
    note(course, '재시동음', (await count(page, 'sound:restart')) === 1, `${await count(page, 'sound:restart')}회`);

    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(1500);
    const gas = await read(page);
    await page.keyboard.up('ArrowUp');
    note(course, '복귀 뒤 키보드 가속', gas.speed > 5, `${gas.speed.toFixed(1)}m/s`);
    await page.evaluate(() => (window as any).__pad.start());
    await page.waitForTimeout(12_000);
    const driven = await read(page);
    note(course, '복귀 뒤 정상 주행', driven.progress > gas.progress + 100 && driven.wreckTime === 0 && driven.phase === 'racing', `12초에 ${(driven.progress - gas.progress).toFixed(0)}m`);
    note(course, '콘솔 오류·경고 0건', errors.length === 0, errors.slice(0, 3).join(' | '));
    await context.close();
    await mashed(course);
    await disabled(course);
  }
} finally {
  save('wreck', { results });
  await browser.close();
  await server.close();
}
console.log('실패', results.filter((r) => !r.ok).length);
if (results.length !== 32 || results.some((r) => !r.ok)) process.exitCode = 1;
