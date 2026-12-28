import { quatFromYaw, yawFromQuat } from '../core/conventions';
import type { CourseData, GridSlot } from '../core/course';
import type { EventSink, EventSource, GameCommands, GameEvents } from '../core/events';
import { NEUTRAL_INPUT, type ControlInput, type InputSource } from '../core/input';
import { FIXED_DT } from '../core/loop';
import { DEFAULT_WRECK_SECONDS, type MutableRaceState, type MutableVehicleState, type RacePhase, type VehicleSelection } from '../core/race';
import { createRng, type Rng } from '../core/rng';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { boxOverlap, poseOf, separateCars } from '../physics/carCollision';
import type { Impact } from '../physics/collision';
import type { Track } from '../physics/track';
import { placeOnGround, stepVehicle } from '../physics/vehiclePhysics';
import { createDriver } from './driver';
import { LapTracker } from './lapRules';
import { AUTOPILOT_SKILL, chooseOpponents, OPPONENT_COUNT, TOTAL_LAPS } from './opponents';
import { RacingLine } from './racingLine';

const COUNTDOWN = 3;
/** 플레이어 완주 후 남은 AI를 기다리는 시간(초). 넘으면 미완주로 결과를 확정한다. */
export const RESULT_TIMEOUT = 60;
/** 이보다 약한 접촉은 긁는 것으로 보고 충돌 이벤트를 보내지 않는다(m/s). */
const MIN_IMPACT_SPEED = 1;

/** 코스를 거꾸로 이 속력(m/s) 넘게, 이 시간(초) 넘게 가면 역주행이다. */
const WRONG_WAY_SPEED = 2;
const WRONG_WAY_TIME = 1.2;
/** 플레이어를 자동으로 복귀시키는 조건(초): 조작하는데도 끼여 있거나, 역주행을 계속할 때. */
const STUCK_TIME = 4;
const WRONG_WAY_LIMIT = 6;
/** 복귀하면 지금 위치보다 이만큼 뒤에서(m), 이만큼 멈춰 있다가(초) 출발한다. */
export const RESPAWN_SETBACK = 6;
export const RESPAWN_HOLD = 2;
/** 최근에 벽을 누른 양(Entry.wallLoad, m/s)이 이보다 크면 일시 리타이어한다. 한 번에 세게 박아도, 벽에 기대어 돌아도 넘는다. */
export const WRECK_LOAD = 8;
/** 벽을 누른 양을 잊는 데 걸리는 시간(초). */
const WALL_MEMORY = 1.5;
/** 벽에 닿으면 법선 속력과 누른 양의 곱에 비례해 속도를 깎는다(s/m). 살짝 스치면 거의 잃지 않고, 기댈수록 손해가 빠르게 커진다. */
const WALL_SCRUB = 1;
/** 벽에 막혀 밀고 있는 차가 리타이어하지 않게, 이보다 느리면(m/s) 벽에 닿아도 벌하지 않고 이 속력 아래로는 깎지 않는다. */
const WALL_FREE_SPEED = 8;
/** 리타이어 시간(wreckSeconds) 가운데 앞의 이 비율은 부딪힌 자리에서 미끄러지고, 그 뒤 코스로 되돌려져 기다린다. */
export const WRECK_SLIDE_SHARE = 0.3;
/** 리타이어하는 순간 남는 속도의 비율. 코스로 되돌리기 전에 멈춰 서게 한다. */
const WRECK_SPEED_KEPT = 0.3;
/** 다시 달리는 차를 뒤차가 이 시간(초) 안에 들이받을 것 같으면 계속 부딪히지 않게 둔다. */
const GHOST_MARGIN = 1.5;

/** 플레이어 색과 가장 비슷한 것부터 빼고 쓴다. */
const OPPONENT_COLORS = ['#c0392b', '#1f5fbf', '#e0a80d', '#1f8a5b', '#e9ecef', '#23262b', '#7a4fb5'];

