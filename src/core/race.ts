import type { Quat, Vec3 } from './conventions';
import type { VehicleModelId } from './vehicle';

export type DeepReadonly<T> = T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;

/**
 * menu → countdown → racing → finished. finished는 플레이어가 완주한 뒤 결과를 보여 주는 단계이며,
 * 남은 AI는 그동안에도 계속 달린다. paused는 단계와 별개이고 카운트다운과 주행 중에 멈출 수 있다.
 */
export type RacePhase = 'menu' | 'countdown' | 'racing' | 'finished';

/** 고를 수 있는 일시 리타이어 시간(초). 0은 끔. */
export type WreckSeconds = 0 | 1 | 3 | 5;
export const WRECK_SECONDS: readonly WreckSeconds[] = [0, 1, 3, 5];
export const DEFAULT_WRECK_SECONDS: WreckSeconds = 3;

/** 시뮬레이션(core)만 이 타입으로 상태를 바꾼다. 다른 역할은 RaceState를 쓴다. */
export interface MutableRaceState {
  /** 도시와 플레이어 차를 읽은 비율 0..1. 1이면 3D 화면을 보여 줘도 된다. */
  loadProgress: number;
  /** 도시나 지금 필요한 차를 읽지 못했으면 그 이유. 메뉴가 나온 뒤에도 생길 수 있고, 새로 고침해야 한다. */
  loadError: string | null;
  phase: RacePhase;
  /** 메뉴에서 출발을 눌렀지만 도시나 이번 판의 차를 아직 읽는 중이면 true. 다 읽는 즉시 카운트다운이 시작되고 false가 된다. */
  startPending: boolean;
  /** 도시와, 지금 고른 구성의 모든 차(상대 포함)가 준비돼 출발을 누르면 바로 시작되면 true. 차종을 바꿔 새 차를 읽는 동안에는 다시 false다. */
  startReady: boolean;
  paused: boolean;
  /**
   * 시뮬레이션 시작 후 흐른 시간(초). 일시정지 중에는 멈춘다.
   * 화면 애니메이션은 performance.now가 아니라 이 값을 써야 화면을 재현할 수 있다.
   */
  time: number;
  /** 출발 신호 후 흐른 시간(초). 출발 전에는 0. */
  raceTime: number;
  totalLaps: number;
  /**
   * 결과가 더 바뀌지 않으면 true. finished 단계에서 모든 차가 완주했거나 제한 시간이 지난 때다.
   * 그 전에 finishTime이 null인 차는 아직 주행 중이고, 그 뒤에는 미완주다.
   */
  resultsFinal: boolean;
  /** 메뉴에서 고른 차량. */
  selection: VehicleSelection;
  /** 배열 위치가 차량 번호(VehicleState.index)이고 레이스 중 바뀌지 않는다. */
  vehicles: MutableVehicleState[];
  playerIndex: number;
  /** 벽에 세게 부딪힌 차가 다시 조작할 수 있을 때까지의 시간(초). 0이면 리타이어하지 않는다. setWreckSeconds로 바꾸고, 다시 시작하거나 메뉴로 나가도 유지된다. */
  wreckSeconds: WreckSeconds;
}

export interface VehicleSelection {
  model: VehicleModelId;
  /** 도장 색 '#rrggbb'. */
  color: string;
}

export interface MutableVehicleState extends VehicleSelection {
  index: number;
  /** 차량 바닥 중앙의 월드 좌표. */
  position: Vec3;
  orientation: Quat;
  velocity: Vec3;
  /** 전방 속력(m/s). 후진은 음수. */
  speed: number;
  /** +Y축 회전 속도(rad/s). 양수는 왼쪽. */
  yawRate: number;
  /** 차체가 느끼는 가속도(m/s²). 앞뒤는 전방이, 좌우는 왼쪽이 양수. 하중 이동과 차체 기울기에 쓴다. */
  accelForward: number;
  accelLeft: number;
  /** 후진 기어. 정지 상태에서 brake를 밟으면 켜지고 throttle을 밟아 멈추면 꺼진다. */
  reversing: boolean;
  /** 앞바퀴 조향각(rad). 양수는 왼쪽. */
  steerAngle: number;
  /** WHEEL_NODES 순서의 구름 누적각(rad). 전진할 때 증가하며, 노드에는 rotation.x = −값으로 적용한다. */
  wheelSpin: [number, number, number, number];
  /** 실제로 걸린 구동·제동 0..1. 후진 중에는 입력과 반대다. 모터음과 제동등에 쓴다. */
  throttle: number;
  brake: number;
  /** 타이어 미끄러짐 0(접지)..1(완전히 미끄러짐). */
  slip: number;
  /** 현재 랩. 처음 출발선을 넘기 전에는 0, 넘은 뒤 1부터. */
  lap: number;
  /** 출발선부터 누적한 주행 거리(m). 출발 그리드에서는 음수. 순위의 기준이며
   * 코스 길이로 나눈 나머지가 현재 s다. */
  progress: number;
  /** 1부터 시작하는 순위. 완주한 차는 완주 순서로 고정된다. */
  rank: number;
  wrongWay: boolean;
  /** 벽에 세게 부딪혀 일시 리타이어한 차가 다시 조작할 수 있을 때까지 남은 시간(초). 평소 0. */
  wreckTime: number;
  /** 완료한 랩 기록(초). 첫 랩은 출발 신호부터 재므로 합이 finishTime과 같다. */
  lapTimes: number[];
  bestLap: number | null;
  /** 현재 랩이 시작된 raceTime. 현재 랩 시간은 raceTime − lapStart. */
  lapStart: number;
  /** 완주 시점의 raceTime. 완주 전에는 null. */
  finishTime: number | null;
}

/** 다른 역할이 읽는 상태. 객체는 게임 내내 같은 참조이므로 프레임마다 읽으면 된다. */
export type RaceState = DeepReadonly<MutableRaceState>;
export type VehicleState = DeepReadonly<MutableVehicleState>;
