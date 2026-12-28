// 차량 선택의 정지 그림(코스 × 차종)과 코스 카드·로딩 그림을 실제 게임 화면에서 찍는다. 풍경·차·메뉴 구도가 바뀌면 다시 실행한다.
//   node tools/menu-shots.mjs         전부 (Chrome과 cwebp 필요)
//   node tools/menu-shots.mjs gwanghwamun    그 코스의 그림만
// 가로와 세로를 따로 찍는다. menuPose는 세로 화면에서 더 멀리서 보므로 원근이 달라 한 장을 늘려 쓸 수 없다.
// 각 구도는 화면 폭이 기준이라 menu.css가 한 장을 그 방향의 모든 화면비에 맞춘다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { build, preview } from 'vite';
import { COURSE_IDS } from '../src/core/course.ts';

const MODELS = ['creta', 'elantran', 'ioniq5n', 'kona', 'ioniq6'];
const SHAPES = [
  { suffix: '', viewport: { width: 1280, height: 1280 }, deviceScaleFactor: 1 },
  // 휴대폰 세로 화면. 아래는 메뉴가 덮으므로 위쪽 524px만 남긴다.
  { suffix: '_p', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, clip: { x: 0, y: 0, width: 390, height: 524 } },
];
const root = fileURLToPath(new URL('..', import.meta.url));
const temp = `${root}.cache/menu-shots`;
const out = `${root}src/ui/assets/menu`;
mkdirSync(out, { recursive: true });

await build({ root, logLevel: 'error', build: { outDir: `${temp}/dist`, emptyOutDir: true } });
const server = await preview({ root, logLevel: 'error', build: { outDir: `${temp}/dist` }, preview: { port: 5598, host: '127.0.0.1' } });
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const courses = process.argv[2] ? COURSE_IDS.filter((id) => id === process.argv[2]) : COURSE_IDS;
if (!courses.length) throw new Error(`코스는 ${COURSE_IDS.join(', ')} 중 하나여야 합니다: ${process.argv[2]}`);

/**
 * 크게 찍고 일부를 잘라 저장한다. crop은 [x, y, 너비, 높이], size는 저장 크기.
 * at이 있으면 그 s 지점의 추격 카메라 화면(viewAt)이고, 없으면 query가 정한 장면이다.
 */
async function shot(name, width, height, query, crop, size, quality, at) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${server.resolvedUrls.local[0]}?seed=3&hud=0&qa=1&${query}`);
  await page.waitForFunction(() => window.__qa, undefined, { timeout: 90_000 });
  await page.evaluate(() => window.__qa.ready);
  if (at !== undefined) await page.evaluate((s) => window.__qa.viewAt(s), at);
  await page.waitForTimeout(2000);
  const png = `${temp}/${name}.png`;
  await page.screenshot({ path: png, timeout: 90_000 });
  await page.close();
  const webp = `${root}src/ui/assets/${name}.webp`;
  execFileSync('cwebp', ['-quiet', '-q', String(quality), '-m', '6', '-sharp_yuv', '-crop', ...crop.map(String), '-resize', ...size.map(String), png, '-o', webp]);
  console.log(name, statSync(webp).size);
}

let total = 0;
try {
  for (const course of courses) {
    for (const model of MODELS) {
      for (const { suffix, viewport, deviceScaleFactor, clip } of SHAPES) {
        // 동작 줄이기를 켜면 메뉴 카메라가 흔들리지 않아, 3D로 바뀌는 순간(시각 0)의 구도가 된다.
        const context = await browser.newContext({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });
        const page = await context.newPage();
        await page.goto(`${server.resolvedUrls.local[0]}?course=${course}&vehicle=${model}&qa=1&hud=0`);
        await page.waitForFunction(() => window.__qa);
        await page.evaluate(() => window.__qa.ready);
        await page.waitForTimeout(1500);
        const png = `${temp}/${course}_${model}${suffix}.png`;
        await page.screenshot({ path: png, clip });
        await context.close();
        const webp = `${out}/${course}_${model}${suffix}.webp`;
        execFileSync('cwebp', ['-quiet', '-q', '74', '-m', '6', '-sharp_yuv', png, '-o', webp]);
        total += statSync(webp).size;
        console.log(course, model + suffix, statSync(webp).size);
      }
    }
  }
  if (courses.includes('shibuya')) {
    // 카드와 로딩 그림이 한 장이다. 네온 간판과 젖은 노면의 거리.
    await shot('loading', 3200, 1800, 'course=shibuya&vehicle=ioniq5n&color=c8ccd0', [0, 0, 3200, 1800], [1600, 900], 70, 330);
  }
  if (courses.includes('gwanghwamun')) {
    // 주행 카메라는 문 앞에서 꺾여 가까이 가지 못한다. 카드는 광화문, 로딩 그림은 세종대왕상 너머의 광화문이다.
    const drive = 'course=gwanghwamun&start=1&autopilot=1';
    await shot('card-gwanghwamun', 3840, 2160, `${drive}&time=28.2&camera=24,6,-575,0,13,-690`, [560, 512, 2176, 1224], [1200, 675], 82);
    // 세로 화면은 가운데만 보이고 아래는 글자가 덮으므로, 동상과 문을 가운데 위쪽에 둔다.
    await shot('loading-gwanghwamun', 4800, 2700, `${drive}&time=20&camera=7,6,-245,-10,9,-500`, [1521, 990, 1600, 900], [1600, 900], 91);
  }
} finally {
  await browser.close();
  await server.close();
  rmSync(`${temp}/dist`, { recursive: true, force: true });
}
console.log('total', total);
