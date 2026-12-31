import { expect, test } from 'vitest';
import { graphics } from './graphics';
import { parseUrlParams, searchForCourseChoice } from './urlParams';
import { VEHICLE_SPECS } from './vehicleSpecs';

test('매개변수가 없으면 일반 플레이 설정이다', () => {
  expect(parseUrlParams('')).toEqual({ seed: 1, time: null, camera: null, start: false, autopilot: false, vehicle: 'ioniq5n', color: '#c8ccd0', course: null, hud: true, off: [], qa: false });
});

test('모든 매개변수를 읽는다', () => {
  expect(parseUrlParams('?seed=7&time=12.5&camera=0,3,10,0,1,-2&start=1&autopilot=1&vehicle=kona&color=f26a1b&course=gwanghwamun&hud=0&off=bloom,motionBlur&qa=1')).toEqual({
    seed: 7,
    time: 12.5,
    camera: { position: { x: 0, y: 3, z: 10 }, target: { x: 0, y: 1, z: -2 } },
    start: true,
    autopilot: true,
    vehicle: 'kona',
    color: '#f26a1b',
    course: 'gwanghwamun',
    hud: false,
    off: ['bloom', 'motionBlur'],
    qa: true,
  });
});

test('코스가 없으면 고르게 하고, 정해진 화면으로 바로 가거나 UI를 숨길 때만 시부야다', () => {
  for (const search of ['?qa=1', '?vehicle=kona&color=f26a1b', '?start=0', '?hud=1', '?autopilot=1', '?camera=0,3,10,0,1,-2']) {
    expect(parseUrlParams(search).course).toBeNull();
  }
  for (const search of ['?start=1', '?time=0', '?time=12.5', '?hud=0']) {
    expect(parseUrlParams(search).course).toBe('shibuya');
    expect(parseUrlParams(`${search}&course=gwanghwamun`).course).toBe('gwanghwamun');
  }
});

test('모든 차종을 받는다', () => {
  for (const id of Object.keys(VEHICLE_SPECS)) expect(parseUrlParams(`?vehicle=${id}`).vehicle).toBe(id);
});

test('모든 화면 효과를 이름으로 끌 수 있다', () => {
  const names = Object.keys(graphics);
  expect(names).toEqual(expect.arrayContaining(['ambientOcclusion', 'depthOfField', 'skidMarks', 'hitStop', 'cameraShake']));
  expect(parseUrlParams(`?off=${names}`).off).toEqual(names);
});

test.each(['?seed=abc', '?seed=1.5', '?seed=-1', '?time=', '?time=-1', '?camera=1,2,3', '?camera=1,2,3,4,,6', '?hud=no', '?qa=true', '?vehicle=sonata', '?vehicle=toString', '?color=red', '?color=%23f26a1b', '?course=seoul', '?course=toString', '?off=glow', '?off='])(
  '잘못된 값은 예외를 던진다: %s',
  (search) => {
    expect(() => parseUrlParams(search)).toThrow('URL 매개변수');
  },
);

test('코스를 다시 고르는 주소는 고른 차량을 담고 나머지 값을 그대로 둔다', () => {
  const next = searchForCourseChoice('?seed=7&course=gwanghwamun&vehicle=kona&start=1&time=3&qa=1', { model: 'creta', color: '#f26a1b' });
  expect(parseUrlParams(next)).toEqual({ ...parseUrlParams('?seed=7&qa=1'), course: null, vehicle: 'creta', color: '#f26a1b' });
});