export interface RaceOptions {
  course: CourseData;
  track: Track;
  seed: number;
  selection: VehicleSelection;
  events: EventSink<GameEvents>;
  commands: EventSource<GameCommands>;
  /** null이면 자동 운전. */
  playerInput: InputSource | null;
  /** 메뉴에서 플레이어 차를 세워 둘 자리. 없으면 출발 그리드에 둔다. */
  menuSlot?: GridSlot;
  /** 지금 구성의 차를 모두 그릴 수 있는지. false인 동안 출발을 미룬다. 없으면 늘 준비된 것으로 본다. */
  ready?: () => boolean;
}

/** 화면에 드러나지 않는 차별 진행 정보. */
interface Entry {
  input: InputSource;
  laps: LapTracker;
  wrongWayTime: number;
  stuckTime: number;
  holdTime: number;
  /** 최근에 벽을 누른 양(m/s). 벽에 닿을 때마다 법선 속력을 더하고 WALL_MEMORY에 걸쳐 줄어든다. */
  wallLoad: number;
  /** 이번 리타이어에서 wreckTime이 이 값(초)까지 줄면 코스로 되돌린다. 도중에 wreckSeconds가 바뀌어도 그대로다. */
  wreckHold: number;
  /** 차끼리 부딪히지 않는다. 리타이어하면 켜지고, 다시 달리게 된 뒤 다른 차와 부딪힐 염려가 없으면 꺼진다. */
  ghost: boolean;
}

/** 메뉴부터 결과까지의 레이스 한 판. commands를 받아 단계를 바꾸고, step마다 한 틱 진행한다. */
export class Race {
  readonly state: MutableRaceState;
  private readonly options: RaceOptions;
  private readonly line: RacingLine;
  private entries: Entry[] = [];
  private round = 0;
  private countdown = 0;
  private finishedFor = 0;

  constructor(options: RaceOptions) {
    this.options = options;
    this.line = new RacingLine(options.track);
    this.state = {
      loadProgress: 1,
      loadError: null,
      phase: 'menu',
      startPending: false,
      startReady: false,
      paused: false,
      time: 0,
      raceTime: 0,
      totalLaps: TOTAL_LAPS,
      resultsFinal: false,
      selection: { ...options.selection },
      vehicles: [],
      playerIndex: 0,
      wreckSeconds: DEFAULT_WRECK_SECONDS,
    };
    this.lineUpForMenu();

    const { commands } = options;
    commands.on('selectVehicle', (selection) => {
      if (this.state.phase !== 'menu') return;
      this.state.selection = { ...selection };
      this.lineUpForMenu();
    });
    commands.on('start', () => {
      if (this.state.phase !== 'menu') return;
      this.state.startPending = true;
      this.startWhenReady();
    });
    commands.on('restart', () => {
      if (this.state.phase !== 'menu') this.beginCountdown();
    });
    commands.on('exitToMenu', () => {
      if (this.state.phase === 'menu') return;
      this.setPaused(false);
      this.lineUpForMenu();
      this.setPhase('menu');
    });
    commands.on('setPaused', ({ paused }) => {
      if (this.state.phase === 'countdown' || this.state.phase === 'racing') this.setPaused(paused);
    });
    commands.on('setWreckSeconds', ({ seconds }) => {
      // 꺼 둔 동안 벽을 누른 양이 남아, 켠 직후 살짝 닿기만 해도 리타이어하는 일을 막는다.
      if (this.state.wreckSeconds === 0) for (const entry of this.entries) entry.wallLoad = 0;
      this.state.wreckSeconds = seconds;
    });
    commands.on('respawn', () => {
      const car = this.state.vehicles[this.state.playerIndex];
      const waiting = this.entries[car.index].holdTime > 0 || car.wreckTime > 0;
      if (this.state.phase === 'racing' && !this.state.paused && !waiting) this.respawn(car);
    });
  }

  step(): void {
    const { state } = this;
    if (state.paused) return;
    state.time += FIXED_DT;
    if (state.startPending) this.startWhenReady();
    else if (state.phase === 'countdown') this.stepCountdown();
    else if (state.phase === 'racing' || (state.phase === 'finished' && !state.resultsFinal)) this.stepRacing();
  }

