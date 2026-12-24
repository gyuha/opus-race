import { VEHICLE_SPECS } from '../../src/core/vehicleSpecs';
import type { VehicleModelId } from '../../src/core/vehicle';
import { collisionCheck } from './walls';

for (const model of Object.keys(VEHICLE_SPECS) as VehicleModelId[]) collisionCheck(model);
