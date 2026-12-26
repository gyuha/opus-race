import { expect, test } from 'vitest';
import { coursePath } from './course';

test('코스마다 다른 폴더에서 같은 이름의 파일을 읽는다', () => {
  expect(coursePath('shibuya', 'city/detail_0_0.glb')).toBe('data/city/detail_0_0.glb');
  expect(coursePath('gwanghwamun', 'course.json')).toBe('data/gwanghwamun/course.json');
});
