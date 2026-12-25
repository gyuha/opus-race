"""렌더·촬영한 그림과 CC0 재질을 public/textures의 WebP로 묶는다.

재질 한 벌은 두 장이다: <이름>_c = 색, <이름>_n = (법선 x, 법선 y, 거칠기).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[3]
CACHE, OUT = ROOT / '.cache', ROOT / 'public/textures'
OUT.mkdir(parents=True, exist_ok=True)
WALLS = ['Tiles133A', 'Tiles107', 'Tiles138', 'Concrete031', 'Concrete034', 'CorrugatedSteel007A']


def even(image, radius):
    """사진에 찍힌 큰 얼룩을 지우고 골재의 결만 남긴다. 얼룩은 타일마다 되풀이되어 구름무늬로 보인다."""
    w, h = image.size
    tiled = Image.new('RGB', (w * 3, h * 3))
    for i in range(9):
        tiled.paste(image, (i % 3 * w, i // 3 * h))
    cloud = tiled.filter(ImageFilter.GaussianBlur(radius)).crop((w, h, w * 2, h * 2))
    mean = ImageStat.Stat(image).mean
    return Image.merge('RGB', [ImageChops.add(ImageChops.subtract(a, b, offset=128), Image.new('L', a.size, round(m)), offset=-128)
                               for a, b, m in zip(image.split(), cloud.split(), mean)])


def surface(name, size):
    at = lambda kind: Image.open(CACHE / f'mats/{name}/{name}_1K-JPG_{kind}.jpg').convert('RGB').resize((size, size), Image.LANCZOS)
    n = at('NormalGL').split()
    return at('Color'), Image.merge('RGB', (n[0], n[1], at('Roughness').split()[0]))


for name, source in (('asphalt', 'Asphalt025C'), ('paving', 'PavingStones128')):
    for image, kind in zip(surface(source, 1024), 'cn'):
        if name == 'asphalt':
            image = even(image, 14)
        image.save(OUT / f'{name}_{kind}.webp', quality=86, method=6)
# 벽 재질은 세로로 이어 붙인다. 실행할 때 텍스처 배열로 나눈다.
sheets = [Image.new('RGB', (512, 512 * len(WALLS))) for _ in 'cn']
for i, name in enumerate(WALLS):
    for sheet, image in zip(sheets, surface(name, 512)):
        sheet.paste(image, (0, 512 * i))
for sheet, kind in zip(sheets, 'cn'):
    sheet.save(OUT / f'walls_{kind}.webp', quality=86, method=6)

# 매장 종류별 칸(0~15). 사진 photos/shop_<이름>.webp가 있으면 렌더 대신 쓴다.
SHOPS = {0: 'konbini', 1: 'drug', 2: 'ramen', 3: 'izakaya', 4: 'fashion', 6: 'cafe', 7: 'shoes', 8: 'cosmetics', 9: 'arcade', 12: 'luxury'}
# 사진에서 남기는 자리(왼쪽, 위, 오른쪽, 아래, 0~1). 셰이더는 가운데 절반을 안쪽 벽으로, 둘레를 옆벽·바닥·천장으로 편다. 없으면 전부 쓴다.
INSIDE = {'arcade': (.05, .1, .95, 1), 'drug': (.02, .04, .98, 1), 'shoes': (.06, .12, .94, .95)}
# 다른 매장보다 밝은 사진은 이만큼 어둡게 한다.
DIM = {'cosmetics': .55}
rooms = Image.new('RGB', (4096, 2048))
for i in range(32):
    photo = Path(__file__).parent / f'photos/shop_{SHOPS.get(i)}.webp'
    source = Image.open(photo if photo.exists() else CACHE / f'rooms/{i:02d}.png')
    if i in SHOPS:
        source = source.crop([v * source.size[k % 2] for k, v in enumerate(INSIDE.get(SHOPS[i], (0, 0, 1, 1)))])
    source = source.convert('RGB').point(lambda v: int(v * DIM.get(SHOPS.get(i), 1)))
    rooms.paste(source.resize((512, 512), Image.LANCZOS), (i % 8 * 512, i // 8 * 512))
rooms.save(OUT / 'rooms.webp', quality=84, method=6)
Image.open(CACHE / 'signs/signs.png').save(OUT / 'signs.webp', quality=86, method=6, exact=False)
Image.open(CACHE / 'signs/screens.png').convert('RGB').save(OUT / 'screens.webp', quality=88, method=6)

# 간판이 내는 빛의 색: 그림의 평균(선형).
atlas = json.loads((CACHE / 'signs/atlas.json').read_text())
to_linear = [(v / 255 / 12.92 if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4) for v in range(256)]


def light(image):
    small = image.convert('RGBA')
    pixels = list(small.getdata())[::7]
    return [round(sum(to_linear[p[k]] * p[3] / 255 for p in pixels) / len(pixels), 3) for k in range(3)]


signs, screens = Image.open(CACHE / 'signs/signs.png'), Image.open(CACHE / 'signs/screens.png')
for s in atlas['sprites']:
    s['light'] = light(signs.crop((s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h'])))
atlas['screens'] = [light(screens.crop((i % 2 * 1024, i // 2 * 576, i % 2 * 1024 + 1024, i // 2 * 576 + 576))) for i in range(8)]
atlas['rooms'] = [light(rooms.crop((i % 8 * 512, i // 8 * 512, i % 8 * 512 + 512, i // 8 * 512 + 512))) for i in range(32)]
(CACHE / 'signs/lit.json').write_text(json.dumps(atlas, ensure_ascii=False))
print({p.name: p.stat().st_size // 1024 for p in sorted(OUT.glob('*.webp'))})
