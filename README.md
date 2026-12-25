# opus-race

실제 도쿄 시부야~하라주쿠 도로를 바탕으로 만든 브라우저 3D 레이싱 게임입니다(Three.js, TypeScript, Vite). 비 갠 밤거리를 AI 5대와 2랩 달립니다. **비상업 용도로만** 쓸 수 있습니다(아래 라이선스).

## 실행

Node.js 24를 씁니다. 흐름은 설치 → 개발 서버 또는 빌드 → 브라우저에서 열기입니다.

```sh
npm install
npm run dev                            # 개발 서버
npm run build && npx vite preview      # 프로덕션 빌드 확인
```

## 조작

메뉴에서 차종과 색을 고르고 Enter나 시작 버튼으로 출발합니다. 결과 화면에서는 Enter로 다시 시작합니다.

| 동작 | 키보드 | 터치 |
|---|---|---|
| 가속 | `W` / `↑` | 가속 |
| 제동 · 후진 | `S` / `↓` | 제동 |
| 조향 | `A` `D` / `←` `→` | ◀ ▶ |
| 핸드브레이크 | `Space` | 핸드브레이크 |
| 코스로 복귀 | `R` | 복귀 |
| 일시정지 | `P` / `Esc` | 일시정지 버튼 |
| 소리 끄기·켜기 | `M` | 소리 버튼 |

## 차종

크레타, 아반떼 N, 아이오닉 5 N NPX1, 코나 일렉트릭.

## 검사

```sh
npm run check            # 타입 검사, 단위 테스트, 프로덕션 빌드
npm run check:race       # 메뉴부터 2랩 완주, 결과 화면
npm run check:city       # 실제 지도·건물 데이터와 대조
npm run check:collision  # 경계 충돌, 건물 침범
npm run check:perf       # 프레임 속도
npm run check:blind      # 맥락 없는 AI의 화면 판정
npm run check:visual     # 저장한 기준 화면과 비교
```

`check`와 `check:collision`을 뺀 명령은 설치된 Chrome과 GPU가 필요하고, `check:blind`는 로그인한 `claude` CLI도 필요합니다. 옵션과 판정 기준은 [docs/qa.md](docs/qa.md)에 있습니다.

## 출처와 라이선스

| 대상 | 출처 | 이용 조건 |
|---|---|---|
| 차량 모델 | [Ddiaz Design](https://sketchfab.com/ddiaz-design) (`resource/`의 원본과 `public/models/`의 변환본) | **CC BY-NC 4.0**(크레타), **CC BY-NC-SA 4.0**(나머지 3종). 상업적 이용 불가. [상세](public/models/ATTRIBUTION.md) |
| 도시 데이터 | Project PLATEAU(국토교통성), OpenStreetMap, 국토지리원 | PLATEAU 사이트 정책(CC BY 4.0 호환), ODbL 1.0, 국토지리원 콘텐츠 이용규약. [상세](public/data/ATTRIBUTION.md) |
| 텍스처·거리 소품 | ambientCG, Blender Human Base Meshes, Google Fonts, AI 생성 이미지 | CC0 1.0, SIL OFL 1.1 등. [상세](public/textures/ATTRIBUTION.md) |

화면에 표시할 문구: 3D 도시 모델(Project PLATEAU, 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 국토지리원 표고 타일을 가공하여 제작
