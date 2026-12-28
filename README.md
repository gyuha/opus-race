# OPUS RACE

실제 도쿄 시부야~하라주쿠와 서울 광화문·세종대로의 도로를 바탕으로 만든 브라우저 3D 레이싱 게임입니다. 비 갠 밤거리를 AI 5대와 함께 달립니다(Three.js, TypeScript, Vite).

![비 갠 밤의 시부야 교차로를 달리는 주행 화면](docs/images/hero.jpg)

| 시부야 번화가 | 오모테산도 | 메뉴 |
|---|---|---|
| ![네온 간판이 늘어선 미야마스자카](docs/images/shibuya.jpg) | ![가로수가 늘어선 오모테산도](docs/images/omotesando.jpg) | ![차량과 색을 고르는 메뉴](docs/images/menu.jpg) |

![이순신장군상을 지나 세종대로를 달리는 주행 화면](docs/images/gwanghwamun.jpg)

## 특징

- 실제 도로를 잇는 순환 코스 두 개(첫 화면에서 선택)
  - 시부야·하라주쿠 약 3.17km: 아오야마도리, 미야마스자카, 구 오야마 가도, 진구도리, 메이지도리, 오모테산도
  - 광화문·세종대로 약 3.26km: 세종대로, 율곡로, 우정국로, 남대문로, 을지로, 소공로
- 비가 갠 뒤의 밤거리
- AI 5대와 겨루는 2랩 레이스
- 차량 5종과 색 선택
- 메뉴·레이스 음악과 효과음은 음원 파일 없이 코드로 합성(Web Audio)
- 키보드, 게임패드, 터치 조작

## 실행

Node.js 24가 필요합니다(24.13.0에서 확인). 저장소를 받은 폴더에서 설치한 뒤 개발 서버를 띄우거나, 빌드해서 미리보기를 엽니다. 터미널에 나오는 주소를 브라우저로 엽니다.

```sh
npm install
npm run dev        # 개발 서버
```

```sh
npm run build      # 프로덕션 빌드
npx vite preview   # 빌드 결과 미리보기
```

권장 브라우저는 **Chrome**입니다. Safari, Firefox, 실제 휴대폰에서는 확인하지 않았습니다. 터치 조작은 Chrome의 터치 화면 에뮬레이션으로만 확인했습니다. 게임패드는 가상 입력으로만 확인했습니다.

## 조작

게임은 코스 선택, 차량 선택의 두 단계로 시작합니다. 흐름은 다음과 같습니다.

코스 선택 → 차량 선택(도시를 불러오는 중) → 레이스 → 결과

1. **코스 선택**: 코스 카드를 누르거나 방향키로 고르고 `Enter`를 누릅니다. 방향키만으로는 넘어가지 않습니다.
2. **차량 선택**: 바로 뜨며, 도시는 뒤에서 불러옵니다. 그동안에는 정지 그림이 보이고 다 읽으면 3D 화면이 됩니다. 차종과 색을 고르고 `Enter`나 시작 버튼으로 출발합니다. 불러오는 중에 눌러도 되며, 로딩 화면 뒤에 저절로 출발합니다. 정지 그림은 기본 색이라, 고른 색은 3D 화면에서 보입니다.
3. 결과 화면에서는 `Enter`로 다시 시작합니다.

차량 선택의 **코스 다시 고르기**를 누르면 화면을 다시 불러와 코스 선택으로 돌아갑니다. 고른 차종, 색, 음소거는 그대로입니다.

![두 코스 가운데 하나를 고르는 코스 선택 화면](docs/images/course.jpg)

| 동작 | 키보드 | 게임패드 | 터치 |
|---|---|---|---|
| 가속 | `W` / `↑` | RT | 가속 |
| 제동 · 후진 | `S` / `↓` | LT | 제동 |
| 조향 | `A` `D` / `←` `→` | 왼쪽 스틱 · 십자키 좌우 | ◀ ▶ |
| 핸드브레이크 | `Space` | A | 핸드브레이크 |
| 코스로 복귀 | `R` | — | 복귀 |
| 일시정지 | `P` / `Esc` | — | 일시정지 버튼 |
| 소리 끄기·켜기 | `M` | — | 소리 버튼 |

