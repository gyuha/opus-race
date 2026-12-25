import type { Rng } from '../core/rng';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { estimateRace, type DriverSkill } from './driver';
import type { RacingLine } from './racingLine';

export const TOTAL_LAPS = 2;

/** 자동 운전 플레이어의 실력. 상대의 빠르기도 이 실력으로 모는 플레이어 차를 기준으로 정한다. */
export const AUTOPILOT_SKILL: DriverSkill = { corner: 0.78, brake: 0.68, throttle: 1, reaction: 0.2, boldness: 0.6 };

/**
 * 상대 다섯 대의 목표 기록(기준보다 느린 비율)과 성격. 빠른 차부터 앞에서 차례로 맡는다.
 * 플레이어는 맨 뒤에서 출발해 추월하느라 1% 남짓 잃으므로 평균이 0보다 크다.
 */
const RIVALS = [
  { slower: 0.006, reaction: 0.12, boldness: 1 },
  { slower: 0.016, reaction: 0.15, boldness: 0.8 },
  { slower: 0.026, reaction: 0.2, boldness: 0.6 },
  { slower: 0.036, reaction: 0.28, boldness: 0.4 },
  { slower: 0.046, reaction: 0.35, boldness: 0.2 },
];
export const OPPONENT_COUNT = RIVALS.length;
/** 판마다 목표 기록이 달라지는 최대 비율. 같은 구성에서도 순위가 바뀐다. */
const FORM = 0.025;

/** 0은 가장 조심스럽게, 1은 사고를 내지 않는 한도까지 모는 운전. 가장 느린 차도 언덕을 오르도록 페달은 0.4까지만 줄인다. */
const paceAt = (level: number) => ({ corner: 0.5 + 0.36 * level, brake: 0.42 + 0.34 * level, throttle: 0.4 + 0.6 * level });

/**
 * 빠른 순서로 늘어놓은 상대의 차종. 플레이어와 같은 차가 두 대이고, 나머지는 플레이어와 예상 기록이
 * 가장 많이 다른 차종을 뺀 세 차종이 한 대씩 나온다. 미리 읽을 수 있도록 고른 차종만으로 정해진다.
 */
export function opponentModels(line: RacingLine, player: VehicleModelId): VehicleModelId[] {
  const models = Object.keys(VEHICLE_SPECS) as VehicleModelId[];
  const best = new Map(models.map((model) => [model, estimateRace(line, VEHICLE_SPECS[model], AUTOPILOT_SKILL, TOTAL_LAPS)]));
  const gap = (model: VehicleModelId) => Math.abs(best.get(model)! - best.get(player)!);
  const farthest = models.reduce((a, b) => (gap(b) > gap(a) ? b : a));
  models.sort((a, b) => best.get(a)! - best.get(b)!);
  return models.flatMap((model) => (model === player ? [model, model] : model === farthest ? [] : [model]));
}

/**
 * 제원은 그대로 두고, 상대마다 플레이어 차에 견준 목표 기록이 나오는 실력을 찾는다.
 * 한계까지 몰아도 못 따라오는 차는 그대로 뒤처진다.
 */
export function chooseOpponents(line: RacingLine, player: VehicleModelId, rng: Rng): { model: VehicleModelId; skill: DriverSkill }[] {
  const reference = estimateRace(line, VEHICLE_SPECS[player], AUTOPILOT_SKILL, TOTAL_LAPS);
  return opponentModels(line, player).map((model, i) => {
    const { slower, reaction, boldness } = RIVALS[i];
    const target = reference * (1 + slower + (rng() * 2 - 1) * FORM);
    let low = 0;
    let high = 1;
    for (let k = 0; k < 8; k++) {
      const middle = (low + high) / 2;
      const skill = { ...paceAt(middle), reaction, boldness };
      if (estimateRace(line, VEHICLE_SPECS[model], skill, TOTAL_LAPS) > target) low = middle;
      else high = middle;
    }
    return { model, skill: { ...paceAt(high), reaction, boldness } };
  });
}
