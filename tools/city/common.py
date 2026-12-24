"""tools/city 공통: 경로, 좌표 변환, DEM 조회.

게임 좌표: 1단위 = 1m, +X 동쪽, +Y 위, −Z 북쪽. 원점은 시부야 스크램블 교차로 중심.
"""
import json
import math
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / '.cache/city'
TILES = CACHE / 'tiles'
WORK = CACHE / 'work'
PUBLIC = ROOT / 'public/data'

# 원점의 위경도. OSM의 스크램블 교차로 노드 부근이다.
ORIGIN_LON = 139.70058
ORIGIN_LAT = 35.65948
# 상세 타일을 받을 상자(코스에서 200m 이상)와 원경 상자. (서, 남, 동, 북)
DETAIL_BOX = (139.6970, 35.6555, 139.7155, 35.6720)
FAR_BOX = (139.6880, 35.6470, 139.7245, 35.6820)

# WGS84
_A = 6378137.0
_F = 1 / 298.257223563
_E2 = _F * (2 - _F)


def geodetic_to_ecef(lon, lat, h):
    lon, lat = np.radians(lon), np.radians(lat)
    n = _A / np.sqrt(1 - _E2 * np.sin(lat) ** 2)
    return np.stack([(n + h) * np.cos(lat) * np.cos(lon),
                     (n + h) * np.cos(lat) * np.sin(lon),
                     (n * (1 - _E2) + h) * np.sin(lat)], -1)


def ecef_to_geodetic(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    lon = np.arctan2(y, x)
    r = np.hypot(x, y)
    lat = np.arctan2(z, r * (1 - _E2))
    for _ in range(4):
        n = _A / np.sqrt(1 - _E2 * np.sin(lat) ** 2)
        h = r / np.cos(lat) - n
        lat = np.arctan2(z, r * (1 - _E2 * n / (n + h)))
    return np.degrees(lon), np.degrees(lat), h


# 원점에서의 1도당 거리(m). 코스 범위(약 1.5km)에서는 평면 근사 오차가 수 cm다.
_s = math.sin(math.radians(ORIGIN_LAT))
M_PER_LON = math.radians(1) * _A / math.sqrt(1 - _E2 * _s * _s) * math.cos(math.radians(ORIGIN_LAT))
M_PER_LAT = math.radians(1) * _A * (1 - _E2) / (1 - _E2 * _s * _s) ** 1.5


def lonlat_to_xz(lon, lat):
    return (np.asarray(lon) - ORIGIN_LON) * M_PER_LON, -(np.asarray(lat) - ORIGIN_LAT) * M_PER_LAT


def xz_to_lonlat(x, z):
    return np.asarray(x) / M_PER_LON + ORIGIN_LON, -np.asarray(z) / M_PER_LAT + ORIGIN_LAT


class Dem:
    """국토지리원 DEM5A(z15 PNG). 표고(m)를 돌려준다. 자료가 없는 곳은 NaN."""

    def __init__(self):
        from PIL import Image
        self.tiles = {}
        for path in (CACHE / 'dem').glob('*.png'):
            x, y = map(int, path.stem.split('_'))
            rgb = np.asarray(Image.open(path).convert('RGB')).astype(np.int64)
            v = rgb[..., 0] * 65536 + rgb[..., 1] * 256 + rgb[..., 2]
            h = np.where(v < 2 ** 23, v, v - 2 ** 24) * 0.01
            self.tiles[x, y] = np.where(v == 2 ** 23, np.nan, h)

    def elevation(self, x, z):
        """게임 좌표 (x, z)의 표고. 쌍선형 보간."""
        lon, lat = xz_to_lonlat(np.atleast_1d(x).astype(float), np.atleast_1d(z).astype(float))
        n = 2 ** 15 * 256
        px = (lon + 180) / 360 * n - 0.5
        py = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - 0.5
        ix, iy = np.floor(px).astype(int), np.floor(py).astype(int)
        fx, fy = px - ix, py - iy
        total, weight = np.zeros(len(px)), np.zeros(len(px))
        for dx, dy, w in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)),
                          (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
            v = self._pixel(ix + dx, iy + dy)
            ok = ~np.isnan(v)
            total[ok] += (v * w)[ok]
            weight[ok] += w[ok]
        return np.where(weight > 0.2, total / np.maximum(weight, 1e-9), np.nan)

    def _pixel(self, ix, iy):
        out = np.full(len(ix), np.nan)
        for key, tile in self.tiles.items():
            m = (ix // 256 == key[0]) & (iy // 256 == key[1])
            out[m] = tile[iy[m] % 256, ix[m] % 256]
        return out


def geoid_height():
    """원점의 지오이드고(m). 타원체고 − 지오이드고 = 표고."""
    return float(json.loads((CACHE / 'geoid.json').read_text())['OutputData']['geoidHeight'])
