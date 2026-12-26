/**
 * C5. 프로덕션 빌드, 화면에 보이는 Chrome, 1920×1080에서 AI 5대와 출발부터 한 랩을 자동 운전으로 달린다(HUD·소리 켬).
 *   npm run check:perf -- [--vehicle <id>[,<id>]] [--course shibuya|gwanghwamun]
 * 차종을 하나씩 차례로 잰다. 다른 검사와 동시에 돌리지 않는다.
 * 종료 코드 1: 평균 50fps 미만, p95 프레임 33ms 초과, 한 랩 미완주, HUD·소리 꺼짐, 콘솔 오류.
 * 다른 프로세스의 부하가 크면 warnings에 남긴다. 판정은 바꾸지 않는다.
 */
import { execFileSync } from 'node:child_process';
import { cpus } from 'node:os';
import { parseArgs } from 'node:util';
import { courseOption, FAULT, launch, machineLoad, openPage, readCourse, requireGpu, serve, stats, VEHICLES, waitForHook, writeResult } from './lib.ts';

const MIN_FPS = 50;
const MAX_P95 = 33;
const LAP_TIMEOUT = 360_000;
const STUCK_TIMEOUT = 30_000;
/** 느린 지점을 찾을 때 묶는 코스 거리(m). */
const BIN = 50;
/** 경고 기준: 시작 전 GPU 사용률(%), 이 검사 밖 프로세스의 CPU 합(코어 하나가 100). */
const BUSY_GPU = 25;
const BUSY_CPU = 200;

const { values } = parseArgs({ options: { vehicle: { type: 'string' }, course: { type: 'string', default: 'shibuya' } } });
const vehicles: string[] = values.vehicle ? values.vehicle.split(',') : VEHICLES;
const track = courseOption(values.course);
const course = readCourse(track.id);

/** GPU 전체 사용률(%). 읽지 못하면 null. */
function gpuUse(): number | null {
  const found = execFileSync('ioreg', ['-r', '-d', '1', '-c', 'IOAccelerator'], { encoding: 'utf8' }).match(/"Device Utilization %"=(\d+)/);
  return found ? Number(found[1]) : null;
}

/** 이 검사와 그 자식(Chrome 포함), 화면 합성기를 뺀 프로세스의 CPU 합과 상위 셋. */
function otherCpu(): { total: number; top: string[] } {
  const rows = execFileSync('ps', ['-Ao', 'pid=,ppid=,pcpu=,comm='], { encoding: 'utf8' }).trim().split('\n')
    .map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+([\d.]+)\s+(.*)$/)!)
    .map(([, pid, ppid, cpu, command]) => ({ pid: Number(pid), ppid: Number(ppid), cpu: Number(cpu), command }));
  const mine = new Set([process.pid]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const row of rows) if (mine.has(row.ppid) && !mine.has(row.pid)) { mine.add(row.pid); grew = true; }
  }
  const others = rows.filter((row) => !mine.has(row.pid) && !row.command.endsWith('WindowServer')).sort((a, b) => b.cpu - a.cpu);
  return {
    total: Math.round(others.reduce((sum, row) => sum + row.cpu, 0)),
    top: others.slice(0, 3).map((row) => `${row.command.split('/').at(-1)} ${row.cpu}%`),
  };
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const mean = (list: number[]) => list.reduce((sum, x) => sum + x, 0) / list.length;

