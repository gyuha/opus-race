/** 소리: 실제 출력 파형을 잰다(귀로 듣지 않는다). `node tests/hud/audio.ts` */
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { build, preview } from 'vite';
import { launch, ROOT, waitStartReady } from '../lib.ts';
import { autopilot, phase, save } from './common.ts';

// 갈래별 음량을 밖에서 읽을 수 있게 한 것만 다른 프로덕션 빌드(게임 소스는 그대로).
const outDir = join(ROOT, 'tests/results/dist-hud-audio');
await build({
  root: ROOT, logLevel: 'error', build: { outDir, emptyOutDir: true },
  plugins: [{
    name: 'qa-audio-buses', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/audio/soundscape.ts')) return;
      const out = code.replace('return {\n    buses,', '(globalThis as any).__buses = buses;\n  return {\n    buses,');
      if (out === code) throw new Error('계측 지점을 찾지 못했습니다');
      return out;
    },
  }],
});
const server = await preview({ root: ROOT, logLevel: 'error', build: { outDir }, preview: { port: 5453, host: '127.0.0.1' } });

function instrument() {
  const w = window as any;
  w.__audio = { contexts: [] as AudioContext[], outputs: 0, live: new Set(), looping: new Set() };
  const connect = AudioNode.prototype.connect as any;
  const analyser = (ctx: BaseAudioContext) => new AnalyserNode(ctx, { fftSize: 32768 });
  (AudioNode.prototype as any).connect = function (this: AudioNode, to: any, ...rest: unknown[]) {
    if (to instanceof AudioDestinationNode) {
      w.__audio.outputs++;
      w.__audio.volume = this;
      w.__audio.post = analyser(this.context);
      connect.call(this, w.__audio.post);
      w.__audio.context = this.context;
    } else if (to === w.__audio.volume) {
      w.__audio.pre = analyser(this.context);
      connect.call(this, w.__audio.pre);
    }
    return connect.call(this, to, ...rest);
  };
  for (const proto of [OscillatorNode.prototype, AudioBufferSourceNode.prototype] as any[]) {
    const start = proto.start ?? (AudioScheduledSourceNode.prototype as any).start;
    proto.start = function (this: AudioScheduledSourceNode, ...args: unknown[]) {
      w.__audio.live.add(this);
      this.addEventListener('ended', () => w.__audio.live.delete(this));
      return start.apply(this, args);
    };
  }
  /** 갈래 분석기를 한 번 붙인다. */
  w.__tapBuses = () => {
    w.__audio.buses ??= Object.fromEntries(Object.entries(w.__buses as Record<string, GainNode>).map(([name, node]) => {
      const a = analyser(node.context);
      connect.call(node, a);
      return [name, a];
    }));
  };
  /** ms 동안 250ms마다 읽은 RMS(평균 제곱의 제곱근)와 최고값. */
  w.__measure = async (ms: number) => {
    w.__tapBuses();
    const all: Record<string, AnalyserNode> = { out: w.__audio.post, pre: w.__audio.pre, ...w.__audio.buses };
    const data = new Float32Array(32768);
    const sum: Record<string, number> = {}, peak: Record<string, number> = {};
    let n = 0;
    for (const end = performance.now() + ms; performance.now() < end; n++) {
      await new Promise((r) => setTimeout(r, 250));
      for (const [name, a] of Object.entries(all)) {
        a.getFloatTimeDomainData(data);
        let s = 0, p = 0;
        for (const v of data) { s += v * v; p = Math.max(p, Math.abs(v)); }
        sum[name] = (sum[name] ?? 0) + s / data.length;
        peak[name] = Math.max(peak[name] ?? 0, p);
      }
    }
    return {
      rms: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, +Math.sqrt(v / n).toFixed(5)])),
      peak: +peak.out.toFixed(3),
      gain: +Math.sqrt(sum.out / Math.max(sum.pre, 1e-20)).toFixed(3),
      state: w.__audio.context.state as string,
      live: w.__audio.live.size as number,
      outputs: w.__audio.outputs as number,
    };
  };
}

const log: Record<string, unknown>[] = [];
const measure = async (page: Page, name: string, ms = 2500, settle = 1200) => {
  await page.waitForTimeout(settle);
  const m = await page.evaluate((ms) => (window as any).__measure(ms), ms);
  log.push({ name, ...m });
  console.log(name, JSON.stringify(m));
  return m;
};

