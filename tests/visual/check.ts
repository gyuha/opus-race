/**
 * 화면을 저장한 기준 이미지와 비교한다.
 *   npm run check:visual                         비교(기본 기준 폴더: tests/visual/baseline)
 *   npm run check:visual -- --save               기준 저장. 화면을 눈으로 확인한 뒤에만 쓴다.
 *   npm run check:visual -- --baseline <폴더>    다른 기준 폴더
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { Browser, Page } from 'playwright-core';
import { launch, openPage, readCourse, requireGpu, RESULTS, serve, VEHICLES, waitForHook, writeResult } from '../lib.ts';

/** 채널 차이가 이 값을 넘는 픽셀을 다른 픽셀로 센다(JPEG 잡음 제외). */
const PIXEL = 32;
/** 다른 픽셀이 이 비율(%)을 넘으면 실패. */
const LIMIT = 1;
/** 광화문 주행 화면: 보일 것의 조금 앞에 차를 세운다. 값은 public/data/gwanghwamun 중심선의 거리 s(m). */
const SEOUL_SPOTS = { admiral: 300, king: 520, gate: 750, bosingak: 1900, euljiro: 2500, cityhall: 3000 };

const { values } = parseArgs({
  options: {
    save: { type: 'boolean', default: false },
    baseline: { type: 'string', default: 'tests/visual/baseline' },
  },
});
const baseline = resolve(values.baseline);
const current = join(RESULTS, 'visual');
rmSync(current, { recursive: true, force: true });
mkdirSync(current, { recursive: true });
if (values.save) mkdirSync(baseline, { recursive: true });

const course = readCourse();
const server = await serve('visual', 5460);
const browser = await launch({ headless: true });
const errors: string[] = [];
const names: string[] = [];

async function open(b: Browser, width: number, height: number, query: string): Promise<Page> {
  const opened = await openPage(b, width, height);
  await opened.page.goto(`${server.url}?qa=1&seed=1&time=0&${query}`);
  await requireGpu(opened.page);
  await waitForHook(opened.page);
  opened.page.on('close', () => errors.push(...opened.errors));
  return opened.page;
}

async function shot(page: Page, name: string) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.screenshot({ path: join(current, `${name}.jpg`), type: 'jpeg', quality: 85 });
  names.push(name);
}

try {
  // 주행 화면: 코스 등간격 10지점, HUD 없음.
  const drive = await open(browser, 960, 540, `hud=0&vehicle=${VEHICLES[0]}`);
  for (let i = 0; i < 10; i++) {
    await drive.evaluate((s) => window.__qa!.viewAt(s), (course.length * i) / 10);
    await shot(drive, `drive_${String(i).padStart(2, '0')}`);
  }
  await drive.context().close();

  const seoul = await open(browser, 960, 540, `hud=0&course=gwanghwamun&vehicle=${VEHICLES[0]}`);
  for (const [spot, s] of Object.entries(SEOUL_SPOTS)) {
    await seoul.evaluate((at) => window.__qa!.viewAt(at), s);
    await shot(seoul, `drive_gwanghwamun_${spot}`);
  }
  await seoul.context().close();

  // 메뉴: 시부야는 데스크톱 차종별과 모바일 두 방향, 광화문은 세 크기. 차종을 바꾸지 않는 화면은 첫 차종.
  const menus = [
    ...VEHICLES.map((v) => [1280, 720, v, ''] as const),
    [844, 390, VEHICLES[0], ''] as const,
    [390, 844, VEHICLES[0], ''] as const,
    [1280, 720, VEHICLES[0], 'gwanghwamun'] as const,
    [844, 390, VEHICLES[0], 'gwanghwamun'] as const,
    [390, 844, VEHICLES[0], 'gwanghwamun'] as const,
  ];
  for (const [width, height, vehicle, track] of menus) {
    const page = await open(browser, width, height, `vehicle=${vehicle}${track && `&course=${track}`}`);
    await page.locator('[data-screen="menu"]').waitFor({ state: 'visible' });
    await page.waitForTimeout(1000);
    await shot(page, `menu_${track && `${track}_`}${width}x${height}_${vehicle}`);
    await page.close();
  }

  // 코스 선택: course·time·hud=0이 없는 주소. 도시를 읽지 않으며 window.__qa도 없다.
  for (const [width, height] of [[1280, 720], [844, 390], [390, 844]]) {
    const opened = await openPage(browser, width, height);
    await opened.page.goto(`${server.url}?qa=1&seed=1`);
    await opened.page.locator('[data-screen="course"]').waitFor({ state: 'visible' });
    await opened.page.waitForLoadState('networkidle');
    await opened.page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    await opened.page.waitForTimeout(1000);
    await shot(opened.page, `course_${width}x${height}`);
    errors.push(...opened.errors);
    await opened.page.context().close();
  }

  const results: { name: string; diffPercent: number | null; pass: boolean }[] = [];
  const page = await browser.newPage();
  for (const name of names) {
    const file = `${name}.jpg`;
    if (values.save) {
      writeFileSync(join(baseline, file), readFileSync(join(current, file)));
      continue;
    }
    if (!existsSync(join(baseline, file))) {
      results.push({ name, diffPercent: null, pass: false });
      continue;
    }
    const url = (dir: string) => `data:image/jpeg;base64,${readFileSync(join(dir, file)).toString('base64')}`;
    const diffPercent = await page.evaluate(async ([a, b, limit]) => {
      const [x, y] = await Promise.all([a, b].map(async (src) => createImageBitmap(await (await fetch(src as string)).blob())));
      if (x.width !== y.width || x.height !== y.height) return 100;
      const read = (image: ImageBitmap) => {
        const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height).data;
      };
      const p = read(x), q = read(y);
      let count = 0;
      for (let i = 0; i < p.length; i += 4) {
        if (Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])) > (limit as number)) count++;
      }
      return +((count * 400) / p.length).toFixed(3);
    }, [url(baseline), url(current), PIXEL] as const);
    results.push({ name, diffPercent, pass: diffPercent <= LIMIT });
  }
  await page.close();

  for (const error of errors) console.error(error);
  if (values.save) {
    console.log(`기준 ${names.length}장 저장 → ${baseline}`);
  } else {
    for (const r of results) console.log(`${r.pass ? '통과' : '실패'} ${r.name} ${r.diffPercent === null ? '기준 없음' : `${r.diffPercent}%`}`);
    console.log(`→ ${writeResult('check-visual', { baseline, pixel: PIXEL, limit: LIMIT, results, errors })}`);
  }
  if (errors.length || results.some((r) => !r.pass)) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
