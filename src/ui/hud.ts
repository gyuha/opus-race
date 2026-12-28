import { yawFromQuat } from '../core/conventions';
import type { AudioControl, GameView } from '../core/events';
import { findCorners, nextCorner } from './corners';
import { formatTime, setText } from './format';
import { t } from './i18n';
import { soundButton } from './sound';
import { createTouch } from './touch';
import { WRECK_ICON } from './wreck';

const NOTICE_SECONDS = 3.5;
const MAP_SIZE = 400;
const MAP_PAD = 26;
const STREET_SECONDS = 4;
/** 이보다 약한 충돌은 표시하지 않고(m/s), 이 시간(초) 안의 다음 충돌은 훨씬 세지 않으면 넘긴다. */
const HIT_MIN = 3;
const HIT_GAP = 0.7;
/** 가속 중 거의 멈춘 상태가 이만큼(초) 이어지면 복귀를 알린다. */
const STUCK_SECONDS = 1.5;
const CORNER_WORDS = t(['완만', '커브', '급커브'], ['緩い', 'カーブ', '急カーブ'], ['Easy', 'Turn', 'Sharp']);
const GO = t('출발', 'スタート', 'GO');
/** 거리 이름의 일본어·영어 표기. 열쇠는 course.json의 name이고, 한국어는 nameKo를 쓴다. */
const STREETS: Record<string, [ja: string, en: string]> = {
  '青山通り': ['青山通り', 'Aoyama-dori'],
  '宮益坂': ['宮益坂', 'Miyamasu-zaka'],
  '旧大山街道': ['旧大山街道', 'Old Oyama Kaido'],
  '神宮通り': ['神宮通り', 'Jingu-dori'],
  '明治通り': ['明治通り', 'Meiji-dori'],
  '表参道': ['表参道', 'Omotesando'],
  'Sejong-daero': ['世宗大路', 'Sejong-daero'],
  'Yulgok-ro': ['栗谷路', 'Yulgok-ro'],
  'Ujeongguk-ro': ['郵征局路', 'Ujeongguk-ro'],
  'Namdaemun-ro': ['南大門路', 'Namdaemun-ro'],
  'Eulji-ro': ['乙支路', 'Eulji-ro'],
  'Sogong-ro': ['小公路', 'Sogong-ro'],
};

