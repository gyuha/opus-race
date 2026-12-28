import type { InstancedBufferGeometry } from 'three';
import { PerspectiveCamera } from 'three';
import { expect, it } from 'vitest';
import { EventBus, type GameEvents } from '../core/events';
import { createHarness } from '../gameplay/raceTestKit';
import { createSyntheticCourse } from '../gameplay/syntheticCourse';
import { createSpray } from './spray';

/** 상대 차 하나가 리타이어한 뒤 정해진 시각들에 화면을 갱신한다. */
function wrecked(times: number[], respawnAt = Infinity) {
  const course = createSyntheticCourse();
  const { state } = createHarness(course).race;
  const car = state.vehicles[1], events = new EventBus<GameEvents>();
  const spray = createSpray(course, state, events), camera = new PerspectiveCamera();
  camera.position.set(car.position.x, 3, car.position.z);
  state.time = 10;
  car.wreckTime = 4;
  events.emit('wreck', { vehicle: 1, duration: 4, impactSpeed: 15, position: { ...car.position } });
  for (const time of times) {
    state.time = time;
    if (time >= respawnAt) events.emit('respawn', { vehicle: 1 });
    spray.update(camera, 1080);
  }
  const now = Math.fround(state.time); // 셰이더의 uTime도 float32다
  const { aFrom, aGo, aKind } = (spray.mesh.geometry as InstancedBufferGeometry).attributes;
  const alive = Array.from({ length: aKind.count }, (_, i) => i)
    .filter((i) => aKind.getX(i) > 1 && aFrom.getW(i) <= now && now <= aFrom.getW(i) + aGo.getW(i))
    .map((i) => [aKind, aFrom, aGo].flatMap((a) => [a.getX(i), a.getY(i), a.getZ(i)]));
  return { alive, of: (kind: number) => alive.filter(([k]) => k === kind) };
}

it('리타이어한 상대 차에서 연기가 오르고 비상등 넷이 깜빡이다가 respawn에서 모두 걷힌다', () => {
  const lit = wrecked([10.1, 10.8]), dark = wrecked([10.1, 10.5]), back = wrecked([10.1, 10.8, 11.5], 11.5);
  expect(lit.of(8).length).toBeGreaterThan(8);
  expect(lit.of(7).map(([, on]) => on)).toEqual([1, 1, 1, 1]);
  expect(dark.of(7).map(([, on]) => on)).toEqual([0, 0, 0, 0]);
  expect([...back.of(7), ...back.of(8)]).toEqual([]);
});

it('시각을 건너뛰어도 매 프레임 그린 것과 같은 화면이다', () => {
  const frames = Array.from({ length: 48 }, (_, i) => 10 + (i + 1) / 60);
  expect(wrecked([10.8]).alive).toEqual(wrecked([...frames, 10.8]).alive);
});
