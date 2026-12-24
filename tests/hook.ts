/**
 * 측정용 접점 규격. 게임 코드(src/main.ts)가 `?qa=1`일 때만 window.__qa에 둔다.
 */
import type { RaceState } from '../src/core/race.ts';

export interface QaHook {
  /** 모든 에셋을 읽고 첫 화면을 그릴 수 있게 되면 끝난다. */
  ready: Promise<void>;
  /** 상태의 깊은 복사본. 바꿔도 게임에는 영향이 없다. */
  read(): RaceState;
  /**
   * 플레이어 차를 코스 거리 s의 중심선에 진행 방향으로 세우고, 시뮬레이션을 멈춘 채
   * 시간 0의 추격 카메라 화면을 그린다. 그 위치에 필요한 에셋을 다 읽은 뒤 끝난다.
   * 게임을 되돌릴 수 없게 바꾸므로 캡처에만 쓴다. 다 읽은 뒤 메뉴에서만 동작한다.
   */
  viewAt(s: number): Promise<void>;
}

declare global {
  interface Window {
    __qa?: QaHook;
  }
}
