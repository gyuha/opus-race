import type { CourseId } from '../core/course';
import type { AudioControl, GameView } from '../core/events';
import type { VehicleModelId, VehicleSpec } from '../core/vehicle';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import '../styles/menu.css';
import { carName } from './cars';
import { PLAYER_COLORS } from './colors';
import { setText } from './format';
import { t } from './i18n';
import { soundButton } from './sound';
import { stillUrl } from './stills';
import { wreckChoice } from './wreck';

const drive = ({ frontDriveRatio }: VehicleSpec) =>
  frontDriveRatio === 1 ? t('전륜구동', '前輪駆動', 'FWD') : frontDriveRatio === 0 ? t('후륜구동', '後輪駆動', 'RWD') : t('4륜구동', '四輪駆動', 'AWD');

const POWER = { electric: t('전기', '電気', 'EV'), combustion: t('엔진', 'エンジン', 'Engine') };
const power = (spec: VehicleSpec) => `${spec.maxPower / 1000}kW`;

/** 고르는 화면의 순서. 윗줄 셋은 짧은 이름, 아랫줄 둘은 긴 이름이 들어간다(menu.css). */
const ORDER: Record<VehicleModelId, number> = { creta: 0, elantran: 1, ioniq6: 2, ioniq5n: 3, kona: 4 };

/** 차량 모델의 원본(public/models/ATTRIBUTION.md): 게임 이름, 원본 제목, Sketchfab 주소, 라이선스. */
type Car = [id: VehicleModelId, title: string, slug: string, license: string];
const DDIAZ_CARS: Car[] = [
  ['creta', '2020 Hyundai ix25 - 2022 Hyundai Creta', '2020-hyundai-ix25-2022-hyundai-creta-fa88bbdbe0df406b8eab167b9591d2f2', 'by-nc'],
  ['elantran', '2024 Hyundai Elantra N', '2024-hyundai-elantra-n-4ba1b1b0eb844e318cc708ada1f2f51f', 'by-nc-sa'],
  ['ioniq5n', '2024 Hyundai Ioniq 5 N NPX1 Concept', '2024-hyundai-ioniq-5-n-npx1-concept-357dc384d32342dea4be8f2511b969b3', 'by-nc-sa'],
  ['kona', '2024 Hyundai Kona Electric', '2024-hyundai-kona-electric-897f9ee7eeda4b989f030988e237ae9a', 'by-nc-sa'],
];
const TONIEL_CARS: Car[] = [['ioniq6', '2023 Hyundai Ioiq 6', '2023-hyundai-ioiq-6-5ae73f32c4fb4e1cb291944a1ea007ed', 'by']];
const external = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noreferrer">${text}</a>`;
const carList = (cars: Car[]) =>
  cars
    .map(
      ([id, title, slug, license]) =>
        `<li>${carName(id)}: ${external(`https://sketchfab.com/3d-models/${slug}`, title)} — ${external(`http://creativecommons.org/licenses/${license}/4.0/`, `CC ${license.toUpperCase()} 4.0`)}</li>`,
    )
    .join('');

