import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { COURSE_IDS, coursePath } from '../core/course';
import { COURSE_CARDS } from './courses';

it('코스 선택 카드의 길이가 코스 자료와 같다', () => {
  for (const id of COURSE_IDS) {
    const { length } = JSON.parse(readFileSync(`public/${coursePath(id, 'course.json')}`, 'utf8'));
    expect(COURSE_CARDS[id].km).toBe((length / 1000).toFixed(2));
  }
});
