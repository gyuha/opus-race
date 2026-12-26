"""구운 텍스처를 public/data/gwanghwamun의 webp로 옮긴다."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
for name in ('admiral', 'king', 'plates', 'haetae'):
    for kind, quality in (('n', 80), ('c', 78), ('m', 75)):
        Image.open(ROOT / f'.cache/statue/work/{name}_{kind}.png').convert('RGB').save(ROOT / f'public/data/gwanghwamun/{name}_{kind}.webp', quality=quality, method=6)
