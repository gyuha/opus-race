import * as THREE from 'three';
import type { CourseData, CourseId } from '../core/course';
import { Track } from '../physics/track';

/** 행사 구조물 한 벌: 출발선의 트러스 아치와 코너 바깥의 발광 화살표 판. 정점의 형식은 props.glb와 같다(색 a는 발광, uv는 거칠기와 1 − 금속성). */
export interface RaceKit {
  geometry: THREE.BufferGeometry;
  /** 아치에 단 조명의 자리. */
  lamps: THREE.Vector3[];
  /** 바닥에 닿는 것 [x, z, 반폭, 반길이, yaw, 짙기]. */
  contacts: number[];
  boards: Board[];
}

/** 화살표 판 하나. 판의 앞면은 다가오는 차를 본다. */
export interface Board { x: number; y: number; z: number; yaw: number; turn: 'left' | 'right' }

/** 막힌 길 쪽에 화살표 판을 세우는 코너의 시작 s(m). */
const CORNERS: Record<CourseId, number[]> = { shibuya: [118, 610, 1740, 2476], gwanghwamun: [814, 1330, 2382, 2704, 2832, 2934] };
/** 충돌 경계에서 판까지의 거리(m). 경계 바로 뒤에 선 방호벽을 비켜 선다. */
const BEHIND = 1.35;

/** 코너로 곧게 다가가면 부딪힐 바깥 벽을 따라 판을 3m마다 세운다. */
export function cornerBoards(course: CourseData, id: CourseId): Board[] {
  const track = new Track(course);
  return CORNERS[id].flatMap((s) => {
    const enter = track.directionAt(s - 6), leave = track.directionAt(s + 60);
    // 규약: 앞이 (x, z)일 때 오른쪽은 (−z, x)다
    const turn = enter.x * leave.z - enter.z * leave.x > 0 ? 'right' as const : 'left' as const, outside = turn === 'right' ? -1 : 1;
    const from = track.pointAt(s - 6), ahead = track.wallDistance(from.x, from.z, enter.x, enter.z, 120);
    const hit = { x: from.x + enter.x * ahead, z: from.z + enter.z * ahead };
    const wall = outside < 0 ? course.boundary.left : course.boundary.right;
    const near = wall.reduce((best, p, i) => (Math.hypot(p.x - hit.x, p.z - hit.z) < Math.hypot(wall[best].x - hit.x, wall[best].z - hit.z) ? i : best), 0);
    const boards: Board[] = [];
    let walked = 0, due = 0;
    for (let k = -5; k < 12 && boards.length < 7; k++) {
      const a = wall[(near + k + wall.length) % wall.length], b = wall[(near + k + 1 + wall.length) % wall.length], length = Math.hypot(b.x - a.x, b.z - a.z);
      if (length < 1e-6) continue;
      const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length;
      for (; due < walked + length; due += 3) {
        const t = due - walked;
        // 벽의 바깥쪽으로 물러선다. 판은 길 안쪽과 다가오는 차의 가운데를 본다
        const x = a.x + dx * t - dz * outside * BEHIND, z = a.z + dz * t + dx * outside * BEHIND;
        boards.push({ x, y: a.y + ((b.y - a.y) * t) / length, z, yaw: Math.atan2(dz * outside - enter.x, -dx * outside - enter.z), turn });
      }
      walked += length;
    }
    return boards;
  });
}

const FONT: Record<string, string[]> = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'], I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  '/': ['00001', '00001', '00010', '00100', '01000', '10000', '10000'], ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};
const TITLE = 'START / FINISH';

const ALLOY = { color: '#9aa0a6', glow: 0, rough: 0.36, metal: 0.5 }, BLACK = { color: '#0c0d10', glow: 0, rough: 0.55, metal: 0 };
type Finish = typeof ALLOY;

/** 상자와 네모 판을 모아 한 덩어리로 만든다. */
class Builder {
  private readonly data = { position: [] as number[], normal: [] as number[], uv: [] as number[], color: [] as number[] };
  /** 다음에 더할 것의 자리. */
  readonly frame = new THREE.Matrix4();

