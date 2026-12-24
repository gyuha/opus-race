import type { AudioControl, GameView } from '../core/events';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { COLOR_NAMES } from './colors';
import { formatTime, setText } from './format';
import { soundButton } from './sound';

function panel(root: HTMLElement, screen: string, title: string, body: string): HTMLElement {
  const element = document.createElement('div');
  element.className = `panel ${screen}`;
  element.dataset.screen = screen;
  element.hidden = true;
  element.innerHTML = `<div class="panel-box" role="dialog" aria-modal="true" aria-labelledby="${screen}-title">
    <h2 id="${screen}-title">${title}</h2>${body}</div>`;
  root.append(element);
  return element;
}

export function createPanels({ state, commands }: GameView, root: HTMLElement, audio: AudioControl) {
  const pause = panel(
    root,
    'pause',
    '일시정지',
    `<button type="button" class="primary" data-do="resume">계속</button>
    <button type="button" data-do="restart">다시 시작</button>
    <button type="button" data-do="exit">메뉴로</button>
    <div class="volume"><label>음량 <input type="range" min="0" max="100" step="5"></label></div>`,
  );
  const result = panel(
    root,
    'result',
    '결과',
    `<table>
      <thead><tr><th scope="col">순위</th><th scope="col">차</th><th scope="col">기록</th><th scope="col">차이</th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="my-laps"></p>
    <div class="actions">
      <button type="button" class="primary" data-do="restart">다시 시작 <kbd aria-hidden="true">Enter</kbd></button>
      <button type="button" data-do="exit">메뉴로</button>
    </div>`,
  );

  for (const element of [pause, result]) {
    element.addEventListener('click', (event) => {
      const action = (event.target as Element).closest<HTMLElement>('[data-do]')?.dataset.do;
      if (action === 'resume') commands.emit('setPaused', { paused: false });
      if (action === 'restart') commands.emit('restart');
      if (action === 'exit') commands.emit('exitToMenu');
    });
  }
  const sound = soundButton(audio);
  const volume = pause.querySelector<HTMLInputElement>('input')!;
  volume.addEventListener('input', () => audio.setVolume(volume.valueAsNumber / 100));
  pause.querySelector('.volume')!.append(sound.element);

  const body = result.querySelector('tbody')!;
  const laps = result.querySelector('.my-laps')!;
  let shown = '';

  function fillResult(): void {
    const order = [...state.vehicles].sort((a, b) => a.rank - b.rank);
    const me = state.vehicles[state.playerIndex];
    const key = JSON.stringify([state.resultsFinal, order.map((car) => [car.index, car.finishTime])]);
    if (key === shown) return;
    shown = key;
    const winner = order[0].finishTime;
    body.innerHTML = order
      .map((car) => {
        const time = car.finishTime === null ? (state.resultsFinal ? '미완주' : '주행 중') : formatTime(car.finishTime);
        const gap = car.finishTime === null || car.rank === 1 ? '—' : `+${(car.finishTime - winner!).toFixed(2)}`;
        const color = COLOR_NAMES[car.color] ?? car.color;
        return `<tr${car === me ? ' class="me"' : ''}><td>${car.rank}</td>
          <td><i style="background:${car.color}" role="img" aria-label="${color}"></i>${VEHICLE_SPECS[car.model].displayName}${car === me ? ' <em>나</em>' : ''}</td>
          <td>${time}</td><td>${gap}</td></tr>`;
      })
      .join('');
    setText(laps, '');
    laps.innerHTML = me.lapTimes
      .map((time, i) => `<span${time === me.bestLap ? ' class="best"' : ''}>${i + 1}랩 ${formatTime(time)}${time === me.bestLap ? ' 최고' : ''}</span>`)
      .join('');
  }

  let open: HTMLElement | null = null;
  return () => {
    const next = state.paused ? pause : state.phase === 'finished' ? result : null;
    if (next !== open) {
      if (open) open.hidden = true;
      open = next;
      shown = '';
      if (open) {
        open.hidden = false;
        if (open === result) fillResult();
        open.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
      }
    }
    if (open === result) fillResult();
    if (open === pause) {
      sound.update();
      const level = String(Math.round(audio.volume * 100));
      if (volume.value !== level) volume.value = level;
    }
  };
}
