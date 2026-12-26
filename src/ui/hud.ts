import type { AudioControl, GameView } from '../core/events';
import { formatTime, setText } from './format';
import { soundButton } from './sound';
import { createTouch } from './touch';

const NOTICE_SECONDS = 3.5;
const MAP_SIZE = 400;
const MAP_PAD = 26;

const MARKUP = `
  <div class="hud-place plate">
    <p><span class="label">순위</span> <b data-hud="rank"></b><small data-hud="cars"></small></p>
    <p><span class="label">랩</span> <b data-hud="lap"></b><small data-hud="laps"></small></p>
  </div>
  <canvas class="minimap plate" width="${MAP_SIZE}" height="${MAP_SIZE}" role="img" aria-label="코스 지도"></canvas>
  <p class="street"><b data-hud="street-ko"></b><span data-hud="street"></span></p>
  <div class="hud-time plate">
    <p><span class="label">현재 랩</span> <b data-hud="time"></b></p>
    <p><span class="label">최고 랩</span> <b data-hud="best"></b></p>
  </div>
  <div class="hud-tools">
    <button type="button" class="pause-button" aria-label="일시정지"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>
  </div>
  <p class="speed plate"><b data-hud="speed"></b><span>km/h</span></p>
  <div class="notices">
    <p class="wrong-way" role="alert" hidden>역주행! 돌아가세요</p>
    <p class="lap-notice" role="status" hidden></p>
  </div>
`;

