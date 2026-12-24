# 검사 명령

모든 브라우저 검사는 프로덕션 빌드를 새로 만들어 5400번대 포트로 열고, 설치된 Chrome(`channel: chrome`)을 GPU로 실행한다. 소프트웨어 렌더링이면 실패한다. 결과 JSON은 `tests/results/`(git 제외)에 남는다.

흐름은 다음과 같다.

프로덕션 빌드 → preview 서버 → Chrome 실행 → 렌더러 확인 → 측정 → JSON 저장 → 종료 코드

`perf`는 다른 브라우저 검사와 동시에 돌리지 않는다.

## 명령

| 명령 | 내용 | 걸리는 시간 |
|---|---|---|
| `npm run capture -- --from 130 --to 730 --count 6 --width 1920 --height 1080 --out tests/results/s4` | 코스 거리 등간격 지점의 추격 카메라 화면(HUD 없음)과 `manifest.json` | 1분 안 |
| `npm run perf -- [--seconds 20] [--vehicle <id>] [--headless]` | 1920×1080 자동 운전. 수직 동기 켠 패스와 끈 패스의 fps, p95·p99, CPU·GPU 시간, 드로우콜, 콘솔 오류 | 약 1분 |
| `npm run check:race -- [--vehicle <id>] [--timeout 480]` | C2. 메뉴의 차종·색 선택, 키보드 입력 검사, 2랩 완주(모든 차종 동시) | 약 4분 30초 |
| `npm run check:collision` | C4. 경계 충돌(모든 차종)과 건물 침범 | 약 15초 |
| `npm run check:city` | C3. 중심선, 건물 대조, 랜드마크 가시성(동시 실행) | 약 15초 |

### check:city의 판정 기준

world의 변환기와 그 보고(`city.json`의 랜드마크 목록 등)는 쓰지 않는다. 흐름은 다음과 같다.

OSM 새로 받기 → 중심선 · 건물 · 가시성 동시 검사 → `tests/results/city-*.json`

- OSM은 Overpass에서 직접 받아 `tests/results/cache/osm.json`에 둔다. 다시 받으려면 지운다.
- 좌표 원점과 배율은 `public/data/projection.json`을 쓴다.
- 중심선: 도로 폭은 OSM `width`, 없으면 차로 수 × 3.25m(차로 수도 없으면 일방통행 1, 양방향 2차로). 같은 이름의 반대 방향 일방통행 두 way(간격 30m 이하) 사이는 도로로 본다. 제외한 비율도 함께 출력한다.
- 건물: `.cache/city/tiles`의 PLATEAU 원본 b3dm(`tools/city/download.py`가 받은 것)을 직접 풀어, gml_id와 좌우·앞뒤·꼭대기 1.5m 이내를 대조한다. OSM 예외는 하라카도 1동만 허용한다. 원본에는 있는데 게임에 없는 건물은 알리기만 한다.
- 가시성: 게임의 `createStage`와 추격 카메라를 쓰는 별도 페이지(`tests/city/view.ts`)에서 5m 간격, 25m/s, 960×540 ID 버퍼로 센다. 랜드마크에서 300m 밖 화면(대조군)이 2%를 넘으면 정의가 느슨한 것으로 보고 실패한다. 가장 잘 보인 화면은 센 픽셀을 빨갛게 칠해 `tests/results/city-views/`에 남긴다.

| 랜드마크 | 세는 것 |
|---|---|
| 스크램블 교차로 | 교차로 30m 안 OSM 횡단보도 선에서 5m 안의 노면 도색(`marking`) |
| 109 | OSM 109 건물 윤곽(+3m) 안의 지면이 아닌 면 |
| 시부야역 | OSM `train_station` 건물 윤곽 + JR 고가(선로 12m 안, 노면보다 3m 위) |
| 오모테산도 | 表参道 way 20m 안의 가로수 + 30m 안의 건물 |

world이 도색을 `marking` 메시가 아닌 셰이더·텍스처로 옮기거나, 정점을 셰이더에서 움직이는 물체를 넣으면 이 분류를 고쳐야 한다.

### perf 읽는 법

- `vsync`는 사용자가 보는 값이다. 60Hz 화면에서는 60fps에서 잘린다.
- `uncapped`의 `frameMs`는 상한을 껐을 때의 프레임 간격, `cpuMs`는 rAF 콜백 시간, `gpuMs`는 GPU 타이머 쿼리 값이다. 여유는 이 셋으로 본다.
- `load.underLoad`가 true면 다른 작업이 CPU를 쓰는 중에 잰 값이다. 비교에 쓰지 않는다.
- fps 기준 미달로는 실패하지 않는다(기준 판정은 C5에서 따로 만든다).

### 고장 주입 (`QA_FAULT`)

검사가 실제로 실패하는지 확인할 때만 쓴다.

| 값 | 대상 | 넣는 고장 |
|---|---|---|
| `software` | 브라우저 검사 | SwiftShader로 실행 |
| `console-error` | 브라우저 검사 | 페이지에서 `console.error` 호출 |
| `no-keyboard` | check:race | 방향 키 입력을 게임에 닿기 전에 삼킴 |
| `no-select` | check:race | 메뉴의 차종·색 변경을 게임에 닿기 전에 삼킴 |
| `weak-walls` | check:collision | 물리에만 3m 바깥의 벽을 줌 |
| `building` | check:collision | 노면 위에 건물 삼각형 하나를 세움 |
| `city-shift` | check:city | 중심선을 동쪽으로 15m 옮김 |
| `city-moved` | check:city | 건물 하나를 5m 옮기고 하나의 gml_id를 바꿈 |
| `city-occluded` | check:city | 카메라 2m 앞을 판으로 가림 |

완주 실패는 `--timeout 5`로 확인한다.

## 게임 코드와의 약속

- 차종 목록은 `src/core/vehicleSpecs.ts`의 `VEHICLE_SPECS`를 읽는다(`tests/lib.ts`의 `VEHICLES`). 검사에 차종 이름을 적지 않는다.
- `?qa=1`일 때 `window.__qa`: 규격은 `tests/hook.ts`.
- 화면 표시 요소: `data-screen`이 `menu`, `countdown`, `hud`, `pause`, `result`인 요소.
- 메뉴에서 Enter로 시작한다. 처음 선택된 차종은 `?vehicle=`로 정한다.
- 메뉴의 차종과 색은 `input[name="model"]`, `input[name="color"]` 라디오다. 값은 차종 id와 색 문자열이고, 색은 4개 이상이다.
- 레이스 중 P·Esc는 일시정지, M은 음소거다. 메뉴로는 일시정지·결과 화면의 `[data-do="exit"]` 버튼으로만 돌아간다.

## 아직 검사하지 않는 것

- 로딩·오류 화면, 대화상자, 화면 배치, 메뉴의 끊김. 점검용 스크립트는 `tests/menu/`에 있고 자동 판정은 일부만 한다.
- 렌더링하는 노면 메시와 물리 노면 높이의 차이. `check:collision`의 낙하 판정은 중심선 높이 기준이다.
- C5, C6.
