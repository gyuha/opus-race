import { globSync, statSync } from 'node:fs';
import { expect, it } from 'vitest';
import { TOTAL_BYTES } from './download';

it('진행률의 분모가 실제로 받는 파일의 크기와 2% 안에서 맞는다', () => {
  const files = globSync([
    'public/data/{city,buildings,dress,skyline}.json', 'public/data/city/*.glb', 'public/textures/*.webp', 'public/models/street/*.{glb,json,bin}',
  ]);
  const size = files.reduce((sum, file) => sum + statSync(file).size, 0);
  expect(Math.abs(TOTAL_BYTES / size - 1), `실제 크기 ${size}`).toBeLessThan(0.02);
});
