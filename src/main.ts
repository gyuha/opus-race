import * as THREE from 'three';
import { createAudio } from './audio';
import type { Quat, Vec3 } from './core/conventions';
import { EventBus, type GameCommands, type GameEvents, type GameView } from './core/events';
import { FixedLoop } from './core/loop';
import { parseUrlParams } from './core/urlParams';
import { ChaseCamera, type CameraPose } from './gameplay/chaseCamera';
import { MENU_SPOT, menuPose } from './gameplay/menuCamera';
import { createPlayerInput } from './gameplay/playerInput';
import { createVehicle, Race } from './gameplay/race';
import { Track } from './physics/track';
import { createUi, showLoadError } from './ui';
import { VehicleModel } from './vehicles/vehicleModel';
import { loadCourse } from './world/city';
import { createStage } from './world/stage';
import type { QaHook } from '../tests/hook';

const params = parseUrlParams(location.search);
const ui = document.querySelector<HTMLElement>('#ui')!;
ui.hidden = !params.hud;
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

const course = await loadCourse().catch((error: unknown) => {
  showLoadError(ui, messageOf(error));
  throw error;
});
const track = new Track(course);

const events = new EventBus<GameEvents>();
const commands = new EventBus<GameCommands>();
const race = new Race({
  course,
  track,
  seed: params.seed,
  selection: { model: params.vehicle, color: '#c8ccd0' },
  events,
  commands,
  playerInput: params.autopilot ? null : createPlayerInput(commands),
  menuSlot: MENU_SPOT,
});
const { state } = race;
const player = state.vehicles[state.playerIndex];

// [연결 지점: UI·소리] 도시를 읽는 동안에도 매 프레임 갱신한다.
const game: GameView = { state, course, events, commands };
const audio = createAudio(game);
const updateScreens = createUi(game, ui, audio);
const updateUi = () => {
  updateScreens();
  audio.update();
};

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector<HTMLCanvasElement>('#view')!,
  antialias: false,
});
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 3000);
if (params.camera) {
  camera.position.copy(params.camera.position);
  camera.lookAt(params.camera.target.x, params.camera.target.y, params.camera.target.z);
}

let qaReady = () => {};
let qaFailed = (_error: unknown) => {};
if (params.qa) {
  const ready = new Promise<void>((resolve, reject) => {
    qaReady = resolve;
    qaFailed = reject;
  });
  const hook: QaHook = { ready, read: () => structuredClone(state), viewAt };
  window.__qa = hook;
}

state.loadProgress = 0;
renderer.setAnimationLoop(updateUi);
const [stage, models] = await Promise.all([
  createStage({
    renderer,
    camera,
    course,
    state,
    // 1은 차량까지 모두 준비된 뒤에 알린다.
    onProgress: (ratio) => (state.loadProgress = ratio * 0.99),
  }),
  // 메뉴에서 차종을 바꾸면 상대의 차종도 바뀌므로 차마다 두 차종을 모두 준비한다. 지오메트리는 공유한다.
  Promise.all(
    state.vehicles.map(async ({ color }) => ({
      ioniq5: await VehicleModel.load('ioniq5', color),
      nexo: await VehicleModel.load('nexo', color),
    })),
  ),
]).catch((error: unknown) => {
  state.loadError = messageOf(error);
  qaFailed(error);
  throw error;
});
const resize = () => stage.resize(innerWidth, innerHeight);
addEventListener('resize', resize);
resize();

stage.scene.add(...models.flatMap(({ ioniq5, nexo }) => [ioniq5.object, nexo.object]));

/** 고른 구성의 차종만 보이게 하고 도장 색을 맞춘다. */
function applySelection(): void {
  for (const car of state.vehicles) {
    const { ioniq5, nexo } = models[car.index];
    ioniq5.object.visible = car.model === 'ioniq5';
    nexo.object.visible = car.model === 'nexo';
    models[car.index][car.model].setColor(car.color);
  }
}
applySelection();
commands.on('selectVehicle', applySelection);