const browser = await launch({ headless: false });
let errors: string[] = [];
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(instrument);
  const page = await context.newPage();
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const { installPad } = await import('../raceDriver.ts');
  const { course } = await import('./common.ts');
  await page.addInitScript(installPad, course);
  await page.goto(`${server.resolvedUrls!.local[0]}?qa=1&seed=1&course=shibuya`);
  await page.locator('[data-screen="menu"]').waitFor({ state: 'visible', timeout: 120_000 });
  await page.locator('.preload').waitFor({ state: 'hidden', timeout: 120_000 });
  log.push({ name: '첫 입력 전 context', contexts: await page.evaluate(() => (window as any).__audio.outputs) });
  await page.mouse.click(1200, 600);

  await measure(page, '메뉴(음량 80)', 4000, 2500);
  await page.locator('.menu .sound').click();
  await measure(page, '메뉴 음소거(버튼)');
  await page.locator('.menu .sound').click();
  await measure(page, '메뉴 음소거 해제');
  await page.keyboard.press('KeyM');
  await measure(page, '메뉴 음소거(M)');
  await page.keyboard.press('KeyM');

  await waitStartReady(page);
  await page.locator('.start').click();
  await measure(page, '카운트다운', 1500, 300);
  await phase(page, 'racing');
  await measure(page, '레이스 정지 상태', 2500, 1500);
  await page.keyboard.down('ArrowUp');
  await measure(page, '레이스 가속', 2500, 1000);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('KeyM');
  await measure(page, '레이스 음소거(M)', 1500);
  await page.keyboard.press('KeyM');
  await measure(page, '레이스 음소거 해제', 1500);

  await page.keyboard.press('KeyP');
  await measure(page, '일시정지(음량 80)', 3000);
  const slider = page.locator('[data-screen="pause"] input[type="range"]');
  const setVolume = async (value: number) => {
    await slider.focus();
    await page.keyboard.press('Home');
    for (let i = 0; i < value / 5; i++) await page.keyboard.press('ArrowRight');
  };
  for (const value of [100, 50, 25, 0, 80]) {
    await setVolume(value);
    await measure(page, `일시정지 음량 ${value}(키보드)`, 2000, 500);
  }
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
  log.push({ name: '슬라이더 가운데 클릭 값', value: await slider.inputValue() });
  await measure(page, '일시정지 음량(마우스 가운데)', 2000, 500);
  await page.locator('[data-screen="pause"] .sound').click();
  await setVolume(100);
  await measure(page, '음소거 중 슬라이더 100', 1500, 500);
  await page.locator('[data-screen="pause"] .sound').click();
  await measure(page, '음소거 해제 뒤(100)', 1500, 500);
  await setVolume(80);

  // 누른 채 일시정지: 모터 갈래가 남지 않아야 한다.
  await page.locator('[data-screen="pause"] [data-do="resume"]').click();
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(3000);
  await page.keyboard.press('KeyP');
  await measure(page, '달리다 일시정지', 2000, 500);
  await page.keyboard.up('ArrowUp');

  // 재시작을 되풀이해 겹침·커짐을 본다.
  for (let i = 1; i <= 8; i++) {
    await page.locator('[data-screen="pause"] [data-do="restart"]').click();
    await phase(page, 'racing');
    if (i === 1 || i === 4 || i === 8) await measure(page, `재시작 ${i}회 뒤 정지 상태`, 3000, 2000);
    await page.keyboard.press('KeyP');
    await page.locator('[data-screen="pause"]').waitFor({ state: 'visible' });
  }

  // 탭 전환
  await page.locator('[data-screen="pause"] [data-do="resume"]').click();
  await autopilot(page);
  await measure(page, '탭 전환 전(주행)', 2000, 1500);
  const other = await context.newPage();
  await other.bringToFront();
  await page.waitForTimeout(800);
  const real = await page.evaluate(() => document.visibilityState);
  log.push({ name: '다른 탭을 앞으로 했을 때 visibilityState', real });
  console.log('visibilityState', real);
  if (real !== 'hidden') {
    // 자동화 브라우저가 탭을 숨기지 않으면 같은 이벤트를 흉내 낸다.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
  }
  const hidden = await page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 500));
    const c = (window as any).__audio.context as AudioContext;
    const t = c.currentTime;
    await new Promise((r) => setTimeout(r, 1000));
    return { state: c.state, advanced: +(c.currentTime - t).toFixed(3) };
  });
  log.push({ name: `숨김(${real === 'hidden' ? '실제' : '흉내'})`, ...hidden });
  console.log('숨김', JSON.stringify(hidden));
  await other.close();
  await page.bringToFront();
  if (real !== 'hidden') await page.evaluate(() => {
    delete (document as any).hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await measure(page, '탭 복귀', 2000, 800);

  await page.keyboard.press('KeyP');
  await page.locator('[data-screen="pause"] [data-do="exit"]').click();
  await measure(page, '메뉴 복귀', 3000, 2000);
} finally {
  save('audio', { log, errors });
  console.log('콘솔', errors.length, errors.slice(0, 5));
  await browser.close();
  await server.close();
}
