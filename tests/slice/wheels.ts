/** 고정 카메라로 앞바퀴 조향 방향, 접지, 차종 실루엣, 출발 그리드의 AI 구분을 확인한다. */
import { join } from 'node:path';
import { course, dir, save, session } from './common.ts';
import { VEHICLES } from '../lib.ts';

const { server, open } = await session('wheels', 5480);
const out = dir('wheels');
const errors: string[] = [];
const grid = course.startGrid;

async function run(vehicle: string) {
  // 플레이어는 여섯 번째 그리드. 앞(+진행 방향) 왼쪽 위, 옆, 뒤 높은 곳에서 본다.
  const slot = grid[5];
  const fx = -Math.sin(slot.yaw);
  const fz = -Math.cos(slot.yaw);
  const at = (forward: number, left: number, up: number) =>
    [slot.position.x + fx * forward + fz * left, slot.position.y + up, slot.position.z + fz * forward - fx * left].map((v) => v.toFixed(2)).join(',');
  const views = { front: [at(5, 2.2, 1.8), at(0, 0, 0.6)], side: [at(0, 6.5, 1), at(0, 0, 0.7)], grid: [at(-11, 3, 6), at(8, 0, 0)] };
  for (const [view, [from, to]] of Object.entries(views)) {
    const { browser, page, errors: found } = await open(`vehicle=${vehicle}&hud=0&camera=${from},${to}`, 1920, 1080);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__qa!.read().phase === 'racing');
    if (view === 'front') {
      for (const key of ['ArrowLeft', 'ArrowRight']) {
        await page.keyboard.down(key);
        await page.waitForTimeout(700);
        await page.screenshot({ path: join(out, `${vehicle}_front_${key}.png`) });
        await page.keyboard.up(key);
      }
    } else {
      if (view === 'grid') await page.waitForTimeout(700);
      await page.screenshot({ path: join(out, `${vehicle}_${view}.png`) });
    }
    errors.push(...found);
    await browser.close();
  }
}

try {
  for (const vehicle of VEHICLES) await run(vehicle);
  save('wheels.json', { errors });
  console.log('바퀴 화면 오류', errors.length);
} finally {
  await server.close();
}
