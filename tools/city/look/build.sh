#!/bin/bash
# 간판, 매장, 소품, 사람을 다시 만든다. bake.sh의 city.py 다음에 실행한다. 필요한 것: uv, node_modules, Chrome, Blender.
# 매장·광고 사진(photos/)은 Gemini Neon으로 만들어 둔 것을 쓴다. 원본을 바꾸면 photos.py로 옮긴다.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/../../.."
bash tools/city/look/download.sh
blend() { blender -b "$@" >.cache/tmp/blender-$RANDOM.log; }
mkdir -p .cache/tmp public/models/street
blend --factory-startup --python-exit-code 1 --python tools/city/look/props.py -- "$PWD/.cache/props/props" &
blend .cache/human/*/human_base_meshes_bundle.blend --python-exit-code 1 --python tools/city/look/people.py -- "$PWD/.cache/props/people" &
for job in $(jobs -p); do wait "$job"; done
cp .cache/props/props/props.glb .cache/props/people/{people.glb,walkers.bin,walkers.json} public/models/street/
# 방 그림은 한 장에 12초쯤 걸린다.
[ -s .cache/rooms/31.png ] || blend .cache/props/people/people.blend --python-exit-code 1 --python tools/city/look/rooms.py -- "$PWD/.cache/rooms"
node tools/city/look/signs.ts
uv run -q --with pillow python -W ignore tools/city/look/textures.py
uv run -q --with-requirements tools/city/requirements.txt python tools/city/dress.py
