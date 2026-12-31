# 검사 명령

모든 브라우저 검사는 프로덕션 빌드를 새로 만들어 5400번대 포트로 열고, 설치된 Chrome(`channel: chrome`)을 GPU로 실행한다. 소프트웨어 렌더링이면 실패한다. 결과 JSON은 `tests/results/`(git 제외)에 남는다.

흐름은 다음과 같다.

프로덕션 빌드 → preview 서버 → Chrome 실행 → 렌더러 확인 → 측정 → JSON 저장 → 종료 코드

`check:perf`, `perf`, `perfScramble`, `loading`, `hud/perf`처럼 시간을 재는 검사는 다른 브라우저 검사와 동시에 돌리지 않는다.

## 명령

코스는 `shibuya`와 `gwanghwamun` 둘이다(`--course`의 기본은 `shibuya`). `check:race`와 `check:perf`는 `--course`로 고르며, 광화문의 결과는 `race-gwanghwamun.json`, `check-perf-gwanghwamun.json`에 남는다. `check:visual`은 두 코스를 함께 비교한다. `check:collision`은 두 코스를 차례로 본다. `check:city`, `check:blind`, `capture`는 시부야만 본다.

`check:race`는 프로세스를 여러 개 띄워 나누지 않는다. 빌드 폴더(`dist-race`)와 `race.json`을 서로 덮어쓴다. 동시 실행 수는 `--concurrency`로 정한다. 5개 동시 실행은 확인하지 않았다. `check:perf`는 GPU를 혼자 써야 하므로 `--vehicle`로 차종을 골라도 한 번에 하나만 돌리며, 돌릴 때마다 `check-perf.json`을 덮어쓴다.

| 명령 | 내용 | 걸리는 시간 |
|---|---|---|
| `npm run capture -- --from 130 --to 730 --count 6 --width 1920 --height 1080 --out tests/results/s4` | 코스 거리 등간격 지점의 추격 카메라 화면(HUD 없음)과 `manifest.json` | 1분 안 |
| `npm run perf -- [--seconds 20] [--vehicle <id>] [--headless] [--course <id>] [--dist <빌드 폴더>]` | 1920×1080 자동 운전. 수직 동기 켠 패스와 끈 패스의 fps, p95·p99, CPU·GPU 시간, 드로우콜, 콘솔 오류 | 약 1분 |
| `npm run check:race -- [--vehicle <id>[,<id>]] [--concurrency 4] [--timeout 480] [--course <id>]` | C2. 메뉴의 차종·색 선택, 키보드 입력 검사, 2랩 완주(차종마다 Chrome 하나, 4개씩 동시). 첫 차종에서 코스 선택 흐름도 확인 | 5종 코스마다 약 8분 15초(2026-12-26 실측, 시부야 494초·광화문 496초, 다른 작업이 있는 상태) |
| `npm run check:collision` | C4. 두 코스의 경계 충돌(모든 차종)과 건물 침범 | 약 2~3분(실측 125~156초) |
| `npm run check:city` | C3. 중심선, 건물 대조, 랜드마크 가시성(동시 실행) | 약 15초 |
| `npm run check:perf [-- --vehicle <id>[,<id>]] [--course <id>]` | C5. 화면에 보이는 Chrome 1920×1080, AI 5대와 한 랩, 차종을 차례로 측정 | 차종당 약 2분(5종 약 572초, 실측) |
| `npm run check:blind [-- --images <폴더>] [--concurrency 5]` | C6. 등간격 10지점 캡처 후 맥락 없는 AI의 블라인드 판정 | 약 30초, 호출 비용 약 $0.5 |
| `npm run check:visual [-- --save] [--baseline <폴더>]` | 기준 화면과 비교(29장) | 1분 안 |
| `npm run check:photo [-- --images <폴더>] [--out <json>]` | 주행 화면 10장이 실사진에 가까운 정도를 AI가 채점(100점). `check:visual`을 먼저 돌린다 | 약 1분, 호출 비용 약 $0.7~0.8 |

