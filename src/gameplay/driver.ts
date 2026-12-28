import { wrapAngle, yawFromQuat } from '../core/conventions';
import type { ControlInput, InputSource } from '../core/input';
import { FIXED_DT } from '../core/loop';
import type { RaceState, VehicleState } from '../core/race';
import type { VehicleSpec } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { clamp, type Track } from '../physics/track';
import { straightAcceleration, GRAVITY, GRIP, steerForCurvature } from '../physics/vehiclePhysics';
import { curvatureOf, sampleRing, type RacingLine } from './racingLine';

/** 운전 실력. 차의 성능이 아니라 운전자가 접지력과 간격을 얼마나 쓰는지만 정한다. */
export interface DriverSkill {
  /** 모퉁이와 제동에서 쓰는 접지력 비율. */
  corner: number;
  brake: number;
  /** 가속 페달을 밟는 최대 깊이 0..1. */
  throttle: number;
  /** 출발 신호에 반응하는 시간(초). */
  reaction: number;
  /** 앞차에 바짝 붙고 좁은 틈으로 추월하는 정도 0..1. */
  boldness: number;
}

/** 다른 차를 보고 진로를 다시 정하는 간격(틱). */
const DECISION_TICKS = 12;
/** 진로가 벽에서 떨어지는 거리(m). 차가 벽 쪽으로 조금 틀어져도 모서리가 닿지 않는 값. */
const WALL_MARGIN = 1.8;
/** 진로를 옆으로 옮기는 최대 속도(m/s). */
const SHIFT_RATE = 3.2;
/** 원하는 회전 속도와의 차이(rad/s)를 조향 입력으로 바꾸는 비율. */
const YAW_FEEDBACK = 0.8;
/** 조향이 듣기까지의 지연만큼 앞쪽 곡률을 미리 본다(초). */
const PREVIEW = 0.18;
/** 벽이나 차에 막혀 이 시간(초) 동안 서 있으면 후진한다. */
const STUCK_TIME = 1;
const BACK_UP_TIME = 1.6;
/** 멈춘 차를 비켜 나갈 때의 속력(m/s). */
const CREEP_SPEED = 3;
/** 플레이어와의 거리에 따라 목표 속력을 바꾸는 최대 비율과, 최대가 되는 거리(m). */
const RUBBER_BAND = 0.03;
const RUBBER_BAND_DISTANCE = 150;
/** 완주한 차가 도는 속력 비율. */
const COOL_DOWN_PACE = 0.55;

interface Neighbor {
  car: VehicleState;
  /** 앞쪽이 양수인 코스 거리(m). */
  ahead: number;
  /** 주행선 기준 옆 거리(m). */
  shift: number;
  /** 나란히 지나가려면 필요한 옆 간격(m). */
  gap: number;
}

/**
 * AI와 자동 운전이 함께 쓰는 운전자. 플레이어와 같은 InputSource이며 상태를 읽고 조작값만 낸다.
 *
 * 진로는 "주행선에서 옆으로 shift만큼 떨어진 선"이다. 평소에는 0으로 돌아가고,
 * 앞이나 옆에 차가 있으면 부딪히지 않는 shift 중 가장 덜 돌아가는 것을 고른다.
 */
