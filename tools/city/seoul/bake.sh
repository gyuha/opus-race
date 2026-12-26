#!/bin/bash
# 서울 광화문 코스를 원본 다운로드(.cache/seoul)부터 public/data/gwanghwamun까지 다시 만든다. 필요한 것: uv, node_modules, Blender 5.2와 .cache/human의 Human Base Meshes(tools/assets와 같은 것).
# 끝나면 src/world/download.ts의 TOTAL_BYTES.gwanghwamun을 download.test.ts가 알려 주는 크기로 고친다.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/../../.."
step() {
  uv run -q --with-requirements tools/city/requirements.txt --with scikit-image==0.26.0 --with fast-simplification==0.2.0 python "tools/city/seoul/$1.py"
}
sculpt() { blender -b --factory-startup --python-exit-code 1 --python "tools/city/seoul/statue/$1.py" -- "${@:2}"; }

for name in source route mass signs props; do step "$name"; done
# 두 동상: 옷(천 시뮬레이션) → 부품 → 저해상도와 UV → 텍스처. 확인용 그림은 statue/review.py가 그린다.
for name in admiral king; do
  sculpt "$name"
  sculpt "${name}_parts"
  sculpt low "$name"
  sculpt bake "$name"
done
sculpt pedestal
sculpt export
# 해태: 거리장으로 새긴 모양 → 저해상도와 텍스처
step statue/haetae
sculpt haetae_low
step statue/webp
step landmarks
step street
step frontage                                                # 1층과 옥상, 광장(plaza.py). landmarks가 비운 폴더에 더하므로 그 뒤에 돌린다
node tools/city/seoul/pack.mjs
node tools/city/seoul/pack_models.mjs