### 점검 스크립트

`node <파일>`로 직접 돌린다. 화면에 보이는 Chrome을 쓰고, 통과·실패를 종료 코드로 알리지 않는 것은 출력과 캡처를 사람이 본다.

| 파일 | 내용 | 걸리는 시간 |
|---|---|---|
| `tests/perfScramble.ts [--cost]` | 스크램블 구간 fps와 72ms 넘는 끊김(차종별, HUD·소리 켬). `--cost`는 HUD·소리·도장 셰이더·차 모델을 하나씩 끄고 비교 | 약 4분 / 8분 |
| `tests/loading.ts [--load]` | 로딩 진행률 멈춤, 메뉴 첫 끊김, 메뉴까지의 전송량. `--load`는 GPU를 나눠 쓰는 상태 | 약 1분 |
| `tests/vehicles/shots.ts` | 차종별 메뉴, 추격, 가까운 상대, 조향, 제동, LOD 거리 캡처 | 약 3분 |
| `tests/vehicles/switch.ts` | 차 연속 교체, 읽기 전 출발, 재시작 반복 | 약 2분 |
| `tests/hud/{play,touch,audio,perf}.ts` | HUD 값 대조와 2랩 화면, 터치, 소리 출력 측정, HUD·소리 비용 | 각 1~8분 |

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

### check:perf의 판정 기준

흐름은 다음과 같다.

메뉴에서 Enter로 출발(HUD·소리 켬, 자동 운전) → 첫 랩이 끝날 때까지 rAF 간격 기록 → 차종마다 반복 → `tests/results/check-perf.json`

- 실패(종료 코드 1): 평균 50fps 미만, p95 프레임 33ms 초과, 랩 미완주(360초 제한, 30초 정지), 콘솔 오류, HUD 숨김, 소리 미동작, 캔버스가 1920×1080이 아님.
- 차종별로 평균 fps, p95, p99, 최대 프레임(위치 s), 가장 느린 50m 구간, 랩 타임을 남긴다.
- 부하 경고: 시작 전 GPU 사용률 25% 초과, 다른 프로세스 CPU 합계 200%(2코어) 초과. 경고는 판정을 바꾸지 않는다.
- GPU 사용률은 시작 전 값만 잰다. 주행 중에는 검사 자신의 사용량과 구분할 수 없다. 합격 판정용 측정은 GPU를 쓰는 다른 작업이 없을 때 돌린다.

### check:blind의 판정 기준

흐름은 다음과 같다.

`capture.ts`로 10지점 촬영(HUD 없음, 1600×900, 아이오닉 5 N, s=0부터 등간격) → 이미지마다 `claude -p` 1회(동시 5) → 판정 → `tests/results/check-blind.json`과 `tests/results/blind/<시각>/`

- 실패(종료 코드 1): 도쿄(도쿄 안 지명 포함)라는 답이 8장 미만, 심각 결함 1건 이상, AI 호출 실패 1건 이상. "서울 또는 도쿄" 같은 답은 도쿄로 세지 않는다(`tests/blindVerdict.ts`).
- 모델은 `claude-opus-5-6`. 질문은 `tests/checkBlind.ts`에 고정했고 `promptSha256`을 결과에 남긴다. 결과를 보고 질문을 바꾸지 않는다.
- 격리: 저장소 밖의 새 임시 폴더에 무작위 이름의 이미지 한 장, `--safe-mode --restricted --strict-mcp-config --tools Read`, 세션 저장 없음, 자동 메모리 끔, 최소 환경 변수. 호출마다 모델, MCP 0개, 도구 목록, 이미지를 실제로 읽었는지 확인하고 어긋나면 호출 실패로 센다.
- 한계: 로그인한 계정의 이메일 주소는 판정 AI의 맥락에 들어간다. `--bare`는 OAuth 로그인을 쓰지 못해 제외했다. 도시나 프로젝트를 알려 주는 정보는 아니다.
- `--images`로 폴더를 지정하면 캡처하지 않고 그 이미지를 판정한다. 결과는 `check-blind-fault.json`에 남는다. 8장 미만인 폴더는 도쿄 기준에서 반드시 실패하므로 장별 이유를 본다.