export function createHud(game: GameView, root: HTMLElement, audio: AudioControl) {
  const { state, course, courseId, events, commands } = game;
  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.dataset.screen = 'hud';
  hud.hidden = true;
  hud.innerHTML = MARKUP;
  const countdown = document.createElement('p');
  countdown.className = 'countdown';
  countdown.dataset.screen = 'countdown';
  countdown.setAttribute('role', 'status');
  countdown.hidden = true;
  root.append(hud, countdown);

  const find = <T extends Element = HTMLElement>(selector: string) => hud.querySelector<T>(selector)!;
  const value = (name: string) => find(`[data-hud="${name}"]`);
  const street = find('.street');
  // 둘째 줄은 현지 도로표지의 표기다: 시부야는 일본어, 광화문은 로마자.
  value('street').lang = courseId === 'gwanghwamun' ? 'en' : 'ja';
  const wrongWay = find('.wrong-way');
  const notice = find('.lap-notice');
  const tools = find('.hud-tools');
  const sound = soundButton(audio);
  tools.prepend(sound.element);
  const pauseButton = find<HTMLButtonElement>('.pause-button');
  pauseButton.addEventListener('click', () => commands.emit('setPaused', { paused: true }));
  // 누른 뒤 초점이 남으면 Space와 방향키가 주행에 쓰이지 않는다.
  tools.addEventListener('click', () => (document.activeElement as HTMLElement | null)?.blur());
  // 가속을 누른 채 둘째 손가락으로 누르면 브라우저가 click을 만들지 않는다.
  // 터치는 여기서 누르고, preventDefault로 한 손가락일 때의 click은 막아 두 번 눌리지 않게 한다.
  tools.addEventListener('touchend', (event) => {
    // 손가락이 밀려 취소할 수 없게 된 터치는 브라우저에 맡긴다(preventDefault는 콘솔 오류만 남긴다).
    if (!event.cancelable) return;
    const button = (event.target as Element).closest('button');
    const { clientX, clientY } = event.changedTouches[0];
    event.preventDefault();
    // 버튼 밖으로 밀어서 뗀 것은 누른 것이 아니다.
    if (button && button.contains(document.elementFromPoint(clientX, clientY))) button.click();
  });
  const touch = createTouch(commands, hud);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pop = (element: Element, from: string) => {
    if (!reducedMotion.matches) element.animate([{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'ease-out' });
  };

  // 미니맵: 코스는 한 번만 그려 두고 매 프레임 차만 얹는다.
  const xs = course.centerline.map((p) => p.x);
  const zs = course.centerline.map((p) => p.z);
  const minX = Math.min(...xs);
  const minZ = Math.min(...zs);
  const width = Math.max(...xs) - minX;
  const depth = Math.max(...zs) - minZ;
  const scale = (MAP_SIZE - MAP_PAD * 2) / Math.max(width, depth);
  const mapX = (x: number) => (MAP_SIZE - width * scale) / 2 + (x - minX) * scale;
  const mapY = (z: number) => (MAP_SIZE - depth * scale) / 2 + (z - minZ) * scale;
  const track = document.createElement('canvas');
  track.width = track.height = MAP_SIZE;
  const base = track.getContext('2d')!;
  base.lineJoin = 'round';
  base.strokeStyle = '#8b96a8';
  base.lineWidth = 16;
  base.beginPath();
  for (const p of course.centerline) base.lineTo(mapX(p.x), mapY(p.z));
  base.closePath();
  base.stroke();
  const [first, second] = course.centerline;
  base.translate(mapX(first.x), mapY(first.z));
  base.rotate(Math.atan2(second.z - first.z, second.x - first.x));
  base.fillStyle = '#fff';
  base.fillRect(-4, -20, 8, 40);
  const map = find<HTMLCanvasElement>('.minimap').getContext('2d')!;

  function drawMap(): void {
    map.clearRect(0, 0, MAP_SIZE, MAP_SIZE);
    map.drawImage(track, 0, 0);
    // 진회색 차도 어두운 지도 판에 묻히지 않게 흰 테두리를 두른다.
    map.lineWidth = 6;
    for (const car of state.vehicles) {
      if (car.index === state.playerIndex) continue;
      map.beginPath();
      map.arc(mapX(car.position.x), mapY(car.position.z), 13, 0, Math.PI * 2);
      map.fillStyle = car.color;
      map.strokeStyle = '#fff';
      map.fill();
      map.stroke();
    }
    // 내 차는 맨 위에, 진행 방향을 가리키는 큰 화살표로 그린다.
    const me = state.vehicles[state.playerIndex];
    const q = me.orientation;
    const yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
    map.save();
    map.translate(mapX(me.position.x), mapY(me.position.z));
    map.rotate(-yaw);
    map.beginPath();
    map.moveTo(0, -32);
    map.lineTo(22, 22);
    map.lineTo(0, 11);
    map.lineTo(-22, 22);
    map.closePath();
    map.fillStyle = '#ffcb1f';
    map.strokeStyle = '#05070c';
    map.lineWidth = 7;
    map.stroke();
    map.fill();
    map.restore();
  }

  let count = 3;
  let shownCount = '';
  let shownStreet = -1;
  let noticeUntil = 0;
  events.on('countdown', (event) => (count = event.count));
  events.on('phase', ({ phase }) => {
    if (phase !== 'countdown') return;
    noticeUntil = 0;
    shownStreet = -1;
  });
  events.on('lap', ({ vehicle, lap, lapTime }) => {
    // 마지막 랩이 끝나면 결과 화면이 대신한다.
    if (vehicle !== state.playerIndex || lap >= state.totalLaps) return;
    notice.textContent = [`${lap}랩 완료`, formatTime(lapTime), lap === state.totalLaps - 1 && '마지막 랩']
      .filter(Boolean)
      .join(' · ');
    noticeUntil = state.time + NOTICE_SECONDS;
    pop(notice, 'translateY(-12px)');
  });

  return () => {
    const racing = state.phase === 'countdown' || state.phase === 'racing';
    hud.hidden = !racing || state.paused;
    // 출발 신호는 1초 동안 남긴다.
    const signal = state.phase === 'countdown' ? String(count) : state.phase === 'racing' && state.raceTime < 1 ? '출발' : '';
    countdown.hidden = !signal || state.paused;
    if (signal !== shownCount) {
      shownCount = signal;
      countdown.textContent = signal;
      countdown.classList.toggle('go', signal === '출발');
      if (signal) pop(countdown, 'scale(1.5)');
    }
    touch.update(!hud.hidden);
    if (hud.hidden) return;

    sound.update();
    const me = state.vehicles[state.playerIndex];
    setText(value('rank'), String(me.rank));
    setText(value('cars'), `/${state.vehicles.length}`);
    setText(value('lap'), String(Math.min(Math.max(me.lap, 1), state.totalLaps)));
    setText(value('laps'), `/${state.totalLaps}`);
    setText(value('time'), formatTime(state.phase === 'racing' ? state.raceTime - me.lapStart : 0));
    setText(value('best'), me.bestLap === null ? '-:--.--' : formatTime(me.bestLap));
    setText(value('speed'), String(Math.round(Math.abs(me.speed) * 3.6)));

    const s = ((me.progress % course.length) + course.length) % course.length;
    let index = course.streets.findLastIndex((section) => section.s <= s);
    if (index < 0) index = course.streets.length - 1;
    const { name, nameKo } = course.streets[index];
    // 마지막 구간과 첫 구간이 같은 길이면 다시 알리지 않는다.
    if (shownStreet < 0 || course.streets[shownStreet].name !== name) {
      setText(value('street-ko'), nameKo);
      setText(value('street'), name === nameKo ? '' : name);
      // 달리면서도 알아채도록 잠시 크게 두었다가 줄인다.
      if (!reducedMotion.matches) {
        const big = { transform: `scale(${getComputedStyle(street).getPropertyValue('--pop') || 1.4})` };
        street.animate([{ transform: 'none' }, { ...big, offset: 0.1 }, { ...big, offset: 0.8 }, { transform: 'none' }], 2400);
      }
    }
    shownStreet = index;

    wrongWay.hidden = !me.wrongWay;
    notice.hidden = state.time >= noticeUntil || me.wrongWay;
    drawMap();
  };
}
