import type { AudioControl, GameView } from '../core/events';
import type { VehicleModelId, VehicleSpec } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import '../styles/menu.css';
import { PLAYER_COLORS } from './colors';
import { soundButton } from './sound';

const drive = ({ frontDriveRatio }: VehicleSpec) =>
  frontDriveRatio === 1 ? '전륜구동' : frontDriveRatio === 0 ? '후륜구동' : '4륜구동';

const MARKUP = `
  <header class="menu-head">
    <h1>OPUS RACE</h1>
    <div class="route">
      <p class="route-name">시부야·하라주쿠 순환</p>
      <p class="route-info">실제 도로 <b data-km></b>km · <b data-laps></b>랩</p>
    </div>
  </header>
  <div class="menu-body">
    <fieldset class="models">
      <legend class="sr-only">차종</legend>
      ${Object.values(VEHICLE_SPECS)
        .map((spec) => `<label><input type="radio" name="model" value="${spec.id}"><span>${spec.displayName}</span></label>`)
        .join('')}
    </fieldset>
    <dl class="specs">
      <div><dt>출력</dt><dd data-spec="power"></dd></div>
      <div><dt>구동</dt><dd data-spec="drive"></dd></div>
      <div><dt>중량(운전자 포함)</dt><dd data-spec="mass"></dd></div>
      <div><dt>게임 최고 속도</dt><dd data-spec="speed"></dd></div>
    </dl>
    <fieldset class="colors">
      <legend class="sr-only">차 색</legend>
      ${PLAYER_COLORS.map(
        ([color, name]) =>
          `<label title="${name}"><input type="radio" name="color" value="${color}" aria-label="${name}"><span style="background:${color}"></span></label>`,
      ).join('')}
    </fieldset>
    <button type="button" class="start">레이스 시작 <kbd aria-hidden="true">Enter</kbd></button>
    <div class="menu-foot">
      <button type="button" data-open="controls">조작법</button>
      <button type="button" data-open="credits">출처</button>
      <p class="credit-line">3D 도시 모델(Project PLATEAU, 일본 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 일본 국토지리원 표고 타일을 가공하여 제작</p>
    </div>
  </div>
  <dialog data-dialog="controls" aria-labelledby="controls-title">
    <h2 id="controls-title">조작법</h2>
    <dl class="keys">
      <div><dt>W / ↑</dt><dd>가속</dd></div>
      <div><dt>S / ↓</dt><dd>제동 · 후진</dd></div>
      <div><dt>A D / ← →</dt><dd>조향</dd></div>
      <div><dt>Space</dt><dd>핸드브레이크</dd></div>
      <div><dt>R</dt><dd>코스로 복귀</dd></div>
      <div><dt>P / Esc</dt><dd>일시정지</dd></div>
      <div><dt>M</dt><dd>소리 끄기·켜기</dd></div>
    </dl>
    <p>게임패드(주행 전용): 왼쪽 스틱·십자키 좌우로 조향, RT 가속, LT 제동, A 핸드브레이크</p>
    <p>터치 기기에서는 화면 버튼으로 운전합니다.</p>
    <form method="dialog"><button>닫기</button></form>
  </dialog>
  <dialog data-dialog="credits" aria-labelledby="credits-title">
    <!-- 첫 초점이 외부 링크면 Enter에 새 탭이 열린다. -->
    <h2 id="credits-title" tabindex="-1" autofocus>출처</h2>
    <p>아래 공개 자료를 게임용으로 가공했습니다. 원본 그대로가 아니며, 제공 기관이 이 결과물을 보증하지 않습니다.</p>
    <ul>
      <li>3D 도시 모델 Project PLATEAU 시부야구·미나토구(2025년도), 일본 국토교통성 — <a href="https://www.mlit.go.jp/plateau/site-policy/" target="_blank" rel="noreferrer">PLATEAU 사이트 정책</a>(CC BY 4.0 호환)</li>
      <li>도로·횡단보도·건물 이름·나무 © OpenStreetMap contributors — <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">ODbL 1.0</a></li>
      <li>기반지도정보 수치표고모델 DEM5A·지오이드고, 일본 국토지리원 — <a href="https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html" target="_blank" rel="noreferrer">콘텐츠 이용규약</a></li>
      <li>노면·벽 텍스처: ambientCG(CC0 1.0)</li>
      <li>사람 모델: Blender Human Base Meshes를 가공(CC0 1.0)</li>
      <li>글꼴: 간판은 Google Fonts, 제목은 Bebas Neue(SIL OFL 1.1)</li>
      <li>간판·광고의 상호와 제품은 가상이며, 일부 그림은 AI 생성 이미지입니다.</li>
    </ul>
    <form method="dialog"><button>닫기</button></form>
  </dialog>
`;

