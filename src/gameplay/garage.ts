import type { VehicleSelection } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';

interface Body {
  setColor(color: string): void;
}

export interface GarageOptions<T extends Body> {
  /** 차 번호 순서로 지금 있어야 하는 차종과 색. */
  cars: readonly VehicleSelection[];
  /** 지금 필요한 차를 다 읽은 뒤 미리 읽어 둘 차종. */
  spare(): readonly VehicleModelId[];
  /** 바로 그릴 수 있는 새 차 한 대. 같은 차종이 여러 대 필요하면 여러 번 부른다. */
  load(model: VehicleModelId): Promise<T>;
  show(body: T): void;
  hide(body: T): void;
  /** 지금 필요한 차를 읽지 못했다. */
  fail(error: unknown): void;
}

/**
 * 필요한 차만 한 대씩 읽어 차 번호에 배정한다. 필요한 차가 준비될 때까지는 그 번호의 앞 차를 그대로 둔다.
 * 읽기가 끝날 때마다 지금 고른 구성을 다시 보므로, 도중에 몇 번을 바꿔도 마지막 구성으로 맞춰진다.
 */
export class Garage<T extends Body> {
  /** 차 번호마다 지금 보이는 차. 아직 읽지 못했으면 비어 있다. */
  readonly shown: ({ model: VehicleModelId; body: T } | undefined)[] = [];
  private readonly options: GarageOptions<T>;
  private readonly idle: { model: VehicleModelId; body: T }[] = [];
  /** 미리 읽다가 실패한 차종. 실제로 필요해지면 다시 읽는다. */
  private readonly broken = new Set<VehicleModelId>();
  private loading = false;
  private waiting: { count: number; resolve(): void }[] = [];

  constructor(options: GarageOptions<T>) {
    this.options = options;
  }

  /** 모든 번호에 고른 차종이 있다. */
  get ready(): boolean {
    return this.has(this.options.cars.length);
  }

  /** 앞 번호 count대가 준비되면 끝난다. 정하지 않으면 모두 기다린다. */
  whenReady(count = this.options.cars.length): Promise<void> {
    return this.has(count) ? Promise.resolve() : new Promise((resolve) => this.waiting.push({ count, resolve }));
  }

  private has(count: number): boolean {
    return this.options.cars.slice(0, count).every((car, i) => this.shown[i]?.model === car.model);
  }

  /** 구성이나 spare가 바뀌었을 때 부른다. */
  refresh(): void {
    const { cars, show, hide } = this.options;
    cars.forEach(({ model, color }, i) => {
      const old = this.shown[i];
      if (old?.model !== model) {
        const found = this.idle.findIndex((spare) => spare.model === model);
        if (found < 0) return;
        const [next] = this.idle.splice(found, 1);
        if (old) {
          hide(old.body);
          this.idle.push(old);
        }
        this.shown[i] = next;
        show(next.body);
      }
      this.shown[i]!.body.setColor(color);
    });
    this.waiting = this.waiting.filter(({ count, resolve }) => {
      if (!this.has(count)) return true;
      resolve();
      return false;
    });
    void this.loadNext();
  }

  private missing(): VehicleModelId | undefined {
    return this.options.cars.find((car, i) => this.shown[i]?.model !== car.model)?.model;
  }

  private async loadNext(): Promise<void> {
    if (this.loading) return;
    const have = (model: VehicleModelId) => [...this.shown, ...this.idle].some((entry) => entry?.model === model);
    const model = this.missing() ?? this.options.spare().find((id) => !have(id) && !this.broken.has(id));
    if (!model) return;
    this.loading = true;
    try {
      this.idle.push({ model, body: await this.options.load(model) });
    } catch (error) {
      this.broken.add(model);
      if (this.options.cars.some((car, i) => car.model === model && this.shown[i]?.model !== model)) {
        this.options.fail(error);
        return;
      }
    } finally {
      this.loading = false;
    }
    this.refresh();
  }
}