/** 코스마다 다른 출처(이름은 index.html). 광화문은 public/data/gwanghwamun/ATTRIBUTION.md를 따른다. */
const COURSES: Record<CourseId, { creditLine: string; credits: string }> = {
  shibuya: {
    creditLine: t(
      '3D 도시 모델(Project PLATEAU, 일본 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 일본 국토지리원 표고 타일을 가공하여 제작',
      'Project PLATEAU（国交省）の3D都市モデルと国土地理院の標高タイルを加工 · © OpenStreetMap contributors',
      'Made by processing 3D city models (Project PLATEAU, MLIT Japan) · © OpenStreetMap contributors · Made by processing GSI Japan elevation tiles',
    ),
    credits: `
      <li>${t('3D 도시 모델 Project PLATEAU 시부야구·미나토구(2025년도), 일본 국토교통성', '3D都市モデル Project PLATEAU 渋谷区・港区（2025年度）、国土交通省', '3D city models: Project PLATEAU Shibuya and Minato wards (FY2025), MLIT Japan')} — <a href="https://www.mlit.go.jp/plateau/site-policy/" target="_blank" rel="noreferrer">${t('PLATEAU 사이트 정책', 'PLATEAUサイトポリシー', 'PLATEAU site policy')}</a>${t('(CC BY 4.0 호환)', '（CC BY 4.0互換）', ' (CC BY 4.0 compatible)')}</li>
      <li>${t('도로·횡단보도·건물 이름·나무', '道路・横断歩道・建物名・樹木', 'Roads, crosswalks, building names, trees')} © OpenStreetMap contributors — <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">ODbL 1.0</a></li>
      <li>${t('기반지도정보 수치표고모델 DEM5A·지오이드고, 일본 국토지리원', '基盤地図情報 数値標高モデルDEM5A・ジオイド高、国土地理院', 'Fundamental Geospatial Data DEM5A and geoid height, GSI Japan')} — <a href="https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html" target="_blank" rel="noreferrer">${t('콘텐츠 이용규약', 'コンテンツ利用規約', 'Content terms of use')}</a></li>`,
  },
  gwanghwamun: {
    // Copernicus의 전체 문구는 길어서 출처 창에 둔다.
    creditLine: t('© OpenStreetMap contributors · Copernicus DEM GLO-30을 가공하여 제작', '© OpenStreetMap contributors · Copernicus DEM GLO-30を加工して作成', '© OpenStreetMap contributors · Made by processing Copernicus DEM GLO-30'),
    credits: `
      <li>${t('도로, 차로 수, 횡단보도, 보도와 광장, 건물 윤곽·높이·층수, 담, 가로등 자리', '道路、車線数、横断歩道、歩道と広場、建物の輪郭・高さ・階数、塀、街灯の位置', 'Roads, lane counts, crosswalks, sidewalks and plazas, building footprints, heights and floors, walls, streetlight positions')}: © OpenStreetMap contributors — <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">ODbL 1.0</a></li>
      <li>${t('노면 높이, 지면, 북악산·인왕산·북한산·남산', '路面の高さ、地面、北岳山・仁王山・北漢山・南山', 'Road elevation, terrain, Bugaksan, Inwangsan, Bukhansan, Namsan')}: Copernicus DEM GLO-30 — © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</li>`,
  },
};