  private setPhase(phase: RacePhase): void {
    const previous = this.state.phase;
    this.state.phase = phase;
    this.options.events.emit('phase', { phase, previous });
  }

  private setPaused(paused: boolean): void {
    if (this.state.paused === paused) return;
    this.state.paused = paused;
    this.options.events.emit('pause', { paused });
  }

  /** 모든 차를 출발 그리드에 세우고 기록을 지운다. 플레이어는 맨 뒤, AI 순서는 판마다 섞는다. */
  private lineUp(): void {
    const { course, track, seed, playerInput } = this.options;
    const { state, line } = this;
    const rng = createRng(seed, `grid${this.round}`);
    const colors = opponentColors(state.selection.color);
    const opponents = chooseOpponents(line, state.selection.model, rng);
    const slots = shuffle(opponents.map((_, i) => i), rng);
    const lineup = [
      { selection: state.selection, skill: AUTOPILOT_SKILL, slot: OPPONENT_COUNT },
      ...opponents.map(({ model, skill }, i) => ({ selection: { model, color: colors[i] }, skill, slot: slots[i] })),
    ];
    state.raceTime = 0;
    state.resultsFinal = false;
    this.finishedFor = 0;
    this.entries = lineup.map(({ selection, skill }, index) => ({
      input:
        index === state.playerIndex && playerInput
          ? playerInput
          : createDriver(track, line, VEHICLE_SPECS[selection.model], skill),
      laps: new LapTracker(track, course.checkpoints),
      wrongWayTime: 0,
      stuckTime: 0,
      holdTime: 0,
      wallLoad: 0,
      wreckHold: 0,
      ghost: false,
    }));
    lineup.forEach(({ selection, slot }, index) => {
      const car = createVehicle(course, track, selection, index, course.startGrid[slot]);
      // 다른 역할이 들고 있는 참조가 유지되도록 같은 객체에 덮어쓴다.
      if (state.vehicles[index]) Object.assign(state.vehicles[index], car);
      else state.vehicles.push(car);
    });
    this.updateRanks();
  }

  /** 출발할 때 lineUp이 모두 다시 세우므로 메뉴 자리는 레이스에 영향을 주지 않는다. */
  private lineUpForMenu(): void {
    this.lineUp();
    const { course, track, menuSlot } = this.options;
    const { vehicles, playerIndex, selection } = this.state;
    if (menuSlot) Object.assign(vehicles[playerIndex], createVehicle(course, track, selection, playerIndex, menuSlot));
  }

  private startWhenReady(): void {
    if (this.state.loadProgress < 1 || (this.options.ready && !this.options.ready())) return;
    this.state.startPending = false;
    this.beginCountdown();
  }

  private beginCountdown(): void {
    this.setPaused(false);
    this.lineUp();
    this.round++;
    this.countdown = 0;
    this.setPhase('countdown');
    this.options.events.emit('countdown', { count: COUNTDOWN });
  }

  private stepCountdown(): void {
    // 부동소수점 오차가 쌓이지 않도록 틱을 센다.
    const ticksPerSecond = Math.round(1 / FIXED_DT);
    this.countdown++;
    if (this.countdown % ticksPerSecond !== 0) return;
    const count = COUNTDOWN - this.countdown / ticksPerSecond;
    if (count === 0) this.setPhase('racing');
    this.options.events.emit('countdown', { count });
  }

