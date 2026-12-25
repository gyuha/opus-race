"""Gemini Neon으로 만든 매장·광고 원본(.cache/neon/*.jpg)을 photos/의 WebP로 바꾼다. 원본이 없으면 저장소의 photos/를 그대로 쓴다.

uv run --with pillow python tools/city/look/photos.py
"""
from pathlib import Path

from PIL import Image

SOURCE, OUT = Path(__file__).resolve().parents[3] / '.cache/neon', Path(__file__).parent / 'photos'
for path in sorted([*SOURCE.glob('shop_*.jpg'), *(SOURCE / f'ad_{n}.jpg' for n in ('travel', 'music', 'fashion'))]):
    Image.open(path).convert('RGB').save(OUT / f'{path.stem}.webp', quality=90, method=6)
    print(path.stem)