async function measure(url: string, vehicle: string) {
  // 브라우저를 띄우기 전의 값은 모두 다른 프로세스의 몫이다.
  const gpu: number[] = [];
  for (let i = 0; i < 5; i++) {
    const use = gpuUse();
    if (use !== null) gpu.push(use);
    await sleep(400);
  }
  const before = { gpu: gpu.length ? Math.round(mean(gpu)) : null, cpu: otherCpu(), load: machineLoad() };
  const failures: string[] = [];
  const during: number[] = [];
  let data = { frames: [] as number[], where: [] as [number, number][], laps: [] as number[], canvas: '', hud: false, audio: '' };
  let errors: string[] = [];

  const browser = await launch({ headless: false });
  try {
    const opened = await openPage(browser, 1920, 1080);
    const { page } = opened;
    errors = opened.errors;
    await page.addInitScript(() => {
      const w = window as any;
      w.__frames = null;
      const Native = AudioContext;
      w.AudioContext = class extends Native { constructor(o?: AudioContextOptions) { super(o); w.__context = this; } };
      const tick = (now: number) => { w.__frames?.push(now); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    if (FAULT === 'slow-frames') {
      // 프레임마다 메인 스레드를 40ms 붙잡는다.
      await page.addInitScript(() => {
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (callback) => raf((now) => { const end = performance.now() + 40; while (performance.now() < end); callback(now); });
      });
    }
    await page.goto(`${url}?qa=1&seed=1&autopilot=1&vehicle=${vehicle}${track.query}`);
    await requireGpu(page);
    await waitForHook(page);
    await page.locator('[data-screen="menu"]').waitFor({ state: 'visible' });
    // 실제 키 입력이어야 소리가 켜진다.
    await page.keyboard.press('Enter');
    await page.waitForFunction((length) => {
      if (window.__qa!.read().phase !== 'racing') return false;
      const w = window as any;
      w.__frames = [];
      w.__where = [];
      w.__sampler = setInterval(() => {
        const state = window.__qa!.read();
        w.__where.push([performance.now(), ((state.vehicles[state.playerIndex].progress % length) + length) % length]);
      }, 100);
      return true;
    }, course.length, { timeout: 30_000 });

    const started = Date.now();
    let best = -Infinity;
    let movedAt = started;
    let polled = 0;
    for (;;) {
      await sleep(200);
      const now = await page.evaluate(() => {
        const state = window.__qa!.read();
        const car = state.vehicles[state.playerIndex];
        return { progress: car.progress, laps: car.lapTimes.length };
      });
      if (now.laps >= 1) break;
      if (now.progress > best + 5) { best = now.progress; movedAt = Date.now(); }
      if (Date.now() - movedAt > STUCK_TIMEOUT) { failures.push(`${Math.round(best)}m에서 30초 동안 나아가지 못했습니다`); break; }
      if (Date.now() - started > LAP_TIMEOUT) { failures.push('제한 시간 안에 한 랩을 마치지 못했습니다'); break; }
      if (++polled % 25 === 0) during.push(otherCpu().total);
    }
    data = await page.evaluate(() => {
      const w = window as any;
      clearInterval(w.__sampler);
      const state = window.__qa!.read();
      const view = document.querySelector<HTMLCanvasElement>('#view')!;
      const out = {
        frames: w.__frames as number[], where: w.__where as [number, number][], laps: [...state.vehicles[state.playerIndex].lapTimes],
        canvas: `${view.width}x${view.height}`, hud: document.querySelector('.hud')!.checkVisibility(), audio: (w.__context?.state ?? 'none') as string,
      };
      w.__frames = null;
      return out;
    });
  } catch (error) {
    failures.push(error instanceof Error ? error.message.split('\n')[0] : String(error));
  } finally {
    await browser.close();
  }

  const gaps = data.frames.slice(1).map((t, i) => t - data.frames[i]);
  let sample = 0;
  const located = gaps.map((ms, i) => {
    while (sample + 1 < data.where.length && data.where[sample + 1][0] <= data.frames[i + 1]) sample++;
    return { ms, s: data.where[sample]?.[1] ?? 0 };
  });
  const bins = new Map<number, number[]>();
  for (const { ms, s } of located) {
    const key = Math.floor(s / BIN) * BIN;
    bins.set(key, [...(bins.get(key) ?? []), ms]);
  }
  const sections = [...bins].map(([s, list]) => ({ s, fps: +(1000 / mean(list)).toFixed(1), frames: list.length })).sort((a, b) => a.s - b.s);
  const slowest = [...sections].sort((a, b) => a.fps - b.fps)[0] ?? null;
  const worst = located.reduce((a, b) => (b.ms > a.ms ? b : a), { ms: 0, s: 0 });
  const frame = stats(gaps);
  const fps = frame ? +(1000 / mean(gaps)).toFixed(1) : null;

  if (!frame) failures.push('프레임을 기록하지 못했습니다');
  else {
    if (fps! < MIN_FPS) failures.push(`평균 ${fps}fps < ${MIN_FPS}`);
    if (frame.p95 > MAX_P95) failures.push(`p95 ${frame.p95}ms > ${MAX_P95}ms`);
  }
  if (data.laps.length < 1) failures.push('한 랩 완주 기록이 없습니다');
  if (frame && !data.hud) failures.push('HUD가 보이지 않습니다');
  if (frame && data.audio !== 'running') failures.push(`소리가 켜지지 않았습니다(${data.audio})`);
  if (frame && data.canvas !== '1920x1080') failures.push(`캔버스 크기가 ${data.canvas}입니다`);
  if (errors.length) failures.push(`콘솔 오류 ${errors.length}건: ${errors.slice(0, 3).join(' | ')}`);

  const cpuDuring = during.length ? Math.round(mean(during)) : null;
  const warnings: string[] = [];
  if (before.gpu === null) warnings.push('GPU 사용률을 읽지 못했습니다');
  else if (before.gpu > BUSY_GPU) warnings.push(`시작 전 GPU 사용률 ${before.gpu}%: 다른 프로세스가 GPU를 쓰고 있습니다`);
  if (Math.max(before.cpu.total, cpuDuring ?? 0) > BUSY_CPU) warnings.push(`다른 프로세스의 CPU 시작 전 ${before.cpu.total}%, 주행 중 ${cpuDuring}% (${cpus().length}코어): ${before.cpu.top.join(', ')}`);

  return {
    vehicle, pass: failures.length === 0, failures, warnings,
    avgFps: fps, p95: frame?.p95 ?? null, p99: frame?.p99 ?? null, maxFrame: frame ? { ms: +worst.ms.toFixed(1), s: Math.round(worst.s) } : null,
    slowest, sections, lapTime: data.laps[0] ?? null, frames: gaps.length,
    load: { gpuBefore: before.gpu, cpuOthersBefore: before.cpu, cpuOthersDuring: cpuDuring, load1Before: before.load.load1 }, errors,
  };
}

const server = await serve('check-perf', 5458);
try {
  const runs = [];
  for (const vehicle of vehicles) {
    const run = await measure(server.url, vehicle);
    runs.push(run);
    console.log(`[${vehicle}] ${run.pass ? '통과' : '실패'} 평균 ${run.avgFps}fps p95 ${run.p95}ms p99 ${run.p99}ms 최대 ${run.maxFrame?.ms}ms(s=${run.maxFrame?.s}) 느린 구간 s=${run.slowest?.s}~ ${run.slowest?.fps}fps 랩 ${run.lapTime?.toFixed(1)}s`);
    for (const failure of run.failures) console.log(`  실패: ${failure}`);
    for (const warning of run.warnings) console.log(`  경고: ${warning}`);
  }
  const failed = runs.filter((run) => !run.pass).map((run) => run.vehicle);
  console.log(`→ ${writeResult(`${FAULT ? 'check-perf-fault' : 'check-perf'}${track.suffix}`, { minFps: MIN_FPS, maxP95: MAX_P95, runs, failed })}`);
  console.log(failed.length ? `실패: ${failed.join(', ')}` : '모두 통과');
  if (failed.length) process.exitCode = 1;
} finally {
  await server.close();
}
