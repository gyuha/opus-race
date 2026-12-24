#!/bin/bash
# 간판 글꼴(SIL OFL), 재질(ambientCG CC0), 사람 메시(Blender CC0)를 .cache에 받는다. 이미 있는 것은 다시 받지 않는다.
set -euo pipefail
cd "$(dirname "$0")/../../.."
mkdir -p .cache/fonts .cache/mats .cache/human
get() { [ -s "$2" ] || { curl -sfL -A curl -o "$2.part" "$1" && mv "$2.part" "$2"; }; }
export -f get
for f in notosansjp/NotoSansJP%5Bwght%5D notoserifjp/NotoSerifJP%5Bwght%5D delagothicone/DelaGothicOne-Regular rocknrollone/RocknRollOne-Regular reggaeone/ReggaeOne-Regular rampartone/RampartOne-Regular yuseimagic/YuseiMagic-Regular pottaone/PottaOne-Regular mochiypopone/MochiyPopOne-Regular kaiseidecol/KaiseiDecol-Bold zenantique/ZenAntique-Regular shipporimincho/ShipporiMincho-ExtraBold dotgothic16/DotGothic16-Regular trainone/TrainOne-Regular yujisyuku/YujiSyuku-Regular yujiboku/YujiBoku-Regular mplusrounded1c/MPLUSRounded1c-ExtraBold zenkakugothicnew/ZenKakuGothicNew-Black hachimarupop/HachiMaruPop-Regular kiwimaru/KiwiMaru-Medium bebasneue/BebasNeue-Regular righteous/Righteous-Regular monoton/Monoton-Regular pacifico/Pacifico-Regular oswald/Oswald%5Bwght%5D abrilfatface/AbrilFatface-Regular; do
  echo "https://raw.githubusercontent.com/google/fonts/main/ofl/$f.ttf .cache/fonts/$(basename "$f" | sed 's/%5B.*//').ttf"
done | xargs -P 8 -L1 bash -c 'get "$0" "$1"'
for m in Asphalt025C PavingStones128 Tiles133A Tiles107 Tiles138 Concrete031 Concrete034 CorrugatedSteel007A; do
  echo "https://ambientcg.com/get?file=${m}_1K-JPG.zip .cache/mats/$m.zip"
done | xargs -P 4 -L1 bash -c 'get "$0" "$1"'
for z in .cache/mats/*.zip; do [ -d "${z%.zip}" ] || unzip -q "$z" -d "${z%.zip}"; done
get https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip .cache/human/h.zip
[ -d .cache/human/human-base-meshes-bundle-v1.4.1 ] || unzip -q .cache/human/h.zip -d .cache/human