  private stepRacing(): void {
    const { state, entries } = this;
    const { track, events } = this.options;
    state.raceTime += FIXED_DT;
    const before = state.vehicles.map(poseOf);
    // 모든 차가 같은 순간의 상태를 보고 조작을 정한다.
    const inputs = state.vehicles.map((car) => this.inputFor(car));

    const impacts = state.vehicles.map((car, i) => {
      const impact = stepVehicle(car, VEHICLE_SPECS[car.model], inputs[i], track);
      if (impact) this.reportCollision(car.index, null, impact);
      return impact;
    });
    const solid = state.vehicles.filter((car) => !entries[car.index].ghost);
    for (const impact of separateCars(solid, solid.map((car) => before[car.index]), track)) {
      this.reportCollision(impact.a, impact.b, impact);
    }

    // 같은 틱에 여러 대가 들어와도 먼저 넘은 차가 앞 순위가 되도록, 통과를 모두 처리한 뒤 알린다.
    const finished = state.vehicles.filter((car) => this.updateLap(car, before[car.index]));
    this.updateRanks();
    for (const car of finished.sort((a, b) => a.rank - b.rank)) {
      events.emit('finish', { vehicle: car.index, rank: car.rank, time: car.finishTime! });
    }

    state.vehicles.forEach((car, i) => {
      this.updateWreck(car, entries[i], impacts[i]);
      this.updateTrouble(car, entries[i], inputs[i]);
    });
    this.updateResults();
  }

  private inputFor(car: MutableVehicleState): ControlInput {
    const entry = this.entries[car.index];
    // 멈춘 뒤에도 brake를 밟고 있으면 후진한다.
    if (car.wreckTime > 0) return { ...NEUTRAL_INPUT, brake: Math.abs(car.speed) > 1 ? 1 : 0, handbrake: true };
    if (entry.holdTime > 0) {
      entry.holdTime -= FIXED_DT;
      return { ...NEUTRAL_INPUT, handbrake: true };
    }
    return entry.input.sample(this.state, car.index);
  }

  private reportCollision(vehicle: number, other: number | null, at: { speed: number; x: number; z: number }): void {
    if (at.speed <= MIN_IMPACT_SPEED) return;
    const y = this.state.vehicles[vehicle].position.y + 0.5;
    this.options.events.emit('collision', { vehicle, other, impactSpeed: at.speed, position: { x: at.x, y, z: at.z } });
  }

  /** 체크포인트와 랩을 갱신한다. 이번 틱에 완주했으면 true. */
  private updateLap(car: MutableVehicleState, from: { x: number; z: number }): boolean {
    const { events, track, course } = this.options;
    const { laps } = this.entries[car.index];
    const expected = laps.nextDistance();
    const pass = laps.update(from, car.position);
    if (!pass || car.finishTime !== null) return false;
    // 역주행으로 한 바퀴를 거꾸로 돌았다가 다시 온 경우에도 누적 거리를 체크포인트에 맞춘다.
    car.progress += Math.round((expected - car.progress) / track.length) * track.length;
    events.emit('checkpoint', { vehicle: car.index, checkpoint: pass.checkpoint });
    if (pass.checkpoint !== 0) return false;

    car.lap = (laps.passed - 1) / course.checkpoints.length + 1;
    if (car.lap === 1) return false;
    const now = this.state.raceTime - (1 - pass.fraction) * FIXED_DT;
    const lapTime = now - car.lapStart;
    car.lapTimes = [...car.lapTimes, lapTime];
    car.bestLap = Math.min(...car.lapTimes);
    car.lapStart = now;
    const lap = car.lap - 1;
    if (lap === this.state.totalLaps) {
      car.lap = lap;
      car.finishTime = now;
    }
    events.emit('lap', { vehicle: car.index, lap, lapTime });
    return car.finishTime !== null;
  }

  private updateRanks(): void {
    const distance = (car: MutableVehicleState) => Math.min(car.progress, this.entries[car.index].laps.nextDistance());
    const order = [...this.state.vehicles].sort(
      (a, b) =>
        (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity) || distance(b) - distance(a) || a.index - b.index,
    );
    order.forEach((car, i) => (car.rank = i + 1));
  }

