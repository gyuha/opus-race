/** 검사 전용의 노면 판정. 게임의 충돌 코드와 따로 계산해야 검사가 된다. */
import type { BoundaryPoint, CourseData } from '../../src/core/course';

interface Segment { ax: number; az: number; bx: number; bz: number }

const CELL = 8;

export function roadArea(course: CourseData) {
  const rings = [course.boundary.left, course.boundary.right];
  const cells = new Map<string, Segment[]>();
  const rows = rings.map(() => new Map<number, Segment[]>());
  rings.forEach((ring: BoundaryPoint[], r) => {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const segment = { ax: a.x, az: a.z, bx: b.x, bz: b.z };
      for (let v = Math.floor(Math.min(a.z, b.z) / CELL); v <= Math.floor(Math.max(a.z, b.z) / CELL); v++) {
        const row = rows[r].get(v);
        if (row) row.push(segment);
        else rows[r].set(v, [segment]);
        for (let u = Math.floor(Math.min(a.x, b.x) / CELL); u <= Math.floor(Math.max(a.x, b.x) / CELL); u++) {
          const key = `${u},${v}`;
          const cell = cells.get(key);
          if (cell) cell.push(segment);
          else cells.set(key, [segment]);
        }
      }
    });
  });

  const inRing = (r: number, x: number, z: number) => {
    let inside = false;
    for (const { ax, az, bx, bz } of rows[r].get(Math.floor(z / CELL)) ?? []) {
      if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) inside = !inside;
    }
    return inside;
  };

  return {
    /** 두 경계 고리 사이(고리 모양의 노면)에 있으면 true. */
    contains: (x: number, z: number) => inRing(0, x, z) !== inRing(1, x, z),
    /** 가장 가까운 경계까지의 거리. CELL보다 멀면 Infinity. */
    edgeDistance(x: number, z: number): number {
      let nearest = Infinity;
      const u = Math.floor(x / CELL);
      const v = Math.floor(z / CELL);
      for (let i = u - 1; i <= u + 1; i++) {
        for (let j = v - 1; j <= v + 1; j++) {
          for (const { ax, az, bx, bz } of cells.get(`${i},${j}`) ?? []) {
            const dx = bx - ax;
            const dz = bz - az;
            const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
            nearest = Math.min(nearest, Math.hypot(x - ax - dx * t, z - az - dz * t));
          }
        }
      }
      return nearest;
    },
  };
}