  private face(corners: THREE.Vector3[], { color, glow, rough, metal }: Finish): void {
    const [a, b, c, d] = corners.map((p) => p.clone().applyMatrix4(this.frame)), n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), paint = new THREE.Color(color);
    for (const p of [a, b, c, a, c, d]) {
      this.data.position.push(p.x, p.y, p.z);
      this.data.normal.push(n.x, n.y, n.z);
      this.data.uv.push(rough, 1 - metal);
      this.data.color.push(paint.r, paint.g, paint.b, glow);
    }
  }

  /** z를 보는 판. */
  panel(x: number, y: number, z: number, w: number, h: number, finish: Finish): void {
    this.shape([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], z, finish);
  }

  shape(points: number[][], z: number, finish: Finish): void {
    this.face(points.map(([x, y]) => new THREE.Vector3(x, y, z)), finish);
  }

  /** a에서 b로 뻗은 네모 막대. */
  bar(a: THREE.Vector3, b: THREE.Vector3, wide: number, finish: Finish, tall = wide): void {
    const along = b.clone().sub(a).normalize(), side = new THREE.Vector3(0, Math.abs(along.y) > 0.9 ? 0 : 1, Math.abs(along.y) > 0.9 ? 1 : 0).cross(along).normalize().multiplyScalar(wide / 2);
    const up = along.clone().cross(side).normalize().multiplyScalar(tall / 2);
    const at = (end: THREE.Vector3, s: number, u: number) => end.clone().addScaledVector(side, s).addScaledVector(up, u);
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    ring.forEach(([s, u], i) => {
      const [s1, u1] = ring[(i + 1) % 4];
      this.face([at(a, s, u), at(a, s1, u1), at(b, s1, u1), at(b, s, u)], finish);
    });
    this.face(ring.map(([s, u]) => at(b, s, u)), finish);
    this.face([...ring].reverse().map(([s, u]) => at(a, s, u)), finish);
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, finish: Finish): void {
    this.bar(new THREE.Vector3(x - w / 2, y, z), new THREE.Vector3(x + w / 2, y, z), d, finish, h);
  }

  /** 네 줄기와 엇갈린 살로 된 트러스. */
  truss(a: THREE.Vector3, b: THREE.Vector3, wide: number): void {
    const length = a.distanceTo(b), along = b.clone().sub(a).normalize();
    const u = new THREE.Vector3(0, 0, 1), v = along.clone().cross(u), at = (t: number, i: number, j: number) => a.clone().addScaledVector(along, t).addScaledVector(u, (i * wide) / 2).addScaledVector(v, (j * wide) / 2);
    const chords = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [i, j] of chords) this.bar(at(0, i, j), at(length, i, j), 0.065, ALLOY);
    const bays = Math.round(length / (wide * 1.25));
    chords.forEach(([i, j], k) => {
      const [i1, j1] = chords[(k + 1) % 4];
      for (let bay = 0; bay < bays; bay++) {
        const [t0, t1] = [(bay / bays) * length, ((bay + 1) / bays) * length];
        this.bar(bay % 2 ? at(t0, i, j) : at(t0, i1, j1), bay % 2 ? at(t1, i1, j1) : at(t1, i, j), 0.036, ALLOY);
      }
    });
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4]] as const) geometry.setAttribute(name, new THREE.Float32BufferAttribute(this.data[name], size));
    return geometry;
  }
}

/** 길의 양 끝(기둥의 가운데)까지의 거리와 트러스 아랫면의 높이(m). */
const POST_OUT = 0.95, CLEAR = 6.7;

