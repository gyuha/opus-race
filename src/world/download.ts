import type { CourseId } from '../core/course';

/**
 * createStage가 받는 파일의 압축을 푼 크기 합(바이트). 진행률의 분모다.
 * 압축해 보내는 서버에서는 Content-Length로 알 수 없어 적어 둔다. 파일을 다시 만들어 크게 어긋나면 download.test.ts가 실패한다.
 */
export const TOTAL_BYTES: Record<CourseId, number> = {
  shibuya: 23_948_246,
  gwanghwamun: 25_095_813,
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

/** public의 파일을 받으면서 도착한 바이트를 센다. */
export async function download(path: string): Promise<Response> {
  const response = await fetch(import.meta.env.BASE_URL + path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const counter = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(chunk, controller) {
      received += chunk.byteLength;
      report?.(Math.min(received / total, 1));
      controller.enqueue(chunk);
    },
  });
  const body = import.meta.env.PROD && PACKED.test(path) ? response.body!.pipeThrough(new DecompressionStream('gzip')) : response.body!;
  return new Response(body.pipeThrough(counter), { headers: response.headers });
}