export function createMenu({ state, course, commands }: GameView, root: HTMLElement, audio: AudioControl): () => void {
  const menu = document.createElement('main');
  menu.className = 'menu';
  menu.dataset.screen = 'menu';
  menu.hidden = true;
  menu.innerHTML = MARKUP;
  root.append(menu);
  const sound = soundButton(audio);
  menu.querySelector('.credit-line')!.before(sound.element);
  menu.querySelector('[data-km]')!.textContent = (course.length / 1000).toFixed(2);

  const find = <T extends HTMLElement = HTMLElement>(selector: string) => menu.querySelector<T>(selector)!;
  const start = find<HTMLButtonElement>('.start');
  const radio = (name: string, value: string) => menu.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  const ready = () => state.phase === 'menu' && state.loadProgress === 1 && state.loadError === null;
  /** phase가 바로 바뀌므로 다음 호출은 ready에서 걸러진다. */
  const go = () => {
    if (ready()) commands.emit('start');
  };

  menu.addEventListener('change', (event) => {
    const { name, value } = event.target as HTMLInputElement;
    commands.emit('selectVehicle', {
      ...state.selection,
      ...(name === 'model' ? { model: value as VehicleModelId } : { color: value }),
    });
  });
  start.addEventListener('click', go);
  for (const button of menu.querySelectorAll<HTMLButtonElement>('[data-open]')) {
    button.addEventListener('click', () => find<HTMLDialogElement>(`[data-dialog="${button.dataset.open}"]`).showModal());
  }
  addEventListener('keydown', (event) => {
    if (event.code !== 'Enter' && event.code !== 'NumpadEnter') return;
    if (!ready() || menu.querySelector('dialog[open]')) return;
    // 조작법·출처·소리 버튼은 Enter로 눌릴 수 있어야 한다.
    if (event.target instanceof Element && event.target.closest('[data-open], .sound')) return;
    // 초점이 있는 버튼의 click이 겹쳐 start가 두 번 나가지 않게 한다.
    event.preventDefault();
    if (!event.repeat) go();
  });

  let shown = '';
  return () => {
    const visible = ready();
    if (menu.hidden === visible) {
      menu.hidden = !visible;
      if (visible) start.focus({ preventScroll: true });
    }
    if (!visible) return;
    sound.update();
    const { model, color } = state.selection;
    const key = `${model} ${color} ${state.totalLaps}`;
    if (key === shown) return;
    shown = key;
    const spec = VEHICLE_SPECS[model];
    radio('model', model)!.checked = true;
    for (const input of menu.querySelectorAll<HTMLInputElement>('input[name="color"]')) input.checked = input.value === color;
    find('[data-laps]').textContent = String(state.totalLaps);
    find('[data-spec="power"]').textContent = `${spec.maxPower / 1000}kW`;
    find('[data-spec="drive"]').textContent = drive(spec);
    find('[data-spec="mass"]').textContent = `${spec.mass.toLocaleString('ko-KR')}kg`;
    find('[data-spec="speed"]').textContent = `${Math.round(spec.maxSpeed * 3.6)}km/h`;
  };
}
