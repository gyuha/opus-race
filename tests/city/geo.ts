/** check:city 전용의 좌표 변환, OSM 원본, 거리 계산. tools/city의 코드와 산출 보고를 쓰지 않는다. */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const RESULTS = join(ROOT, 'tests/results');
export const OSM_FILE = join(RESULTS, 'cache/osm.json');
export const FAULT = process.env.QA_FAULT ?? '';

export const json = <T>(file: string): T => JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as T;

export interface Projection {
  originLon: number; originLat: number; metersPerLon: number; metersPerLat: number;
  geoidHeight: number; originElevation: number;
}

/** 게임 좌표계의 정의(원점과 배율). 중심선·건물 검사 모두 원본 위경도를 이 식으로 직접 옮긴다. */
export const projection = () => json<Projection>('public/data/projection.json');

export interface OsmWay {
  type: 'way';
  id: number;
  tags: Record<string, string>;
  geometry: { lat: number; lon: number }[];
}

export interface Way { id: number; tags: Record<string, string>; points: [number, number][] }

/** Overpass에서 직접 받는다. 다시 받으려면 tests/results/cache를 지운다. */
export async function fetchOsm(): Promise<void> {
  if (existsSync(OSM_FILE)) return;
  const box = '35.6545,139.6965,35.6745,139.7150';
  const query = `[out:json][timeout:120];(way["highway"](${box});way["building"](${box});way["railway"="rail"](${box}););out body geom;`;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'User-Agent': 'qa-check/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: query }),
    });
    if (response.ok) {
      mkdirSync(join(RESULTS, 'cache'), { recursive: true });
      writeFileSync(OSM_FILE, await response.text());
      return;
    }
    if (attempt === 4) throw new Error(`Overpass HTTP ${response.status}`);
    await new Promise((done) => setTimeout(done, 15_000));
  }
}

export function osmWays(): Way[] {
  const p = projection();
  const { elements } = JSON.parse(readFileSync(OSM_FILE, 'utf8')) as { elements: OsmWay[] };
  return elements.map(({ id, tags = {}, geometry }) => ({
    id,
    tags,
    points: geometry.map(({ lat, lon }) => [(lon - p.originLon) * p.metersPerLon, -(lat - p.originLat) * p.metersPerLat]),
  }));
}

/** 폴리라인에서 (x, z)에 가장 가까운 점, 거리, 그 선분의 진행 방향. */
export function nearest(points: [number, number][], x: number, z: number) {
  let best = { distance: Infinity, x: 0, z: 0, dx: 0, dz: 0 };
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1];
    const dx = points[i][0] - ax;
    const dz = points[i][1] - az;
    const length = Math.hypot(dx, dz);
    if (length === 0) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (length * length)));
    const distance = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (distance < best.distance) best = { distance, x: ax + dx * t, z: az + dz * t, dx: dx / length, dz: dz / length };
  }
  return best;
}
