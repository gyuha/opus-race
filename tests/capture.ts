/**
 * 코스 거리 s의 등간격 지점을 추격 카메라 시점, HUD 없이 캡처한다.
 *   npm run capture -- --from 130 --to 730 --count 6 --width 1920 --height 1080 --out tests/results/s4
 * from > to이면 출발선을 넘어간다. 구간이 한 바퀴 전체면 끝점이 겹치지 않게 count등분한다.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { launch, openPage, readCourse, requireGpu, serve, waitForHook, RESULTS, VEHICLES } from './lib.ts';

const course = readCourse();
const { values } = parseArgs({
  options: {
    from: { type: 'string', default: '0' },
    to: { type: 'string', default: String(course.length) },
    count: { type: 'string', default: '10' },
    width: { type: 'string', default: '1920' },
    height: { type: 'string', default: '1080' },
    vehicle: { type: 'string', default: VEHICLES[0] },
    out: { type: 'string', default: join(RESULTS, 'capture') },
  },
});
const number = (name: 'from' | 'to' | 'count' | 'width' | 'height') => {
  const value = Number(values[name]);
  if (!Number.isFinite(value) || value < 0) throw new Error(`--${name} 값이 잘못되었습니다: ${values[name]}`);
  return value;
};
const [from, to, count, width, height] = (['from', 'to', 'count', 'width', 'height'] as const).map(number);
if (!Number.isInteger(count) || count < 1) throw new Error(`--count는 1 이상의 정수여야 합니다: ${values.count}`);
if (from > course.length || to > course.length) throw new Error(`코스 길이는 ${course.length}m입니다`);

const full = Math.abs(to - from) >= course.length - 0.01;
const span = full ? course.length : (((to - from) % course.length) + course.length) % course.length;
const step = count === 1 ? 0 : span / (full ? count : count - 1);
const points = Array.from({ length: count }, (_, i) => (from + step * i) % course.length);
const street = (s: number) => course.streets.findLast((section) => section.s <= s)!.nameKo;

const out = resolve(values.out);
mkdirSync(out, { recursive: true });
const server = await serve('capture', 5410);
const browser = await launch({ headless: true });
try {
  const { page, errors } = await openPage(browser, width, height);
  await page.goto(`${server.url}?qa=1&hud=0&seed=1&vehicle=${values.vehicle}`);
  const renderer = await requireGpu(page);
  await waitForHook(page);

  const shots = [];
  for (const [i, s] of points.entries()) {
    await page.evaluate(async (at) => {
      await window.__qa!.viewAt(at);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }, s);
    const file = `${String(i).padStart(2, '0')}_s${String(Math.round(s)).padStart(4, '0')}.png`;
    await page.screenshot({ path: join(out, file) });
    shots.push({ file, s: +s.toFixed(1), street: street(s) });
    console.log(`${file}  ${street(s)}`);
  }
  writeFileSync(join(out, 'manifest.json'), JSON.stringify({ at: new Date().toISOString(), renderer, width, height, shots, errors }, null, 2));
  console.log(`${shots.length}장 → ${out}\n렌더러: ${renderer}\n콘솔 오류: ${errors.length}`);
  for (const error of errors) console.error(error);
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