  /** 벽에 세게 부딪힌 차를 세웠다가 코스로 되돌린다. 완주한 차에는 적용하지 않는다. */
  private updateWreck(car: MutableVehicleState, entry: Entry, impact: Impact | null): void {
    if (car.finishTime !== null) car.wreckTime = 0;
    else if (car.wreckTime > 0) {
      const sliding = car.wreckTime > entry.wreckHold;
      car.wreckTime = Math.max(car.wreckTime - FIXED_DT, 0);
      if (sliding && car.wreckTime <= entry.wreckHold) this.respawn(car);
    } else {
      entry.wallLoad *= 1 - FIXED_DT / WALL_MEMORY;
      if (impact) this.punishWall(car, entry, impact);
    }
    if (entry.ghost && car.wreckTime === 0) entry.ghost = this.state.vehicles.some((other) => other !== car && this.mayHit(other, car));
  }

  private punishWall(car: MutableVehicleState, entry: Entry, impact: Impact): void {
    const speed = Math.hypot(car.velocity.x, car.velocity.z);
    if (speed + impact.speed < WALL_FREE_SPEED) return;
    entry.wallLoad += impact.speed;
    const { wreckSeconds } = this.state;
    const wrecked = wreckSeconds > 0 && entry.wallLoad > WRECK_LOAD;
    const slowed = Math.max(speed - WALL_SCRUB * impact.speed * entry.wallLoad, WALL_FREE_SPEED);
    const kept = wrecked ? WRECK_SPEED_KEPT : Math.min(slowed / speed, 1);
    car.velocity.x *= kept;
    car.velocity.z *= kept;
    car.speed *= kept;
    if (!wrecked) return;
    car.wreckTime = wreckSeconds;
    entry.wreckHold = wreckSeconds - wreckSeconds * WRECK_SLIDE_SHARE;
    entry.ghost = true;
    const position = { x: impact.x, y: car.position.y + 0.5, z: impact.z };
    this.options.events.emit('wreck', { vehicle: car.index, duration: wreckSeconds, impactSpeed: entry.wallLoad, position });
  }

  /** other가 car와 겹쳐 있거나, 뒤에서 곧 들이받을 것 같다. */
  private mayHit(other: MutableVehicleState, car: MutableVehicleState): boolean {
    if (boxOverlap(poseOf(other), VEHICLE_SPECS[other.model], poseOf(car), VEHICLE_SPECS[car.model])) return true;
    const { track } = this.options;
    const behind = track.delta(track.wrap(other.progress), track.wrap(car.progress));
    return behind > 0 && behind - VEHICLE_SPECS[car.model].length < (other.speed - car.speed) * GHOST_MARGIN;
  }

  /** 역주행과 끼임을 판정한다. 자동 복귀는 플레이어에게만 있고, AI는 스스로 후진해서 빠져나온다. */
  private updateTrouble(car: MutableVehicleState, entry: Entry, input: ControlInput): void {
    const { track } = this.options;
    const d = track.directionAt(track.wrap(car.progress));
    const along = car.velocity.x * d.x + car.velocity.z * d.z;
    entry.wrongWayTime = along < -WRONG_WAY_SPEED ? entry.wrongWayTime + FIXED_DT : 0;
    car.wrongWay = entry.wrongWayTime > WRONG_WAY_TIME;

    if (car.index !== this.state.playerIndex || this.state.phase !== 'racing') return;
    const trying = input.throttle > 0.1 || input.brake > 0.1;
    entry.stuckTime = trying && Math.abs(car.speed) < 0.5 ? entry.stuckTime + FIXED_DT : 0;
    if (entry.stuckTime > STUCK_TIME || entry.wrongWayTime > WRONG_WAY_LIMIT) this.respawn(car);
  }

  private updateResults(): void {
    const { state } = this;
    const player = state.vehicles[state.playerIndex];
    if (state.phase === 'racing') {
      if (player.finishTime === null) return;
      if (this.options.playerInput) {
        // 결과 화면 뒤에서는 자동 운전이 차를 비켜 준다.
        const { track } = this.options;
        this.entries[player.index].input = createDriver(track, this.line, VEHICLE_SPECS[player.model], AUTOPILOT_SKILL);
      }
      this.setPhase('finished');
    }
    this.finishedFor += FIXED_DT;
    state.resultsFinal = this.finishedFor > RESULT_TIMEOUT || state.vehicles.every((car) => car.finishTime !== null);
  }