export function createRaceKit(course: CourseData, id: CourseId): RaceKit {
  const builder = new Builder(), contacts: number[] = [], lamps: THREE.Vector3[] = [];
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ── 출발·결승 아치: 앞(+Z)은 다가오는 차를 본다 ──
  const track = new Track(course), origin = track.pointAt(0), d = track.directionAt(0), yaw = Math.atan2(-d.x, -d.z), { widthLeft, widthRight } = course.centerline[0];
  builder.frame.makeRotationY(yaw).setPosition(origin.x, origin.y, origin.z);
  // 다가오는 차에서 본 오른쪽이 +X다
  const left = -widthLeft - POST_OUT, right = widthRight + POST_OUT, top = CLEAR + 0.25;
  for (const x of [left, right]) {
    builder.truss(v(x, 0.12, 0), v(x, top + 0.25, 0), 0.5);
    builder.box(x, 0.06, 0, 1.0, 0.12, 1.5, BLACK);
    for (const z of [-0.55, 0.55]) builder.box(x, 0.3, z, 0.86, 0.36, 0.34, { ...BLACK, color: '#3b3f45' }); // 누름돌
    // 기둥 앞뒤에 두른 체커 천
    for (const side of [1, -1]) {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 14; j++) {
        const cx = x + (i - 0.5) * 0.31, y = 0.75 + j * 0.31, w = 0.155 * side;
        builder.shape([[cx - w, y], [cx + w, y], [cx + w, y + 0.31], [cx - w, y + 0.31]], 0.3 * side, { color: (i + j) % 2 ? '#e9e9e4' : '#101114', glow: 0.012, rough: 0.7, metal: 0 });
      }
    }
    const at = v(x, 0, 0).applyMatrix4(builder.frame);
    contacts.push(at.x, at.z, 0.9, 1.0, yaw, 0.8);
  }
  builder.truss(v(left, top, 0), v(right, top, 0), 0.5);
  // 아랫줄기의 흰 줄조명과 바닥을 비추는 등
  for (const z of [0.29, -0.29]) builder.box(0, CLEAR + 0.03, z, right - left - 0.6, 0.05, 0.03, { color: '#dfeaff', glow: 0.16, rough: 0.4, metal: 0 });
  for (let i = 0; i < 6; i++) {
    const x = left + ((right - left) * (i + 0.5)) / 6;
    builder.box(x, CLEAR - 0.1, 0, 0.3, 0.2, 0.3, BLACK);
    builder.box(x, CLEAR - 0.21, 0, 0.22, 0.02, 0.22, { color: '#eaf1ff', glow: 0.7, rough: 0.4, metal: 0 });
    lamps.push(v(x, CLEAR - 0.3, 0).applyMatrix4(builder.frame));
  }
  // 전광판: 다섯 줄 일곱 칸 글자를 점으로 켠다
  const dot = 0.118, columns = TITLE.length * 6 + 3, wide = columns * dot, y = top + 0.12;
  for (const side of [1, -1]) {
    const z = 0.42 * side, line = (h: number, w = wide + 0.3) => [[-w / 2 * side, y - h / 2], [w / 2 * side, y - h / 2], [w / 2 * side, y + h / 2], [-w / 2 * side, y + h / 2]];
    builder.shape(line(1.5, wide + 0.42), z, { ...BLACK, color: '#5b6067' });
    builder.shape(line(1.38), z + 0.012 * side, { ...BLACK, color: '#050608' });
    [...TITLE].forEach((letter, k) => FONT[letter].forEach((bits, j) => [...bits].forEach((bit, i) => {
      if (bit === '0') return;
      const x = (k * 6 + i + 2 - columns / 2 + 0.5) * dot * side, w = 0.054 * side, h = y + (3 - j) * dot * 1.12;
      builder.shape([[x - w, h - 0.06], [x + w, h - 0.06], [x + w, h + 0.06], [x - w, h + 0.06]], z + 0.03 * side, { color: letter === '/' ? '#ff9a2e' : '#f4f7ff', glow: 0.11, rough: 0.4, metal: 0 });
    })));
  }

  // ── 코너의 화살표 판 ──
  const boards = cornerBoards(course, id);
  for (const board of boards) {
    builder.frame.makeRotationY(board.yaw).setPosition(board.x, board.y, board.z);
    const m = board.turn === 'left' ? -1 : 1, amber = { color: '#ff9a12', glow: 0.17, rough: 0.4, metal: 0 };
    for (const x of [-0.42, 0.42]) builder.box(x, 1.3, -0.06, 0.05, 2.6, 0.05, ALLOY);
    builder.box(0, 2.1, 0, 1.18, 1.0, 0.07, { ...BLACK, color: '#15171a' });
    for (const x of [-0.2, 0.24]) {
      // '>' 하나는 위아래 두 조각이다
      const tip = 0.24, thick = 0.2;
      for (const s of [1, -1]) {
        const points = [[x - tip, 2.1 + s * 0.4], [x - tip + thick, 2.1 + s * 0.4], [x + tip - 0.04, 2.1], [x + tip - thick - 0.04, 2.1]].map(([a, b]) => [a * m, b]);
        builder.shape(s * m < 0 ? points : points.reverse(), 0.05, amber);
      }
    }
    contacts.push(board.x, board.z, 0.6, 0.4, board.yaw, 0.6);
  }
  return { geometry: builder.build(), lamps, contacts, boards };
}

/** 출발선의 체커 무늬를 깔 띠. uv는 (가운데에서 오른쪽으로, 진행 방향으로) 잰 거리(m)다. */
export function startLine(course: CourseData): THREE.BufferGeometry {
  const track = new Track(course), { widthLeft, widthRight } = course.centerline[0];
  const position: number[] = [], uv: number[] = [];
  const corner = (s: number, across: number) => {
    const p = track.pointAt(s), d = track.directionAt(s);
    position.push(p.x - d.z * across, p.y + 0.02, p.z + d.x * across);
    uv.push(across, s);
  };
  const wide = [-widthLeft + 0.12, widthRight - 0.12];
  for (const [a, b] of [[-1, 0], [0, 1]]) for (const [s, k] of [[a, 0], [a, 1], [b, 1], [a, 0], [b, 1], [b, 0]]) corner(s, wide[k]);
  return new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    .setAttribute('normal', new THREE.Float32BufferAttribute(new Array(position.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
    .setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}