export function createDriver(track: Track, line: RacingLine, spec: VehicleSpec, skill: DriverSkill): InputSource {
  const plan = planSpeeds(line, spec, skill);
  let shift: number | null = null;
  let goal = 0;
  let wait = 0;
  let laneSpeed = Infinity;
  let neighbors: Neighbor[] = [];
  let stuck = 0;
  let backUp = 0;

  const lineShift = (car: VehicleState) => {
    const s = track.wrap(car.progress);
    return track.lateral(s, car.position.x, car.position.z) - line.offsetAt(s);
  };

  /** 지금 진로(주행선 + shift)의 s 지점 좌표. */
  const pathPoint = (at: number) => {
    const center = track.pointAt(at);
    const d = track.directionAt(at);
    const lateral = line.clampToRoad(at, line.offsetAt(at) + (shift ?? 0), WALL_MARGIN);
    return { x: center.x + d.z * lateral, z: center.z - d.x * lateral };
  };
  const pathCurvature = (at: number) =>
    Math.abs(shift ?? 0) < 0.1 ? line.curvatureAt(at) : curvatureOf(pathPoint(at - 7), pathPoint(at), pathPoint(at + 7));

  return {
    sample(state, vehicle): ControlInput {
      const car = state.vehicles[vehicle];
      if (state.raceTime < skill.reaction) return { throttle: 0, brake: 0, steer: 0, handbrake: true };
      const speed = Math.max(car.speed, 0);
      const s = track.wrap(car.progress);
      const finished = car.finishTime !== null;

      if (wait-- <= 0) {
        wait = DECISION_TICKS;
        const own = lineShift(car);
        // 밀려나거나 복귀한 뒤에는 지금 위치에서 다시 시작한다. 저속에서는 진로로 꺾어 들어가는 중일 수 있다.
        if (shift === null || (Math.abs(own - shift) > 3 && speed > 5)) shift = own;
        neighbors = findNeighbors(track, state, car, spec, skill, lineShift, sampleRing(plan, s / line.step));
        // 완주한 차는 주행선을 비켜 준다.
        const home = finished ? (line.offsetAt(s) > 0 ? -4 : 4) : 0;
        goal = chooseShift(line, s, home, shift, neighbors);
        // 주행선에서 벗어난 진로는 모퉁이가 더 급할 수 있으므로 앞쪽을 직접 훑어 속력을 정한다.
        laneSpeed = Math.abs(shift) > 0.4 ? laneSpeedLimit(pathCurvature, s, speed, skill) : Infinity;
      }
      shift ??= 0;
      // 모퉁이를 도느라 접지력을 쓰고 있으면 그만큼 천천히 옮긴다.
      const spare = clamp(1.1 - Math.abs(line.curvatureAt(s) * speed * speed) / (GRIP * GRAVITY), 0.1, 1);
      const rate = Math.min(SHIFT_RATE, 0.5 + speed * 0.25) * spare * FIXED_DT;
      shift += clamp(goal - shift, -rate, rate);

      // 조향: 진로의 곡률을 미리 따르면서, 진로와의 방향 차이와 옆 거리 차이를 없앤다.
      const a = pathPoint(s - 2);
      const b = pathPoint(s + 2);
      const pathYaw = Math.atan2(a.x - b.x, a.z - b.z);
      const yaw = yawFromQuat(car.orientation);
      const error = wrapAngle(pathYaw - yaw);
      const travel = speed > 3 ? Math.atan2(-car.velocity.x, -car.velocity.z) : yaw;
      // 진로 왼쪽으로 벗어난 거리. 진로의 왼쪽 방향은 (−cos, sin).
      const off =
        ((a.x + b.x) / 2 - car.position.x) * Math.cos(pathYaw) - ((a.z + b.z) / 2 - car.position.z) * Math.sin(pathYaw);
      const reach = 2.5 + speed * 0.42;
      const curvature =
        pathCurvature(s + speed * PREVIEW) +
        (1.6 * wrapAngle(pathYaw - travel)) / reach -
        clamp(off, -reach / 2, reach / 2) / (reach * reach);

      // 막혀서 못 움직이면 차 앞이 코스를 향하도록 후진한다.
      stuck = Math.abs(car.speed) < 0.7 ? stuck + FIXED_DT : 0;
      if (backUp <= 0 && stuck > STUCK_TIME) backUp = BACK_UP_TIME;
      if (backUp > 0) {
        backUp -= FIXED_DT;
        stuck = 0;
        // 후진하며 붙은 회전을 미리 죽이지 않으면 코스 방향을 지나쳐 반대쪽 벽을 보게 된다.
        return { throttle: 0, brake: 1, steer: clamp(car.yawRate - error * 2, -1, 1), handbrake: false };
      }

      // 뒤를 보고 있으면 크게 꺾어 돌아선다.
      const steer = Math.abs(error) > 1.6
        ? Math.sign(error)
        : clamp(steerForCurvature(spec, speed, curvature) + (curvature * speed - car.yawRate) * YAW_FEEDBACK, -1, 1);

      // 속도: 계획한 속력과 앞차에 맞춘 속력 중 낮은 쪽.
      const here = s + speed * 0.15;
      let target = Math.min(sampleRing(plan, here / line.step), laneSpeed) * pace(state, car);
      if (finished) target = Math.min(target * COOL_DOWN_PACE, 20);
      if (Math.abs(error) > 1.6) target = Math.min(target, 5);
      for (const other of neighbors) {
        // 리타이어한 차와는 부딪히지 않으므로, 비켜 가되 뒤에서 기다리지 않는다.
        if (other.car.wreckTime > 0) continue;
        const follow = followSpeed(track, car, other, lineShift, spec, skill);
        // 이미 비켜 갈 진로를 잡았으면 앞이 가까워도 천천히 꺾어 나간다.
        const clear = Math.abs(shift - other.shift) >= other.gap - 0.25;
        target = Math.min(target, clear ? Math.max(follow, CREEP_SPEED) : follow);
      }
      const excess = speed - target;
      return {
        throttle: clamp(-excess * 0.6, 0, skill.throttle),
        brake: excess > 0.5 ? clamp(excess * 0.4, 0, 1) : 0,
        steer,
        handbrake: false,
      };
    },
  };
}