  /** 지금 위치보다 뒤쪽의 빈자리에 코스 방향으로 세운다. 앞으로는 절대 옮기지 않는다. */
  private respawn(car: MutableVehicleState): void {
    const { track, events } = this.options;
    const others = this.state.vehicles.filter((other) => other !== car);
    let progress = car.progress - RESPAWN_SETBACK;
    let spot = this.freeSpot(progress, others);
    while (!spot) {
      progress -= RESPAWN_SETBACK;
      spot = this.freeSpot(progress, others);
    }
    Object.assign(car, {
      progress,
      velocity: { x: 0, y: 0, z: 0 },
      speed: 0, yawRate: 0, accelForward: 0, accelLeft: 0, steerAngle: 0,
      throttle: 0, brake: 0, slip: 0, reversing: false, wrongWay: false,
    });
    placeOnGround(car, VEHICLE_SPECS[car.model], track, spot);
    car.velocity.y = 0;
    const entry = this.entries[car.index];
    // 리타이어한 차는 wreckTime이 0이 될 때까지 멈춰 있다.
    entry.holdTime = car.wreckTime > 0 ? 0 : RESPAWN_HOLD;
    entry.stuckTime = 0;
    entry.wallLoad = 0;
    entry.wrongWayTime = 0;
    events.emit('respawn', { vehicle: car.index });
  }

  private freeSpot(progress: number, others: MutableVehicleState[]): { x: number; z: number; yaw: number } | null {
    const { track } = this.options;
    const s = track.wrap(progress);
    const p = track.pointAt(s);
    const d = track.directionAt(s);
    for (const lateral of [0, 3, -3]) {
      if (this.line.clampToRoad(s, lateral, 1.5) !== lateral) continue;
      const x = p.x + d.z * lateral;
      const z = p.z - d.x * lateral;
      if (others.every((o) => Math.hypot(o.position.x - x, o.position.z - z) > 6)) {
        return { x, z, yaw: Math.atan2(-d.x, -d.z) };
      }
    }
    return null;
  }
}

export function createVehicle(
  course: CourseData,
  track: Track,
  selection: VehicleSelection,
  index: number,
  { position, yaw }: GridSlot,
): MutableVehicleState {
  const car: MutableVehicleState = {
    ...selection,
    index,
    position: { ...position },
    orientation: quatFromYaw(yaw),
    velocity: { x: 0, y: 0, z: 0 },
    speed: 0,
    yawRate: 0,
    accelForward: 0,
    accelLeft: 0,
    reversing: false,
    steerAngle: 0,
    wheelSpin: [0, 0, 0, 0],
    throttle: 0,
    brake: 0,
    slip: 0,
    lap: 0,
    progress: nearestProgress(course, position),
    rank: 1,
    wrongWay: false,
    wreckTime: 0,
    lapTimes: [],
    bestLap: null,
    lapStart: 0,
    finishTime: null,
  };
  placeOnGround(car, VEHICLE_SPECS[selection.model], track, { ...position, yaw: yawFromQuat(car.orientation) });
  car.velocity.y = 0;
  return car;
}

/** 출발 그리드는 출발선 뒤에 있으므로 진행 거리가 음수다. */
function nearestProgress(course: CourseData, { x, z }: { x: number; z: number }): number {
  const distance = (p: { x: number; z: number }) => Math.hypot(p.x - x, p.z - z);
  const nearest = course.centerline.reduce((a, b) => (distance(b) < distance(a) ? b : a));
  return nearest.s - course.length;
}

function opponentColors(playerColor: string): string[] {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const player = rgb(playerColor);
  const difference = (hex: string) => rgb(hex).reduce((sum, v, i) => sum + (v - player[i]) ** 2, 0);
  const excess = OPPONENT_COLORS.length - OPPONENT_COUNT;
  const similar = [...OPPONENT_COLORS].sort((a, b) => difference(a) - difference(b)).slice(0, excess);
  return OPPONENT_COLORS.filter((color) => !similar.includes(color));
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