### check:photo의 채점 방법

`tests/realism`의 점수는 건물 모양과 배치를 잰다. 화면이 사진처럼 보이는지는 `check:photo`가 잰다. 흐름은 다음과 같다.

`check:visual`의 주행 화면 10장 → 장마다 고정된 실사진 2장을 붙여 `claude -p` 1회(동시 5) → 항목별 점수 → JSON

- 화면: 시부야 `drive_00·02·05·07·09`, 광화문 `admiral·king·gate·euljiro·cityhall`. 참고 사진은 `.cache/real`(git 제외)의 밤·저녁·비 사진이며 짝은 `tests/checkPhoto.ts`의 `SHOTS`에 있다. 사진이 없으면 실패한다.
- 항목 10개를 0~10점으로 채점한다. 10은 실사진과 구분할 수 없음, 7은 언뜻 그럴듯함, 5는 장면은 그럴듯하지만 사진이 아님, 3은 명백히 인공적임이다. 화면에 없는 항목은 null로 두고 분모에서 뺀다. 장의 점수는 항목 평균 × 10, 총점은 10장의 평균이다.
- 장마다 가장 가짜처럼 보이는 것 3가지를 받는다. `fakestCounts`는 그 항목별 횟수다.
- 판정자에게 게임 이름, 수정 전후, 목표를 알리지 않는다. 격리 방식은 `check:blind`와 같고 `tests/lib.ts`의 `judgeImages`를 함께 쓴다.
- 질문, 항목, 짝, 참고 사진을 바꾸면 `rubricSha256`이 달라진다. 값이 다른 결과끼리는 비교하지 않는다. 수정 전 기준선의 값은 `3acf981e9b7b…`이다.
- 흔들림: 같은 화면을 두 번씩 채점했을 때 총점은 44.5 / 44.6과 49.3 / 48.85, 장별 최대 5.5점, 항목 평균 최대 0.2였다(2026-12-31). 총점 차이가 2점 이하이면 달라졌다고 보지 않는다.
- 한계
  - 실사진의 점수는 100점이 아니다. 밤·저녁·비 거리 실사진 10장을 같은 `rubricSha256`으로 한 번 채점한 값은 90.89(장별 81.3~95, 표준편차 4.29)다(2026-12-31). 결과는 원점수와 `원점수 ÷ 90.89`를 함께 적는다(수정 전 44.55, 49.0%). 이 비율은 이 채점 안에서의 값이며 사람이 느끼는 유사도가 아니다.
  - 참고 사진은 구도와 장소가 다르다. 광화문의 비 오는 실사진은 없어 광화문·종로의 맑은 저녁 사진과 다른 거리의 젖은 밤 사진을 짝지었다.
  - 정지 화면 960×540만 본다. 움직임, 계단 현상의 깜빡임, 빗줄기의 움직임은 재지 않는다.
  - 판정자 모델 하나의 판단이며 사람의 평가와 대조하지 않았다.

### 코스 선택 흐름 확인 (check:race)

첫 차종에서만 본다. `course` 없이 열고, 도시 타일(`city/*.glb`) 응답을 붙잡아 "읽는 중"을 만든다. 흐름은 다음과 같다.

코스 선택 → 방향키 → `--course` 코스 고르기 → 읽는 중에 차·색 바꾸고 시작 → 응답 풀기 → 카운트다운 → 메뉴 → 음소거 → 코스 다시 고르기 → 다른 코스