const MARKUP = `
  <header class="menu-head">
    <h1>OPUS RACE</h1>
    <p class="steps"><span>${t('1 코스', '1 コース', '1 Course')}</span><b aria-current="step">${t('2 차량', '2 車種', '2 Car')}</b></p>
    <button type="button" class="route">
      <span class="route-name"></span>
      <span class="route-info"><span>${t('실제 도로', '実在の道路', 'Real roads')} <b data-km></b>km · <b data-laps></b>${t('랩', '周', ' laps')}</span> <em>${t('코스 다시 고르기', 'コース変更', 'Change')}</em></span>
    </button>
  </header>
  <div class="menu-body">
    <fieldset class="models">
      <legend class="sr-only">${t('차종', '車種', 'Car model')}</legend>
      ${Object.values(VEHICLE_SPECS)
        .sort((a, b) => ORDER[a.id] - ORDER[b.id])
        .map(
          (spec) => `<label><input type="radio" name="model" value="${spec.id}"><span><b>${carName(spec.id)}</b>
            <small><em class="${spec.powertrain}">${POWER[spec.powertrain]}</em> ${power(spec)}</small></span></label>`,
        )
        .join('')}
    </fieldset>
    <dl class="specs">
      <div><dt>${t('구동', '駆動', 'Drive')}</dt><dd data-spec="drive"></dd></div>
      <div><dt>${t('중량(운전자 포함)', '重量（ドライバー込み）', 'Weight (with driver)')}</dt><dd data-spec="mass"></dd></div>
      <div><dt>${t('게임 최고 속도', 'ゲーム内最高速度', 'Top speed')}</dt><dd data-spec="speed"></dd></div>
    </dl>
    <fieldset class="colors">
      <legend class="sr-only">${t('차 색', '車の色', 'Car color')}</legend>
      ${PLAYER_COLORS.map(
        ([color, name]) =>
          `<label title="${name}"><input type="radio" name="color" value="${color}" aria-label="${name}"><span style="background:${color}"></span></label>`,
      ).join('')}
    </fieldset>
    <button type="button" class="start" aria-disabled="true" aria-busy="true" data-wait><span>${t('불러오는 중', '読み込み中', 'Loading')} 0%</span> <kbd aria-hidden="true">Enter</kbd></button>
    <div class="menu-foot">
      <button type="button" data-open="controls">${t('조작법', '操作方法', 'Controls')}</button>
      <button type="button" data-open="credits">${t('출처', 'クレジット', 'Credits')}</button>
      <p class="credit-line"></p>
    </div>
  </div>
  <div class="preload">
    <!-- 눈에 보이는 진행률은 시작 버튼 하나다. -->
    <p class="sr-only" role="progressbar" aria-label="${t('도시 불러오기 진행률', '街の読み込み状況', 'City loading progress')}" aria-valuemin="0" aria-valuemax="100"></p>
    <p class="preload-color" hidden>${t('고른 색은 3D 화면에서 보입니다.', '選んだ色は3D画面で反映されます。', 'Your color appears in the 3D view.')}</p>
  </div>
  <dialog data-dialog="controls" aria-labelledby="controls-title">
    <h2 id="controls-title">${t('조작법', '操作方法', 'Controls')}</h2>
    <dl class="keys">
      <div><dt>W / ↑</dt><dd>${t('가속', 'アクセル', 'Accelerate')}</dd></div>
      <div><dt>S / ↓</dt><dd>${t('제동 · 후진', 'ブレーキ・後退', 'Brake / Reverse')}</dd></div>
      <div><dt>A D / ← →</dt><dd>${t('조향', 'ステアリング', 'Steer')}</dd></div>
      <div><dt>Space</dt><dd>${t('핸드브레이크', 'ハンドブレーキ', 'Handbrake')}</dd></div>
      <div><dt>R</dt><dd>${t('코스로 복귀', 'コースに復帰', 'Reset to course')}</dd></div>
      <div><dt>P / Esc</dt><dd>${t('일시정지', '一時停止', 'Pause')}</dd></div>
      <div><dt>M</dt><dd>${t('소리 끄기·켜기', 'サウンドのオン/オフ', 'Mute / Unmute')}</dd></div>
    </dl>
    <p>${t('빠른 속도로 벽에 부딪히면 잠시 리타이어한 뒤 코스로 돌아옵니다. 리타이어 시간은 메뉴나 일시정지 화면에서 1·3·5초 중에 고르거나 끌 수 있습니다.', '高速で壁にぶつかると一時的にリタイアし、その後コースに復帰します。リタイア時間はメニューか一時停止画面で1・3・5秒から選ぶか、オフにできます。', 'Hitting a wall at high speed wrecks your car briefly before it returns to the course. In the menu or pause screen you can set this to 1, 3 or 5 seconds, or turn it off.')}</p>
    <p>${t('게임패드(주행 전용): 왼쪽 스틱·십자키 좌우로 조향, RT 가속, LT 제동, A 핸드브레이크', 'ゲームパッド（走行専用）：左スティック・十字キー左右で操舵、RTでアクセル、LTでブレーキ、Aでハンドブレーキ', 'Gamepad (driving only): left stick or D-pad to steer, RT to accelerate, LT to brake, A for handbrake')}</p>
    <p>${t('터치 기기에서는 화면 버튼으로 운전합니다.', 'タッチ端末では画面のボタンで運転します。', 'On touch devices, drive with the on-screen buttons.')}</p>
    <form method="dialog"><button>${t('닫기', '閉じる', 'Close')}</button></form>
  </dialog>
  <dialog data-dialog="credits" aria-labelledby="credits-title">
    <!-- 첫 초점이 외부 링크면 Enter에 새 탭이 열린다. -->
    <h2 id="credits-title" tabindex="-1" autofocus>${t('출처', 'クレジット', 'Credits')}</h2>
    <p>${t('아래 공개 자료를 게임용으로 가공했습니다. 원본 그대로가 아니며, 제공 기관이 이 결과물을 보증하지 않습니다.', '以下の公開データをゲーム用に加工しています。原本そのままではなく、提供元がこの成果物を保証するものではありません。', 'The public data below was processed for this game. It is not the original, and the providers do not endorse or guarantee the result.')}</p>
    <ul data-course-credits>
      <li>${t('노면·벽 텍스처: ambientCG(CC0 1.0)', '路面・壁のテクスチャ：ambientCG（CC0 1.0）', 'Road and wall textures: ambientCG (CC0 1.0)')}</li>
      <li>${t('사람 모델: Blender Human Base Meshes를 가공(CC0 1.0)', '人物モデル：Blender Human Base Meshesを加工（CC0 1.0）', 'People models: processed from Blender Human Base Meshes (CC0 1.0)')}</li>
      <li>${t('글꼴: 간판은 Google Fonts, 제목은 Bebas Neue(SIL OFL 1.1)', 'フォント：看板はGoogle Fonts、タイトルはBebas Neue（SIL OFL 1.1）', 'Fonts: Google Fonts for signs, Bebas Neue for titles (SIL OFL 1.1)')}</li>
      <li>${t('간판·광고의 상호와 제품은 가상이며, 일부 그림은 AI 생성 이미지입니다.', '看板・広告の店名や商品は架空で、一部の画像はAI生成です。', 'Business names and products on signs and ads are fictional; some artwork is AI-generated.')}</li>
    </ul>
    <h3>${t('차량 모델', '車両モデル', 'Car models')}</h3>
    <p>${t('원본을 게임용으로 변환했습니다(축척 조정, 삼각형 감축, 재질 병합, 바퀴 분리 등). 작성자와 라이선스는 차마다 다릅니다.', '原本をゲーム用に変換しています（縮尺調整、三角形の削減、マテリアル統合、車輪の分離など）。作者とライセンスは車ごとに異なります。', 'Originals were converted for the game (rescaled, decimated, materials merged, wheels separated, etc.). Authors and licenses differ per car.')}</p>
    <p>${t('작성자', '作者', 'Author:')} ${external('https://sketchfab.com/ddiaz-design', 'Ddiaz Design')}. <strong>${t('비상업 조건이라 상업적으로 쓸 수 없습니다.', '非営利条件のため商用利用はできません。', 'Non-commercial license: commercial use is not allowed.')}</strong></p>
    <ul>${carList(DDIAZ_CARS)}</ul>
    <p>${t('작성자', '作者', 'Author:')} ${external('https://sketchfab.com/tonielpro520', 'tonielpro520')}. ${t('출처를 밝히면 상업적으로도 쓸 수 있습니다.', 'クレジットを表示すれば商用利用も可能です。', 'Commercial use is allowed with attribution.')}</p>
    <ul>${carList(TONIEL_CARS)}</ul>
    <p>${t('SA가 붙은 모델은 변환한 파일도 같은 라이선스(동일조건변경허락)로 배포합니다.', 'SAが付くモデルは、変換後のファイルも同じライセンス（継承）で配布します。', 'For models marked SA, the converted files are distributed under the same license (ShareAlike).')}</p>
    <form method="dialog"><button>${t('닫기', '閉じる', 'Close')}</button></form>
  </dialog>
`;

