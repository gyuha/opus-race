import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  // three만으로 기본 경고 기준(500 kB)을 넘는다.
  build: { chunkSizeWarningLimit: 1500 },
  // 도시 원본 데이터(.cache)는 파일 수가 많아 감시하지 않는다.
  server: { watch: { ignored: ['**/.cache/**'] } },
  test: { exclude: [...configDefaults.exclude, '**/.cache/**'] },
});