- 코스 선택은 `data/` 요청 없이 뜨고 `window.__qa`가 없다. 방향키만으로는 넘어가지 않는다.
- 차량 선택의 코스 이름과 길이가 고른 코스와 맞다.
- 읽는 중에 시작을 누르면 로딩 화면이 덮고, 다 읽은 뒤 고른 차·색으로 저절로 출발한다.
- 코스를 다시 골라도 차종, 색, 음소거가 남는다.
- 페이지를 옮기며 끊긴 이전 화면의 요청(`net::ERR_ABORTED`)은 콘솔 오류로 세지 않는다.

### check:collision의 비교 대상

- 경계 관통·낙하: 코스의 `course.json` 경계와 게임의 물리 코드.
- 건물 침범: 배포하는 도시 GLB의 건물 삼각형과 `course.json`의 노면. 광화문은 랜드마크 모형(`landmarks.glb`)도 본다. 원본 지도 자료(PLATEAU, OSM)와 대조하는 검사가 아니다.
- 보지 않는 것: 가로등·나무·바리케이드 같은 배치 소품(`dress.json`, `props.glb`)과 실행 중에 만드는 간판.

### 기준 화면 비교

흐름은 다음과 같다.

화면을 눈으로 확인 → `--save`로 `tests/visual/baseline/`에 저장 → 이후 `check:visual`로 비교

- 화면(시부야 17장): 코스 등간격 10지점(960×540, HUD 없음, 첫 차종), 메뉴 1280×720 전 차종(5종), 844×390, 390×844.
- 화면(코스 선택 3장): `course` 없는 주소의 1280×720, 844×390, 390×844. 이름은 `course_<크기>`다.
- 화면(광화문 9장): 이순신장군상, 세종대왕상, 광화문 앞, 종각(보신각), 을지로, 시청 앞의 주행 화면(960×540), 메뉴 1280×720, 844×390, 390×844(첫 차종). 지점의 거리는 `tests/visual/check.ts`의 `SEOUL_SPOTS`에 있다. 이름에 `gwanghwamun`이 들어간다.
- 주행 중 HUD·결과 화면은 시점에 따라 값이 달라 넣지 않는다. 844×390과 390×844는 창 크기만 바꾼 것이며 터치 에뮬레이션이 아니다(터치 버튼과 모바일 전용 표시는 `tests/hud/`에서 본다).
- 판정: 채널 차이가 32를 넘는 픽셀이 1%를 넘거나 기준이 없으면 실패. 화면의 1% 이하만 바뀌는 작은 결함은 통과한다. 현재 화면은 `tests/results/visual/`, 결과는 `tests/results/check-visual.json`.
- 2026-12-31의 화면 효과 변경 뒤에는 기준을 다시 저장하지 않았다. 지금의 기준은 변경 전 화면이다.
- 저장 형식은 JPEG(품질 85), 29장 약 3.2MB. 저장할 때마다 git 기록에 그만큼 쌓이므로 의도한 화면 변화가 있을 때만 다시 저장한다.
- 같은 Mac, 같은 Chrome에서 비교한다. 다른 GPU나 Chrome 버전에서의 차이는 확인하지 않았다.

### perf 읽는 법

- `vsync`는 사용자가 보는 값이다. 60Hz 화면에서는 60fps에서 잘린다.
- `uncapped`의 `frameMs`는 상한을 껐을 때의 프레임 간격, `cpuMs`는 rAF 콜백 시간, `gpuMs`는 GPU 타이머 쿼리 값이다. 여유는 이 셋으로 본다.
- `load.underLoad`가 true면 다른 작업이 CPU를 쓰는 중에 잰 값이다. 비교에 쓰지 않는다.
- fps 기준 미달로는 실패하지 않는다(기준 판정은 `check:perf`가 한다).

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
| `slow-frames` | check:perf | rAF마다 40ms를 점유 |
| `judge-fail` | check:blind | 없는 모델 이름으로 호출 |

