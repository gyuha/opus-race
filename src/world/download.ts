import type { CourseId } from '../core/course';

/**
 * createStage가 받는 파일의 압축을 푼 크기 합(바이트). 진행률의 분모다.
 * 압축해 보내는 서버에서는 Content-Length로 알 수 없어 적어 둔다. 파일을 다시 만들어 크게 어긋나면 download.test.ts가 실패한다.
 */
export const TOTAL_BYTES: Record<CourseId, number> = {
  shibuya: 23_510_336,
  gwanghwamun: 24_789_048,
};

/** 빌드가 gzip으로 묶어 내보내는 파일(vite.config.ts). 이름은 그대로라 받은 쪽에서 푼다. */
export const PACKED = /^data\/gwanghwamun\/.+\.(glb|json)$/;

let received = 0;
let total = 1;
let report: ((ratio: number) => void) | null = null;

/** 이제부터 받는 양을 0~1로 알린다. 줄어들지 않는다. */
export function trackDownloads(course: CourseId, onProgress: (ratio: number) => void): void {
  received = 0;
  total = TOTAL_BYTES[course];
  report = onProgress;
}

/** 요청 하나가 잠깐 끊겼다고 불러오기 전체가 실패하지 않도록, 이만큼 받아 보고 포기한다(src/gameplay/garage.ts와 같다). */
const ATTEMPTS = 3;
/** 다시 받기 전에 쉬는 시간(ms). */
const RETRY_DELAY = 1000;

/** public의 파일을 끝까지 받으면서 도착한 바이트를 센다. 연결 실패, 5xx, 받다가 끊긴 본문은 다시 받고 4xx는 바로 던진다. */
export async function download(path: string): Promise<Response> {
  let counted = 0; // 이 파일에서 이미 센 양. 다시 받을 때는 이보다 더 받은 만큼만 센다
  for (let attempt = 1; ; attempt++) {
    let refused = false;
    try {
      const response = await fetch(import.meta.env.BASE_URL + path);
      refused = response.status >= 400 && response.status < 500;
      if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
      const body = import.meta.env.PROD && PACKED.test(path) ? response.body!.pipeThrough(new DecompressionStream('gzip')) : response.body!;
      const chunks: Uint8Array<ArrayBuffer>[] = [], reader = body.getReader();
      let size = 0;
      for (let next = await reader.read(); !next.done; next = await reader.read()) {
        chunks.push(next.value);
        size += next.value.byteLength;
        received += Math.max(size - counted, 0);
        counted = Math.max(size, counted);
        report?.(Math.min(received / total, 1));
      }
      return new Response(new Blob(chunks), { headers: response.headers });
    } catch (error) {
      if (refused || attempt === ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
    }
  }
}