// 화면 주사율과 틱이 맞지 않아도 부드럽게 보이도록 마지막 두 틱 사이를 보간한다.
interface Snapshot {
  cars: { position: Vec3; orientation: Quat }[];
  camera: CameraPose;
}
let chase = new ChaseCamera(player, track);
const snapshot = (): Snapshot => ({
  cars: state.vehicles.map(({ position, orientation }) => ({ position: { ...position }, orientation })),
  camera: chase.pose,
});
let previous = snapshot();
let current = previous;
/** 한 틱에 이보다 멀리(m) 옮겨졌으면 달린 것이 아니라 출발 정렬이나 코스 복귀다. */
const TELEPORT_DISTANCE = 2;

const loop = new FixedLoop(() => {
  race.step();
  const moved = (index: number) => {
    const a = current.cars[index].position;
    const b = state.vehicles[index].position;
    return Math.hypot(b.x - a.x, b.z - a.z);
  };
  const teleported = state.vehicles.some((car) => moved(car.index) > TELEPORT_DISTANCE);
  if (moved(player.index) > TELEPORT_DISTANCE) chase = new ChaseCamera(player, track);
  else if (!state.paused) chase.update(player, track);
  previous = current;
  current = snapshot();
  if (teleported) previous = current;
});

// 메뉴 자리와 출발 그리드를 오갈 때 옛 자리가 한 프레임도 보이지 않게 한다.
events.on('phase', ({ phase }) => {
  if (phase !== 'menu' && phase !== 'countdown') return;
  chase = new ChaseCamera(player, track);
  previous = current = snapshot();
});

state.loadProgress = 1;
if (params.start) commands.emit('start');
if (params.time !== null) loop.runTo(params.time);

const position = new THREE.Vector3();
const nextPosition = new THREE.Vector3();
const rotation = new THREE.Quaternion();
const nextRotation = new THREE.Quaternion();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** viewAt은 메뉴 단계에서도 추격 카메라로 그린다. */
let menuCamera = true;

function placeModels(alpha: number): void {
  for (const car of state.vehicles) {
    const a = previous.cars[car.index];
    const b = current.cars[car.index];
    models[car.index][car.model].update({
      ...car,
      position: position.copy(a.position).lerp(nextPosition.copy(b.position), alpha),
      orientation: rotation.copy(a.orientation).slerp(nextRotation.copy(b.orientation), alpha),
    });
  }
  if (params.camera) return;
  if (menuCamera && state.phase === 'menu') {
    const pose = menuPose(player, MENU_SPOT, camera.aspect, reducedMotion.matches ? 0 : state.time);
    camera.position.copy(pose.position);
    camera.lookAt(position.copy(pose.target));
    camera.fov = pose.fov;
  } else {
    camera.position.copy(previous.camera.position).lerp(nextPosition.copy(current.camera.position), alpha);
    camera.lookAt(position.copy(previous.camera.target).lerp(nextPosition.copy(current.camera.target), alpha));
    camera.fov = THREE.MathUtils.lerp(previous.camera.fov, current.camera.fov, alpha);
  }
  camera.updateProjectionMatrix();
}

const timer = new THREE.Timer();
renderer.setAnimationLoop((now) => {
  timer.update(now);
  // 로딩 끝의 긴 작업에 밀린 첫 프레임은 옛 시각을 들고 와 간격이 음수가 된다. 그대로 쌓으면 그만큼 게임이 멈춰 있다.
  const dt = params.time === null ? Math.max(0, timer.getDelta()) : 0;
  placeModels(params.time === null ? loop.advance(dt) : 1);
  updateUi();
  stage.render(dt);
});

/**
 * 캡처용(?qa=1): 플레이어를 s 지점에 세운 화면을 그린다. 자동 완주 검사가 차를 옮기는 데 쓸 수 없도록
 * 메뉴에서만 동작하고, 부른 뒤에는 시뮬레이션이 다시 돌지 않는다.
 */
async function viewAt(s: number): Promise<void> {
  if (state.loadProgress < 1 || state.phase !== 'menu') throw new Error('viewAt은 다 읽은 뒤 메뉴에서만 쓸 수 있습니다');
  renderer.setAnimationLoop(null);
  const d = track.directionAt(s);
  const slot = { position: track.pointAt(s), yaw: Math.atan2(-d.x, -d.z) };
  Object.assign(player, createVehicle(course, track, { model: player.model, color: player.color }, player.index, slot));
  state.time = 0;
  menuCamera = false;
  chase = new ChaseCamera(player, track);
  previous = current = snapshot();
  placeModels(1);
  stage.render(0);
}

qaReady();
