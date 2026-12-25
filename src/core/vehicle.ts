export type VehicleModelId = 'creta' | 'elantran' | 'ioniq5n' | 'kona' | 'ioniq6';

/** 전기 또는 엔진. 물리에는 쓰지 않고 소리와 화면 표시에 쓴다. */
export type Powertrain = 'electric' | 'combustion';

/** 바퀴 배열은 모두 이 순서를 따른다. 값은 GLB 노드 이름과 같다. */
export const WHEEL_NODES = ['wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'] as const;

/** 차량 GLB가 반드시 가져야 하는 노드 이름. */
export const VEHICLE_NODES = ['body', 'glass', ...WHEEL_NODES, 'headlight', 'taillight'] as const;
export type VehicleNodeName = (typeof VEHICLE_NODES)[number];

/** 차종별 고정 제원. 단위는 SI. */
export interface VehicleSpec {
  id: VehicleModelId;
  displayName: string;
  powertrain: Powertrain;
  /** 차체 외곽 치수(m). 충돌 상자로도 쓴다. */
  length: number;
  width: number;
  height: number;
  /** 앞뒤 차축 거리(m). */
  wheelbase: number;
  /** 좌우 바퀴 중심 거리(m). */
  trackWidth: number;
  wheelRadius: number;
  /** kg */
  mass: number;
  /** 바닥에서 무게중심까지의 높이(m). */
  centerOfMassHeight: number;
  /** 정지 상태에서 앞차축이 받는 하중 비율 0..1. */
  frontWeightRatio: number;
  /** 구동력 중 앞바퀴 비율 0..1. 전륜구동은 1, 후륜구동은 0. */
  frontDriveRatio: number;
  /** W */
  maxPower: number;
  /** 저속에서 바퀴가 노면에 전달하는 최대 구동력(N). */
  maxDriveForce: number;
  /** N */
  maxBrakeForce: number;
  /** 앞바퀴 최대 조향각(rad). */
  maxSteerAngle: number;
  /** 공기저항 계수와 앞면적의 곱 CdA(m²). */
  dragArea: number;
  /** 전자식 속도 제한(m/s). */
  maxSpeed: number;
}
