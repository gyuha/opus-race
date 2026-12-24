import type { VehicleModelId, VehicleSpec } from './vehicle';

/**
 * 차종별 제원. 표시가 없는 값은 공개 자료에서 확인했다. "미확인"은 알려진 제원이지만 이번에
 * 자료로 대조하지 못한 값이고, "추정"은 계산하거나 주행감에 맞춰 정한 값이다.
 * wheelbase, trackWidth, wheelRadius는 public/models의 바퀴 노드 위치와 같아야 한다.
 */
export const VEHICLE_SPECS: Record<VehicleModelId, VehicleSpec> = {
  // 아이오닉 5 롱레인지 AWD(2021년형, 72.6 kWh). 알려진 0-100 km/h는 약 5.2초(미확인).
  ioniq5: {
    id: 'ioniq5',
    displayName: '아이오닉 5',
    length: 4.635,
    width: 1.89,
    height: 1.605, // 미확인
    wheelbase: 3.0, // 모델 실측
    trackWidth: 1.674, // 모델 실측
    wheelRadius: 0.371, // 모델 실측
    mass: 2175, // 공차중량 약 2.1톤 + 운전자 75kg
    centerOfMassHeight: 0.53, // 추정: 바닥 배터리
    frontWeightRatio: 0.5, // 추정
    // 모터 토크 비율(앞 255, 뒤 350 Nm, 미확인)로는 0.42지만, 후륜 기반의 주행감을 위해 뒤로 더 보낸다.
    frontDriveRatio: 0.3,
    maxPower: 225_000,
    maxDriveForce: 17_000, // 추정: 합산 605 Nm × 감속비 약 10.6 ÷ 바퀴 반지름, 손실 반영
    maxBrakeForce: 24_000, // 추정: 약 1.1g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.76, // 추정: Cd 0.288 × 앞면적 약 2.65m²
    maxSpeed: 185 / 3.6, // 미확인
  },
  // 넥쏘 1세대(FE). 알려진 0-100 km/h는 9.2~9.5초(미확인).
  nexo: {
    id: 'nexo',
    displayName: '넥쏘',
    length: 4.67, // 미확인
    width: 1.86, // 미확인
    height: 1.63, // 미확인
    wheelbase: 2.79,
    trackWidth: 1.612, // 모델 실측. 공개 제원은 앞 1.614, 뒤 1.625
    wheelRadius: 0.349, // 모델 실측
    mass: 1890, // 공차중량 1814kg + 운전자 75kg
    centerOfMassHeight: 0.62, // 추정
    frontWeightRatio: 0.57, // 추정
    frontDriveRatio: 1,
    maxPower: 120_000,
    maxDriveForce: 8_200, // 추정: 395 Nm × 감속비 약 8 ÷ 바퀴 반지름, 손실 반영
    maxBrakeForce: 21_000, // 추정: 약 1.1g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.87, // 추정: Cd 0.329 × 앞면적 약 2.65m²
    maxSpeed: 179 / 3.6, // 미확인
  },
};
