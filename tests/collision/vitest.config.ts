import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// `npm test`의 기본 탐색(*.test.ts)에 걸리지 않도록 *.check.ts로 두고 여기서만 돌린다.
export default defineConfig({
  root: fileURLToPath(new URL('../..', import.meta.url)),
  test: { include: ['tests/collision/*.check.ts'], testTimeout: 600_000 },
});
