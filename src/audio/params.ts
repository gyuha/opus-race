/** 게임 상태 → 소리 값. Web Audio를 쓰지 않아 Node에서 검사할 수 있다. */
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import type { VehicleModelId } from '../core/vehicle';

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smooth = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export type ElectricModel = 'ioniq5n' | 'kona';
export type CombustionModel = 'creta' | 'elantran';

export const isElectric = (model: VehicleModelId): model is ElectricModel => VEHICLE_SPECS[model].powertrain === 'electric';

/** 모터 감속비(추정). vehicleSpecs의 maxDriveForce 추정과 비슷한 값이다. */
const REDUCTION: Record<ElectricModel, number> = { ioniq5n: 10.6, kona: 10.2 };

export function motorHz(model: ElectricModel, speed: number): number {
  return (Math.abs(speed) / (2 * Math.PI * VEHICLE_SPECS[model].wheelRadius)) * REDUCTION[model];
}

export interface DriveInput {
  speed: number;
  throttle: number;
  brake: number;
  reversing: boolean;
}

export interface MotorSound {
  whineHz: number;
  whineGain: number;
  /** 아이오닉 5 N의 두 번째 모터. 코나는 0. */
  secondHz: number;
  secondGain: number;
  humHz: number;
  humGain: number;
  cutoff: number;
  regenHz: number;
  regenGain: number;
}

export function motorSound(model: ElectricModel, { speed, throttle, brake, reversing }: DriveInput): MotorSound {
  const v = Math.abs(speed);
  const f = motorHz(model, speed);
  const sport = model === 'ioniq5n';
  const rolling = smooth(0, 4, v);
  return {
    whineHz: sport ? 95 + f * 3 : 62 + f * 4.5,
    whineGain: (sport ? 1 : 0.75) * ((0.03 + 0.09 * smooth(0, 30, v)) * rolling + 0.14 * throttle),
    secondHz: 142 + f * 4.5,
    secondGain: sport ? 0.02 * rolling + 0.09 * throttle : 0,
    humHz: sport ? 55 + f * 0.75 : 41 + f,
    humGain: sport ? 0.08 + 0.17 * throttle + 0.04 * rolling : 0.03 + 0.05 * throttle + 0.02 * rolling,
    cutoff: (sport ? 900 : 700) + (sport ? 3600 : 1700) * throttle + 18 * v,
    regenHz: (sport ? 110 : 180) + f * (sport ? 4 : 6),
    regenGain: !reversing && v > 1 ? 0.11 * brake * smooth(1, 10, v) : 0,
  };
}

/** 후진 경고음이 울려야 하면 true. 점멸은 부르는 쪽이 시간으로 만든다. */
export const reverseBeeps = ({ speed, throttle, reversing }: DriveInput) => reversing && (Math.abs(speed) > 0.2 || throttle > 0);

interface Engine {
  idle: number;
  /** 가속 페달을 밟고 출발할 때 클러치가 미끄러지며 올라가는 회전수. */
  launch: number;
  /** 상향 변속 회전수 = up + upLoad × 가속 페달. */
  up: number;
  upLoad: number;
  /** 하향 변속 회전수 = down + downLoad × 가속 페달. 상향 직후의 회전수보다 낮아야 오락가락하지 않는다. */
  down: number;
  downLoad: number;
  /** 단마다 1000 rpm에서의 속력(m/s). */
  gears: number[];
}

/** 값은 실제 변속기가 아니라 듣기 좋게 정했다. 크레타의 IVT도 단이 있는 것처럼 낸다. */
export const ENGINES: Record<CombustionModel, Engine> = {
  creta: { idle: 750, launch: 2300, up: 2600, upLoad: 2400, down: 1400, downLoad: 400, gears: [2.2, 3.4, 4.7, 6.1, 7.6, 9.2] },
  elantran: { idle: 950, launch: 3600, up: 3600, upLoad: 3100, down: 2500, downLoad: 200, gears: [2.6, 4, 5.5, 7.1, 8.8, 10.6] },
};
/** 변속 사이의 최소 시간(초). */
const SHIFT_INTERVAL = 0.35;

export interface Revs {
  rpm: number;
  /** 0부터. */
  gear: number;
  /** 이번에 바뀌었으면 +1(올림)이나 −1(내림). */
  shifted: -1 | 0 | 1;
}

/** 물리에는 기어가 없으므로 속력과 가속 페달로 단과 회전수를 정한다. 차 한 대에 하나씩 둔다. */
export function createGearbox(): (model: CombustionModel, time: number, speed: number, throttle: number) => Revs {
  let gear = 0;
  let changed = -Infinity;
  return (model, time, speed, throttle) => {
    const { idle, launch, up, upLoad, down, downLoad, gears } = ENGINES[model];
    const v = Math.abs(speed);
    const rpmIn = (g: number) => (v / gears[g]) * 1000;
    gear = Math.min(gear, gears.length - 1);
    let shifted: Revs['shifted'] = 0;
    // 시간이 뒤로 가면(새 게임) 간격 제한을 푼다.
    if (time < changed || time - changed >= SHIFT_INTERVAL) {
      // 발을 뗀 채 달릴 때는 올리지 않는다.
      if (gear < gears.length - 1 && throttle > 0.2 && rpmIn(gear) > up + upLoad * throttle) shifted = 1;
      else if (gear > 0 && rpmIn(gear) < down + downLoad * throttle) shifted = -1;
      if (shifted) {
        gear += shifted;
        changed = time;
      }
    }
    const clutch = idle + (launch - idle) * throttle;
    return { rpm: Math.max(idle, rpmIn(gear), gear === 0 ? clutch : 0), gear, shifted };
  };
}

