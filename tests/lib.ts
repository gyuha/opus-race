import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg, cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright-core';
import { build, preview } from 'vite';
import { COURSE_IDS, coursePath, type CourseData, type CourseId } from '../src/core/course.ts';
import type { VehicleModelId } from '../src/core/vehicle.ts';
import { VEHICLE_SPECS } from '../src/core/vehicleSpecs.ts';
import './hook.ts';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const RESULTS = join(ROOT, 'tests/results');

/** 게임의 차종 목록. 검사에는 차종 이름을 적지 않는다. */
export const VEHICLES = Object.keys(VEHICLE_SPECS) as VehicleModelId[];

/** 브라우저를 띄우는 작업을 두 개씩 돌린다. */
export async function inPairs<T>(items: readonly T[], run: (item: T) => Promise<unknown>): Promise<void> {
  for (let i = 0; i < items.length; i += 2) await Promise.all(items.slice(i, i + 2).map(run));
}

/** 일부러 넣는 고장. 검사가 실제로 실패하는지 확인할 때만 쓴다. */
export const FAULT = process.env.QA_FAULT ?? '';

export function readCourse(course: CourseId = 'shibuya'): CourseData {
  return JSON.parse(readFileSync(join(ROOT, 'public', coursePath(course, 'course.json')), 'utf8')) as CourseData;
}

/** `--course` 값. 기본 코스(shibuya)는 주소와 결과 파일 이름에 아무것도 붙이지 않는다. */
export function courseOption(value: string): { id: CourseId; query: string; suffix: string } {
  const id = COURSE_IDS.find((course) => course === value);
  if (!id) throw new Error(`--course는 ${COURSE_IDS.join(', ')} 중 하나여야 합니다: ${value}`);
  return { id, query: `&course=${id}`, suffix: id === 'shibuya' ? '' : `-${id}` };
}

/** 프로덕션 빌드를 만들어 5400번대 포트로 연다. 검사끼리 겹치지 않게 출력 폴더를 나눈다. */
export async function serve(name: string, port: number, input?: string): Promise<{ url: string; close: () => Promise<void> }> {
  const outDir = join(RESULTS, `dist-${name}`);
  await build({ root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true, ...(input ? { rollupOptions: { input: join(ROOT, input) } } : {}) } });
  const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port, host: '127.0.0.1' } });
  return { url: server.resolvedUrls!.local[0], close: () => server.close() };
}

export interface LaunchOptions {
  headless: boolean;
  /** 수직 동기와 60fps 상한을 끈다. */
  uncapped?: boolean;
}

export function launch({ headless, uncapped }: LaunchOptions): Promise<Browser> {
  return chromium.launch({
    channel: 'chrome',
    headless,
    args: [
      ...(FAULT === 'software' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']),
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      ...(uncapped ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []),
    ],
  });
}

/** 새 페이지를 열고 콘솔 오류·예외·실패한 요청을 errors에 모은다. */
export async function openPage(browser: Browser, width: number, height: number): Promise<{ page: Page; errors: string[] }> {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`exception: ${error.message}`));
  page.on('requestfailed', (request) => errors.push(`request failed (${request.failure()?.errorText}): ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  // 게임이 쓰는 WebGL 컨텍스트를 붙잡아 둔다.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      const context = (original as (...a: unknown[]) => unknown).apply(this, args);
      if (context && args[0] === 'webgl2' && this.id === 'view') (window as { __gl?: unknown }).__gl = context;
      return context;
    } as typeof original;
  });
  if (FAULT === 'console-error') {
    await page.addInitScript(() => addEventListener('load', () => console.error('QA_FAULT: 일부러 낸 오류')));
  }
  return { page, errors };
}

/** 게임 컨텍스트의 렌더러 이름. 소프트웨어 렌더링이면 예외. */
export async function requireGpu(page: Page): Promise<string> {
  await page.waitForFunction(() => (window as { __gl?: unknown }).__gl, undefined, { timeout: 30_000 });
  const renderer = await page.evaluate(() => {
    const gl = (window as unknown as { __gl: WebGL2RenderingContext }).__gl;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  });
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) throw new Error(`소프트웨어 렌더링입니다: ${renderer}`);
  return renderer;
}

export async function waitForHook(page: Page): Promise<void> {
  try {
    await page.waitForFunction(() => window.__qa, undefined, { timeout: 30_000 });
  } catch {
    throw new Error(`window.__qa가 없습니다. ?qa=1로 열었는지와 src/main.ts의 접점을 확인하세요.`);
  }
  await page.evaluate(() => window.__qa!.ready);
  await waitStartReady(page);
}

/** 출발 버튼은 startReady 전의 누름을 버린다(예약하지 않는다). 차를 바꾼 뒤에도 누르기 전에 기다린다. */
export async function waitStartReady(page: Page): Promise<void> {
  await page.waitForFunction(() => window.__qa!.read().startReady, undefined, { timeout: 120_000 });
}

/** 다른 작업이 CPU를 쓰고 있으면 fps 값을 믿기 어렵다. */
export function machineLoad(): { load1: number; cores: number; underLoad: boolean } {
  const load1 = loadavg()[0];
  const cores = cpus().length;
  return { load1: +load1.toFixed(2), cores, underLoad: load1 > cores * 0.5 };
}

export function stats(samples: number[]) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (q: number) => +sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))].toFixed(2);
  return { mean: +(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: at(1) };
}

export function writeResult(name: string, result: object): string {
  mkdirSync(RESULTS, { recursive: true });
  const file = join(RESULTS, `${name}.json`);
  writeFileSync(file, JSON.stringify({ at: new Date().toISOString(), fault: FAULT || null, ...result }, null, 2));
  return file;
}
