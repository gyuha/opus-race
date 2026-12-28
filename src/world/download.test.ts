import { globSync, statSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { coursePath, COURSE_IDS } from '../core/course';
import { download, TOTAL_BYTES, trackDownloads } from './download';

/** 광화문에서는 받지 않는 시부야의 간판과 화면 */
const SHIBUYA_ONLY = /(signs|screens)\.webp$/;

it.each(COURSE_IDS)('%s: 진행률의 분모가 실제로 받는 파일의 크기와 2% 안에서 맞는다', (course) => {
  const files = globSync([
    `public/${coursePath(course, '{city,buildings,dress,skyline,mountains}.json')}`, `public/${coursePath(course, 'city/*.glb')}`, 'public/textures/*.webp', 'public/models/street/*.{glb,json,bin}',
  ]).filter((file) => course === 'shibuya' || !(file.includes('textures') && SHIBUYA_ONLY.test(file)));
  if (course === 'gwanghwamun') files.push(...['landmarks.glb', 'props.glb', 'signs.webp', ...['admiral', 'king', 'plates', 'haetae'].flatMap((statue) => [`${statue}_c.webp`, `${statue}_n.webp`, `${statue}_m.webp`])].map((name) => `public/${coursePath(course, name)}`));
  const size = files.reduce((sum, file) => sum + statSync(file).size, 0);
  expect(Math.abs(TOTAL_BYTES[course] / size - 1), `실제 크기 ${size}`).toBeLessThan(0.02);
});

describe('끊긴 요청', () => {
  const HALF = TOTAL_BYTES.shibuya / 4;
  /** 분모의 1/4씩 두 조각으로 오는 파일. cut이면 첫 조각 뒤에 끊긴다. */
  const file = (cut = false) => new Response(new ReadableStream({
    start: (controller) => controller.enqueue(new Uint8Array(HALF)),
    pull: (controller) => {
      if (cut) return controller.error(new TypeError('network error'));
      controller.enqueue(new Uint8Array(HALF));
      controller.close();
    },
  }, { highWaterMark: 0 }));
  const status = (code: number) => new Response('', { status: code });
  const request = vi.fn<() => Promise<Response>>();
  let progress: number[];

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', request.mockReset());
    progress = [];
    trackDownloads('shibuya', (ratio) => progress.push(ratio));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each([
    ['연결 실패', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['503', async () => status(503)],
    ['받다가 끊긴 본문', async () => file(true)],
  ])('%s: 1초 뒤 다시 받고, 진행률은 뒤로 가거나 두 번 세지 않는다', async (_, broken) => {
    request.mockImplementationOnce(broken).mockImplementationOnce(broken).mockImplementation(async () => file());
    const done = download('a.bin');
    await vi.advanceTimersByTimeAsync(999);
    expect(request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1001);
    expect((await (await done).arrayBuffer()).byteLength).toBe(HALF * 2);
    expect(request).toHaveBeenCalledTimes(3);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
    expect(progress.at(-1)).toBe(0.5);
  });

  it('세 번 모두 실패하면 마지막 오류를 알린다', async () => {
    request.mockImplementation(async () => status(502));
    const failed = expect(download('a.bin')).rejects.toThrow('a.bin: HTTP 502');
    await vi.advanceTimersByTimeAsync(5000);
    await failed;
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('4xx는 다시 받지 않고 바로 알린다', async () => {
    request.mockImplementation(async () => status(404));
    await expect(download('a.bin')).rejects.toThrow('a.bin: HTTP 404');
    expect(request).toHaveBeenCalledTimes(1);
  });
});
