import type { Track } from '../physics/track';

/** 체크포인트에서 도로를 가로지르는 선. */
interface Gate {
  s: number;
  x: number;
  z: number;
  /** 진행 방향 단위 벡터. */
  dx: number;
  dz: number;
  /** 양쪽 벽까지의 거리. */
  left: number;
  right: number;
}

export interface Position {
  x: number;
  z: number;
}

/**
 * 차 한 대가 체크포인트를 순서대로, 진행 방향으로 지났는지 추적한다.
 * 다음 차례가 아닌 체크포인트나 거꾸로 지난 체크포인트는 무시하므로, 건너뛰거나 역주행하면
 * 결승선을 넘어도 랩이 되지 않는다.
 */
export class LapTracker {
  /** 통과한 체크포인트의 총수. 0번(출발선)을 처음 지나면 1. */
  passed = 0;
  private readonly gates: Gate[];
  private readonly track: Track;

  constructor(track: Track, checkpoints: readonly { s: number }[]) {
    this.track = track;
    this.gates = checkpoints.map(({ s }) => {
      const { x, z } = track.pointAt(s);
      const d = track.directionAt(s);
      return {
        s, x, z, dx: d.x, dz: d.z,
        left: track.wallDistance(x, z, d.z, -d.x, 100),
        right: track.wallDistance(x, z, -d.z, d.x, 100),
      };
    });
  }

  /**
   * from에서 to로 한 틱 움직였을 때 다음 체크포인트를 지났으면 그 번호와,
   * 지난 순간이 이 틱의 어디쯤인지(0..1)를 돌려준다.
   */
  update(from: Position, to: Position): { checkpoint: number; fraction: number } | null {
    const checkpoint = this.passed % this.gates.length;
    const g = this.gates[checkpoint];
    const before = (from.x - g.x) * g.dx + (from.z - g.z) * g.dz;
    const after = (to.x - g.x) * g.dx + (to.z - g.z) * g.dz;
    if (before >= 0 || after < 0) return null;
    const fraction = before / (before - after);
    const x = from.x + (to.x - from.x) * fraction - g.x;
    const z = from.z + (to.z - from.z) * fraction - g.z;
    const lateral = x * g.dz - z * g.dx;
    if (lateral > g.left || lateral < -g.right) return null;
    this.passed++;
    return { checkpoint, fraction };
  }

  /** 다음 체크포인트의 누적 거리. 여기까지만 순위에 인정된다. */
  nextDistance(): number {
    const n = this.gates.length;
    return Math.floor(this.passed / n) * this.track.length + this.gates[this.passed % n].s;
  }
}