완주 실패는 `--timeout 5`로 확인한다. `weak-walls`와 `building`은 두 코스 모두에 들어간다(2026-12-26, 광화문 포함 전 항목 종료 코드 1 확인).

### 고장 주입 기록 (2026-12-25)

아래 명령은 모두 종료 코드 1을 확인했다. 원본 로그는 `tests/results/fault/`(git 제외)에 있다. 다른 작업이 GPU를 쓰는 중이었으므로 여기의 fps는 성능 값이 아니다.

| 기준 | 명령 | 출력 요점 |
|---|---|---|
| C2 | `QA_FAULT=no-keyboard npm run check:race -- --vehicle kona --timeout 5` | 방향키·WASD 8항목, 2랩 완주, 결과 화면, 결과표 실패(11건) |
| C3 | `QA_FAULT=city-shift npm run check:city` | `[중심선] 실패: 도로 안 61.17%`(기준 95%) |
| C4 | `QA_FAULT=weak-walls npm run check:collision` | 당시 4차종 모두 관통 11,391~11,405 / 11,430 |
| C5 | `QA_FAULT=slow-frames npm run check:perf -- --vehicle creta` | 평균 11.9fps < 50, p95 84.4ms > 33ms (주입 없는 같은 차종은 60fps, 17.5ms로 통과) |
| C6 | `npm run check:blind -- --images tests/results/fault/blind-images` | 파리·기자 그림은 도쿄 아님, 검은 영역 1건과 마젠타 체커·떠 있는 판 2건은 심각 |
| C6 | 위 명령에 `QA_FAULT=judge-fail` | `AI 호출 실패 4건` |

## 게임 코드와의 약속

- 차종 목록은 `src/core/vehicleSpecs.ts`의 `VEHICLE_SPECS`를 읽는다(`tests/lib.ts`의 `VEHICLES`). 검사에 차종 이름을 적지 않는다.
- `?qa=1`일 때 `window.__qa`: 규격은 `tests/hook.ts`.
- 화면 표시 요소: `data-screen`이 `menu`, `countdown`, `hud`, `pause`, `result`인 요소.
- 메뉴에서 Enter로 시작한다. 처음 선택된 차종은 `?vehicle=`로 정한다.
- 주소에 `course`, `start=1`, `time`, `hud=0`이 모두 없으면 코스 선택(`[data-screen="course"]`)에서 멈추며, 고르기 전에는 `window.__qa`가 없다. 검사 스크립트의 주소에는 `course`를 적는다.
- 코스 카드는 `button.card[data-id]`(이름은 안의 `<b>`)다.
- 차량 선택은 도시를 읽는 동안에도 보인다. 3D 화면이 필요한 검사는 `__qa.ready`(모든 차까지) 또는 `.preload`가 사라진 것(고른 차까지)을 기다린다.
- 차량 선택의 코스 이름과 길이는 `.route-name`, `[data-km]`에 있다. `.route`를 누르면 `course`, `start`, `time`을 뺀 주소로 다시 열고 `vehicle`, `color`를 넣는다. 음소거는 `sessionStorage`에 남는다.
- 메뉴의 차종과 색은 `input[name="model"]`, `input[name="color"]` 라디오다. 값은 차종 id와 색 문자열이고, 색은 4개 이상이다.
- 레이스 중 P·Esc는 일시정지, M은 음소거다. 메뉴로는 일시정지·결과 화면의 `[data-do="exit"]` 버튼으로만 돌아간다.

## 아직 검사하지 않는 것

- 로딩·오류 화면, 대화상자, 화면 배치, 메뉴의 끊김. 점검용 스크립트는 `tests/menu/`에 있고 자동 판정은 일부만 한다.
- 렌더링하는 노면 메시와 물리 노면 높이의 차이. `check:collision`의 낙하 판정은 중심선 높이 기준이다.
- C5의 주행 중 GPU 부하. 시작 전 값만 경고한다.
