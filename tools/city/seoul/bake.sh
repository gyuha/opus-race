#!/bin/bash
# 서울 광화문 코스를 원본 다운로드(.cache/seoul)부터 public/data/gwanghwamun까지 다시 만든다. 필요한 것: uv, node_modules.
# 끝나면 src/world/download.ts의 TOTAL_BYTES.gwanghwamun을 download.test.ts가 알려 주는 크기로 고친다.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/../../.."
for step in source route mass signs props landmarks street; do
  uv run -q --with-requirements tools/city/requirements.txt --with scikit-image==0.26.0 --with fast-simplification==0.2.0 python "tools/city/seoul/$step.py"
done
node tools/city/seoul/pack.mjs
node tools/city/seoul/pack_models.mjs
