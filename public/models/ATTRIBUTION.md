# 차량 모델 출처와 라이선스

이 폴더의 `<차>_lod0..2.glb`는 아래 원본을 게임용으로 변환한 파일이다. 크레타, 아반떼 N, 아이오닉 5 N, 코나의 원본 작성자는 [Ddiaz Design](https://sketchfab.com/ddiaz-design)이며 상업적으로 쓸 수 없다. 아이오닉 6의 원본 작성자는 [tonielpro520](https://sketchfab.com/tonielpro520)이며 출처를 밝히면 상업적으로도 쓸 수 있다. 원본의 출처 정보는 각 GLB의 `asset.extras`에도 들어 있다.

| 파일 | 원본 제목 | 원본 라이선스 | 변환 파일의 라이선스 |
| --- | --- | --- | --- |
| `creta_lod*.glb` | [2020 Hyundai ix25 - 2022 Hyundai Creta](https://sketchfab.com/3d-models/2020-hyundai-ix25-2022-hyundai-creta-fa88bbdbe0df406b8eab167b9591d2f2) | [CC BY-NC 4.0](http://creativecommons.org/licenses/by-nc/4.0/) | CC BY-NC 4.0 |
| `elantran_lod*.glb` | [2024 Hyundai Elantra N](https://sketchfab.com/3d-models/2024-hyundai-elantra-n-4ba1b1b0eb844e318cc708ada1f2f51f) | [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) | CC BY-NC-SA 4.0 (동일조건변경허락) |
| `ioniq5n_lod*.glb` | [2024 Hyundai Ioniq 5 N NPX1 Concept](https://sketchfab.com/3d-models/2024-hyundai-ioniq-5-n-npx1-concept-357dc384d32342dea4be8f2511b969b3) | [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) | CC BY-NC-SA 4.0 (동일조건변경허락) |
| `ioniq6_lod*.glb` | [2023 Hyundai Ioiq 6](https://sketchfab.com/3d-models/2023-hyundai-ioiq-6-5ae73f32c4fb4e1cb291944a1ea007ed) | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) | CC BY 4.0 |
| `kona_lod*.glb` | [2024 Hyundai Kona Electric](https://sketchfab.com/3d-models/2024-hyundai-kona-electric-897f9ee7eeda4b989f030988e237ae9a) | [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) | CC BY-NC-SA 4.0 (동일조건변경허락) |

`resource/`의 다음 원본 GLB 5개도 표의 원본과 같은 작성자·라이선스이며, 이 프로젝트에서 수정하지 않은 파일이다: `2020_hyundai_ix25_-_2022_hyundai_creta.glb`(크레타), `2024_hyundai_elantra_n.glb`(아반떼 N), `2024_hyundai_ioniq_5_n_npx1_concept.glb`(아이오닉 5 N NPX1), `2023_hyundai_ioiq_6.glb`(아이오닉 6), `2024_hyundai_kona_electric.glb`(코나 일렉트릭).

## 변경 사항

다섯 대 모두 `tools/assets/build_vehicle.py`로 다음과 같이 바꿨다.

- 단위, 방향, 원점을 통일하고 축거를 실제 차에 맞춰 균일하게 확대·축소했다.
- 실내처럼 바깥에서 보이지 않는 면을 지우고, 이음새로 뒤가 비치지 않도록 안쪽에 검은 면을 넣었다. 유리는 불투명하게 바꿨다.
- 삼각형을 감축해 거리별 모델 세 개로 나눴다.
- 재질을 도장, 유리, 등화 등 몇 가지로 병합하고 텍스처를 한 장으로 줄였다. 카본을 뺀 법선맵은 지웠다.
- 도장 색은 게임에서 바꾸고, 등화의 발광을 다시 만들었다.
- 바퀴와 앞 캘리퍼를 따로 움직이도록 나눴다.
- 번호판을 지어낸 한국 번호로 바꿨다(`tools/vehicles/plates.py`). 크레타, 아이오닉 6, 코나는 앞뒤 모두, 앞 번호판이 없는 아반떼 N(elantran)과 아이오닉 5 N은 뒤만이다. 실제 번호와 겹치지 않게, 자동차 번호에 쓰지 않는 글자 "카", "타", "파"를 넣었다. 전기차는 하늘색 판이다.
- 크레타는 뒷면의 "北京现代" 글자와 "ix25" 엠블럼을 지웠다.
- 크레타 타이어 텍스처의 볼트 칸에 남아 있던 다른 회사의 이름과 로고를 볼트 색으로 덮었다.
- 아이오닉 6을 뺀 네 대는 타이어 옆면에 있던 타이어 회사 이름과 로고를 지웠다.
- 아이오닉 5 N은 뒤에서 타이어가 보이도록 뒤범퍼 양 끝의 아랫부분을 잘라 냈다.
- 아이오닉 6은 무늬가 없던 타이어에 홈을 그려 넣었다. 투명한 램프 커버는 지웠다.
