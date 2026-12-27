import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { configDefaults, defineConfig } from 'vitest/config';
import { PACKED } from './src/world/download';

/** 광화문의 모델과 표를 빌드 결과 안에서 제자리 gzip으로 바꾼다. public의 원본은 그대로다. */
const packData = {
  name: 'pack-data',
  apply: 'build' as const,
  writeBundle({ dir }: { dir?: string }) {
    for (const file of globSync('data/**/*', { cwd: dir! })) {
      if (PACKED.test(file.replaceAll('\\', '/'))) writeFileSync(join(dir!, file), gzipSync(readFileSync(join(dir!, file)), { level: 9 }));
    }
  },
};

export default defineConfig({
  plugins: [packData],
  // three만으로 기본 경고 기준(500 kB)을 넘는다.
  build: { chunkSizeWarningLimit: 1500 },
  // 도시 원본 데이터(.cache)는 파일 수가 많아 감시하지 않는다.
  server: { watch: { ignored: ['**/.cache/**'] } },
  test: { exclude: [...configDefaults.exclude, '**/.cache/**'] },
});
