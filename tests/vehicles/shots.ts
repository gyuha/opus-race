/** 차종별 메뉴, 출발 그리드, 가까운 상대 차, 조향, 제동등, LOD 거리 화면. `node tests/vehicles/shots.ts` */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { inPairs, launch, openPage, readCourse, ROOT, serve, VEHICLES, waitForHook } from '../lib.ts';

const OUT = join(ROOT, '.cache/preview/vehicles/qa/shots');
mkdirSync(OUT, { recursive: true });
const slot = readCourse().startGrid[5];
const server = await serve('vehicle-shots', 5460);
const report: Record<string, unknown> = {};

/** 플레이어 그리드 기준 (앞, 왼쪽, 위) 좌표. */
const at = (forward: number, left: number, up: number) => {
  const fx = -Math.sin(slot.yaw), fz = -Math.cos(slot.yaw);
  return [slot.position.x + fx * forward + fz * left, slot.position.y + up, slot.position.z + fz * forward - fx * left].map((v) => v.toFixed(2)).join(',');
};

async function run(vehicle: string) {
  const errors: string[] = [];
  const near: object[] = [];
  const shot = (page: Page, name: string, clip?: { x: number; y: number; width: number; height: number }) =>
    page.screenshot({ path: join(OUT, `${vehicle}_${name}.png`), clip });
  const session = async (query: string, body: (page: Page) => Promise<void>) => {
    const browser = await launch({ headless: false });
    try {
      const opened = await openPage(browser, 1920, 1080);
      await opened.page.goto(`${server.url}?qa=1&seed=1&course=shibuya&vehicle=${vehicle}${query}`);
      await waitForHook(opened.page);
      await body(opened.page);
      errors.push(...opened.errors);
    } finally {
      await browser.close();
    }
  };

  await session('', async (page) => {
    await page.waitForTimeout(1500);
    await shot(page, 'menu_a');
    await page.waitForTimeout(6000);
    await shot(page, 'menu_b');
  });

  // 추격 화면: 출발 그리드, 달리며 상대가 12m 안에 있을 때, 제동 중.
  await session('&start=1&autopilot=1&hud=0', async (page) => {
    await page.waitForTimeout(500);
    await shot(page, 'grid');
    let taken = 0, braked = false, last = 0;
    const started = Date.now();
    while ((taken < 3 || !braked) && Date.now() - started < 60_000) {
      const s = await page.evaluate(() => {
        const state = window.__qa!.read();
        const me = state.vehicles[state.playerIndex];
        const others = state.vehicles.filter((v) => v !== me)
          .map((v) => ({ model: v.model, color: v.color, ahead: v.progress - me.progress, d: Math.hypot(v.position.x - me.position.x, v.position.z - me.position.z) }))
          .filter((v) => v.ahead > 2 && v.d < 12).sort((a, b) => a.d - b.d);
        return { t: state.raceTime, brake: me.brake, speed: me.speed, near: others[0] ?? null, colors: state.vehicles.map((v) => `${v.model} ${v.color}`) };
      });
      report[`${vehicle}_cars`] = s.colors;
      if (s.near && taken < 3 && s.t - last > 4) { last = s.t; near.push(s.near); await shot(page, `near${++taken}`); }
      if (!braked && s.brake > 0.3 && s.speed > 8) { braked = true; await shot(page, 'braking'); }
      await page.waitForTimeout(150);
    }
    report[`${vehicle}_near`] = near;
    report[`${vehicle}_braked`] = braked;
  });

  // 고정 카메라: 조향(키보드)과 옆·뒤.
  const fixed: [string, string, string][] = [['front', at(5, 2.2, 1.6), at(0.8, 0, 0.5)], ['side', at(0, 6, 0.8), at(0, 0, 0.6)], ['rear', at(-6, -1.5, 1.4), at(0, 0, 0.7)]];
  for (const [name, from, to] of fixed) {
    await session(`&hud=0&camera=${from},${to}`, async (page) => {
      await page.keyboard.press('Enter');
      if (name !== 'front') {
        await page.waitForTimeout(700);
        return void (await shot(page, name));
      }
      await page.waitForFunction(() => window.__qa!.read().phase === 'racing');
      for (const key of ['ArrowLeft', 'ArrowRight']) {
        await page.keyboard.down(key);
        await page.waitForTimeout(700);
        await shot(page, `steer_${key}`);
        await page.keyboard.up(key);
      }
    });
  }

  // LOD 전환 거리(20m, 60m) 앞뒤. 차를 가운데 두고 거리에 반비례하게 잘라 같은 크기로 비교한다.
  for (const d of [8, 18, 23, 55, 68]) {
    await session(`&hud=0&start=1&time=0.1&camera=${at(-d * 0.97, d * 0.243, 0.8)},${at(0, 0, 0.7)}`, async (page) => {
      await page.waitForTimeout(800);
      const width = Math.round((8 * 900) / d), height = Math.round(width * 0.6);
      await shot(page, `lod${d}`, { x: 960 - width / 2, y: 540 - height / 2, width, height });
    });
  }
  report[`${vehicle}_errors`] = errors;
  console.log(vehicle, '오류', errors.length, errors.slice(0, 3), JSON.stringify(near));
}

try {
  await inPairs(VEHICLES, run);
} finally {
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  await server.close();
}
