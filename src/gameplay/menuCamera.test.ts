import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { yawFromQuat } from '../core/conventions';
import type { VehicleState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { MENU_SPOTS, menuPose, type MenuSpot } from './menuCamera';
import { createHarness, MODELS, steps } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();
// 합성 코스의 직선 위. 카메라 각도와 거리는 실제 메뉴와 같다.
const [spot, seoulSpot] = [MENU_SPOTS.shibuya, MENU_SPOTS.gwanghwamun].map((s): MenuSpot => ({ ...s, position: course.centerline[20] }));

const cars = (h: ReturnType<typeof createHarness>) => h.race.state.vehicles.map((car) => structuredClone(car));

test('메뉴에서는 플레이어만 메뉴 자리에 서고, 출발하면 그리드로, 나가면 메뉴 자리로 간다', () => {
  const h = createHarness(course, { menuSlot: spot });
  const grid = createHarness(course);
  const { state } = h.race;
  const atSpot = () => {
    const player = state.vehicles[state.playerIndex];
    expect(player.position.x).toBeCloseTo(spot.position.x);
    expect(player.position.z).toBeCloseTo(spot.position.z);
    expect(Math.cos(yawFromQuat(player.orientation) - spot.yaw)).toBeCloseTo(1);
    // 환경맵을 이 거리로 고르므로 서 있는 자리와 맞아야 한다.
    expect(h.track.wrap(player.progress)).toBeCloseTo(course.centerline[20].s, 0);
  };
  atSpot();
  expect(cars(h).slice(1)).toEqual(cars(grid).slice(1));

  h.commands.emit('selectVehicle', { model: 'creta', color: '#c0392b' });
  grid.commands.emit('selectVehicle', { model: 'creta', color: '#c0392b' });
  expect(state.vehicles[0]).toMatchObject({ model: 'creta', color: '#c0392b' });
  atSpot();

  h.commands.emit('start');
  grid.commands.emit('start');
  expect(cars(h)).toEqual(cars(grid));

  steps(h.race, 6);
  h.commands.emit('exitToMenu');
  expect(state.phase).toBe('menu');
  atSpot();
  expect(state.vehicles[0].speed).toBe(0);
});

test('메뉴 자리와 메뉴에 머문 시간은 레이스 진행을 바꾸지 않는다', () => {
  const run = (menuSlot: MenuSpot | undefined, wait: number) => {
    const h = createHarness(course, { menuSlot, seed: 7 });
    steps(h.race, wait);
    h.commands.emit('start');
    steps(h.race, 20);
    return { cars: cars(h), raceTime: h.race.state.raceTime, log: h.log };
  };
  const base = run(undefined, 0);
  expect(run(spot, 0)).toEqual(base);
  expect(run(spot, 3)).toEqual(base);
});

/** 차의 경계 상자 모서리와 중심이 화면 어디에 놓이는지(왼쪽 위 0, 0 ~ 오른쪽 아래 1, 1). */
function project(car: VehicleState, spot: MenuSpot, aspect: number, time: number) {
  const pose = menuPose(car, spot, aspect, time);
  const camera = new PerspectiveCamera(pose.fov, aspect, 0.1, 100);
  camera.position.copy(pose.position);
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
  camera.updateMatrixWorld();
  const { length, width, height } = VEHICLE_SPECS[car.model];
  const at = (x: number, y: number, z: number) => {
    const p = new Vector3(x, y, z).applyQuaternion(new Quaternion().copy(car.orientation)).add(car.position).project(camera);
    return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 };
  };
  const corners = [-1, 1].flatMap((x) =>
    [0, 1].flatMap((y) => [-1, 1].map((z) => at((x * width) / 2, y * height, (z * length) / 2))),
  );
  return { center: at(0, height / 2, 0), corners };
}

const SCREENS: [number, number][] = [[1920, 1080], [1280, 720], [844, 390], [390, 844]];

test.each(SCREENS)('%i×%i 메뉴에서 차가 잘리지 않고 메뉴를 비켜 선다', (w, h) => {
  for (const [model, menuSlot] of MODELS.flatMap((m) => [[m, spot], [m, seoulSpot]] as const)) {
    const car = createHarness(course, { model, menuSlot }).race.state.vehicles[0];
    for (let time = 0; time < 48; time += 4) {
      const { center, corners } = project(car, menuSlot, w / h, time);
      const [x, y] = w > h ? [0.66, 0.6] : [0.5, 0.28];
      expect(center.x).toBeCloseTo(x, 2);
      expect(center.y).toBeCloseTo(y, 2);
      for (const p of corners) {
        expect(p.x).toBeGreaterThan(w > h ? 0.4 : 0.02);
        expect(p.x).toBeLessThan(0.98);
        expect(p.y).toBeGreaterThan(0.02);
        expect(p.y).toBeLessThan(w > h ? 0.98 : 0.45);
      }
    }
  }
});
