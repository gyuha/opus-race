import { expect, test, vi } from 'vitest';
import { EventBus, type GameCommands, type GameEvents, type GameView } from './events';

test('해당 종류의 리스너에게만 등록 순서대로 전달한다', () => {
  const bus = new EventBus<GameEvents>();
  const calls: string[] = [];
  bus.on('countdown', ({ count }) => calls.push(`a${count}`));
  bus.on('countdown', ({ count }) => calls.push(`b${count}`));
  bus.on('pause', () => calls.push('pause'));
  bus.emit('countdown', { count: 3 });
  expect(calls).toEqual(['a3', 'b3']);
});

test('내용이 없는 명령은 이름만으로 보낸다', () => {
  const bus = new EventBus<GameCommands>();
  const start = vi.fn();
  bus.on('start', start);
  bus.emit('start');
  expect(start).toHaveBeenCalledTimes(1);
});

test('해제한 리스너는 호출하지 않는다', () => {
  const bus = new EventBus<GameEvents>();
  const listener = vi.fn();
  const off = bus.on('pause', listener);
  off();
  bus.emit('pause', { paused: true });
  expect(listener).not.toHaveBeenCalled();
});

test('전달 도중 해제하면 즉시, 등록하면 다음 이벤트부터 반영된다', () => {
  const bus = new EventBus<GameEvents>();
  const removed = vi.fn();
  const added = vi.fn();
  bus.on('pause', () => {
    offRemoved();
    bus.on('pause', added);
  });
  const offRemoved = bus.on('pause', removed);
  bus.emit('pause', { paused: true });
  expect(removed).not.toHaveBeenCalled();
  expect(added).not.toHaveBeenCalled();
  bus.emit('pause', { paused: false });
  expect(added).toHaveBeenCalledTimes(1);
});

// 실행하지 않는다. @ts-expect-error 줄이 오류가 아니게 되면 typecheck가 실패한다.
export function typeContract(view: GameView, bus: EventBus<GameEvents>): void {
  // @ts-expect-error 없는 이벤트
  bus.emit('explode');
  // @ts-expect-error 내용의 타입이 다름
  bus.emit('countdown', { count: '3' });
  // @ts-expect-error 필요한 내용이 없음
  bus.emit('countdown');
  // @ts-expect-error UI는 상태를 바꿀 수 없음
  view.state.phase = 'racing';
  // @ts-expect-error 중첩된 값도 바꿀 수 없음
  view.state.vehicles[0].position.x = 1;
  // @ts-expect-error 배열도 바꿀 수 없음
  view.state.vehicles.push();
  // @ts-expect-error UI는 게임 이벤트를 보낼 수 없음
  view.events.emit('pause', { paused: true });
}
