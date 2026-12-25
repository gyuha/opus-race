import * as THREE from 'three';
import { createAudio } from './audio';
import type { Quat, Vec3 } from './core/conventions';
import { EventBus, type GameCommands, type GameEvents, type GameView } from './core/events';
import { FixedLoop } from './core/loop';
import { parseUrlParams } from './core/urlParams';
import type { VehicleModelId } from './core/vehicle';
import { VEHICLE_SPECS } from './core/vehicleSpecs';
import { blocksView, ChaseCamera, type CameraPose } from './gameplay/chaseCamera';
import { Garage } from './gameplay/garage';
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
  ready: () => garage.ready,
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
const loadFailed = (error: unknown) => {
  state.loadError = messageOf(error);
  qaFailed(error);
};
/** 고른 차종만 먼저 읽는다. 상대와 나머지 차종은 메뉴가 나온 뒤에 읽는다. */
const firstBody = VehicleModel.load(params.vehicle, state.selection.color);
const stage = await Promise.all([
  createStage({
    renderer,
    camera,
    course,
    state,
    // 1은 차량까지 모두 준비된 뒤에 알린다.
    onProgress: (ratio) => (state.loadProgress = ratio * 0.99),
  }),
  firstBody,
]).then(([result]) => result, (error: unknown) => {
  loadFailed(error);
  throw error;
});
const resize = () => stage.resize(innerWidth, innerHeight);
addEventListener('resize', resize);
resize();

const nextFrame = () => new Promise(requestAnimationFrame);
const hdrTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
/** 처음 그릴 때 화면이 멈추지 않도록 셰이더를 미리 만든다. 지금 보이지 않는 물체도 포함한다. */
async function compileShaders(object: THREE.Object3D): Promise<void> {
  // 셰이더는 걸려 있는 렌더 타깃에 맞춰 만들어지므로, stage처럼 HDR 타깃을 걸어 둔다.
  renderer.setRenderTarget(hdrTarget);
  const compiled = renderer.compileAsync(object, camera, stage.scene);
  renderer.setRenderTarget(null);
  await compiled;
  // three는 셰이더를 처음 쓸 때 GPU의 답을 기다리며 링크 결과를 확인한다. 달리는 도중이 아니라 지금 확인하게 한다.
  for (const program of renderer.info.programs!) program.getUniforms();
}
/** 같은 차종끼리는 텍스처를 공유하므로 한 번만 올린다. */
const uploaded = new Set<THREE.Texture>();

/** 시야를 막는 차를 가장 많이 비치게 할 때 남기는 비율. 뒤차가 있다는 것은 보이게 한다. */
const MIN_COVERAGE = 0.25;
const gl = renderer.getContext();
/**
 * 화소마다 MSAA 표본 일부에만 그려 차를 비치게 한다. 겹친 부품이 모두 같은 표본을 쓰므로 차 속이 드러나지 않고,
 * 재질을 바꾸지 않아 셰이더도 새로 만들지 않는다. 노면에 비친 모습은 시야를 막지 않으므로 그대로 둔다.
 */
function drawByCoverage({ object }: VehicleModel): void {
  object.userData.coverage = 1;
  object.traverse((node) => {
    node.onBeforeRender = (_renderer, _scene, view) => {
      if (object.userData.coverage === 1 || view !== camera) return;
      gl.enable(gl.SAMPLE_COVERAGE);
      gl.sampleCoverage(object.userData.coverage, false);
    };
    node.onAfterRender = () => gl.disable(gl.SAMPLE_COVERAGE);
  });
}

/** 그리는 도중에 새 차가 들어와도 화면이 멈추지 않도록, 보이지 않는 채로 셰이더와 텍스처를 나눠 준비한다. */
async function loadBody(model: VehicleModelId): Promise<VehicleModel> {
  const body = await VehicleModel.load(model, state.selection.color);
  drawByCoverage(body);
  if (state.loadProgress < 1) return body;
  body.object.visible = false;
  stage.scene.add(body.object);
  // stage가 다음 render에서 거리의 빛을 입힌 뒤의 재질로 준비해야 한다.
  await nextFrame();
  await nextFrame();
  const textures = new Set<THREE.Texture>();
  body.object.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    for (const value of Object.values(object.material)) if (value instanceof THREE.Texture) textures.add(value);
  });
  for (const texture of textures) {
    if (uploaded.has(texture)) continue;
    uploaded.add(texture);
    renderer.initTexture(texture);
    await nextFrame();
  }
  await compileShaders(body.object);
  stage.scene.remove(body.object);
  body.object.visible = true;
  return body;
}

/** 정해진 화면으로 바로 시작한다. */
const preset = params.start || params.time !== null;
const garage = new Garage<VehicleModel>({
  cars: state.vehicles,
  // 주행 중에는 당장 필요 없는 차를 읽느라 끊기지 않게 한다.
  spare: () => (state.phase === 'menu' && !preset ? (Object.keys(VEHICLE_SPECS) as VehicleModelId[]) : []),
  load: loadBody,
  show: ({ object }) => stage.scene.add(object),
  hide: ({ object }) => stage.scene.remove(object),
  fail: loadFailed,
});
// 메뉴에서 보이지 않는 가로수나 물보라가 주행 중에 처음 나타나며 끊기지 않게 한다.
await compileShaders(stage.scene);
commands.on('selectVehicle', () => garage.refresh());
events.on('phase', () => garage.refresh());
garage.refresh();
await garage.whenReady(preset ? undefined : player.index + 1);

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
    garage.shown[car.index]?.body.update({
      ...car,
      position: position.copy(a.position).lerp(nextPosition.copy(b.position), alpha),
      orientation: rotation.copy(a.orientation).slerp(nextRotation.copy(b.orientation), alpha),
    });
  }
  if (params.camera) return;
  if (menuCamera && state.phase === 'menu') {
    // 고른 차를 읽는 동안에는 앞의 차가 보인다.
    const shown = { ...player, model: garage.shown[player.index]?.model ?? player.model };
    const pose = menuPose(shown, MENU_SPOT, camera.aspect, reducedMotion.matches ? 0 : state.time);
    camera.position.copy(pose.position);
    camera.lookAt(position.copy(pose.target));
    camera.fov = pose.fov;
  } else {
    camera.position.copy(previous.camera.position).lerp(nextPosition.copy(current.camera.position), alpha);
    camera.lookAt(position.copy(previous.camera.target).lerp(nextPosition.copy(current.camera.target), alpha));
    camera.fov = THREE.MathUtils.lerp(previous.camera.fov, current.camera.fov, alpha);
  }
  camera.updateProjectionMatrix();
  const seat = garage.shown[player.index]?.body.object.position;
  for (const { index, model, orientation } of state.vehicles) {
    const object = garage.shown[index]?.body.object;
    if (!seat || !object) continue;
    const blocking = index === player.index ? 0 : blocksView(camera.position, seat, { model, orientation, position: object.position });
    object.userData.coverage = 1 - (1 - MIN_COVERAGE) * blocking;
  }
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
  await garage.whenReady();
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

void garage.whenReady().then(qaReady);
