import type { CourseId } from '../core/course';
import type { VehicleModelId } from '../core/vehicle';

/** 차량 선택 화면의 정지 그림(tools/menu-shots.mjs로 찍는다). 주소만 묶고 그림은 쓸 때 받는다. */
const STILLS = import.meta.glob<string>('./assets/menu/*.webp', { eager: true, query: '?url', import: 'default' });

export const stillUrl = (course: CourseId, model: VehicleModelId) => STILLS[`./assets/menu/${course}_${model}.webp`];
