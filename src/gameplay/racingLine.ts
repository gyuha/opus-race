import { clamp, type Track } from '../physics/track';

/** 주행선 계산 간격(m). 넓은 간격에서 큰 흐름을 잡고 좁혀 가며 다듬는다. */
const SPACINGS = [32, 16, 8, 4];
const SWEEPS = 150;
/** 주행선이 벽에서 떨어지는 거리(m). 차폭 절반에 여유를 더한 값. */
const LINE_MARGIN = 1.9;
/** 벽을 찾는 최대 거리(m). */
const MAX_ROOM = 60;

/** 코스 폭 안에서 가장 완만하게 도는 주행선. 옆 거리는 중심선 기준이며 양수가 왼쪽이다. */
export class RacingLine {
  /** 점 사이 간격(m). */
  readonly step: number;
  /** 왼쪽으로 도는 곡률이 양수(1/m). */
  readonly curvature: number[];
  private readonly offsets: number[];
  private readonly leftRoom: number[];
  private readonly rightRoom: number[];

  constructor(track: Track) {
    let offsets = [0];
    let nodes: Node[] = [];
    for (const spacing of SPACINGS) {
      const n = Math.ceil(track.length / spacing);
      nodes = sampleNodes(track, n);
      const previous = offsets;
      offsets = nodes.map((_, i) => sampleRing(previous, (i / n) * previous.length));
      relax(nodes, offsets);
    }
    this.step = track.length / nodes.length;
    this.offsets = offsets;
    this.leftRoom = nodes.map((node) => node.left);
    this.rightRoom = nodes.map((node) => node.right);
    this.curvature = curvatures(nodes, offsets);
  }

  offsetAt(s: number): number {
    return sampleRing(this.offsets, s / this.step);
  }

  curvatureAt(s: number): number {
    return sampleRing(this.curvature, s / this.step);
  }

  /** 벽에서 margin만큼 떨어지도록 옆 거리를 제한한다. */
  clampToRoad(s: number, lateral: number, margin: number): number {
    const max = sampleRing(this.leftRoom, s / this.step) - margin;
    const min = margin - sampleRing(this.rightRoom, s / this.step);
    return min > max ? (min + max) / 2 : clamp(lateral, min, max);
  }
}

interface Node {
  x: number;
  z: number;
  /** 왼쪽을 향하는 단위 벡터. */
  lx: number;
  lz: number;
  /** 양쪽 벽까지의 거리. */
  left: number;
  right: number;
}

function sampleNodes(track: Track, n: number): Node[] {
  return Array.from({ length: n }, (_, i) => {
    const s = (i / n) * track.length;
    const { x, z } = track.pointAt(s);
    const d = track.directionAt(s);
    return {
      x, z, lx: d.z, lz: -d.x,
      left: track.wallDistance(x, z, d.z, -d.x, MAX_ROOM),
      right: track.wallDistance(x, z, -d.z, d.x, MAX_ROOM),
    };
  });
}

/** 이웃한 세 점의 꺾임 제곱합이 줄어들도록 점을 하나씩 옆으로 옮긴다. */
function relax(nodes: Node[], offsets: number[]): void {
  const n = nodes.length;
  const at = (i: number) => (i + n) % n;
  /** i번째 점에서의 꺾임 p(i−1) − 2p(i) + p(i+1)을 (lx, lz) 방향으로 잰 값. */
  const bend = (i: number, lx: number, lz: number) => {
    const [a, b, c] = [at(i - 1), at(i), at(i + 1)];
    const x = nodes[a].x + nodes[a].lx * offsets[a] - 2 * (nodes[b].x + nodes[b].lx * offsets[b]) + nodes[c].x + nodes[c].lx * offsets[c];
    const z = nodes[a].z + nodes[a].lz * offsets[a] - 2 * (nodes[b].z + nodes[b].lz * offsets[b]) + nodes[c].z + nodes[c].lz * offsets[c];
    return x * lx + z * lz;
  };
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    for (let i = 0; i < n; i++) {
      const { lx, lz, left, right } = nodes[i];
      const gradient = bend(i - 1, lx, lz) - 2 * bend(i, lx, lz) + bend(i + 1, lx, lz);
      const max = left - LINE_MARGIN;
      const min = LINE_MARGIN - right;
      offsets[i] = min > max ? (min + max) / 2 : clamp(offsets[i] - gradient / 6, min, max);
    }
  }
}

function curvatures(nodes: Node[], offsets: number[]): number[] {
  const n = nodes.length;
  const points = nodes.map((p, i) => ({ x: p.x + p.lx * offsets[i], z: p.z + p.lz * offsets[i] }));
  return points.map((p, i) => curvatureOf(points[(i - 2 + n) % n], p, points[(i + 2) % n]));
}

interface Point {
  x: number;
  z: number;
}

/** 세 점을 지나는 원의 곡률. 왼쪽으로 돌면 양수. */
export function curvatureOf(a: Point, b: Point, c: Point): number {
  const cross = (b.z - a.z) * (c.x - b.x) - (b.x - a.x) * (c.z - b.z);
  const product = Math.hypot(b.x - a.x, b.z - a.z) * Math.hypot(c.x - b.x, c.z - b.z) * Math.hypot(c.x - a.x, c.z - a.z);
  return product > 0 ? (2 * cross) / product : 0;
}

/** 고리 모양 배열을 실수 위치에서 선형 보간한다. */
export function sampleRing(values: number[], position: number): number {
  const n = values.length;
  const i = Math.floor(position);
  const t = position - i;
  const a = values[((i % n) + n) % n];
  const b = values[(((i + 1) % n) + n) % n];
  return a + (b - a) * t;
}
