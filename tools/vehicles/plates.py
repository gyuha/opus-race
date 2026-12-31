"""차량 GLB의 텍스처에 있는 번호판을 한국 형식의 지어낸 번호로 다시 그린다.

uv run --with pillow python -I tools/vehicles/plates.py <NotoSansJP.ttf>
한글은 자동차 번호에 쓰지 않는 글자(카, 타, 파)라 실제로 있는 번호가 될 수 없다. 전기차의 판은 하늘색이다.
tools/assets/build_vehicle.py로 차를 다시 만들면 이것도 다시 돌린다.
"""
import io
import json
import struct
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

MODELS = Path(__file__).resolve().parents[2] / 'public/models'
WHITE, BLUE = (226, 226, 220), (150, 190, 214)
# 차: (번호, 판의 색, 판의 가로세로 비율, LOD0 그림에서의 자리 [왼쪽, 위, 오른쪽, 아래])
PLATES = {
    'creta': (('07', '카', '2941'), WHITE, 3.0, [(9, 517, 607, 721), (9, 727, 607, 930)]),
    'elantran': (('53', '타', '8160'), WHITE, 2.1, [(0, 0, 512, 512)]),
    'ioniq5n': (('31', '파', '7724'), BLUE, 2.1, [(0, 0, 512, 512)]),
    'ioniq6': (('68', '타', '5093'), BLUE, 2.0, [(4, 260, 508, 508)]),
    'kona': (('126', '카', '4037'), BLUE, 4.7, [(343, 353, 1007, 491)]),
}
# 한글은 획으로 그린다: 0..1 칸 안의 선분. 앞은 닿소리, 뒤의 둘은 ㅏ다
STROKES = {
    '카': [(.06, .08, .52, .08), (.52, .08, .46, .46), (.46, .46, .14, .86), (.10, .44, .47, .40)],
    '타': [(.08, .08, .54, .08), (.08, .08, .08, .80), (.08, .43, .52, .43), (.08, .80, .56, .76)],
    '파': [(.03, .10, .57, .10), (.18, .10, .20, .76), (.42, .10, .40, .76), (.01, .80, .60, .76)],
}
for lines in STROKES.values():
    lines += [(.76, .0, .76, .92), (.76, .42, 1., .42)]


def draw(text, color, ratio, font_path):
    h = 400
    w = round(h * ratio)
    plate = Image.new('RGB', (w, h), color)
    pen = ImageDraw.Draw(plate)
    long_ = ratio > 4
    size = round(h * (.80 if long_ else min(.72, .192 * ratio)))
    font = ImageFont.truetype(font_path, size)
    font.set_variation_by_axes([700])
    cap = font.getbbox('8')
    tall, gap, ink = cap[3] - cap[1], size * .05, (24, 26, 30)
    hangul = tall * .86
    front, _, back = text
    total = font.getlength(front) + gap + hangul + gap * 5 + font.getlength(back)
    x, y = (w - total) / 2, (h - tall) / 2
    pen.text((x, y - cap[1]), front, font=font, fill=ink)
    x += font.getlength(front) + gap
    stroke = round(tall * .115)
    for a, b, c, d in STROKES[text[1]]:
        p, q = (x + a * hangul, y + .04 * tall + b * tall), (x + c * hangul, y + .04 * tall + d * tall)
        pen.line([p, q], fill=ink, width=stroke)
        for u, v in (p, q):
            pen.ellipse([u - stroke / 2, v - stroke / 2, u + stroke / 2, v + stroke / 2], fill=ink)
    pen.text((x + hangul + gap * 5, y - cap[1]), back, font=font, fill=ink)
    edge = 10
    pen.rounded_rectangle([edge, edge, w - edge, h - edge], 34, outline=tuple(round(v * .42) for v in color), width=7)
    for k in (.2, .8):  # 봉인과 볼트
        pen.ellipse([w * k - 11, 24, w * k + 11, 46], fill=(120, 122, 124), outline=(60, 60, 62), width=3)
    # 눌러 만든 글자의 그늘과, 아래로 갈수록 짙은 빗물 때
    plate = Image.blend(plate, plate.filter(ImageFilter.GaussianBlur(5)), .25)
    dirt = Image.linear_gradient('L').resize((w, h)).point(lambda v: round(v * .22))
    return Image.composite(Image.new('RGB', (w, h), (92, 86, 78)), plate, dirt)


def patch(path, car):
    raw = path.read_bytes()
    size = struct.unpack('<I', raw[12:16])[0]
    doc, blob = json.loads(raw[20:20 + size]), raw[28 + size:]
    text, color, ratio, spots = PLATES[car]
    target = next(i for i in doc['images'] if i['name'] == f'{car}_atlas')
    chunks = [blob[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] if v.get('buffer', 0) == 0 and 'EXT_meshopt_compression' not in v.get('extensions', {}) else None for v in doc['bufferViews']]
    k = target['bufferView']
    atlas = Image.open(io.BytesIO(chunks[k])).convert('RGB')
    scale = atlas.width / 2048
    plate = draw(text, color, ratio, sys.argv[1]).transpose(Image.FLIP_TOP_BOTTOM)  # 그림은 위아래가 뒤집혀 있다
    for spot in spots:
        a, b, c, d = (round(v * scale) for v in spot)
        atlas.paste(plate.resize((c - a, d - b), Image.LANCZOS), (a, b))
    out = io.BytesIO()
    atlas.save(out, 'JPEG', quality=90, subsampling=0)
    old, new = doc['bufferViews'][k], out.getvalue()
    # 새 그림은 끝에 붙이지 않고 제자리의 바이트를 갈아 끼운 뒤 뒤의 자리를 민다
    start, end = old.get('byteOffset', 0), old.get('byteOffset', 0) + old['byteLength']
    stop = (end + 3) // 4 * 4
    fresh = new + bytes(-len(new) % 4)
    move = len(fresh) - (stop - start)
    for view in doc['bufferViews']:
        for place in [view if view.get('buffer', 0) == 0 else None, view.get('extensions', {}).get('EXT_meshopt_compression')]:
            if place and place.get('buffer', 0) == 0 and place.get('byteOffset', 0) >= stop:
                place['byteOffset'] += move
    old['byteLength'] = len(new)
    blob = blob[:start] + fresh + blob[stop:]
    doc['buffers'][0]['byteLength'] = len(blob)
    head = json.dumps(doc, ensure_ascii=False, separators=(',', ':')).encode()
    head += b' ' * (-len(head) % 4)
    path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(head) + len(blob)) + struct.pack('<II', len(head), 0x4E4F534A) + head + struct.pack('<II', len(blob), 0x004E4942) + blob)


for car in PLATES:
    for level in range(3):
        patch(MODELS / f'{car}_lod{level}.glb', car)
