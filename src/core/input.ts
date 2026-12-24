import type { RaceState } from './race';

export interface ControlInput {
  /** 0..1 */
  throttle: number;
  /** 0..1. 정지 상태에서 계속 밟으면 후진. */
  brake: number;
  /** −1..1. 양수는 왼쪽. */
  steer: number;
  handbrake: boolean;
}

/**
 * 차량 한 대의 조작 입력. 키보드·게임패드·터치·자동 운전·AI가 모두 이 형태이고,
 * 시뮬레이션은 틱마다 sample()의 결과만 받는다. 상태는 읽기 전용이므로
 * 자동 운전도 위치나 속도를 직접 바꿀 수 없다.
 */
export interface InputSource {
  sample(state: RaceState, vehicle: number): ControlInput;
}

export const NEUTRAL_INPUT: Readonly<ControlInput> = {
  throttle: 0,
  brake: 0,
  steer: 0,
  handbrake: false,
};
