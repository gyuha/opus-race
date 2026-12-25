#!/bin/bash
# 원본 다운로드(.cache/city)부터 public/data까지 전부 다시 만들고 검사한다. 필요한 것: uv, node_modules, Chrome, Blender.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/../.."
run() { uv run -q --with-requirements tools/city/requirements.txt python "tools/city/$1.py"; }
run download
run extract
run course
run city
run skyline
bash tools/city/look/build.sh
node tools/city/pack.mjs
run check
