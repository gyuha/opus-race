// 차량 선택의 정지 그림(코스 × 차종)과 광화문 코스 카드를 실제 게임 화면에서 찍는다. 풍경·차·메뉴 구도가 바뀌면 다시 실행한다.
//   node tools/menu-shots.mjs         전부 (Chrome과 cwebp 필요)
//   node tools/menu-shots.mjs card    광화문 코스 카드만
// 정사각형으로 찍는 이유: menuPose의 가로 구도는 화면 폭이 기준이라, menu.css가 한 장을 모든 화면비에 맞춘다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { build, preview } from 'vite';
import { COURSE_IDS } from '../src/core/course.ts';

const MODELS = ['creta', 'elantran', 'ioniq5n', 'kona', 'ioniq6'];
const root = fileURLToPath(new URL('..', import.meta.url));
const temp = `${root}.cache/menu-shots`;
const out = `${root}src/ui/assets/menu`;
mkdirSync(out, { recursive: true });

await build({ root, logLevel: 'error', build: { outDir: `${temp}/dist`, emptyOutDir: true } });
const server = await preview({ root, logLevel: 'error', build: { outDir: `${temp}/dist` }, preview: { port: 5598, host: '127.0.0.1' } });
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
let total = 0;
try {
  for (const course of process.argv[2] === 'card' ? [] : COURSE_IDS) {
    for (const model of MODELS) {
      // 동작 줄이기를 켜면 메뉴 카메라가 흔들리지 않아, 3D로 바뀌는 순간(시각 0)의 구도가 된다.
      const context = await browser.newContext({ viewport: { width: 1280, height: 1280 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(`${server.resolvedUrls.local[0]}?course=${course}&vehicle=${model}&qa=1&hud=0`);
      await page.waitForFunction(() => window.__qa);
      await page.evaluate(() => window.__qa.ready);
      await page.waitForTimeout(1500);
      const png = `${temp}/${course}_${model}.png`;
      await page.screenshot({ path: png });
      await context.close();
      const webp = `${out}/${course}_${model}.webp`;
      execFileSync('cwebp', ['-quiet', '-q', '74', '-m', '6', '-sharp_yuv', png, '-o', webp]);
      total += statSync(webp).size;
      console.log(course, model, statSync(webp).size);
    }
  }
  // 광화문 코스 카드: 주행 카메라는 문 앞에서 꺾여 가까이 가지 못하므로, 고정 카메라로 찍고 가운데를 잘라 망원 화각을 만든다.
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  const query = 'course=gwanghwamun&seed=3&start=1&autopilot=1&time=28.2&camera=13,13,-549,6,9,-680&hud=0&qa=1';
  await page.goto(`${server.resolvedUrls.local[0]}?${query}`);
  await page.waitForFunction(() => window.__qa);
  await page.evaluate(() => window.__qa.ready);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${temp}/card.png` });
  const card = `${root}src/ui/assets/card-gwanghwamun.webp`;
  execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-sharp_yuv', '-crop', '855', '690', '1464', '824', '-resize', '1200', '675', `${temp}/card.png`, '-o', card]);
  console.log('card', statSync(card).size);
} finally {
  await browser.close();
  await server.close();
  rmSync(`${temp}/dist`, { recursive: true, force: true });
}
console.log('total', total);
