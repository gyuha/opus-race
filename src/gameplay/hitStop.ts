import { clamp } from '../physics/track';

/** 이보다 약하게(m/s) 부딪히면 걸리지 않고, FULL_IMPACT에서 가장 길고 느리다. */
const MIN_IMPACT = 4;
const FULL_IMPACT = 15;
/** 걸려 있는 실제 시간(초)과 그동안 시간이 흐르는 빠르기. 약할 때와 셀 때. */
const SECONDS = [0.06, 0.12];
const PACE = [0.3, 0.1];
/** 한 번 걸린 뒤 다시 걸리기까지의 실제 시간(초). 벽에 비비거나 연달아 부딪혀도 답답하지 않게 한다. */
const GAP = 1;

/**
 * 세게 부딪힌 순간 화면의 시간을 아주 짧게 늦춘다. FixedLoop에 넣는 프레임 시간만 줄이므로
 * 틱의 길이와 순서, 판정과 기록은 그대로다.
 */
export class HitStop {
  private left = 0;
  private pace = 1;
  private wait = 0;

  /** wreck은 드물고 가장 큰 사고이므로 간격을 기다리지 않는다. 같은 틱의 충돌로 걸렸으면 대신한다. */
  hit(impactSpeed: number, wreck = false): void {
    if (impactSpeed < MIN_IMPACT || (this.wait > 0 && !wreck)) return;
    const strength = clamp((impactSpeed - MIN_IMPACT) / (FULL_IMPACT - MIN_IMPACT), 0, 1);
    this.left = SECONDS[0] + (SECONDS[1] - SECONDS[0]) * strength;
    this.pace = PACE[0] + (PACE[1] - PACE[0]) * strength;
    this.wait = GAP;
  }

  /** 실제로 흐른 프레임 시간을 시뮬레이션에 넣을 시간으로 바꾼다. */
  scale(frameTime: number): number {
    const slowed = Math.min(frameTime, this.left);
    this.left -= slowed;
    this.wait -= frameTime;
    return frameTime - slowed * (1 - this.pace);
  }
}
