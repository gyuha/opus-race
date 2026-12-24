/** 시뮬레이션 한 틱의 길이(초). */
export const FIXED_DT = 1 / 120;

/** 한 프레임에 따라잡을 최대 시간. 넘으면 게임이 느려질 뿐 틱이 밀려 쌓이지 않는다. */
const MAX_FRAME_TIME = 0.1;

/** 화면 주사율과 무관하게 같은 길이의 틱으로 시뮬레이션을 진행한다. */
export class FixedLoop {
  private tick = 0;
  private accumulator = 0;
  private readonly step: () => void;

  constructor(step: () => void) {
    this.step = step;
  }

  /** 프레임 시간만큼 진행하고, 다음 틱까지의 비율(0..1)을 렌더링 보간용으로 돌려준다. */
  advance(frameTime: number): number {
    this.accumulator += Math.min(frameTime, MAX_FRAME_TIME);
    while (this.accumulator >= FIXED_DT) {
      this.accumulator -= FIXED_DT;
      this.runTick();
    }
    return this.accumulator / FIXED_DT;
  }

  /** 시작부터 잰 시각까지 한 번에 진행한다. */
  runTo(time: number): void {
    const target = Math.round(time / FIXED_DT);
    while (this.tick < target) this.runTick();
  }

  private runTick(): void {
    this.tick++;
    this.step();
  }
}