게임패드는 주행 조작에만 씁니다.

### 주소 매개변수

주소 뒤에 붙여 코스, 차종, 색을 정할 수 있습니다. `course`를 붙이면 코스 선택을 건너뛰고 차량 선택부터 시작합니다. 예: `?course=gwanghwamun&vehicle=kona&color=f26a1b`

| 이름 | 값 | 기본 |
|---|---|---|
| `course` | `shibuya`, `gwanghwamun` | 없음(코스 선택 화면) |
| `lang` | `ko`, `ja`, `en` | 코스 선택에서 고른 값, 없으면 브라우저 언어(그 밖의 언어는 `en`) |
| `vehicle` | `creta`, `elantran`, `ioniq5n`, `kona`, `ioniq6` | `ioniq5n` |
| `color` | `#`을 뺀 소문자 16진수 여섯 자리 | `c8ccd0` |

값이 잘못되면 게임이 시작되지 않고 오류를 냅니다. 검사에 쓰는 매개변수는 [`src/core/urlParams.ts`](src/core/urlParams.ts)에 있습니다.

## 광화문 코스의 실물과 다른 점

- 건물 높이의 상당수는 추정값입니다. 가까이 보이는 건물 1,038채 중 824채의 높이를 바닥 넓이로 정했습니다.
- 이순신장군상, 세종대왕상, 해태는 실제 동상과 조각을 재현한 것이 아니라 독자적으로 만든 모델입니다. 서거나 앉은 자세는 비슷하지만 생김새와 무늬는 실물과 다르며, 실물 사진을 텍스처로 쓰지 않았습니다. 다른 랜드마크도 직접 만든 모델이라 실물과 다릅니다.
- 광장의 바닥분수·화단·배너, 건물 1층의 점포와 로비, 지하철 출입구의 생김새, 옥상 광고판은 지어낸 것입니다.
- 간판의 상호는 모두 지어낸 것입니다. 도로 표지의 지명은 실제 이름이지만 표지판의 배치는 실제와 다릅니다.

## 차종

| 이름 | 동력 | 최고 출력 | 구동 | 게임 최고 속도 |
|---|---|---|---|---|
| 크레타 | 엔진 | 84kW | 전륜 | 170km/h |
| 아반떼 N | 엔진 | 206kW | 전륜 | 250km/h |
| 아이오닉 5N | 전기 | 448kW | 4륜 | 260km/h |
| 코나 일렉트릭 | 전기 | 160kW | 전륜 | 172km/h |
| 아이오닉 6 | 전기 | 239kW | 4륜 | 185km/h |

게임에서 쓰는 값입니다([`src/core/vehicleSpecs.ts`](src/core/vehicleSpecs.ts)). 일부는 추정하거나 대조하지 못한 값이며, 아이오닉 5N의 차체는 NPX1 콘셉트 모델이며 제원은 양산형을 따릅니다.

## 폴더 구조

| 폴더 | 내용 |
|---|---|
| `src/` | 게임 소스와 단위 테스트 |
| `public/` | 게임이 읽는 도시 데이터, 모델, 텍스처 |
| `tools/` | 도시 데이터와 에셋을 만드는 변환 스크립트 |
| `tests/` | 브라우저 검사, 충돌 검사, 화면 캡처 스크립트 |
| `resource/` | 차량 모델 원본(GLB) |
| `docs/` | 검사 문서와 README 이미지 |

## 개발

| 명령 | 통과하면 확인되는 것 |
|---|---|
| `npm run check` | 타입 검사, 단위 테스트, 프로덕션 빌드가 성공한다 |
| `npm run check:race` | 다섯 차종 모두 메뉴에서 출발해 2랩을 완주하고 결과 화면이 나오며, 키보드 입력이 동작하고 콘솔 오류가 없다 |
| `npm run check:city` | 시부야 코스와 주변 건물이 실제 지도·도시 데이터와 맞고, 주요 랜드마크가 화면에 보인다 |
| `npm run check:collision` | 두 코스에서 차가 코스 경계를 뚫거나 노면 아래로 떨어지지 않고, 건물이 노면을 침범하지 않는다 |
| `npm run check:perf` | 다섯 차종의 한 랩 프레임 속도가 기준(평균 50fps 이상, p95 33ms 이하) 안이다 |
| `npm run check:blind` | 맥락을 모르는 AI가 시부야 코스 화면을 도쿄로 알아보고 심각한 화면 결함을 찾지 못한다 |
| `npm run check:visual` | 화면이 저장해 둔 기준 이미지(`tests/visual/baseline/`)와 같다. 같은 Mac과 Chrome에서 비교한다 |

