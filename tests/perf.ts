/**
 * 1920×1080 실제 Chrome에서 자동 운전으로 달리며 프레임 성능을 잰다.
 *   npm run perf -- [--seconds 20] [--vehicle <id>] [--headless]
 * vsync: 사용자가 보는 그대로. uncapped: 수직 동기와 상한을 꺼 여유를 본다.
 * 종료 코드 1: 소프트웨어 렌더링, 콘솔 오류, 그려지지 않음, 차가 움직이지 않음.
 */
import { parseArgs } from 'node:util';
import type { Page } from 'playwright-core';
import { launch, machineLoad, openPage, requireGpu, serve, waitForHook, writeResult, VEHICLES } from './lib.ts';

const WIDTH = 1920;
const HEIGHT = 1080;
/** 출발 신호(3초) 뒤 셰이더 컴파일 등이 끝나도록 버리는 시간(ms). */
const WARMUP = 6000;

const { values } = parseArgs({
  options: {
    seconds: { type: 'string', default: '20' },
    vehicle: { type: 'string', default: VEHICLES[0] },
    headless: { type: 'boolean', default: false },
  },
});
const seconds = Number(values.seconds);
if (!(seconds > 0)) throw new Error(`--seconds가 잘못되었습니다: ${values.seconds}`);

/** 페이지의 그리기 호출과 rAF 콜백 시간을 센다. */
function probe(): void {
  interface Frame { at: number; cpu: number; calls: number; gpu: number | null }
  const w = window as unknown as { __perf: { frames: Frame[]; record: boolean }; __gl?: WebGL2RenderingContext };
  w.__perf = { frames: [], record: false };
  let calls = 0;
  const count = (target: object, name: string) => {
    const t = target as Record<string, (...args: unknown[]) => unknown>;
    const original = t[name];
    t[name] = function (this: unknown, ...args: unknown[]) {
      calls++;
      return original.apply(this, args);
    };
  };
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    count(WebGL2RenderingContext.prototype, name);
  }

  const raf = window.requestAnimationFrame.bind(window);
  const queries: { query: WebGLQuery; frame: Frame }[] = [];
  let timer: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null | undefined;
  window.requestAnimationFrame = (callback) =>
    raf((now) => {
      const gl = w.__gl;
      if (gl && timer === undefined) timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      const query = gl && timer && w.__perf.record ? gl.createQuery() : null;
      calls = 0;
      if (query) gl!.beginQuery(timer!.TIME_ELAPSED_EXT, query);
      const start = performance.now();
      callback(now);
      const frame: Frame = { at: now, cpu: performance.now() - start, calls, gpu: null };
      if (query) {
        gl!.endQuery(timer!.TIME_ELAPSED_EXT);
        queries.push({ query, frame });
      }
      while (queries.length && gl!.getQueryParameter(queries[0].query, gl!.QUERY_RESULT_AVAILABLE)) {
        const { query: q, frame: f } = queries.shift()!;
        if (!gl!.getParameter(timer!.GPU_DISJOINT_EXT)) f.gpu = gl!.getQueryParameter(q, gl!.QUERY_RESULT) / 1e6;
        gl!.deleteQuery(q);
      }
      if (w.__perf.record) w.__perf.frames.push(frame);
    });
}

function stats(samples: number[]) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (q: number) => +sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))].toFixed(2);
  return { mean: +(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: at(1) };
}

const progress = (page: Page) =>
  page.evaluate(() => {
    const state = window.__qa!.read();
    return state.vehicles[state.playerIndex].progress;
  });

async function measure(url: string, uncapped: boolean) {
  const browser = await launch({ headless: values.headless, uncapped });
  try {
    const { page, errors } = await openPage(browser, WIDTH, HEIGHT);
    await page.addInitScript(probe);
    await page.goto(`${url}?qa=1&autopilot=1&start=1&hud=0&seed=1&vehicle=${values.vehicle}`);
    const renderer = await requireGpu(page);
    await waitForHook(page);
    await page.waitForTimeout(WARMUP);
    const before = await progress(page);
    await page.evaluate(() => ((window as unknown as { __perf: { record: boolean } }).__perf.record = true));
    await page.waitForTimeout(seconds * 1000);
    const { frames, canvas } = await page.evaluate(() => {
      const perf = (window as unknown as { __perf: { record: boolean; frames: { at: number; cpu: number; calls: number; gpu: number | null }[] } }).__perf;
      perf.record = false;
      const view = document.querySelector<HTMLCanvasElement>('#view')!;
      return { frames: perf.frames, canvas: [view.width, view.height] };
    });
    const after = await progress(page);

    const intervals = frames.slice(1).map((f, i) => f.at - frames[i].at);
    const frameMs = stats(intervals);
    const gpu = frames.flatMap((f) => (f.gpu === null ? [] : [f.gpu]));
    const problems = [...errors];
    if (frames.length < seconds) problems.push(`프레임이 거의 그려지지 않았습니다: ${frames.length}`);
    if (frames.every((f) => f.calls === 0)) problems.push('그리기 호출이 없습니다');
    const meters = +(after - before).toFixed(0);
    if (meters < seconds * 3) problems.push(`차가 거의 움직이지 않았습니다: ${meters}m`);
    if (canvas[0] !== WIDTH || canvas[1] !== HEIGHT) problems.push(`캔버스 크기가 ${canvas.join('×')}입니다`);
    return {
      renderer,
      canvas,
      frames: frames.length,
      avgFps: frameMs && +(1000 / frameMs.mean).toFixed(1),
      frameMs,
      cpuMs: stats(frames.map((f) => f.cpu)),
      gpuMs: stats(gpu),
      drawCalls: stats(frames.map((f) => f.calls)),
      meters,
      problems,
    };
  } finally {
    await browser.close();
  }
}

const server = await serve('perf', 5420);
try {
  const loadBefore = machineLoad();
  const vsync = await measure(server.url, false);
  const uncapped = await measure(server.url, true);
  const load = { before: loadBefore, after: machineLoad() };
  const result = { vehicle: values.vehicle, headless: values.headless, seconds, load, vsync, uncapped };
  const file = writeResult('perf', result);
  console.log(JSON.stringify(result, null, 2));
  console.log(`→ ${file}`);
  if (load.before.underLoad || load.after.underLoad) console.log('주의: 다른 작업의 부하가 있는 상태에서 잰 값입니다.');
  if (vsync.problems.length || uncapped.problems.length) process.exitCode = 1;
} finally {
  await server.close();
}
