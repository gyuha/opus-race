/** C3. 중심선·건물·랜드마크 가시성을 각각의 프로세스로 동시에 검사한다. 하나라도 실패하면 종료 코드 1. */
import { spawn } from 'node:child_process';
import { fetchOsm } from './city/geo.ts';

await fetchOsm();
const codes = await Promise.all(
  ['centerline', 'buildings', 'visibility'].map(
    (part) => new Promise<number>((done) => spawn(process.execPath, [`tests/city/${part}.ts`], { stdio: 'inherit' }).on('close', (code) => done(code ?? 1))),
  ),
);
if (codes.some((code) => code !== 0)) process.exitCode = 1;
