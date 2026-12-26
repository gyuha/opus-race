# 서울 광화문 코스의 자료 출처

| 쓰임 | 자료 | 조건과 표시 |
|---|---|---|
| 도로, 차로 수, 횡단보도, 보도와 광장, 건물 윤곽·높이·층수, 담, 가로등·나무·지하철 출입구·정류장·잔디 자리 | OpenStreetMap | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). 이 폴더의 JSON과 GLB는 OSM에서 만든 것이다. 2026-12-25에 Overpass API로 받았다. |
| 노면 높이, 지면, 북악산·인왕산·북한산·남산 | Copernicus DEM GLO-30 | © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. |
| 표지판, 현판, 노면 글자, 간판(`signs.webp`)의 글꼴 | Noto Sans KR, Noto Serif KR, Black Han Sans, Jua, Gowun Batang, Song Myung, Nanum Brush Script, Do Hyeon ([google/fonts](https://github.com/google/fonts/tree/main/ofl)) | 모두 [SIL Open Font License 1.1](https://openfontlicense.org). 글꼴 파일은 배포하지 않고 그림으로만 쓴다. |
| 광화문, 월대, 해태, 궁궐 담, 동십자각, 세종문화회관, 비각, 보신각, 종로타워, 일주문, 옛 시청과 신청사, 대한문, 덕수궁 돌담, 승차대(`landmarks.glb`), 거리 소품(`props.glb`) | 직접 만듦(`tools/city/seoul/landmarks.py`, `props.py`) | 지하철 출입구, 건물 1층의 점포와 로비, 옥상 광고판(`frontage.py`), 광장의 바닥분수·화단·배너(`plaza.py`)는 실제 시설을 옮긴 것이 아니라 지어낸 것이다. 역 이름과 출구 번호만 실제 이름이고 운영사 로고는 쓰지 않았다. |
| 해태(`landmarks.glb`, `haetae_*.webp`) | 직접 만듦(`tools/city/seoul/statue/haetae.py`, `haetae_low.py`) | 실물 조각을 베끼지 않고 앉은 자세만 비슷하게 새로 만든 상이다. |
| 이순신상·세종대왕상과 받침(`landmarks.glb`), 청동 텍스처(`admiral_*.webp`, `king_*.webp`, `plates_*.webp`) | 직접 만듦(`tools/city/seoul/statue/`, Blender). 몸의 바탕은 Blender Studio의 [Human Base Meshes](https://www.blender.org/download/demo-files/) | 바탕 메시는 CC0. 얼굴, 옷, 갑옷, 어좌, 부조는 새로 만들었다. 실제 동상처럼 서 있거나 앉아 있지만 생김새와 무늬는 실물 조각을 옮긴 것이 아니며, 실물 사진은 텍스처에 쓰지 않았다. 받침의 글자는 Noto Serif KR(SIL OFL 1.1)로 만든 형상이다. |

생성형 이미지는 쓰지 않았다. 간판·배너·광고의 상호와 문구는 모두 지어낸 것이고, 도로 표지의 지명은 실제 이름이지만 실제 표지판의 배치를 옮긴 것은 아니다.
한국 정부의 정밀 지도 자료는 쓰지 않았다. 만드는 스크립트는 `tools/city/seoul/bake.sh`다.

## 건물 높이

`buildings.json`의 마지막 칸 `heightFrom`에 높이가 어디서 왔는지 적혀 있다.

- `public`: `tools/city/seoul/heights.json`에 적은 공개 자료. 건물마다 출처 주소가 있다.
- `height`: OSM의 `height`
- `levels`: OSM의 층수 × 층고. 층고는 높이와 층수가 모두 있는 서울 도심 건물의 중앙값이다.
- `guess`: 바닥 넓이로 정한 추정값

높이만 바꾸려면 `heights.json`에 `"osm_way_번호": {"height": m, "source": 주소}`를 넣고 다시 만든다.

## 크기를 맞출 때 참고한 글

- 광화문 문루의 폭과 높이 비례, 야간 조명의 색: 정면 야경 사진을 눈으로 비교해 어림했다. 사진은 저장소에 넣지 않았고 텍스처에도 쓰지 않았다.
- 광화문 월대 48.7×29.7×0.7m: [쿠키뉴스 2023-10-15](https://www.kukinews.com/article/view/kuk202310150032)
- 이순신장군상 17m(좌대 포함): [서울시 내 손안에 서울](https://mediahub.seoul.go.kr/archives/2019630)
- 세종대왕상 6.2m와 기단 11.5×9.2×3.3m(2009년 계획): [쿠키뉴스 2009-04-16](https://www.kukinews.com/article/view/kuk200904160073)
- 광장 폭 60m, 차도 양방향 7~9차로: [내 손안에 서울](https://mediahub.seoul.go.kr/archives/2003655), [서울신문 2022-01-26](https://m.go.seoul.co.kr/news/2022/01/26/20220126011026)