function findNeighbors(
  track: Track,
  state: RaceState,
  car: VehicleState,
  spec: VehicleSpec,
  skill: DriverSkill,
  lineShift: (car: VehicleState) => number,
  planned: number,
): Neighbor[] {
  const s = track.wrap(car.progress);
  const found: Neighbor[] = [];
  for (const other of state.vehicles) {
    if (other === car) continue;
    const ahead = track.delta(s, track.wrap(other.progress));
    const closing = Math.max(car.speed - other.speed, 0);
    // 거의 멈춘 차는 비켜 갈 거리가 필요하므로 멀리서부터 본다.
    const near = other.speed < 3 ? 30 : 12;
    if (ahead < -7 || ahead > near + Math.max(car.speed, 0) * 0.6 + (closing * closing) / 10) continue;
    // 멀리 있고 따라잡을 수 없는 앞차는 비켜 갈 필요가 없다.
    if (ahead > 9 && closing < 0.5 && planned < other.speed + 1) continue;
    // 옆으로 돌아간 차는 더 넓은 자리를 차지한다.
    const d = track.directionAt(s + ahead);
    const turn = wrapAngle(yawFromQuat(other.orientation) - Math.atan2(-d.x, -d.z));
    const size = VEHICLE_SPECS[other.model];
    const extent = (Math.abs(Math.cos(turn)) * size.width + Math.abs(Math.sin(turn)) * size.length) / 2;
    found.push({ car: other, ahead, shift: lineShift(other), gap: spec.width / 2 + extent + 0.7 - 0.35 * skill.boldness });
  }
  return found;
}

/** 부딪히지 않으면서 원래 진로(home)와 지금 진로에서 가장 덜 벗어나는 옆 거리. */
function chooseShift(line: RacingLine, s: number, home: number, current: number, neighbors: Neighbor[]): number {
  const candidates = [home, current];
  for (const other of neighbors) candidates.push(other.shift - other.gap, other.shift + other.gap);
  let best = home;
  let bestCost = Infinity;
  for (const candidate of candidates) {
    let cost = Math.abs(candidate - home) * 0.5 + Math.abs(candidate - current) * 0.3;
    for (const other of neighbors) {
      const at = s + Math.max(other.ahead, 0);
      const wanted = line.offsetAt(at) + candidate;
      // 그 자리의 도로 밖이면 갈 수 없는 진로다.
      if (Math.abs(line.clampToRoad(at, wanted, WALL_MARGIN) - wanted) > 0.3) cost += 20;
      // 나란히 있는 차를 가로질러 반대편으로 갈 수는 없다.
      const crossing = (other.shift - candidate) * (other.shift - current) < 0 && Math.abs(other.ahead) < 4.6;
      if (crossing) cost += 30;
      if (Math.abs(candidate - other.shift) < other.gap - 0.05) cost += other.ahead < 6 ? 20 : 8;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = candidate;
    }
  }
  return best;
}

