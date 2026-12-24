/** 12지점 정지 화면(차종 2 × 해상도 2), 미세 이동 연속 화면, 측면 화면. 브라우저는 동시에 2개까지. */
import { join } from 'node:path';
import { dir, save, session } from './common.ts';
import { inPairs, VEHICLES } from '../lib.ts';

const { server, open } = await session('static', 5450);
const errors: Record<string, string[]> = {};
const points = Array.from({ length: 12 }, (_, i) => 400 + i * 50);

async function views(vehicle: string) {
  for (const [width, height] of [[1920, 1080], [844, 390]]) {
    const { browser, page, errors: found } = await open(`hud=0&vehicle=${vehicle}`, width, height);
    const out = dir(`static/${vehicle}_${width}x${height}`);
    for (const s of points) {
      await page.evaluate((at) => window.__qa!.viewAt(at), s);
      await page.screenshot({ path: join(out, `s${s}.png`) });
    }
    // z-fighting·LOD 튐 확인용: 20cm씩 앞으로 옮긴 연속 화면.
    if (vehicle === VEHICLES[0] && width === 1920) {
      for (const s of [500, 620, 700, 850]) {
        const seq = dir(`micro/s${s}`);
        for (let i = 0; i < 12; i++) {
          await page.evaluate((at) => window.__qa!.viewAt(at), s + i * 0.2);
          await page.screenshot({ path: join(seq, `${String(i).padStart(2, '0')}.png`) });
        }
      }
    }
    errors[`${vehicle}_${width}`] = found;
    await browser.close();
  }
}

try {
  await inPairs(VEHICLES, views);
  save('static.json', { errors });
  console.log(JSON.stringify(Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v.length]))));
} finally {
  await server.close();
}
