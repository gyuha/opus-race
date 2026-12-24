/** C3-3. 랜드마크 4곳이 한 랩의 추격 카메라 화면에서 가려지지 않고 2% 이상인 순간이 있는지. 실패하면 종료 코드 1. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, openPage, requireGpu, serve } from '../lib.ts';
import { FAULT, RESULTS, nearest, osmWays, type Way } from './geo.ts';
import type { Regions } from './view.ts';

const SPACING = 5;
const THRESHOLD = 0.02;
/** 랜드마크에서 이보다 먼 곳의 화면은 기준을 넘지 않아야 정의가 느슨하지 않다. */
const FAR = 300;

const ways = osmWays();
const lines = (filter: (w: Way) => boolean) => ways.filter(filter).map((w) => w.points);
const distanceFromScramble = (w: Way) => nearest(w.points, 0, 0).distance;
const regions: Regions = {
  crossings: lines((w) => w.tags.footway === 'crossing' && distanceFromScramble(w) < 30),
  shibuya109: lines((w) => Boolean(w.tags.building) && /^(Shibuya 109|SHIBUYA ?109|渋谷109)$/i.test(w.tags.name ?? '')),
  station: lines((w) => w.tags.building === 'train_station' && distanceFromScramble(w) < 400),
  viaduct: lines((w) => w.tags.railway === 'rail' && Boolean(w.tags.bridge) && /山手|埼京|湘南/.test(w.tags.name ?? '') && distanceFromScramble(w) < 350),
  omotesando: lines((w) => Boolean(w.tags.highway) && w.tags.name === '表参道'),
};
for (const [name, value] of Object.entries(regions)) {
  if (value.length === 0) throw new Error(`OSM에서 ${name}에 해당하는 way를 찾지 못했습니다`);
}

// 열거 순서: 이름, 세는 ID 번호, 거리 판단에 쓰는 지점.
const landmarks = [
  { key: 'scramble', name: '스크램블 교차로', counts: '교차로 30m 안 OSM 횡단보도 선에서 5m 안의 노면 도색', ids: [2], points: regions.crossings },
  { key: 'shibuya109', name: '109', counts: 'OSM 109 건물 윤곽(+3m) 안의 지면이 아닌 면', ids: [3], points: regions.shibuya109 },
  { key: 'station', name: '시부야역', counts: 'OSM train_station 건물 윤곽 + JR 고가(선로 12m 안, 노면보다 3m 위)', ids: [4, 5], points: [...regions.station, ...regions.viaduct] },
  { key: 'omotesando', name: '오모테산도', counts: '表参道 way 20m 안의 가로수 + 30m 안의 건물', ids: [6, 7], points: regions.omotesando },
];

const out = join(RESULTS, 'city-views');
mkdirSync(out, { recursive: true });
const server = await serve('city', 5440, 'tests/city/view.html');
const browser = await launch({ headless: true });
try {
  const { page, errors } = await openPage(browser, 960, 540);
  await page.goto(`${server.url}tests/city/view.html`);
  await page.waitForFunction(() => window.__cityInit, undefined, { timeout: 30_000 });
  await page.evaluate(async ([r, occluded]) => void (window.__city = await window.__cityInit(r as Regions, occluded as boolean)), [regions, FAULT === 'city-occluded']);
  const renderer = await requireGpu(page);
  const { length, triangles } = await page.evaluate(() => ({ length: window.__city.length, triangles: window.__city.triangles }));

  const frames: { s: number; fractions: number[]; x: number; z: number }[] = [];
  for (let s = 0; s < length; s += SPACING * 40) {
    const chunk = Array.from({ length: 40 }, (_, i) => s + i * SPACING).filter((v) => v < length);
    frames.push(...(await page.evaluate((list) => list.map((at) => ({ s: at, ...window.__city.measure(at) })), chunk)));
  }

  const results = [];
  for (const { key, name, counts, ids, points } of landmarks) {
    const share = (f: (typeof frames)[number]) => ids.reduce((sum, id) => sum + f.fractions[id], 0);
    const best = frames.reduce((a, b) => (share(b) > share(a) ? b : a));
    const far = frames.filter((f) => points.every((line) => nearest(line, f.x, f.z).distance > FAR));
    const farBest = far.reduce((a, b) => (share(b) > share(a) ? b : a), far[0]);
    const passing = frames.filter((f) => share(f) >= THRESHOLD);
    const percent = (v: number) => +(v * 100).toFixed(2);
    const result = {
      key, name, counts,
      ok: share(best) >= THRESHOLD,
      maxPercent: percent(share(best)),
      bestS: best.s,
      parts: Object.fromEntries(ids.map((id) => [id, percent(Math.max(...frames.map((f) => f.fractions[id])))])),
      passingFrames: passing.length,
      control: { frames: far.length, maxPercent: percent(share(farBest)), s: farBest.s, ok: share(farBest) < THRESHOLD },
    };
    results.push(result);
    const png = await page.evaluate(([at, list]) => window.__city.shot(at as number, list as number[]), [best.s, ids] as const);
    writeFileSync(join(out, `${key}_s${best.s}.png`), Buffer.from(png.split(',')[1], 'base64'));
    console.log(`[가시성] ${result.ok ? '통과' : '실패'} ${name}: 최대 ${result.maxPercent}% (s=${best.s}, 2% 이상 ${passing.length}/${frames.length}장). 대조군(${FAR}m 밖 ${far.length}장) 최대 ${result.control.maxPercent}%${result.control.ok ? '' : ' ← 정의가 느슨함'}`);
    console.log(`[가시성]   세는 것: ${counts}; 구성별 최대 %: ${JSON.stringify(result.parts)}`);
  }
  const ok = results.every((r) => r.ok && r.control.ok) && errors.length === 0;
  writeFileSync(join(RESULTS, 'city-visibility.json'), JSON.stringify({ ok, fault: FAULT || null, renderer, spacing: SPACING, triangles, results, errors }, null, 2));
  for (const error of errors.slice(0, 5)) console.log(`[가시성] ${error}`);
  if (!ok) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
