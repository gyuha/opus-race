import { globSync, statSync } from 'node:fs';
import { expect, it } from 'vitest';
import { coursePath, COURSE_IDS } from '../core/course';
import { TOTAL_BYTES } from './download';

/** 광화문에서는 받지 않는 시부야의 간판, 화면, 보도와 벽 텍스처 */
const SHIBUYA_ONLY = /(signs|screens|paving_.|walls_.)\.webp$/;

it.each(COURSE_IDS)('%s: 진행률의 분모가 실제로 받는 파일의 크기와 2% 안에서 맞는다', (course) => {
  const files = globSync([
    `public/${coursePath(course, '{city,buildings,dress,skyline,mountains}.json')}`, `public/${coursePath(course, 'city/*.glb')}`, 'public/textures/*.webp', 'public/models/street/*.{glb,json,bin}',
  ]).filter((file) => course === 'shibuya' || !(file.includes('textures') && SHIBUYA_ONLY.test(file)));
  if (course === 'gwanghwamun') files.push(...['landmarks.glb', 'props.glb', 'signs.webp', ...['admiral', 'king', 'plates', 'haetae'].flatMap((statue) => [`${statue}_c.webp`, `${statue}_n.webp`, `${statue}_m.webp`])].map((name) => `public/${coursePath(course, name)}`));
  const size = files.reduce((sum, file) => sum + statSync(file).size, 0);
  expect(Math.abs(TOTAL_BYTES[course] / size - 1), `실제 크기 ${size}`).toBeLessThan(0.02);
});
