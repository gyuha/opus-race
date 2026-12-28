import type { AudioControl, GameView } from '../core/events';
import { carName } from './cars';
import { COLOR_NAMES } from './colors';
import { formatTime, setText } from './format';
import { lang, t } from './i18n';
import { soundButton } from './sound';
import { wreckChoice } from './wreck';

const ordinal = (n: number) => `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`;
const place = (rank: number) => t(`${rank}위`, `${rank}位`, lang === 'en' ? ordinal(rank) : '');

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

export function createPanels(game: GameView, root: HTMLElement, audio: AudioControl) {
  const { state, commands } = game;
  const pause = panel(
    root,
    'pause',
    t('일시정지', '一時停止', 'Paused'),
    `<button type="button" class="primary" data-do="resume">${t('계속', '再開', 'Resume')}</button>
    <button type="button" data-do="restart">${t('다시 시작', 'リスタート', 'Restart')}</button>
    <button type="button" data-do="exit">${t('메뉴로', 'メニューへ', 'Menu')}</button>
    <div class="volume"><label>${t('음량', '音量', 'Volume')} <input type="range" min="0" max="100" step="5"></label></div>`,
  );
  const result = panel(
    root,
    'result',
    t('결과', 'リザルト', 'Results'),
    `<dl class="hero">
      <div><dt>${t('순위', '順位', 'Position')}</dt><dd data-result="rank"></dd></div>
      <div><dt>${t('총 시간', '総合タイム', 'Total time')}</dt><dd data-result="time"></dd></div>
      <div><dt>${t('최고 랩', 'ベストラップ', 'Best lap')}</dt><dd data-result="best"></dd></div>
    </dl>
    <table>
      <thead><tr><th scope="col">${t('순위', '順位', 'Pos')}</th><th scope="col">${t('차', '車', 'Car')}</th><th scope="col">${t('기록', 'タイム', 'Time')}</th><th scope="col">${t('차이', '差', 'Gap')}</th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="my-laps"></p>
    <div class="actions">
      <button type="button" class="primary" data-do="restart">${t('다시 시작', 'リスタート', 'Restart')} <kbd aria-hidden="true">Enter</kbd></button>
      <button type="button" data-do="exit">${t('메뉴로', 'メニューへ', 'Menu')}</button>
    </div>`,
  );

  // 결승을 지나면 큰 순위를 잠깐 보여 준 뒤 결과표가 나온다(시간은 CSS가 정한다).
  result.insertAdjacentHTML('beforeend', `<p class="finish" aria-hidden="true"><span>${t('완주', 'ゴール', 'Finish')}</span><b></b></p>`);
  // 순위 글자가 떠 있는 동안(data-wait)에는 버튼에 초점을 주지 않고 Space·Enter도 받지 않는다(index.ts).
  result.querySelector('.finish')!.addEventListener('animationend', () => {
    delete result.dataset.wait;
    result.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
  });
  const figure = (name: string) => result.querySelector(`[data-result="${name}"]`)!;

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
  const wreck = wreckChoice(game, 'wreck-pause');
  pause.querySelector('.panel-box')!.append(wreck.element);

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
    setText(result.querySelector('.finish b')!, place(me.rank));
    figure('rank').innerHTML = `${place(me.rank)}<small>/${order.length}</small>`;
    setText(figure('time'), me.finishTime === null ? '-:--.--' : formatTime(me.finishTime));
    setText(figure('best'), me.bestLap === null ? '-:--.--' : formatTime(me.bestLap));
    body.innerHTML = order
      .map((car) => {
        const time = car.finishTime === null ? (state.resultsFinal ? t('미완주', 'リタイア', 'DNF') : t('주행 중', '走行中', 'Racing')) : formatTime(car.finishTime);
        const gap = car.finishTime === null || car.rank === 1 ? '—' : `+${(car.finishTime - winner!).toFixed(2)}`;
        const color = COLOR_NAMES[car.color] ?? car.color;
        return `<tr${car === me ? ' class="me"' : ''}><td>${car.rank}</td>
          <td><i style="background:${car.color}" role="img" aria-label="${color}"></i>${carName(car.model)}${car === me ? ` <em>${t('나', '自分', 'You')}</em>` : ''}</td>
          <td>${time}</td><td>${gap}</td></tr>`;
      })
      .join('');
    setText(laps, '');
    laps.innerHTML = me.lapTimes
      .map((time, i) => `<span${time === me.bestLap ? ' class="best"' : ''}>${t(`${i + 1}랩`, `${i + 1}周目`, `Lap ${i + 1}`)} ${formatTime(time)}${time === me.bestLap ? t(' 최고', ' ベスト', ' best') : ''}</span>`)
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
        if (open === result) {
          result.dataset.wait = '';
          fillResult();
        } else open.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
      }
    }
    if (open === result) fillResult();
    if (open === pause) {
      sound.update();
      wreck.update();
      const level = String(Math.round(audio.volume * 100));
      if (volume.value !== level) volume.value = level;
    }
  };
}
