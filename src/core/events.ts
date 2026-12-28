import type { Vec3 } from './conventions';
import type { CourseData, CourseId } from './course';
import type { ControlInput } from './input';
import type { DeepReadonly, RacePhase, RaceState, VehicleSelection, WreckSeconds } from './race';

/** 게임 → UI·오디오·이펙트. vehicle과 other는 RaceState.vehicles의 번호다. */
export interface GameEvents {
  phase: { phase: RacePhase; previous: RacePhase };
  /** 3, 2, 1, 0 순서로 온다. 0이 출발 신호. */
  countdown: { count: number };
  checkpoint: { vehicle: number; checkpoint: number };
  /** 한 랩을 마쳤을 때. lap은 방금 마친 랩(1부터). */
  lap: { vehicle: number; lap: number; lapTime: number };
  finish: { vehicle: number; rank: number; time: number };
  /**
   * other가 null이면 코스 경계와의 충돌. 차끼리 부딪히면 번호가 작은 쪽을 vehicle로 한 번만 온다.
   * impactSpeed는 충돌면 법선 방향 속력(m/s).
   */
  collision: { vehicle: number; other: number | null; impactSpeed: number; position: Vec3 };
  /**
   * 벽에 세게 부딪혀 일시 리타이어가 시작될 때 한 번. duration은 다시 조작할 때까지의 시간(초)으로 그때의 wreckTime과 같다.
   * impactSpeed는 최근에 벽을 누른 법선 속력의 합(m/s)이라, 벽에 길게 기댔으면 같은 틱의 collision보다 크다.
   * 같은 틱의 collision보다 뒤에 온다. 도중에 차를 코스로 되돌리면 respawn이 온다.
   */
  wreck: { vehicle: number; duration: number; impactSpeed: number; position: Vec3 };
  /** 차량을 코스 위로 되돌렸을 때. */
  respawn: { vehicle: number };
  pause: { paused: boolean };
}

/** UI → 게임. */
export interface GameCommands {
  selectVehicle: VehicleSelection;
  /** 메뉴에서만 받는다. 고른 차량과 나머지 주소 값을 유지한 채 페이지를 다시 열어 코스 선택으로 돌아간다. */
  changeCourse: void;
  /** 메뉴에서만 받는다. 불러오는 중이면 startPending으로 기억해 두고, 준비되는 대로 출발한다. */
  start: void;
  setPaused: { paused: boolean };
  /** 같은 차량으로 카운트다운부터 다시 시작. */
  restart: void;
  exitToMenu: void;
  /** 플레이어 차량을 코스 위로 되돌린다. 조금 뒤로 물러나 잠시 멈춰 있으므로 손해를 본다. */
  respawn: void;
  /**
   * 벽 충돌로 리타이어하는 시간을 고른다. 0은 끔. 어느 단계에서나, 일시정지 중에도 받는다.
   * 꺼도 벽에 닿으면 느려지는 것은 그대로고, 이미 리타이어 중인 차는 시작할 때의 시간대로 마친다.
   */
  setWreckSeconds: { seconds: WreckSeconds };
  /** 터치 조작. 값이 바뀔 때마다 전체 상태를 보내고, 손을 떼면 0으로 보낸다. */
  touchInput: ControlInput;
}

type Payload<T> = void extends T ? [] : [payload: T];

export interface EventSource<Events> {
  /** 등록을 해제하는 함수를 돌려준다. */
  on<K extends keyof Events>(type: K, listener: (payload: Events[K]) => void): () => void;
}

export interface EventSink<Events> {
  emit<K extends keyof Events>(type: K, ...payload: Payload<Events[K]>): void;
}

/** 동기식 이벤트 버스. 등록 순서대로 호출하고, 리스너의 예외는 emit 호출자에게 전달된다. */
export class EventBus<Events> implements EventSource<Events>, EventSink<Events> {
  private listeners: { [K in keyof Events]?: Set<(payload: Events[K]) => void> } = {};

  on<K extends keyof Events>(type: K, listener: (payload: Events[K]) => void): () => void {
    const set = (this.listeners[type] ??= new Set());
    set.add(listener);
    return () => set.delete(listener);
  }

  emit<K extends keyof Events>(type: K, ...payload: Payload<Events[K]>): void {
    const set = this.listeners[type];
    if (!set) return;
    // 복사본을 돌아야 호출 도중 등록된 리스너가 이번 이벤트를 받지 않는다.
    for (const listener of [...set]) {
      if (set.has(listener)) listener(payload[0] as Events[K]);
    }
  }
}

/** UI와 오디오가 받는 게임의 전부. 상태는 읽기만 하고, 변경은 commands로 요청한다. */
export interface GameView {
  state: RaceState;
  readonly courseId: CourseId;
  /** 미니맵과 거리 이름용. 읽기만 한다. */
  course: DeepReadonly<CourseData>;
  events: EventSource<GameEvents>;
  commands: EventSink<GameCommands>;
}

/** 소리 설정. audio가 구현하고 ui가 버튼으로 조작한다. */
export interface AudioControl {
  readonly muted: boolean;
  /** 0..1 */
  readonly volume: number;
  setMuted(muted: boolean): void;
  setVolume(volume: number): void;
}
