import { afterEach, expect, test, vi } from 'vitest';
import type { VehicleSelection } from '../core/race';
import type { VehicleModelId } from '../core/vehicle';
import { Garage } from './garage';

interface Body {
  model: VehicleModelId;
  color: string;
  setColor(color: string): void;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));
afterEach(() => void vi.useRealTimers());

function setup(models: VehicleModelId[]) {
  const cars: VehicleSelection[] = models.map((model) => ({ model, color: '#111111' }));
  const requests: { model: VehicleModelId; finish(): Promise<unknown>; fail(): Promise<unknown> }[] = [];
  const visible = new Set<object>();
  const errors: unknown[] = [];
  const garage = new Garage({
    cars,
    load: (model) =>
      new Promise<Body>((resolve, reject) => {
        requests.push({
          model,
          finish: () => {
            const body: Body = { model, color: '', setColor: (color) => void (body.color = color) };
            resolve(body);
            return flush();
          },
          fail: () => {
            reject(new Error(model));
            return flush();
          },
        });
      }),
    show: (body) => visible.add(body),
    hide: (body) => visible.delete(body),
    fail: (error) => errors.push(error),
  });
  garage.refresh();
  const shown = () => garage.shown.map((entry) => entry?.model);
  return { cars, garage, requests, visible, errors, shown };
}

test('필요한 차만 번호 순서로 한 대씩 읽는다', async () => {
  const { garage, requests, visible, shown } = setup(['kona', 'creta', 'kona']);
  let settled = false;
  let first = false;
  void garage.whenReady(1).then(() => (first = true));
  void garage.whenReady().then(() => (settled = true));
  for (let i = 0; i < 3; i++) {
    expect(settled).toBe(false);
    expect(requests).toHaveLength(i + 1);
    await requests[i].finish();
    expect(first).toBe(true);
  }
  expect(settled).toBe(true);
  expect(requests.map((r) => r.model)).toEqual(['kona', 'creta', 'kona']);
  expect(shown()).toEqual(['kona', 'creta', 'kona']);
  expect(visible.size).toBe(3);
});

test('차종을 바꾸면 읽을 때까지 앞의 차를 두고, 빠르게 여러 번 바꿔도 마지막 선택이 보인다', async () => {
  const { cars, garage, requests, visible, shown } = setup(['kona']);
  await requests[0].finish();
  for (const model of ['creta', 'elantran', 'ioniq5n'] as const) {
    cars[0] = { model, color: '#222222' };
    garage.refresh();
    expect(shown()).toEqual(['kona']);
    expect(garage.ready).toBe(false);
  }
  await requests[1].finish(); // creta는 이제 필요 없다
  expect(shown()).toEqual(['kona']);
  await requests[2].finish();
  expect(requests.map((r) => r.model)).toEqual(['kona', 'creta', 'ioniq5n']);
  expect(shown()).toEqual(['ioniq5n']);
  expect(garage.shown[0]!.body.color).toBe('#222222');
  expect(garage.ready).toBe(true);
  expect(visible.size).toBe(1);

  // 이미 읽은 차종은 바로 바뀐다.
  cars[0] = { model: 'creta', color: '#333333' };
  garage.refresh();
  expect(shown()).toEqual(['creta']);
  expect(garage.shown[0]!.body.color).toBe('#333333');
});

test('필요한 차의 요청이 잠깐 끊기면 잠시 뒤 다시 읽어 준비를 마친다', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] });
  const { garage, requests, errors } = setup(['kona', 'creta']);
  await requests[0].finish();
  for (const i of [1, 2]) {
    await requests[i].fail();
    garage.refresh(); // 기다리는 동안 겹쳐 읽지 않는다
    expect(requests).toHaveLength(i + 1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(requests.map((r) => r.model)).toEqual(['kona', 'creta', 'creta', 'creta'].slice(0, i + 2));
  }
  expect(garage.ready).toBe(false);
  await requests[3].finish();
  expect(garage.ready).toBe(true);
  expect(errors).toEqual([]);
});

test('못 읽은 차가 이제 필요 없으면 넘어가고, 필요하면 세 번 읽어 본 뒤 알린다', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] });
  const { cars, garage, requests, errors } = setup(['kona']);
  await requests[0].finish();
  const pick = (model: VehicleModelId) => {
    cars[0] = { model, color: '#111111' };
    garage.refresh();
  };
  pick('creta');
  pick('kona');
  await requests[1].fail();
  expect(errors).toEqual([]);
  pick('creta');
  for (const i of [2, 3, 4]) {
    expect(errors).toEqual([]);
    expect(requests[i].model).toBe('creta');
    await requests[i].fail();
    await vi.advanceTimersByTimeAsync(1000);
  }
  expect(errors).toHaveLength(1);
  expect(requests).toHaveLength(5);
  expect(garage.shown[0]!.model).toBe('kona');
});