- `check:race`와 `check:perf`는 `-- --course gwanghwamun`으로 광화문 코스를 검사합니다. `check:visual`은 두 코스의 화면을 함께 비교합니다.
- `check`와 `check:collision`을 뺀 명령은 설치된 Chrome과 GPU가 필요합니다.
- `check:city`는 PLATEAU 원본 타일(`tools/city/download.py`로 받음)과 OpenStreetMap 접속이 필요합니다.
- `check:blind`는 **로그인한 `claude` CLI를 쓰며 사용량이 듭니다.**

옵션과 판정 기준은 [docs/qa.md](docs/qa.md)에 있습니다.

## 출처와 라이선스

> [!IMPORTANT]
> 차량 다섯 대 가운데 네 대(크레타, 아반떼 N, 아이오닉 5 N, 코나)의 모델은 **비상업 조건**(CC BY-NC 4.0, CC BY-NC-SA 4.0)입니다. 아이오닉 6 모델은 CC BY 4.0이지만, 비상업 모델이 함께 들어 있으므로 **이 게임 전체는 상업적으로 이용할 수 없습니다.** 배포할 때는 저작자를 표시해야 하고, BY-NC-SA 모델의 변환본은 같은 라이선스로 배포해야 합니다.

| 대상 | 출처 | 이용 조건 |
|---|---|---|
| 차량 모델: 크레타, 아반떼 N, 아이오닉 5 N, 코나 | [Ddiaz Design](https://sketchfab.com/ddiaz-design) (`resource/`의 원본과 `public/models/`의 변환본) | **CC BY-NC 4.0**(크레타), **CC BY-NC-SA 4.0**(나머지 3종). 상업적 이용 불가. [상세](public/models/ATTRIBUTION.md) |
| 차량 모델: 아이오닉 6 | [tonielpro520](https://sketchfab.com/tonielpro520)의 [2023 Hyundai Ioiq 6](https://sketchfab.com/3d-models/2023-hyundai-ioiq-6-5ae73f32c4fb4e1cb291944a1ea007ed) (원본과 게임용으로 고친 변환본) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [상세](public/models/ATTRIBUTION.md) |
| 시부야 도시 데이터 | Project PLATEAU(국토교통성), OpenStreetMap, 국토지리원 | PLATEAU 사이트 정책(CC BY 4.0 호환), ODbL 1.0, 국토지리원 콘텐츠 이용규약. [상세](public/data/ATTRIBUTION.md) |
| 광화문 도로·건물 데이터 | © OpenStreetMap contributors | [ODbL 1.0](https://www.openstreetmap.org/copyright). [상세](public/data/gwanghwamun/ATTRIBUTION.md) |
| 광화문 노면 높이·지면·산 | Copernicus DEM GLO-30 | © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. |
| 광화문 간판·표지 글꼴 | Noto Sans KR, Noto Serif KR, Black Han Sans, Jua, Gowun Batang, Song Myung, Nanum Brush Script, Do Hyeon | SIL OFL 1.1 |
| 텍스처·거리 소품 | ambientCG, Blender Human Base Meshes, Google Fonts, AI 생성 이미지 | CC0 1.0, SIL OFL 1.1 등. [상세](public/textures/ATTRIBUTION.md) |

화면에 표시할 문구(시부야): 3D 도시 모델(Project PLATEAU, 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 국토지리원 표고 타일을 가공하여 제작

화면에 표시할 문구(광화문): © OpenStreetMap contributors · Copernicus DEM GLO-30을 가공하여 제작

**코드 라이선스는 아직 정해지지 않았습니다.**

이 게임은 실제 상호·상표와 무관합니다. 지명과 도로 표지는 실제 이름이지만 간판과 광고의 상호·제품은 가상입니다. 차량 이름과 로고는 각 소유자의 것입니다.
