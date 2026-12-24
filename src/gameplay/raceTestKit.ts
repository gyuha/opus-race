/** 레이스 테스트 전용 도구. 게임 코드에서는 쓰지 않는다. */
import { yawFromQuat } from '../core/conventions';
import type { CourseData, GridSlot } from '../core/course';
import { EventBus, type GameCommands, type GameEvents } from '../core/events';
import { NEUTRAL_INPUT, type ControlInput, type InputSource } from '../core/input';
import type { VehicleState } from '../core/race';
import { createRng } from '../core/rng';
import type { VehicleModelId } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Track } from '../physics/track';
import { createDriver, type DriverSkill } from './driver';
import { Race } from './race';
import { RacingLine } from './racingLine';

export const MODELS = Object.keys(VEHICLE_SPECS) as VehicleModelId[];

export interface Harness {
  race: Race;
  track: Track;
  commands: EventBus<GameCommands>;
  events: EventBus<GameEvents>;
  /** 받은 이벤트의 기록. */
  log: { type: keyof GameEvents; payload: unknown }[];
}

const EVENT_TYPES: (keyof GameEvents)[] = [
  'phase', 'countdown', 'checkpoint', 'lap', 'finish', 'collision', 'respawn', 'pause',
];

export function createHarness(
  course: CourseData,
  options: { seed?: number; model?: VehicleModelId; playerInput?: InputSource | null; menuSlot?: GridSlot } = {},
): Harness {
  const track = new Track(course);
  const events = new EventBus<GameEvents>();
  const commands = new EventBus<GameCommands>();
  const log: Harness['log'] = [];
  for (const type of EVENT_TYPES) events.on(type, (payload) => log.push({ type, payload }));
  const race = new Race({
    course, track, events, commands,
    seed: options.seed ?? 1,
    selection: { model: options.model ?? 'ioniq5n', color: '#c8ccd0' },
    playerInput: options.playerInput ?? null,
    menuSlot: options.menuSlot,
  });
  return { race, track, commands, events, log };
}

export function steps(race: Race, seconds: number, each?: () => void): void {
  for (let i = 0; i < Math.round(seconds * 120); i++) {
    race.step();
    each?.();
  }
}

/** 0.1~1초마다 조작을 바꾸는 입력. 벽 충돌과 드리프트가 자주 일어난다. */
export function randomDriver(seed: number): InputSource {
  const rng = createRng(seed, 'driver');
  let left = 0;
  let input: ControlInput = NEUTRAL_INPUT;
  return {
    sample() {
      if (left-- <= 0) {
        left = 12 + Math.floor(rng() * 108);
        input = {
          throttle: rng() < 0.75 ? 1 : 0,
          brake: rng() < 0.15 ? 1 : 0,
          steer: Math.round(rng() * 2 - 1),
          handbrake: rng() < 0.15,
        };
      }
      return input;
    },
  };
}

function insideRing(ring: readonly { x: number; z: number }[], x: number, z: number): boolean {
  let result = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) result = !result;
  }
  return result;
}

type Pose = Pick<VehicleState, 'position' | 'orientation' | 'model'>;

/** 차체 기준 (앞, 오른쪽) 좌표를 월드 좌표로 바꾼다. */
function worldPoint(car: Pose, forward: number, right: number): { x: number; z: number } {
  const yaw = yawFromQuat(car.orientation);
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  return { x: car.position.x + fx * forward - fz * right, z: car.position.z + fz * forward + fx * right };
}

/** point가 차체 안으로 들어온 깊이. 밖이면 음수. */
function depthInside(car: Pose, point: { x: number; z: number }): number {
  const spec = VEHICLE_SPECS[car.model];
  const yaw = yawFromQuat(car.orientation);
  const dx = point.x - car.position.x;
  const dz = point.z - car.position.z;
  const forward = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  return Math.min(spec.length / 2 - Math.abs(forward), spec.width / 2 - Math.abs(right));
}

/** 물리 코드와 무관한 벽 관통 판정: 네 모서리는 도로 안에, 벽 꼭짓점은 차체 밖에 있어야 한다. */
export function penetratesWall(course: CourseData, car: Pose): boolean {
  const { left, right } = course.boundary;
  const spec = VEHICLE_SPECS[car.model];
  for (const f of [-spec.length / 2, spec.length / 2]) {
    for (const r of [-spec.width / 2, spec.width / 2]) {
      const p = worldPoint(car, f, r);
      if (insideRing(left, p.x, p.z) === insideRing(right, p.x, p.z)) return true;
    }
  }
  const { x, z } = car.position;
  const pokes = (p: { x: number; z: number }) => Math.abs(p.x - x) < 3 && Math.abs(p.z - z) < 3 && depthInside(car, p) > 1e-6;
  return left.some(pokes) || right.some(pokes);
}