/** s부터 제동 거리 안에 있는 모퉁이들을 돌 수 있는 최고 속력. */
function laneSpeedLimit(curvatureAt: (s: number) => number, s: number, speed: number, skill: DriverSkill): number {
  const grip = GRIP * GRAVITY;
  const distance = 10 + (speed * speed) / (2 * skill.brake * grip);
  let limit = Infinity;
  for (let d = 0; d < distance; d += 6) {
    const corner = (skill.corner * grip) / Math.max(Math.abs(curvatureAt(s + d)), 1e-6);
    limit = Math.min(limit, Math.sqrt(corner + 2 * skill.brake * grip * d));
  }
  return limit;
}

/** 진로가 겹치는 앞차에 부딪히지 않는 최고 속력. 겹치지 않으면 Infinity. */
function followSpeed(
  track: Track,
  car: VehicleState,
  other: Neighbor,
  lineShift: (car: VehicleState) => number,
  spec: VehicleSpec,
  skill: DriverSkill,
): number {
  const ahead = track.delta(track.wrap(car.progress), track.wrap(other.car.progress));
  if (ahead <= 1 || Math.abs(lineShift(car) - other.shift) >= other.gap - 0.25) return Infinity;
  const space = ahead - (spec.length + VEHICLE_SPECS[other.car.model].length) / 2 - (3 - 2 * skill.boldness);
  const speed = Math.max(other.car.speed, 0);
  return space > 0 ? Math.sqrt(speed * speed + 2 * 4 * space) : Math.max(speed + space, 0);
}

/** 플레이어보다 뒤처지면 조금 더, 앞서면 조금 덜 적극적으로 달린다. 구동력은 바꾸지 않는다. */
function pace(state: RaceState, car: VehicleState): number {
  if (car.index === state.playerIndex) return 1;
  const lead = car.progress - state.vehicles[state.playerIndex].progress;
  return 1 - RUBBER_BAND * clamp(lead / RUBBER_BAND_DISTANCE, -1, 1);
}

/** 주행선 각 점의 목표 속력. 곡률로 상한을 정하고, 뒤에서부터 제동 거리를 반영한다. */
function planSpeeds(line: RacingLine, spec: VehicleSpec, skill: DriverSkill): number[] {
  const grip = GRIP * GRAVITY;
  const speeds = line.curvature.map((c) =>
    Math.min(spec.maxSpeed, Math.sqrt((skill.corner * grip) / Math.max(Math.abs(c), 1e-6))),
  );
  const n = speeds.length;
  for (let i = 2 * n - 1; i >= 0; i--) {
    const next = speeds[(i + 1) % n];
    speeds[i % n] = Math.min(speeds[i % n], Math.sqrt(next * next + 2 * skill.brake * grip * line.step));
  }
  return speeds;
}

/** 멈춘 채 출발선에서 출발해 혼자 laps바퀴를 달리는 시간(초) 추정. 목표 속력을 따라가되 가속은 차의 성능과 페달 깊이만큼만 한다. */
export function estimateRace(line: RacingLine, spec: VehicleSpec, skill: DriverSkill, laps: number): number {
  const plan = planSpeeds(line, spec, skill);
  const n = plan.length;
  let speed = 0;
  let time = skill.reaction;
  for (let i = 0; i < laps * n; i++) {
    const accel = straightAcceleration(spec, speed, skill.throttle);
    const next = Math.min(plan[(i + 1) % n], Math.sqrt(Math.max(speed * speed + 2 * accel * line.step, 1)));
    time += (2 * line.step) / (speed + next);
    speed = next;
  }
  return time;
}
