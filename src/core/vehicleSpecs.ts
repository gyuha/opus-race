import type { VehicleModelId, VehicleSpec } from './vehicle';

/**
 * 차종별 제원. 표시가 없는 값은 공개 자료에서 확인했다. "미확인"은 알려진 제원이지만 이번에
 * 자료로 대조하지 못한 값이고, "추정"은 계산하거나 주행감에 맞춰 정한 값이다.
 * wheelbase, trackWidth, wheelRadius는 public/models의 바퀴 노드 위치와 같아야 한다.
 */
export const VEHICLE_SPECS: Record<VehicleModelId, VehicleSpec> = {
  // 크레타 2세대(2020년형 ix25 계열) 1.5 가솔린 자연흡기 IVT. 0-100 km/h는 자료마다 11.8초와 13.7초로 다르다.
  creta: {
    id: 'creta',
    displayName: '크레타',
    powertrain: 'combustion',
    length: 4.3, // 연식·시장에 따라 4.315, 4.33도 있다
    width: 1.79,
    height: 1.635,
    wheelbase: 2.61,
    trackWidth: 1.527, // 모델 실측. 공개 제원의 앞뒤 평균은 1.568
    wheelRadius: 0.342, // 모델 실측
    mass: 1357, // 공차중량 1282kg + 운전자 75kg
    centerOfMassHeight: 0.6, // 추정
    frontWeightRatio: 0.6, // 추정
    frontDriveRatio: 1,
    maxPower: 84_000,
    maxDriveForce: 3_700, // 추정: 엔진은 늘 최고 출력을 내지 못하므로 0-100 km/h 기록에 맞춰 낮춤
    maxBrakeForce: 15_000, // 추정: 약 1.1g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.85, // 추정
    maxSpeed: 170 / 3.6, // 미확인: 판매점 자료 한 곳
  },
  // 아반떼 N(CN7 부분변경) N DCT. 공개된 0-100 km/h는 5.3초.
  elantran: {
    id: 'elantran',
    displayName: '아반떼 N',
    powertrain: 'combustion',
    length: 4.71,
    width: 1.825,
    height: 1.415,
    wheelbase: 2.72,
    trackWidth: 1.555, // 모델 실측. 공개 제원의 앞뒤 평균은 1.582
    wheelRadius: 0.328, // 모델 실측
    mass: 1595, // 공차중량 1520kg + 운전자 75kg
    centerOfMassHeight: 0.5, // 추정
    frontWeightRatio: 0.63, // 추정
    frontDriveRatio: 1,
    maxPower: 206_000,
    maxDriveForce: 11_500, // 추정: 0-100 km/h 기록에 맞춤
    maxBrakeForce: 18_000, // 추정: 약 1.15g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.68, // 추정: Cd 약 0.31 × 앞면적 약 2.2m²
    maxSpeed: 250 / 3.6,
  },
  // NPX1은 콘셉트라 동력 제원이 없어 양산형 아이오닉 5 N을 따른다. 공개된 0-100 km/h는 3.5초(부스트 3.4초).
  ioniq5n: {
    id: 'ioniq5n',
    displayName: '아이오닉 5 N NPX1',
    powertrain: 'electric',
    length: 4.83, // 모델 실측: 범퍼와 날개가 커서 양산형(4.715)보다 길다
    width: 2.01, // 모델 실측: 양산형은 1.94
    height: 1.585,
    wheelbase: 3.0,
    trackWidth: 1.701, // 모델 실측. 양산형의 앞뒤 평균은 1.67
    wheelRadius: 0.38, // 모델 실측. 양산형(275/35 R21)은 0.363
    mass: 2305, // 공차중량 2230kg + 운전자 75kg
    centerOfMassHeight: 0.52, // 추정: 바닥 배터리
    frontWeightRatio: 0.5, // 추정
    // 모터 토크 비율(앞 350, 뒤 390 Nm)로는 0.47이지만, 후륜 기반의 주행감을 위해 뒤로 더 보낸다.
    frontDriveRatio: 0.35,
    maxPower: 448_000, // 부스트(478kW)를 쓰지 않을 때
    maxDriveForce: 21_000, // 추정: 합산 740 Nm × 감속비 약 10.6 ÷ 바퀴 반지름, 손실 반영
    maxBrakeForce: 26_000, // 추정: 약 1.15g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.85, // 추정
    maxSpeed: 260 / 3.6,
  },
  // 코나 일렉트릭 2세대(SX2) 65.4 kWh. 공개된 0-100 km/h는 7.8초.
  kona: {
    id: 'kona',
    displayName: '코나 일렉트릭',
    powertrain: 'electric',
    length: 4.355,
    width: 1.825,
    height: 1.575,
    wheelbase: 2.66,
    trackWidth: 1.587, // 모델 실측
    wheelRadius: 0.37, // 모델 실측
    mass: 1848, // 공차중량 1773kg + 운전자 75kg
    centerOfMassHeight: 0.56, // 추정: 바닥 배터리
    frontWeightRatio: 0.57, // 추정
    frontDriveRatio: 1,
    maxPower: 160_000,
    maxDriveForce: 7_800, // 추정: 0-100 km/h 기록에 맞춤
    maxBrakeForce: 20_000, // 추정: 약 1.1g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.7, // 추정: Cd 0.27 × 앞면적 약 2.6m²
    maxSpeed: 172 / 3.6,
  },
  // 아이오닉 6 롱레인지 AWD(HTRAC, 20인치) 77.4 kWh. 공개된 0-100 km/h는 5.1초.
  ioniq6: {
    id: 'ioniq6',
    displayName: '아이오닉 6',
    powertrain: 'electric',
    length: 4.855,
    width: 1.88,
    height: 1.495,
    wheelbase: 2.949, // 모델 실측. 공개 제원은 2.95
    trackWidth: 1.617, // 모델 실측
    wheelRadius: 0.343, // 모델 실측
    mass: 2130, // 공차중량 2055kg + 운전자 75kg. 현대 유럽 자료는 운전자를 포함해 2095~2171kg
    centerOfMassHeight: 0.5, // 추정: 바닥 배터리
    frontWeightRatio: 0.5, // 추정
    // 모터 토크 비율(앞 255, 뒤 350 Nm, 미확인)로는 0.42지만, 후륜 기반의 주행감을 위해 뒤로 더 보낸다.
    frontDriveRatio: 0.35,
    maxPower: 239_000,
    maxDriveForce: 15_000, // 추정: 0-100 km/h 기록에 맞춤
    maxBrakeForce: 24_000, // 추정: 약 1.1g
    maxSteerAngle: 0.6, // 추정
    dragArea: 0.49, // 추정: Cd 0.21 × 앞면적 약 2.35m²(추정)
    maxSpeed: 185 / 3.6,
  },
};