const MARKUP = `
  <div class="hit" aria-hidden="true"></div>
  <div class="hud-place plate">
    <p><span class="label">${t('순위', '順位', 'Pos')}</span> <b data-hud="rank"></b><small data-hud="cars"></small></p>
    <p><span class="label">${t('랩', '周回', 'Lap')}</span> <b data-hud="lap"></b><small data-hud="laps"></small></p>
  </div>
  <canvas class="minimap plate" width="${MAP_SIZE}" height="${MAP_SIZE}" role="img" aria-label="${t('코스 지도', 'コースマップ', 'Course map')}"></canvas>
  <p class="street"><b data-hud="street-ko"></b><span data-hud="street"></span></p>
  <div class="hud-time plate">
    <p><span class="label">${t('현재 랩', '現在', 'Current')}</span> <b data-hud="time"></b></p>
    <p><span class="label">${t('최고 랩', 'ベスト', 'Best')}</span> <b data-hud="best"></b></p>
  </div>
  <div class="hud-tools">
    <button type="button" class="pause-button" aria-label="${t('일시정지', '一時停止', 'Pause')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>
  </div>
  <p class="speed plate"><b data-hud="speed"></b><span>km/h</span></p>
  <div class="notices">
    <div class="wreck plate" hidden>
      <b role="alert">${WRECK_ICON}${t('리타이어', 'リタイア', 'Wrecked')}</b>
      <p>${t('복귀까지', '復帰まで', 'Back in')} <span data-hud="wreck"></span>${t('초', '秒', 's')}</p>
      <i class="wreck-bar" aria-hidden="true"></i>
      <small>${t('코너 전에 속도를 줄이세요', 'コーナーの手前で減速しよう', 'Slow down before corners')}</small>
    </div>
    <p class="corner plate" role="img" hidden><svg viewBox="0 0 44 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5"></svg><b data-hud="corner"></b><small data-hud="corner-distance"></small></p>
    <p class="respawn-hint plate" role="status" hidden><kbd>R</kbd> ${t('복귀', '復帰', 'Reset')}</p>
    <p class="wrong-way" role="alert" hidden>${t('역주행! 돌아가세요', '逆走！引き返してください', 'Wrong way! Turn around')}</p>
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
  base.lineWidth = 22;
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
    // 내 차는 진행 방향을 가리키는 큰 화살표다.
    const me = state.vehicles[state.playerIndex];
    const q = me.orientation;
    const yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
    const arrow = () => {
      map.save();
      map.translate(mapX(me.position.x), mapY(me.position.z));
      map.rotate(-yaw);
      map.beginPath();
      map.moveTo(0, -32);
      map.lineTo(22, 22);
      map.lineTo(0, 11);
      map.lineTo(-22, 22);
      map.closePath();
    };
    arrow();
    map.fillStyle = '#ffcb1f';
    map.strokeStyle = '#05070c';
    map.lineWidth = 7;
    map.stroke();
    map.fill();
    map.restore();
    // 상대 점은 화살표에 가리지 않게 위에 그린다. 진회색 차도 어두운 지도 판에 묻히지 않게 흰 테두리를 두른다.
    map.lineWidth = 6;
    for (const car of state.vehicles) {
      if (car.index === state.playerIndex) continue;
      map.globalAlpha = car.wreckTime > 0 ? 0.3 : 1;
      map.beginPath();
      map.arc(mapX(car.position.x), mapY(car.position.z), 10, 0, Math.PI * 2);
      map.fillStyle = car.color;
      map.strokeStyle = '#fff';
      map.fill();
      map.stroke();
    }
    map.globalAlpha = 1;
    // 점에 묻혀도 내 위치를 잃지 않게 화살표 테두리만 다시 그린다.
    arrow();
    map.strokeStyle = '#ffcb1f';
    map.lineWidth = 4;
    map.stroke();
    map.restore();
  }

  const corners = findCorners(course);
  const corner = find('.corner');
  const arrows = find<SVGSVGElement>('.corner svg');
  /** 한 번 띄운 코너는 감속해도 지날 때까지 남긴다. */
  let warned = -1;

  function showCorner(s: number, speed: number, hidden: boolean): void {
    const { index, distance } = nextCorner(corners, s, course.length);
    // 3.5초 앞에서 알린다.
    const show = !hidden && (index === warned || distance <= Math.min(Math.max(speed * 3.5, 60), 260));
    corner.hidden = !show;
    if (!show) return;
    if (index !== warned) {
      warned = index;
      const { turn, level } = corners[index];
      // 화살표 수가 급한 정도다. 왼쪽은 좌우를 뒤집는다.
      const paths = Array.from({ length: level }, (_, i) => `<path d="M${(3 - level) * 6 + i * 12 + 4} 3l10 9-10 9"/>`).join('');
      arrows.innerHTML = turn === 'left' ? `<g transform="matrix(-1 0 0 1 44 0)">${paths}</g>` : paths;
      setText(value('corner'), CORNER_WORDS[level - 1]);
      corner.setAttribute('aria-label', `${turn === 'left' ? t('왼쪽', '左', 'Left') : t('오른쪽', '右', 'Right')} ${CORNER_WORDS[level - 1]}`);
    }
    setText(value('corner-distance'), distance >= 10 ? `${Math.round(distance / 10) * 10}m` : '');
  }

  const hit = find('.hit');
  let hitAt = -Infinity;
  let hitStrength = 0;
  events.on('collision', ({ vehicle, other, impactSpeed, position }) => {
    if ((vehicle !== state.playerIndex && other !== state.playerIndex) || impactSpeed < HIT_MIN) return;
    // 리타이어 중에는 리타이어 표시만 둔다.
    if (state.vehicles[state.playerIndex].wreckTime > 0) return;
    const strength = Math.min(0.35 + (impactSpeed - HIT_MIN) / 15, 1);
    if (state.time - hitAt < HIT_GAP && strength < hitStrength * 1.5) return;
    hitAt = state.time;
    hitStrength = strength;
    if (reducedMotion.matches || hud.hidden) return;
    // 부딪힌 곳이 차의 앞뒤인지 좌우인지 차 크기 비율로 가린다. 앞은 화면 위, 뒤는 아래다.
    const me = state.vehicles[state.playerIndex];
    const yaw = yawFromQuat(me.orientation);
    const dx = position.x - me.position.x;
    const dz = position.z - me.position.z;
    const ahead = (-dx * Math.sin(yaw) - dz * Math.cos(yaw)) / 2.3;
    const right = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    hit.dataset.side = Math.abs(ahead) > Math.abs(right) ? (ahead > 0 ? 'top' : 'bottom') : right > 0 ? 'right' : 'left';
    hit.animate([{ opacity: 0 }, { opacity: strength, offset: 0.15 }, { opacity: 0 }], 420);
    const shake = 3 + 7 * strength;
    for (const plate of hud.querySelectorAll('.plate')) {
      plate.animate(
        [0, 1, -0.7, 0.4, 0].map((k) => ({ translate: `${k * shake}px ${k * shake * 0.4}px` })),
        260,
      );
    }
  });

  let stuckSince: number | null = null;
  const respawnHint = find('.respawn-hint');
  const respawnButton = find('[data-touch="respawn"]');
  events.on('respawn', ({ vehicle }) => {
    if (vehicle === state.playerIndex) stuckSince = null;
  });

  const wreck = find('.wreck');
  const wreckBar = find('.wreck-bar');
  let wreckDuration = 1;
  events.on('wreck', ({ vehicle, duration }) => {
    if (vehicle !== state.playerIndex) return;
    wreckDuration = duration;
    // 사고를 낸 충돌은 wreck보다 먼저 와서 이미 번쩍임과 흔들림을 시작했다.
    for (const animation of hud.getAnimations({ subtree: true })) animation.cancel();
  });

  let shownRank = 0;
  let streetUntil = 0;
  let count = 3;
  let shownCount = '';
  let shownStreet = -1;
  let noticeUntil = 0;
  events.on('countdown', (event) => (count = event.count));
  events.on('phase', ({ phase }) => {
    if (phase !== 'countdown') return;
    noticeUntil = 0;
    shownStreet = -1;
    shownRank = 0;
    warned = -1;
    stuckSince = null;
    hitAt = -Infinity;
  });
  events.on('lap', ({ vehicle, lap, lapTime }) => {
    // 마지막 랩이 끝나면 결과 화면이 대신한다.
    if (vehicle !== state.playerIndex || lap >= state.totalLaps) return;
    notice.textContent = [t(`${lap}랩 완료`, `${lap}周目完了`, `Lap ${lap} complete`), formatTime(lapTime), lap === state.totalLaps - 1 && t('마지막 랩', '最終ラップ', 'Final lap')]
      .filter(Boolean)
      .join(' · ');
    noticeUntil = state.time + NOTICE_SECONDS;
    pop(notice, 'translateY(-12px)');
  });

  return () => {
    const racing = state.phase === 'countdown' || state.phase === 'racing';
    hud.hidden = !racing || state.paused;
    // 출발 신호는 1초 동안 남긴다.
    const signal = state.phase === 'countdown' ? String(count) : state.phase === 'racing' && state.raceTime < 1 ? GO : '';
    countdown.hidden = !signal || state.paused;
    if (signal !== shownCount) {
      shownCount = signal;
      countdown.textContent = signal;
      countdown.classList.toggle('go', signal === GO);
      if (signal) pop(countdown, 'scale(1.5)');
    }
    touch.update(!hud.hidden);
    // 화면의 채도는 일시정지 중에도 낮춘 채로 두고, 되살아나거나 경기를 벗어나면 푼다.
    const player = state.vehicles[state.playerIndex];
    const wrecked = state.phase === 'racing' && player.finishTime === null && player.wreckTime > 0;
    document.body.classList.toggle('wrecked', wrecked);
    if (hud.hidden) return;

    sound.update();
    const me = state.vehicles[state.playerIndex];
    setText(value('rank'), String(me.rank));
    // 추월하거나 당하면 순위 숫자가 튄다. 초록은 올라감, 빨강은 내려감.
    if (state.phase === 'racing' && shownRank && me.rank !== shownRank && !reducedMotion.matches) {
      const color = me.rank < shownRank ? '#4be38a' : '#ff5a4f';
      value('rank').animate([{ transform: 'none' }, { transform: 'scale(1.7)', color, offset: 0.25 }, { transform: 'scale(1.25)', color, offset: 0.7 }, { transform: 'none' }], 700);
    }
    shownRank = me.rank;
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
      const title = t(nameKo, STREETS[name]?.[0] ?? name, STREETS[name]?.[1] ?? name);
      setText(value('street-ko'), title);
      setText(value('street'), name === title ? '' : name);
      streetUntil = state.time + STREET_SECONDS;
    }
    shownStreet = index;
    // 구간에 들어설 때 몇 초만 보인다.
    street.classList.toggle('show', state.time < streetUntil);

    const racingNow = state.phase === 'racing' && me.finishTime === null;
    if (wreck.hidden === wrecked) {
      wreck.hidden = !wrecked;
      if (wrecked) pop(wreck, 'scale(1.3)');
    }
    if (wrecked) {
      setText(value('wreck'), String(Math.ceil(me.wreckTime)));
      wreckBar.style.transform = `scaleX(${Math.min(me.wreckTime / wreckDuration, 1)})`;
    }
    showCorner(s, me.speed, !racingNow || me.wrongWay || wrecked);
    if (!racingNow || wrecked || Math.abs(me.speed) >= 3) stuckSince = null;
    else if (me.throttle > 0.5 && Math.abs(me.speed) < 1.5) stuckSince ??= state.time;
    // 알리기 전에 가속을 놓으면 다시 잰다. 알린 뒤에는 움직일 때까지 둔다.
    else if (stuckSince !== null && state.time - stuckSince < STUCK_SECONDS) stuckSince = null;
    const stuck = stuckSince !== null && state.time - stuckSince >= STUCK_SECONDS;
    respawnHint.hidden = !stuck;
    respawnButton.classList.toggle('hint', stuck);

    wrongWay.hidden = !me.wrongWay || wrecked;
    notice.hidden = state.time >= noticeUntil || me.wrongWay;
    drawMap();
  };
}
