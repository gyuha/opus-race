# 도시 데이터 출처

이 폴더의 파일은 아래 공개 자료를 게임용으로 **가공한 것**이며, 원본 그대로가 아닙니다. 각 제공 기관이 이 결과물을 보증하지 않습니다.

## 원본

| 자료 | 제공 | 이용 조건 | 쓰인 곳 |
|---|---|---|---|
| 3D 도시 모델 Project PLATEAU 시부야구·미나토구(2025년도) — 건물 LOD1/LOD2, 교량 LOD2, 도로 LOD1/LOD2/LOD3, 도시시설 LOD3, 식생 LOD1 | 국토교통성(国土交通省) | [PLATEAU 사이트 정책](https://www.mlit.go.jp/plateau/site-policy/) (CC BY 4.0 호환) | `city/`, `buildings*.json`, `course.json`의 폭, `city.json` |
| 3D 도시 모델 Project PLATEAU 신주쿠구·미나토구 — 95m 이상 건물 LOD1의 윤곽(원경) | 국토교통성(国土交通省) | [PLATEAU 사이트 정책](https://www.mlit.go.jp/plateau/site-policy/) (CC BY 4.0 호환) | `skyline.json` |
| OpenStreetMap — 도로, 횡단보도, 건물 이름, 나무 | © OpenStreetMap contributors | [ODbL 1.0](https://www.openstreetmap.org/copyright) | `course.json`의 중심선, `city.json`의 랜드마크·나무, `city/`의 횡단보도와 하라카도 건물 |
| 기반지도정보 수치표고모델 DEM5A(표고 타일), 지오이드고 | 국토지리원(国土地理院) | [국토지리원 콘텐츠 이용규약](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html) | 노면과 지면의 높이 |

게임 화면에 표시할 문구:

> 3D 도시 모델(Project PLATEAU, 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 국토지리원 표고 타일을 가공하여 제작

`course.json`과 `city.json`에는 OpenStreetMap에서 뽑은 데이터가 들어 있으므로, 이 두 파일은 ODbL 1.0에 따라 제공합니다.

## 가공 내용

- 위경도와 타원체고를 스크램블 교차로가 원점인 미터 좌표로 바꿨습니다. 높이에서 지오이드고를 뺐습니다(상수는 `projection.json`).
- 코스에서 200m 안의 건물은 LOD2, 그 밖은 LOD1입니다. 멀리 있는 낮은 건물은 뺐습니다. 건물의 항공사진 텍스처는 쓰지 않았습니다.
- 지면 메시보다 바닥이 높은 건물은 벽을 땅속까지 늘였습니다. 건물의 수평 위치는 옮기지 않았습니다.
- 코스는 상하행 차도를 합친 중심을 따르며, 모퉁이를 둥글렸습니다. 육교 두 곳의 아래는 높이 5m를 확보하려고 노면을 낮췄습니다.
- 도로 LOD3가 없는 구간의 차도 폭은 차로 수로 추정했습니다. 차선, 연석, 방호벽은 새로 만든 것입니다.
- PLATEAU에 빈터로 되어 있는 도큐 플라자 하라주쿠 '하라카도'는 OSM 윤곽과 층수로 만들었습니다.
- 나무의 모양은 실제가 아닙니다. 노면에 걸린 나무는 보도로 옮겼고, 노면에 걸린 시설물은 뺐습니다.

변환 스크립트는 `tools/city/bake.sh`입니다.
