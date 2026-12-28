import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { lang } from './i18n';

/** 일본어와 영어는 같은 로마자 이름을 쓴다. 가타카나는 낮은 가로 화면의 차량 버튼에서 줄이 넘친다. */
const LATIN: Record<VehicleModelId, string> = {
  creta: 'Creta',
  elantran: 'Elantra N',
  ioniq5n: 'IONIQ 5N',
  kona: 'Kona Electric',
  ioniq6: 'IONIQ 6',
};

/** 화면에 쓰는 차 이름. 한국어는 제원의 displayName이다. */
export const carName = (id: VehicleModelId): string => (lang === 'ko' ? VEHICLE_SPECS[id].displayName : LATIN[id]);
