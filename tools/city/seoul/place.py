"""서울 광화문 코스의 자리와 경로. tools/city의 함수를 그대로 쓰도록 common의 원점, 경로, DEM을 바꿔 끼운다.

이 폴더의 스크립트는 tools/city의 다른 모듈보다 먼저 이 모듈을 읽어야 한다. 원점은 세종대로사거리 가운데다.
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
sys.path.append(str(Path(__file__).resolve().parents[1]))
import common  # noqa: E402

common.CACHE = common.ROOT / '.cache/seoul'
common.WORK = common.CACHE / 'work'
common.PUBLIC = common.ROOT / 'public/data/gwanghwamun'
common.ORIGIN_LON, common.ORIGIN_LAT = 126.97700, 37.56985
common.FAR_BOX = (126.9560, 37.5510, 127.0010, 37.5920)
_s = math.sin(math.radians(common.ORIGIN_LAT))
common.M_PER_LON = math.radians(1) * common._A / math.sqrt(1 - common._E2 * _s * _s) * math.cos(math.radians(common.ORIGIN_LAT))
common.M_PER_LAT = math.radians(1) * common._A * (1 - common._E2) / (1 - common._E2 * _s * _s) ** 1.5


class Dem:
    """Copernicus DEM GLO-30. 칸은 약 30m이고 건물과 나무의 높이가 섞인 표면 고도(m)다.

    elevation은 맨땅의 추정값이다. 도심에서는 둘레 약 200m에서 낮은 곳을 이어 건물을 지우고, 산(해발 60~95m 위)에서는 원본을 쓴다.
    """

    def __init__(self):
        from PIL import Image
        from scipy.ndimage import gaussian_filter, grey_opening, percentile_filter
        Image.MAX_IMAGE_PIXELS = None
        tiles = [np.asarray(Image.open(common.CACHE / f'dem/Copernicus_DSM_COG_10_N37_00_E{lon}_00_DEM.tif')) for lon in (126, 127)]
        # 북쪽부터, 1도에 3600칸. 북위 37.45~37.75, 동경 126.85~127.15만 쓴다.
        self.west, self.north = 126.85, 37.75
        self.surface_grid = np.concatenate(tiles, 1).astype(float)[900:1980, 3060:4140]
        low = gaussian_filter(percentile_filter(grey_opening(self.surface_grid, 7), 30, 5), 1.5)
        w = np.clip((low - 60) / 35, 0, 1)
        self.ground_grid = low * (1 - w) + self.surface_grid * w

    def _read(self, grid, x, z):
        lon, lat = common.xz_to_lonlat(np.atleast_1d(x).astype(float), np.atleast_1d(z).astype(float))
        px, py = (lon - self.west) * 3600, (self.north - lat) * 3600
        ix, iy = np.floor(px).astype(int), np.floor(py).astype(int)
        fx, fy = px - ix, py - iy
        return ((grid[iy, ix] * (1 - fx) + grid[iy, ix + 1] * fx) * (1 - fy) + (grid[iy + 1, ix] * (1 - fx) + grid[iy + 1, ix + 1] * fx) * fy)

    def elevation(self, x, z):
        return self._read(self.ground_grid, x, z)

    def surface(self, x, z):
        return self._read(self.surface_grid, x, z)


common.Dem = Dem
