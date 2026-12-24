/** 실시간 2랩: 전체 흐름, 네 해상도 캡처, HUD 값과 상태 대조. `node tests/hud/play.ts` */
import { launch, serve, VEHICLES } from '../lib.ts';
import { autopilot, course, dir, layout, open, phase, save } from './common.ts';

const server = await serve('hud-play', 5451);

/** 게임 안에서 250ms마다 HUD와 상태를 대조한다. 같은 태스크에서 읽으므로 둘은 같은 순간이다. */
function install(points: { x: number; z: number; s: number }[], length: number, streets: { s: number; nameKo: string }[]) {
  const w = window as any;
  const log = (w.__hud = { samples: 0, mismatches: [] as object[], map: [] as number[], notices: [] as object[], countdown: [] as object[] });
  const xs = points.map((p) => p.x), zs = points.map((p) => p.z);
  const minX = Math.min(...xs), minZ = Math.min(...zs);
  const W = Math.max(...xs) - minX, D = Math.max(...zs) - minZ;
  const scale = (400 - 52) / Math.max(W, D);
  const format = (t: number) => {
    const cs = Math.round(t * 100);
    return `${Math.floor(cs / 6000)}:${String(Math.floor((cs % 6000) / 100)).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
  };
  const text = (selector: string) => document.querySelector(selector)?.textContent ?? '';
  let notice = '', count = '';
  const watch = () => {
    requestAnimationFrame(watch);
    if (!window.__qa) return;
    const n = document.querySelector<HTMLElement>('.lap-notice');
    const c = document.querySelector<HTMLElement>('.countdown');
    const nowNotice = n?.checkVisibility() ? n.textContent! : '';
    const nowCount = c?.checkVisibility() ? c.textContent! : '';
    if (nowNotice !== notice || nowCount !== count) {
      const state = window.__qa.read();
      const car = state.vehicles[state.playerIndex];
      if (nowNotice !== notice) log.notices.push({ text: nowNotice, time: +state.time.toFixed(2), lap: car.lap, lapTimes: [...car.lapTimes] });
      if (nowCount !== count) log.countdown.push({ text: nowCount, time: +state.time.toFixed(2), phase: state.phase, raceTime: +state.raceTime.toFixed(2) });
      notice = nowNotice;
      count = nowCount;
    }
  };
  requestAnimationFrame(watch);
  setInterval(() => {
    if (!window.__qa || !document.querySelector<HTMLElement>('.hud')?.checkVisibility()) return;
    const state = window.__qa.read();
    if (state.phase !== 'racing' || state.paused) return;
    const me = state.vehicles[state.playerIndex];
    const order = [...state.vehicles].sort((a, b) =>
      a.finishTime !== null || b.finishTime !== null ? (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity) : b.progress - a.progress);
    let near = points[0];
    for (const p of points) if (Math.hypot(p.x - me.position.x, p.z - me.position.z) < Math.hypot(near.x - me.position.x, near.z - me.position.z)) near = p;
    const street = [...streets].reverse().find((s) => s.s <= near.s) ?? streets.at(-1)!;
    // 구간 경계 8m 안에서는 어느 이름이든 맞다.
    const edge = streets.some((s) => Math.abs(s.s - near.s) < 8) || near.s < 8 || length - near.s < 8;
    const expected: Record<string, string> = {
      speed: String(Math.round(Math.abs(me.speed) * 3.6)),
      rank: String(order.indexOf(me) + 1),
      cars: `/${state.vehicles.length}`,
      lap: String(Math.min(Math.max(Math.floor(me.progress / length) + 1, 1), state.totalLaps)),
      laps: `/${state.totalLaps}`,
      time: format(state.raceTime - me.lapStart),
      best: me.lapTimes.length ? format(Math.min(...me.lapTimes)) : '-:--.--',
      'street-ko': edge ? text('[data-hud="street-ko"]') : street.nameKo,
    };
    log.samples++;
    for (const [key, value] of Object.entries(expected)) {
      const shown = text(`[data-hud="${key}"]`);
      if (shown !== value) log.mismatches.push({ key, shown, expected: value, raceTime: +state.raceTime.toFixed(2), s: near.s | 0, progress: me.progress | 0 });
    }
    // 미니맵: 내 화살표(도로 노랑)의 중심과 차 위치를 비교한다.
    const canvas = document.querySelector<HTMLCanvasElement>('.minimap')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, 400, 400).data;
    let sx = 0, sy = 0, k = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (Math.abs(data[i] - 255) < 8 && Math.abs(data[i + 1] - 203) < 8 && Math.abs(data[i + 2] - 31) < 12) {
        sx += (i / 4) % 400; sy += Math.floor(i / 1600); k++;
      }
    }
    const x = (400 - W * scale) / 2 + (me.position.x - minX) * scale;
    const y = (400 - D * scale) / 2 + (me.position.z - minZ) * scale;
    log.map.push(k ? +Math.hypot(sx / k - x, sy / k - y).toFixed(1) : -1);
  }, 250);
}

async function run(touch: boolean) {
  const tag = touch ? 'mobile' : 'desktop';
  const sizes: [number, number][] = touch ? [[844, 390], [390, 844]] : [[1920, 1080], [1280, 720]];
  const browser = await launch({ headless: true });
  const out = dir(`screens`);
  const issues: Record<string, string[]> = {};
  const steps: object[] = [];
  const { page, errors } = await open(browser, server.url, ...sizes[0], touch);
  await page.evaluate(`(${install.toString()})(${JSON.stringify(course.centerline.map(({ x, z, s }) => ({ x, z, s })))}, ${course.length}, ${JSON.stringify(course.streets)})`);
  const shot = async (name: string, list = sizes) => {
    for (const [w, h] of list) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(120);
      await page.screenshot({ path: `${out}/${w}x${h}_${name}.png` });
      issues[`${w}x${h}_${name}`] = await layout(page);
    }
    await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
  };
  const state = () => page.evaluate(() => window.__qa!.read());
  const note = async (name: string) => {
    const s = await state();
    const me = s.vehicles[s.playerIndex];
    steps.push({ name, phase: s.phase, paused: s.paused, raceTime: +s.raceTime.toFixed(2), lap: me.lap, lapTimes: me.lapTimes, rank: me.rank, resultsFinal: s.resultsFinal });
  };
  const press = async (selector: string) => (touch ? page.locator(selector).tap() : page.locator(selector).click());

  await shot('menu');
  await press('.start');
  await phase(page, 'countdown');
  await shot('countdown', [sizes[0]]);
  await page.waitForTimeout(700);
  await shot('countdown2', [sizes[1]]);
  await phase(page, 'racing');
  await shot('go', [sizes[0]]);
  await autopilot(page);
  await page.waitForTimeout(9000);
  await shot('hud');
  // 알림은 실제로 겹치지 않으므로 하나씩 억지로 띄워 배치만 본다.
  for (const [name, selector, text] of [['forced_wrongway', '.wrong-way', ''], ['forced_lapnotice', '.lap-notice', '1랩 완료 · 1:54.90 · 최고 랩 갱신 · 마지막 랩']]) {
    const style = await page.addStyleTag({ content: `.hud ${selector}[hidden]{display:block!important}` });
    if (text) await page.locator(selector).evaluate((e, t) => (e.textContent = t), text);
    await shot(name);
    await style.evaluate((e) => (e as Element).remove());
  }
  await page.waitForFunction(() => window.__qa!.read().vehicles[0].lapTimes.length >= 1, undefined, { timeout: 400_000, polling: 100 });
  await note('1랩 완료');
  await shot('lapnotice');
  await phase(page, 'finished', 400_000);
  await note('완주');
  await page.waitForTimeout(300);
  await shot('result_early');
  await page.waitForFunction(() => window.__qa!.read().resultsFinal, undefined, { timeout: 120_000 }).catch(() => {});
  await page.waitForTimeout(300);
  await note('결과 확정');
  await shot('result');
  const result = await page.evaluate(() => ({
    rows: [...document.querySelectorAll('.result tbody tr')].map((r) => [...r.children].map((c) => c.textContent!.trim().replace(/\s+/g, ' '))),
    laps: document.querySelector('.my-laps')!.textContent,
    cars: window.__qa!.read().vehicles.map((v) => ({ index: v.index, rank: v.rank, finishTime: v.finishTime, model: v.model })),
    focus: document.activeElement?.textContent?.trim(),
  }));
  await press('[data-screen="result"] [data-do="restart"]');
  await phase(page, 'countdown');
  await note('다시 시작');
  await phase(page, 'racing');
  await page.waitForTimeout(2500);
  await note('재시작 2.5초 뒤');
  await press('.pause-button');
  await page.waitForTimeout(300);
  await note('일시정지');
  await shot('pause');
  const before = await state();
  await page.waitForTimeout(2000);
  const after = await state();
  steps.push({ name: '일시정지 2초 동안 흐른 시간', raceTime: +(after.raceTime - before.raceTime).toFixed(3), moved: +Math.hypot(after.vehicles[0].position.x - before.vehicles[0].position.x, after.vehicles[0].position.z - before.vehicles[0].position.z).toFixed(3) });
  await press('[data-screen="pause"] [data-do="resume"]');
  await page.waitForTimeout(1500);
  await note('계속');
  await press('.pause-button');
  await press('[data-screen="pause"] [data-do="exit"]');
  await phase(page, 'menu');
  await note('메뉴');
  await shot('menu_back', [sizes[0]]);

  const hud = (await page.evaluate(() => (window as any).__hud)) as { samples: number; mismatches: any[]; map: number[]; notices: object[]; countdown: object[] };
  await browser.close();
  const map = hud.map.slice().sort((a, b) => a - b);
  const bad: Record<string, number> = {};
  for (const m of hud.mismatches) bad[m.key] = (bad[m.key] ?? 0) + 1;
  const summary = {
    tag, errors, samples: hud.samples, mismatches: bad, mapErrorPx: { median: map[map.length >> 1], max: map.at(-1), missing: map.filter((v) => v < 0).length },
    notices: hud.notices, countdown: hud.countdown, steps, result, issues: Object.fromEntries(Object.entries(issues).filter(([, v]) => v.length)),
  };
  save(`play_${tag}`, { ...summary, detail: hud.mismatches.slice(0, 60) });
  console.log(JSON.stringify(summary));
}

try {
  console.log('차종', VEHICLES[0]);
  await Promise.all([run(false), run(true)]);
} finally {
  await server.close();
}
