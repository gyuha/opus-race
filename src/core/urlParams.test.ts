import { expect, test } from 'vitest';
import { parseUrlParams } from './urlParams';
import { VEHICLE_SPECS } from './vehicleSpecs';

test('매개변수가 없으면 일반 플레이 설정이다', () => {
  expect(parseUrlParams('')).toEqual({ seed: 1, time: null, camera: null, start: false, autopilot: false, vehicle: 'ioniq5n', hud: true, qa: false });
});

test('모든 매개변수를 읽는다', () => {
  expect(parseUrlParams('?seed=7&time=12.5&camera=0,3,10,0,1,-2&start=1&autopilot=1&vehicle=kona&hud=0&qa=1')).toEqual({
    seed: 7,
    time: 12.5,
    camera: { position: { x: 0, y: 3, z: 10 }, target: { x: 0, y: 1, z: -2 } },
    start: true,
    autopilot: true,
    vehicle: 'kona',
    hud: false,
    qa: true,
  });
});

test('모든 차종을 받는다', () => {
  for (const id of Object.keys(VEHICLE_SPECS)) expect(parseUrlParams(`?vehicle=${id}`).vehicle).toBe(id);
});

test.each(['?seed=abc', '?seed=1.5', '?seed=-1', '?time=', '?time=-1', '?camera=1,2,3', '?camera=1,2,3,4,,6', '?hud=no', '?qa=true', '?vehicle=sonata', '?vehicle=toString'])(
  '잘못된 값은 예외를 던진다: %s',
  (search) => {
    expect(() => parseUrlParams(search)).toThrow('URL 매개변수');
  },
);
