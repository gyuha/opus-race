import type { Vec3 } from '../core/conventions';
import type { BoundaryPoint, CenterlinePoint, CourseData } from '../core/course';

/** 경계 선분 하나. (nx, nz)는 주행 가능한 쪽을 향하는 단위 법선이다. */
export interface Wall {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  nx: number;
  nz: number;
}

const CELL = 16;
/** 직전 위치에서 앞뒤로 이 거리 안에서만 가장 가까운 중심선을 찾는다. 가까운 다른 길로 튀지 않게 한다. */
const PROJECT_WINDOW = 30;

/** CourseData에 물리와 카메라가 쓰는 위치 조회를 더한 것. */
export class Track {
  readonly length: number;
  private readonly points: CenterlinePoint[];
  private readonly cells = new Map<string, Wall[]>();

  constructor(course: CourseData) {
    this.length = course.length;
    this.points = course.centerline;
    this.addWalls(course.boundary.left, 1);
    this.addWalls(course.boundary.right, -1);
  }

  /** 한 바퀴를 넘거나 음수인 거리를 0 이상 length 미만으로 바꾼다. */
  wrap(s: number): number {
    return ((s % this.length) + this.length) % this.length;
  }

  /** from에서 to까지의 부호 있는 가장 짧은 코스 거리. */
  delta(from: number, to: number): number {
    const d = this.wrap(to - from);
    return d > this.length / 2 ? d - this.length : d;
  }

  /** 중심선 위 s 지점. */
  pointAt(s: number): Vec3 {
    const w = this.wrap(s);
    const i = this.segmentAt(w);
    const a = this.points[i];
    const b = this.points[(i + 1) % this.points.length];
    const t = (w - a.s) / this.segmentLength(i);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
  }

  /** (x, z)에서 가장 가까운 중심선 지점의 s. near는 직전에 알던 s. */
  project(x: number, z: number, near: number): number {
    const n = this.points.length;
    const first = this.segmentAt(this.wrap(near - PROJECT_WINDOW));
    let bestDistance = Infinity;
    let best = near;
    let covered = 0;
    for (let k = 0; k < n && covered < PROJECT_WINDOW * 2 + 10; k++) {
      const i = (first + k) % n;
      const a = this.points[i];
      const b = this.points[(i + 1) % n];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const distance = Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
      const segment = this.segmentLength(i);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = a.s + segment * t;
      }
      covered += segment;
    }
    return this.wrap(best);
  }

  /** s 지점의 수평 진행 방향(단위 벡터). 왼쪽은 (z, −x). */
  directionAt(s: number): { x: number; z: number } {
    const a = this.pointAt(s - 2);
    const b = this.pointAt(s + 2);
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    return { x: (b.x - a.x) / length, z: (b.z - a.z) / length };
  }

  /** s 지점의 중심선에서 (x, z)까지의 옆 거리(m). 양수는 왼쪽. */
  lateral(s: number, x: number, z: number): number {
    const p = this.pointAt(s);
    const d = this.directionAt(s);
    return (x - p.x) * d.z - (z - p.z) * d.x;
  }

  /** (x, z)에서 단위 벡터 (dx, dz) 방향으로 처음 만나는 경계까지의 거리. 없으면 max. */
  wallDistance(x: number, z: number, dx: number, dz: number, max: number): number {
    let nearest = max;
    for (const w of this.wallsNear(x + (dx * max) / 2, z + (dz * max) / 2, max / 2)) {
      const ex = w.bx - w.ax;
      const ez = w.bz - w.az;
      const cross = dx * ez - dz * ex;
      if (cross === 0) continue;
      const along = ((w.ax - x) * ez - (w.az - z) * ex) / cross;
      const t = ((w.ax - x) * dz - (w.az - z) * dx) / cross;
      if (along >= 0 && along < nearest && t >= 0 && t <= 1) nearest = along;
    }
    return nearest;
  }

  /** (x, z)를 중심으로 한 변이 2×radius인 정사각형에 걸칠 수 있는 경계 선분들. */
  wallsNear(x: number, z: number, radius: number): Set<Wall> {
    const found = new Set<Wall>();
    for (let i = Math.floor((x - radius) / CELL); i <= Math.floor((x + radius) / CELL); i++) {
      for (let j = Math.floor((z - radius) / CELL); j <= Math.floor((z + radius) / CELL); j++) {
        for (const wall of this.cells.get(`${i},${j}`) ?? []) found.add(wall);
      }
    }
    return found;
  }

  private segmentAt(s: number): number {
    let low = 0;
    let high = this.points.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (this.points[mid].s <= s) low = mid;
      else high = mid - 1;
    }
    return low;
  }

  private segmentLength(i: number): number {
    const end = i + 1 < this.points.length ? this.points[i + 1].s : this.length;
    return end - this.points[i].s;
  }

  /** side는 주행 가능한 쪽이 선분의 오른쪽이면 1, 왼쪽이면 −1. */
  private addWalls(points: BoundaryPoint[], side: 1 | -1): void {
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const length = Math.hypot(dx, dz);
      if (length === 0) return;
      const wall: Wall = {
        ax: a.x, az: a.z, bx: b.x, bz: b.z,
        nx: (-dz / length) * side, nz: (dx / length) * side,
      };
      for (let u = Math.floor(Math.min(a.x, b.x) / CELL); u <= Math.floor(Math.max(a.x, b.x) / CELL); u++) {
        for (let v = Math.floor(Math.min(a.z, b.z) / CELL); v <= Math.floor(Math.max(a.z, b.z) / CELL); v++) {
          const key = `${u},${v}`;
          const cell = this.cells.get(key);
          if (cell) cell.push(wall);
          else this.cells.set(key, [wall]);
        }
      }
    });
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