/** direct는 start=1이나 time으로 바로 장면에 들어가는 경우다. 갱신 함수에는 로딩 화면이 덮고 있는지를 넘긴다. */
export function createMenu(
  game: GameView,
  root: HTMLElement,
  audio: AudioControl,
  direct: boolean,
): (covered: boolean) => void {
  const { state, course, courseId, commands } = game;
  // 도시를 읽는 동안 3D 화면 자리에 놓는 그림. 다 읽으면 걷힌다.
  const still = document.createElement('div');
  still.className = 'still';
  still.setAttribute('aria-hidden', 'true');
  still.innerHTML = '<img alt="">';
  const shot = still.querySelector('img')!;
  const menu = document.createElement('main');
  menu.className = 'menu';
  menu.dataset.screen = 'menu';
  menu.hidden = true;
  menu.innerHTML = MARKUP;
  root.append(still, menu);
  const sound = soundButton(audio);
  menu.querySelector('.credit-line')!.before(sound.element);
  const wreck = wreckChoice(game, 'wreck-menu');
  menu.querySelector('.start')!.before(wreck.element);
  const { creditLine, credits } = COURSES[courseId];
  menu.querySelector('.route-name')!.textContent = root.querySelector<HTMLElement>('.loading-route')!.dataset[courseId]!;
  menu.querySelector('.route')!.addEventListener('click', () => commands.emit('changeCourse'));
  menu.querySelector('.credit-line')!.textContent = creditLine;
  menu.querySelector('[data-course-credits]')!.insertAdjacentHTML('afterbegin', credits);
  menu.querySelector('[data-km]')!.textContent = (course.length / 1000).toFixed(2);

  const find = <T extends HTMLElement = HTMLElement>(selector: string) => menu.querySelector<T>(selector)!;
  const start = find<HTMLButtonElement>('.start');
  const radio = (name: string, value: string) => menu.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  const startLabel = find('.start span');
  /** 준비되기 전에는 보내지 않는다(예약도 하지 않는다). phase가 바로 바뀌므로 다음 호출은 걸러진다. */
  const go = () => {
    if (!menu.hidden && state.startReady && !state.startPending) commands.emit('start');
  };
  /** 잠깐이면 끝나는 준비(이미 받은 차로 바꿀 때)는 모습을 바꾸지 않는다. 첫 로딩은 바로 잠긴 모습이다. */
  const LOOK_DELAY = 250;
  let wasReady = false;
  let lockedAt: number | null = null;
  function updateStart(): void {
    const locked = !state.startReady;
    if (start.getAttribute('aria-disabled') !== String(locked)) {
      start.setAttribute('aria-disabled', String(locked));
      start.setAttribute('aria-busy', String(locked));
    }
    if (!locked) {
      wasReady = true;
      lockedAt = null;
      // 잠긴 모습에서 풀릴 때만 한 번 켜진다.
      if (start.hasAttribute('data-wait')) {
        start.removeAttribute('data-wait');
        start.classList.add('lit');
        setText(startLabel, t('레이스 시작', 'レース開始', 'Start race'));
      }
      return;
    }
    lockedAt ??= performance.now();
    if (wasReady && !start.hasAttribute('data-wait') && performance.now() - lockedAt < LOOK_DELAY) return;
    start.classList.remove('lit');
    start.toggleAttribute('data-wait', true);
    const loaded = state.loadProgress === 1;
    setText(startLabel, loaded ? t('차 준비 중…', '車を準備中…', 'Preparing car…') : `${t('불러오는 중', '読み込み中', 'Loading')} ${Math.floor(state.loadProgress * 100)}%`);
    start.style.setProperty('--progress', String(state.loadProgress));
  }

  menu.addEventListener('change', (event) => {
    const { name, value } = event.target as HTMLInputElement;
    // 리타이어 선택은 wreck.ts가 보낸다.
    if (name !== 'model' && name !== 'color') return;
    commands.emit('selectVehicle', {
      ...state.selection,
      ...(name === 'model' ? { model: value as VehicleModelId } : { color: value }),
    });
  });
  start.addEventListener('click', go);
  // 잠긴 동안 누른 Space가 풀린 뒤에 떼어져 눌리지 않게 keydown에서 막는다.
  start.addEventListener('keydown', (event) => {
    if (event.code === 'Space' && !state.startReady) event.preventDefault();
  });
  for (const button of menu.querySelectorAll<HTMLButtonElement>('[data-open]')) {
    button.addEventListener('click', () => find<HTMLDialogElement>(`[data-dialog="${button.dataset.open}"]`).showModal());
  }
  addEventListener('keydown', (event) => {
    if (event.code !== 'Enter' && event.code !== 'NumpadEnter') return;
    if (menu.hidden || menu.querySelector('dialog[open]')) return;
    // 조작법·출처·소리·코스 버튼은 Enter로 눌릴 수 있어야 한다.
    if (event.target instanceof Element && event.target.closest('[data-open], .sound, .route')) return;
    // 초점이 있는 버튼의 click이 겹쳐 start가 두 번 나가지 않게 한다.
    event.preventDefault();
    if (!event.repeat) go();
  });

  const preload = find('.preload');
  const meter = find('[role="progressbar"]');
  let percent = -1;
  let shown = '';
  return (covered) => {
    const loaded = state.loadProgress === 1;
    still.classList.toggle('gone', loaded || direct);
    preload.hidden = loaded;
    if (!loaded && !direct) {
      const url = stillUrl(courseId, state.selection.model);
      if (shot.getAttribute('src') !== url) {
        // 첫 그림은 도시 파일보다 먼저 받는다. 기본 우선순위로는 느린 회선에서 도시 파일 뒤로 계속 밀린다.
        shot.fetchPriority = shot.hasAttribute('src') ? 'auto' : 'high';
        shot.src = url;
      }
      const value = Math.floor(state.loadProgress * 100);
      if (value !== percent) {
        percent = value;
        meter.setAttribute('aria-valuenow', String(value));
      }
      find('.preload-color').hidden = state.selection.color === PLAYER_COLORS[0][0];
    }
    const visible = state.phase === 'menu' && state.loadError === null && !covered;
    if (menu.hidden === visible) {
      menu.hidden = !visible;
      if (visible) start.focus({ preventScroll: true });
      // 숨겨진 모달 대화상자가 남으면 오류 화면의 버튼까지 막는다.
      else for (const dialog of menu.querySelectorAll('dialog')) dialog.close();
    }
    if (!visible) return;
    sound.update();
    wreck.update();
    // disabled로 막으면 초점을 잃으므로 aria와 모습만 바꾼다.
    updateStart();
    const { model, color } = state.selection;
    const key = `${model} ${color} ${state.totalLaps}`;
    if (key === shown) return;
    shown = key;
    const spec = VEHICLE_SPECS[model];
    radio('model', model)!.checked = true;
    for (const input of menu.querySelectorAll<HTMLInputElement>('input[name="color"]')) input.checked = input.value === color;
    find('[data-laps]').textContent = String(state.totalLaps);
    find('[data-spec="drive"]').textContent = drive(spec);
    find('[data-spec="mass"]').textContent = `${spec.mass.toLocaleString('ko-KR')}kg`;
    find('[data-spec="speed"]').textContent = `${Math.round(spec.maxSpeed * 3.6)}km/h`;
  };
}
