"""매장 내부와 광고 사진을 로컬 이미지 모델로 만들어 photos/에 둔다. 켜 둔 Draw Things의 API 서버(127.0.0.1:7860)가 필요하다. 한 장에 1분쯤 걸린다.

uv run --with pillow python tools/city/look/photos.py [이름…]  이름을 주지 않으면 없는 것만 만든다. ad_soda 등 여기에 없는 8장은 Gemini로 만들었다.
"""
import base64
import io
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

OUT = Path(__file__).parent / 'photos'
ROOM = ("Photorealistic straight-on interior photograph taken from the middle of the open shop front, strict one-point perspective, eye level, camera centered, the room fills the entire frame edge to edge "
        "with both side walls, floor and ceiling visible, no door frame. {} At night, interior lights on. No readable text, no logos. Realistic, sharp, detailed.")
AD = "Photorealistic premium advertising photograph, 16:9 billboard. {} Subject on the left third, the right half is empty smooth background for copy. No text, no letters, no logos, no watermark."
JOBS = {
    'shop_konbini': (ROOM, 'A bright Japanese convenience store: rows of white fluorescent lights, low shelves packed with colorful snacks, glass drink refrigerators along the back wall, checkout counter on the right, glossy white tile floor.'),
    'shop_drug': (ROOM, 'A crowded Japanese drugstore: very bright white light, narrow aisles, shelves up to the ceiling crammed with colorful cosmetics and medicine boxes, blank yellow price cards everywhere, discount bins at the front.'),
    'shop_ramen': (ROOM, 'A small ramen restaurant: long wooden counter with red stools, steam rising from pots in the open kitchen behind, warm light bulbs, dark wood walls, bowls stacked on shelves.'),
    'shop_izakaya': (ROOM, 'A lively izakaya: wooden tables and stools, red paper lanterns hanging from the ceiling, sake bottles on back shelves, warm amber light, a few customers seen from behind.'),
    'shop_fashion': (ROOM, 'A modern clothing boutique: garment racks on both sides, folded sweaters on a center table, mannequins in coats, track spotlights, pale wood floor, white walls.'),
    'shop_luxury': (ROOM, 'A luxury jewelry and watch store: glowing glass showcases, marble floor, brass details, dark wood panels, soft golden light.'),
    'shop_cafe': (ROOM, 'A cozy coffee shop: espresso bar at the back, pendant lamps, small wooden tables, plants, brick wall, a barista in an apron, warm light.'),
    'shop_shoes': (ROOM, 'A sneaker store: illuminated wall shelves full of colorful unbranded sneakers on both side walls and the back wall, bench in the middle, bright white light.'),
    'shop_cosmetics': (ROOM, 'A cosmetics store: pink and white illuminated shelves with neat rows of small bottles and lipsticks, round mirrors, glossy white floor, very bright.'),
    'shop_arcade': (ROOM, 'A Japanese game center: two rows of claw crane machines filled with plush toys, neon pink and cyan lights, reflective floor.'),
    'ad_travel': (AD, 'Snow-capped Mount Fuji at sunrise above a sea of clouds, with a red pagoda and autumn leaves in the left foreground, vivid clear sky.'),
    'ad_fashion': (AD, 'An adult fashion model, fictional person, wearing an elegant long camel wool coat and scarf, walking, seen from the side, studio with deep teal backdrop, dramatic light.'),
    'ad_music': (AD, 'A concert stage seen from the crowd: silhouette of a singer with a microphone, magenta and blue light beams, haze, raised hands in the foreground.'),
}
for name in sys.argv[1:] or JOBS:
    if (OUT / f'{name}.webp').exists() and not sys.argv[1:]:
        continue
    form, text = JOBS[name]
    start = time.time()
    body = {'prompt': form.format(text), 'negative_prompt': 'text, letters, logo, watermark, brand, blurry, distorted, door frame, window frame', 'width': 1024 if form is ROOM else 1280, 'height': 640 if form is ROOM else 704,
            'steps': 10, 'guidance_scale': 1, 'seed': 4242, 'batch_count': 1}
    r = urllib.request.Request('http://127.0.0.1:7860/sdapi/v1/txt2img', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    data = json.load(urllib.request.urlopen(r, timeout=900))
    image = Image.open(io.BytesIO(base64.b64decode(data['images'][0].split(',')[-1])))
    image.convert('RGB').save(OUT / f'{name}.webp', quality=90, method=6)
    print(name, round(time.time() - start), flush=True)