/** 물리 코드와 무관한 차량 간 겹침 깊이(m): 한쪽 둘레를 촘촘히 훑어 다른 쪽 안에 들어간 깊이. */
export function carOverlap(a: Pose, b: Pose): number {
  if (Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) > 6) return 0;
  let deepest = 0;
  for (const [p, q] of [[a, b], [b, a]]) {
    const { length, width } = VEHICLE_SPECS[p.model];
    for (let i = 0; i <= 20; i++) {
      const t = i / 10 - 1;
      for (const [f, r] of [[t, 1], [t, -1], [1, t], [-1, t]]) {
        deepest = Math.max(deepest, depthInside(q, worldPoint(p, (f * length) / 2, (r * width) / 2)));
      }
    }
  }
  return deepest;
}

export interface RaceReport {
  finished: number;
  /** 완주 순서대로 차량 번호와 시간. */
  results: { vehicle: number; model: VehicleModelId; time: number; bestLap: number }[];
  /** 완주 전에 3초 넘게 서 있던 횟수. */
  stuck: number;
  wallPenetrations: number;
  maxCarOverlap: number;
  respawns: number;
  wallHits: number;
  carHits: number;
  hardestHit: number;
  /** 출발 10초 뒤부터 순위가 바뀐 횟수. */
  overtakes: number;
  maxSpin: number;
  seconds: number;
}

/** 6대 모두 자동 운전으로 끝까지 달리며 기록을 모은다. */
export function runRace(course: CourseData, seed: number, model: VehicleModelId): RaceReport {
  const { race, commands, log } = createHarness(course, { seed, model });
  const { state } = race;
  commands.emit('start');
  const still = state.vehicles.map(() => 0);
  let stuck = 0;
  let wallPenetrations = 0;
  let maxCarOverlap = 0;
  let maxSpin = 0;
  let overtakes = 0;
  let order = '';
  for (let tick = 0; !state.resultsFinal && state.time < 900; tick++) {
    race.step();
    if (state.phase === 'countdown') continue;
    state.vehicles.forEach((car, i) => {
      still[i] = car.finishTime === null && Math.abs(car.speed) < 1 ? still[i] + 1 : 0;
      if (still[i] === 360) stuck++;
      maxSpin = Math.max(maxSpin, Math.abs(car.yawRate));
      for (const other of state.vehicles.slice(i + 1)) maxCarOverlap = Math.max(maxCarOverlap, carOverlap(car, other));
      if (tick % 6 === 0 && penetratesWall(course, car)) wallPenetrations++;
    });
    const now = state.vehicles.map((car) => car.rank).join();
    if (state.raceTime > 10 && now !== order) overtakes++;
    order = now;
  }
  const collisions = log.filter((e) => e.type === 'collision').map((e) => e.payload as GameEvents['collision']);
  return {
    finished: state.vehicles.filter((car) => car.finishTime !== null).length,
    results: [...state.vehicles]
      .sort((a, b) => a.rank - b.rank)
      .map((car) => ({ vehicle: car.index, model: car.model, time: car.finishTime ?? NaN, bestLap: car.bestLap ?? NaN })),
    stuck, wallPenetrations, maxCarOverlap, overtakes, maxSpin,
    respawns: log.filter((e) => e.type === 'respawn').length,
    wallHits: collisions.filter((c) => c.other === null).length,
    carHits: collisions.filter((c) => c.other !== null).length,
    hardestHit: Math.max(0, ...collisions.map((c) => c.impactSpeed)),
    seconds: state.time,
  };
}

export function describeReport(r: RaceReport): string {
  const results = r.results.map((x) => `${x.vehicle}${x.model} ${x.time.toFixed(1)}`).join(', ');
  return (
    `완주 ${r.finished}/6, 끼임 ${r.stuck}, 벽 관통 ${r.wallPenetrations}, 복귀 ${r.respawns}, ` +
    `차 겹침 최대 ${(r.maxCarOverlap * 100).toFixed(1)}cm, 벽 충돌 ${r.wallHits}, 차 충돌 ${r.carHits}(최대 ${r.hardestHit.toFixed(1)} m/s), ` +
    `순위 변동 ${r.overtakes}, 최대 회전 ${r.maxSpin.toFixed(1)} rad/s | ${results}`
  );
}

/** 자동 운전보다 잘 모는 플레이어. */
const EXPERT: DriverSkill = { corner: 0.86, brake: 0.76, throttle: 1, reaction: 0.15, boldness: 1 };

/** 보통 실력(자동 운전)이나 숙련된 플레이어가 완주한 순위를 시드별로 모은다. */
export function playerRanks(course: CourseData, model: VehicleModelId, expert: boolean): number[] {
  return Array.from({ length: 8 }, (_, i) => {
    const track = new Track(course);
    const playerInput = expert ? createDriver(track, new RacingLine(track), VEHICLE_SPECS[model], EXPERT) : null;
    const { race, commands } = createHarness(course, { seed: i + 1, model, playerInput });
    commands.emit('start');
    while (race.state.phase !== 'finished' && race.state.time < 400) race.step();
    return race.state.vehicles[race.state.playerIndex].rank;
  });
}
