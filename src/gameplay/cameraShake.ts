import { FIXED_DT } from '../core/loop';
import type { VehicleState } from '../core/race';
import { clamp } from '../physics/track';
import type { CameraPose } from './chaseCamera';

/** 진동이 시작되는 충돌 세기와 가장 커지는 세기(m/s). */
const MIN_IMPACT = 2;
const FULL_IMPACT = 15;
/** 충돌 진동의 최대 각도(rad). 합쳐도 ChaseCamera가 차와 화면 가장자리 사이에 두는 여유(2도)보다 작다. */
const PITCH = 0.016;
const YAW = 0.01;
/** 두 축의 진동수(Hz)를 달리해 한 방향으로만 흔들리지 않게 한다. */
const PITCH_RATE = 9;
const YAW_RATE = 7;
/** 진동이 1/e로 줄어드는 시간(초). */
const DECAY = 0.12;
/** 노면 떨림의 최대 각도(rad)와 그때의 속력(m/s). 화면 높이 1080에서 1화소쯤이다. */
const TREMOR = 0.001;
const TREMOR_SPEED = 45;

/** 충돌 진동과 노면 떨림. 시선만 조금 돌리고 카메라의 자리는 옮기지 않으므로 벽과의 간격이 그대로다. */
export class CameraShake {
  private readonly pitch = new Swing(PITCH, PITCH_RATE);
  private readonly yaw = new Swing(YAW, YAW_RATE);

  hit(impactSpeed: number): void {
    const strength = clamp((impactSpeed - MIN_IMPACT) / (FULL_IMPACT - MIN_IMPACT), 0, 1);
    this.pitch.kick(strength);
    this.yaw.kick(strength);
  }

  /** 시뮬레이션과 같은 틱마다 부른다. */
  update(): void {
    this.pitch.update();
    this.yaw.update();
  }

  apply({ position, target, fov }: CameraPose, { speed, progress }: Pick<VehicleState, 'speed' | 'progress'>): CameraPose {
    // 달린 거리로 정해지므로 같은 자리는 늘 같게 떨린다. 파장은 4~6m라 고속에서도 화면 주사율보다 느리다.
    const tremor = TREMOR * clamp(Math.abs(speed) / TREMOR_SPEED, 0, 1) ** 2;
    const pitch = this.pitch.angle + (tremor * (Math.sin(progress * 1.7) + Math.sin(progress * 1.03))) / 2;
    const yaw = this.yaw.angle + tremor * 0.5 * Math.sin(progress * 1.31);

    const x = target.x - position.x;
    const y = target.y - position.y;
    const z = target.z - position.z;
    const reach = Math.hypot(x, y, z);
    const up = Math.atan2(y, Math.hypot(x, z)) + pitch;
    const heading = Math.atan2(x, z) + yaw;
    return {
      position,
      target: {
        x: position.x + Math.sin(heading) * Math.cos(up) * reach,
        y: position.y + Math.sin(up) * reach,
        z: position.z + Math.cos(heading) * Math.cos(up) * reach,
      },
      fov,
    };
  }
}

/** 감쇠 진동. 각도와, 각속도를 진동수로 나눈 값을 함께 돌리므로 두 값의 크기가 곧 진폭이다. */
class Swing {
  angle = 0;
  private push = 0;
  private readonly limit: number;
  private readonly cos: number;
  private readonly sin: number;

  constructor(limit: number, rate: number) {
    this.limit = limit;
    const turn = 2 * Math.PI * rate * FIXED_DT;
    const kept = Math.exp(-FIXED_DT / DECAY);
    this.cos = Math.cos(turn) * kept;
    this.sin = Math.sin(turn) * kept;
  }

  /** 각도를 건너뛰지 않고 진폭만 키운다. 잇달아 부딪혀도 limit를 넘지 않는다. */
  kick(strength: number): void {
    const room = (this.limit * strength) ** 2 - this.angle ** 2;
    if (room > this.push ** 2) this.push = Math.sqrt(room);
  }

  update(): void {
    const { angle, push, cos, sin } = this;
    this.angle = angle * cos + push * sin;
    this.push = push * cos - angle * sin;
  }
}
