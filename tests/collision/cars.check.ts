import { COURSE_IDS } from '../../src/core/course';
import { VEHICLE_SPECS } from '../../src/core/vehicleSpecs';
import type { VehicleModelId } from '../../src/core/vehicle';
import { collisionCheck } from './walls';

for (const course of COURSE_IDS) {
  for (const model of Object.keys(VEHICLE_SPECS) as VehicleModelId[]) collisionCheck(course, model);
}
