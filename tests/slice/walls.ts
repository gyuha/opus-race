/** 구간 안에서 벽에 들이받고(좌·우), 후진으로도 벽에 붙여 직후 화면을 저장한다. 실제 키보드만 쓴다. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dir, keyboard, keysFor, plan, save, session } from './common.ts';
import { inPairs, VEHICLES } from '../lib.ts';

const { server, open } = await session('walls', 5470);

async function run(vehicle: string, width: number, height: number) {
  const name = `${vehicle}_${width}x${height}`;
  const { browser, page, errors } = await open(`vehicle=${vehicle}&hud=0`, width, height);
  const out = dir(`walls/${name}`);
  const keys = keyboard(page);
  // 벽에 붙었다가 빠져나오는 동안의 연속 프레임. 카메라가 덜컥거리는지 본다.
  const cdp = await page.context().newCDPSession(page);
  let seq: string | null = null;
  let count = 0;
  let times: number[] = [];
  cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (!seq) return;
    times.push(metadata.timestamp!);
    writeFileSync(join(seq, `${String(count++).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64'));
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: width, maxHeight: height });
  await page.keyboard.press('Enter');
  const shots: object[] = [];
  const shot = async (label: string) => {
    const d = await plan(page);
    await page.screenshot({ path: join(out, `${label}.png`) });
    shots.push({ label, s: +d.s.toFixed(0), speed: +d.speed.toFixed(1), y: +d.y.toFixed(2) });
  };
  const driveTo = async (target: number) => {
    const started = Date.now();
    while (Date.now() - started < 90_000) {
      const d = await plan(page, 0, 18);
      if (d.phase === 'racing') {
        if (d.progress >= target) return;
        await keys(keysFor(d));
      }
      await page.waitForTimeout(15);
    }
    throw new Error(`${name}: s=${target}에 도달하지 못했습니다`);
  };
  /** 키를 누른 채 속력이 급히 줄면 부딪힌 것으로 본다. */
  const hit = async (held: string[], label: string) => {
    await keys(held);
    const started = Date.now();
    let fastest = 0;
    while (Date.now() - started < 4000) {
      const speed = Math.abs((await plan(page)).speed);
      if (fastest > 3 && speed < fastest - 2.5) break;
      fastest = Math.max(fastest, speed);
    }
    await shot(`${label}_0`);
    await page.waitForTimeout(400);
    await shot(`${label}_1`);
    await keys([]);
    await page.waitForTimeout(800);
    await shot(`${label}_2`);
  };
  try {
    for (const [target, key] of [[470, 'ArrowLeft'], [600, 'ArrowRight'], [720, 'ArrowLeft'], [860, 'ArrowRight']] as const) {
      await driveTo(target);
      await hit(['ArrowUp', key], `s${target}_${key === 'ArrowLeft' ? 'left' : 'right'}`);
      // 벽에서 후진하며 반대로 꺾어 뒤쪽(카메라 쪽) 벽에도 붙여 본다.
      seq = join(out, `seq_s${target}`);
      mkdirSync(seq, { recursive: true });
      count = 0;
      times = [];
      await keys(['ArrowDown', key]);
      await page.waitForTimeout(2200);
      await keys(['ArrowUp', key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft']);
      await page.waitForTimeout(1800);
      await keys([]);
      writeFileSync(join(seq, 'times.json'), JSON.stringify(times));
      seq = null;
    }
  } catch (error) {
    errors.push(String(error));
  }
  await browser.close();
  save(`walls/${name}.json`, { shots, errors });
  console.log(name, shots.length, '장, 오류', errors.length, errors.slice(0, 2));
}

try {
  for (const [width, height] of [[1920, 1080], [844, 390]]) await inPairs(VEHICLES, (v) => run(v, width, height));
} finally {
  await server.close();
}
