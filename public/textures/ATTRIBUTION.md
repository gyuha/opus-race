# 텍스처와 거리 소품의 출처

간판, 광고, 매장, 전광판의 상호와 제품은 모두 가상이며, 지명과 도로 표지만 실제 이름입니다. 모든 그림은 미리 구운 이미지이고 글꼴 파일은 배포하지 않습니다.

| 파일 | 원본 | 이용 조건 |
|---|---|---|
| `asphalt_*`, `paving_*`, `walls_*` | [ambientCG](https://ambientcg.com) Asphalt025C, PavingStones128, Tiles133A, Tiles107, Tiles138, Concrete031, Concrete034, CorrugatedSteel007A | [CC0 1.0](https://docs.ambientcg.com/license/) |
| `signs.webp`, `screens.webp`의 글자 | [Google Fonts](https://github.com/google/fonts/tree/main/ofl) 26종(목록은 `tools/city/look/download.sh`) | [SIL OFL 1.1](https://openfontlicense.org) |
| `signs.webp`, `screens.webp`의 제품·풍경 사진 | **AI 생성 이미지** 11장(아래 목록) | 실제 인물·상표를 본뜨지 않도록 만든 가상 이미지 |
| `rooms.webp`의 매장 | **AI 생성 이미지** 10장(아래 목록). 나머지 방은 직접 만든 모델을 Blender로 렌더링 | 위와 같음 |
| `../models/street/people.glb`, `walkers.*` | [Blender Human Base Meshes](https://www.blender.org/download/demo-files/) 1.4.1을 줄이고 옷 모양으로 바꾼 것 | CC0 1.0 |
| `../models/street/props.glb` | 직접 만든 모델 | — |

## AI 생성 이미지의 원본

원본은 `tools/city/look/photos/`에 있다.

| 생성 도구 | 파일 |
|---|---|
| Gemini (8장) | `ad_beer`, `ad_burger`, `ad_cosmetics`, `ad_greentea`, `ad_perfume`, `ad_phone`, `ad_sneaker`, `ad_soda` |
| 로컬 Draw Things의 `qwen_image_2.1_turbo` (13장, 교체 예정) | `ad_fashion`, `ad_music`, `ad_travel`, `shop_arcade`, `shop_cafe`, `shop_cosmetics`, `shop_drug`, `shop_fashion`, `shop_izakaya`, `shop_konbini`, `shop_luxury`, `shop_ramen`, `shop_shoes` |

만드는 방법은 `tools/city/look/build.sh`에 있습니다.
