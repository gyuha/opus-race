/** 두 차종 × 두 해상도: 실제 키보드로 출발부터 s=985까지 달리고, 구간 안의 화면을 연속으로 저장한다. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dir, FROM, keyboard, keysFor, plan, save, session, TO } from './common.ts';
import { inPairs, VEHICLES } from '../lib.ts';

const { server, open } = await session('drive', 5460);

async function run(vehicle: string, width: number, height: number) {
  const name = `${vehicle}_${width}x${height}`;
  const { browser, page, errors } = await open(`vehicle=${vehicle}&hud=0`, width, height);
  const out = dir(`drive/${name}`);
  const keys = keyboard(page);
  const cdp = await page.context().newCDPSession(page);
  let now = { s: 0, ahead: 0, gap: null as number | null, speed: 0 };
  const frames: { file: string; s: number; t: number; speed: number; ahead: number; gap: number | null }[] = [];
  let recording = false;
  cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (!recording) return;
    const file = `${String(frames.length).padStart(4, '0')}.jpg`;
    writeFileSync(join(out, file), Buffer.from(data, 'base64'));
    frames.push({ file, s: +now.s.toFixed(1), t: metadata.timestamp!, speed: +now.speed.toFixed(1), ahead: now.ahead, gap: now.gap && +now.gap.toFixed(1) });
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: width, maxHeight: height });
  await page.keyboard.press('Enter');
  const started = Date.now();
  let previous: number | null = null;
  let respawns = 0;
  let passed = false;
  let stalls = 0;
  let last = 0;
  while (Date.now() - started < 120_000) {
    const d = await plan(page);
    now = d;
    if (d.phase === 'racing') {
      if (previous !== null && d.progress < previous - 3) respawns++;
      previous = d.progress;
      recording = d.progress >= FROM && d.progress <= TO;
      if (recording && d.speed < 1) stalls++;
      await keys(keysFor(d));
      last = d.progress;
      if (d.progress > TO) { passed = true; break; }
    }
    await page.waitForTimeout(15);
  }
  await keys([]);
  await cdp.send('Page.stopScreencast');
  await browser.close();
  const result = { name, passed, progress: +last.toFixed(0), seconds: (Date.now() - started) / 1000, respawns, stallSamples: stalls, frames: frames.length, errors };
  save(`drive/${name}.json`, { ...result, list: frames });
  console.log(JSON.stringify(result));
}

try {
  for (const size of [[1920, 1080], [844, 390]]) await inPairs(VEHICLES, (v) => run(v, size[0], size[1]));
} finally {
  await server.close();
}