export interface EngineSound {
  /** 4행정 한 주기의 주파수(rpm/120). 4기통의 점화음은 이것의 4번째 배음이다. */
  cycleHz: number;
  gain: number;
  cutoff: number;
  /** 배기관 울림 주파수. */
  resonanceHz: number;
  /** 흡배기 잡음. */
  roarHz: number;
  roarGain: number;
}

export function engineSound(model: CombustionModel, rpm: number, throttle: number): EngineSound {
  const sport = model === 'elantran';
  const high = clamp01(rpm / 6500);
  return {
    cycleHz: rpm / 120,
    gain: (sport ? 0.19 : 0.11) + (sport ? 0.13 : 0.06) * high + (sport ? 0.19 : 0.11) * throttle,
    cutoff: (sport ? 700 : 260) + (sport ? 2600 : 700) * throttle + (sport ? 2200 : 800) * high,
    resonanceHz: sport ? 520 : 190,
    roarHz: (sport ? 900 : 420) + rpm * (sport ? 0.32 : 0.12),
    roarGain: (sport ? 0.07 : 0.045) + (sport ? 0.2 : 0.09) * throttle * (0.3 + 0.7 * high),
  };
}

export interface RoadSound {
  hissGain: number;
  hissHz: number;
  rumbleGain: number;
  splashGain: number;
  splashRate: number;
  windGain: number;
  windHz: number;
  skidGain: number;
  skidHz: number;
}

export function roadSound(speed: number, slip: number): RoadSound {
  const v = Math.abs(speed);
  const n = clamp01(v / 50);
  const skid = smooth(0.12, 0.8, slip) * smooth(2, 12, v);
  return {
    hissGain: 0.2 * n ** 0.9,
    hissHz: 1500 + 2200 * n,
    rumbleGain: 0.22 * Math.sqrt(n),
    splashGain: 0.22 * smooth(3, 35, v),
    splashRate: 0.6 + 0.9 * n,
    windGain: 0.3 * n * n,
    windHz: 250 + 1400 * n,
    skidGain: 0.3 * skid,
    skidHz: 650 + 500 * skid,
  };
}

export interface Point {
  x: number;
  z: number;
}

/** 듣는 이(yaw 방향을 보는 차)에서 본 거리, 좌우(−1 왼쪽 .. 1 오른쪽), 거리 감쇠. */
export function spatial(listener: Point, yaw: number, source: Point, reference: number): { distance: number; pan: number; gain: number } {
  const dx = source.x - listener.x;
  const dz = source.z - listener.z;
  const distance = Math.hypot(dx, dz);
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  return {
    distance,
    pan: Math.max(-0.9, Math.min(0.9, right / (distance + 3))),
    gain: 1 / (1 + (distance / reference) ** 2),
  };
}

/** 다가오면 1보다 크다. closing은 서로 가까워지는 속력(m/s). */
export const doppler = (closing: number) => 343 / (343 - Math.max(-80, Math.min(80, closing)));

export interface Impact {
  /** 0..1 */
  intensity: number;
  /** 'scrape'는 새 타격음 없이 긁는 소리만 이어 간다. */
  kind: 'wall' | 'car' | 'scrape' | 'none';
}

/** 벽에 비비거나 붙어 달릴 때 이벤트가 틱마다 와도 타격음은 일정 간격으로만 낸다. */
export function createImpactLimiter(): (time: number, key: string, impactSpeed: number, wall: boolean) => Impact {
  const last = new Map<string, { time: number; speed: number }>();
  return (time, key, impactSpeed, wall) => {
    const intensity = clamp01((impactSpeed - 1) / 15);
    const previous = last.get(key);
    // 시간이 뒤로 가면(새 게임) 옛 기록은 버린다.
    const since = previous && time >= previous.time ? time - previous.time : Infinity;
    const louder = previous !== undefined && impactSpeed > previous.speed * 1.6 + 1;
    if (since < 0.09 || (since < 0.3 && !louder)) return { intensity, kind: wall ? 'scrape' : 'none' };
    last.set(key, { time, speed: impactSpeed });
    if (wall && impactSpeed < 3) return { intensity, kind: 'scrape' };
    return { intensity, kind: wall ? 'wall' : 'car' };
  };
}

/** 고가 밑 울림 0..1. distance는 가장 가까운 선로까지의 수평 거리(m). */
export const underpass = (distance: number) => 1 - smooth(6, 20, distance);

/** 스크램블 교차로(원점)의 군중 0..1. 멀어져도 거리의 웅성임은 조금 남는다. */
export const crowdLevel = ({ x, z }: Point) => 0.08 + 0.92 / (1 + (Math.hypot(x, z) / 75) ** 2.4);
