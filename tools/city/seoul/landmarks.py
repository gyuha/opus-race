"""광화문, 월대, 해태, 궁궐 담, 동십자각, 두 동상, 세종문화회관, 기념비전, 버스 승차대를 만들어 .cache/seoul/work/models에 쓴다.

자리와 바닥 윤곽은 OSM, 크기는 공개된 치수와 사진에서 어림한 것이다. 해태는 실물을 베끼지 않고 새로 만든 상이다.
두 동상과 받침, 해태의 형상은 statue/가 만든다.
야간 투광은 정점마다 역제곱으로 구워 넣는다. mass.py 다음에 실행하고 pack_models.mjs로 묶는다.
"""
import json
import math
import shutil
from pathlib import Path

import numpy as np
import shapely
import shapely.affinity
from shapely import LineString, Polygon

import place  # noqa: F401
import city
import stream
from city import CURB, Course, Terrain, gridded, triangulate
from common import CACHE, WORK, lonlat_to_xz
from mass import STATUES, polygon_of
from kit import ASHLAR, BRONZE, CARVED, CURTAIN, DANCHEONG, EAVE, GLASS, GLOW, GRANITE, HALL, LEAF, PARAPET, PLAIN, SLAB, TILES, WOOD, Lamp, Model, beam, box, flat_normal, lathe, linear, outward, planar_uv, rod, sheet

city.BLEND = 60.0
OUT = WORK / 'models'
STATUE = CACHE.parent / 'statue/work'
LAMPS = json.loads((Path(__file__).parent / 'statue/lamps.json').read_text())
STONE, PALE, RED, GREEN = '#cfc8c5', '#d6d2ce', '#9c4029', '#7d9460'
ROOF, WHITE = '#1a2c46', '#a3b1c3'
TILE = '#868d90'                                             # 바랜 회색 기와
WARM, AMBER = '#fff0e2', '#ffd3a0'
EAVE_LIGHT = '#fcf7d2'                                      # 처마 밑의 황록색 상향 조명. 단청의 모든 색이 이 빛 하나로 묶인다
MORICHO, POBYEOK, DOOR, PANES, SOFFIT = (100 * i for i in range(5))   # DANCHEONG의 무늬. uv의 v에 더한다
DEOKSU_WALL = 26658458
PALACE_WALLS = (236942292, 279963627, 370282518)


def face(shape, size, place_at, normal):
    """평면 도형을 격자로 잘라 공간에 놓는다. place_at은 (n, 3, 2)를 (n, 3, 3)으로 바꾼다."""
    tri = place_at(gridded(shape, size) if size else np.concatenate([v[f] for v, f in [triangulate(shape)]]))
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    tri[(n @ np.array(normal, float)) < 0] = tri[(n @ np.array(normal, float)) < 0][:, ::-1]
    return tri


# ── 한옥 지붕 ─────────────────────────────────────────────────
class Roof:
    """처마 반폭 (w, d)에서 안쪽 반폭 (r, q)까지 h만큼 오르는 네 면의 지붕. 추녀 쪽이 들리고 밖으로 나온다. rise는 용마루 양 끝이 들리는 높이."""

    def __init__(self, w, d, r, q, y, h, lift=.9, sag=.42, rise=0.0):
        self.w, self.d, self.r, self.q, self.y, self.h, self.lift, self.sag, self.rise = w, d, r, q, y, h, lift, sag, rise

    def at(self, side, u, t):
        """side 0 앞, 1 오른쪽, 2 뒤, 3 왼쪽. u는 -1~1, t는 처마 0에서 용마루 1."""
        corner = np.abs(u) ** 4 * (1 - t) ** 2
        w, d = self.w + (self.r - self.w) * t + .3 * corner, self.d + (self.q - self.d) * t + .3 * corner
        y = self.y + self.h * (t * (1 - self.sag) + self.sag * t * t) + self.lift * corner + self.rise * t ** 3 * (u * u if side % 2 == 0 else 1)
        a, b = (u * w, d) if side % 2 == 0 else (u * d, w)
        x, z = [(a, b), (b, -a), (-a, -b), (-b, a)][side]
        return np.stack(np.broadcast_arrays(x, y, z), -1)

    def under(self, side, u, t, thick):
        """서까래의 밑면. 기와면보다 완만해 공포 바로 위에 얹힌다."""
        p = self.at(side, u, t)
        p[..., 1] -= thick + self.h * .85 * (t * (1 - self.sag) + self.sag * t * t)
        return p

    def build(self, m, lit, body, rafter=.36, ridge=True, scale=1.0, tile=ROOF):
        t = np.linspace(0, 1, 9)
        thick = .3 * scale
        for side in range(4):
            half = self.w if side % 2 == 0 else self.d
            u = np.linspace(-1, 1, max(9, int(half * 2)) + 1)
            u = np.sign(u) * (1 - (1 - np.abs(u)) ** 1.25)
            uu, tt = np.meshgrid(u, t)
            top = self.at(side, uu, tt)
            tri, n, quad = sheet(top)
            run = math.hypot((self.d - self.q) if side % 2 == 0 else (self.w - self.r), self.h)
            uv = quad(np.stack([uu * (half + ((self.r if side % 2 == 0 else self.q) - half) * tt), tt * run], -1))
            m.add((tri, n), tile, TILES, uv=uv, light=.42 * (tile != ROOF))
            # 처마 끝의 기와 단면
            edge = self.at(side, u, np.zeros_like(u))
            low = edge - [0, thick, 0]
            tri, n, quad = sheet(np.stack([low, edge]))
            m.add((tri, n), '#3f454f', EAVE, lit, uv=quad(np.stack([np.stack([u * half, np.zeros_like(u)], -1), np.stack([u * half, np.full_like(u, thick)], -1)])) + [0, 50])
            # 밑면: 서까래의 결은 셰이더가 그린다. 추녀 쪽에서 부채처럼 모인다
            inner = min(max((self.d - body[1]) / (self.d - self.q), (self.w - body[0]) / (self.w - self.r)), 1)   # 추녀까지 빈틈없이 덮는다
            pitch = half / round(half / (rafter * scale))
            uu, tt = np.meshgrid(u, np.linspace(0, inner, 7))
            tri, n, quad = sheet(self.under(side, uu, tt, thick))
            m.add((tri, n), '#a1a783', DANCHEONG, lit, flip=True, uv=quad(np.stack([uu * half / pitch, SOFFIT + tt * run / scale], -1)))
            # 공포 위에서 서까래까지의 벽
            out, in_, wall, half_ = (self.d, self.q, body[1], body[0]) if side % 2 == 0 else (self.w, self.r, body[0], body[1])
            up = self.under(side, u, np.full_like(u, min((out - wall) / (out - in_), 1)), thick)
            up[:, side % 2 * 2] = up[:, side % 2 * 2].clip(-half_, half_)
            tri, n, quad = sheet(np.stack([up * [1, 0, 1] + [0, self.y - .1, 0], up]))
            m.add((tri, n), '#4a2416', PLAIN, lit)
            # 처마 끝에 내민 부연. 위와 안쪽 면은 보이지 않는다
            for x in (np.arange(-half, half, pitch) + pitch / 2) / half:
                p = [self.under(side, np.array(x), np.array(v), thick + .06 * scale) for v in (-.012, .75 * scale / run)]
                out = (p[0] - p[1]) / np.linalg.norm(p[0] - p[1])
                tri = beam(p[0], p[1], .15 * scale, .15 * scale)
                face_ = flat_normal(tri)[:, 0]
                tip = face_ @ out > .9
                m.add(tri[tip], '#b7a667', PLAIN, lit)
                m.add(tri[(face_[:, 1] < .8) & (face_ @ out > -.9) & ~tip], '#7a7a58', PLAIN, lit)
        # 추녀마루, 용마루: 양성바름은 가는 선으로만 보인다
        sky = np.array([.03, .06, .11])
        for sx in (-1, 1):
            for side in (0, 2):
                line = self.at(side, np.full(9, float(sx)), np.linspace(.02, 1, 9)) + [0, .1, 0]
                for a, b in zip(line, line[1:]):
                    m.add(beam(a, b, .30 * scale, .46 * scale), WHITE, PLAIN, light=sky)
                    m.add(beam(a + [0, .28 * scale, 0], b + [0, .28 * scale, 0], .4 * scale, .12 * scale), tile)
                # 잡상: 추녀마루 끝에 앉은 작은 상
                for i in range(7 if scale > .9 else 4):
                    p = self.at(side, np.array(float(sx)), np.array(.05 + i * .055)) + [0, .42 * scale, 0]
                    k = scale * (1.15 if i == 0 else .9)
                    m.add(lathe(*p, [(.17 * k, 0), (.13 * k, .2 * k), (.15 * k, .34 * k), (.06 * k, .44 * k), (.12 * k, .55 * k), (.02, .68 * k)], 6), '#33383f')
                    m.add(box(p[0], p[1] + .45 * k, p[2] + .12 * k * (1 if side == 0 else -1), .1 * k, .12 * k, .16 * k), '#33383f')
        if ridge:
            line = self.at(0, np.linspace(-1.02, 1.02, 13), np.ones(13))
            for a, b in zip(line, line[1:]):
                m.add(beam(a + [0, .2 * scale, 0], b + [0, .2 * scale, 0], .42 * scale, .62 * scale), WHITE, light=sky)
                m.add(beam(a + [0, .56 * scale, 0], b + [0, .56 * scale, 0], .54 * scale, .13 * scale), tile)
            for sx in (-1, 1):  # 취두
                x, y = sx * (self.r + .1), self.y + self.h + self.rise
                m.add(box(x, y - .1, 0, .75 * scale, 1.35 * scale, .5 * scale, taper=.7), '#3a4049')
                m.add(beam((x, y + 1.15 * scale, 0), (x - sx * .5 * scale, y + 1.6 * scale, 0), .4 * scale, .3 * scale), '#3a4049')


def pavilion(m, lit, half, y, high, columns, scale=1.0, walls=True, red=RED):
    """기둥, 벽(walls가 거짓이면 트인 누각), 창방, 공포. half는 기둥 줄의 반폭, y는 바닥, high는 기둥 높이. 공포의 꼭대기 높이를 돌려준다."""
    w, d = half
    xs, zs = np.linspace(-w, w, columns[0]), np.linspace(-d, d, columns[1])
    spots = [(x, s * d) for x in xs for s in (-1, 1)] + [(s * w, z) for z in zs[1:-1] for s in (-1, 1)]
    for x, z in spots:
        m.add(lathe(x, y - .02, z, [(.42 * scale, 0), (.42 * scale, .18), (.3 * scale, .19)], 10), PALE, PLAIN, lit)
        m.add(lathe(x, y + .15, z, [(.27 * scale, 0), (.26 * scale, high * .5), (.24 * scale, high - .1)], 10), red, PLAIN, lit, size=1.0)
    beam_ = min(.42 * high, .95 * scale)                    # 창방의 높이
    dado = .34 * high if high > 2.7 else 0
    for (a, b, c, e), bays in zip(((-w, d, w, d), (w, d, w, -d), (w, -d, -w, -d), (-w, -d, -w, d)), (columns[0] - 1, columns[1] - 1) * 2):
        length = math.hypot(c - a, e - b)
        nx, nz = -(e - b) / length, (c - a) / length
        turn = lambda v, x=(a + c) / 2, z=(b + e) / 2: np.stack([x + v[..., 0] * (c - a) / length + v[..., 2] * nx, v[..., 1], z + v[..., 0] * (e - b) / length + v[..., 2] * nz], -1)

        def panel(x0, x1, y0, y1, out, color, uv, kind=DANCHEONG, size=1.2):
            """벽면에 나란한 판. uv는 네 모서리(왼아래, 오른아래, 오른위, 왼위)의 무늬 좌표."""
            p = np.array([(x0, y0, out), (x1, y0, out), (x1, y1, out), (x0, y1, out)], float)
            m.add(turn(p[[[0, 1, 2], [0, 2, 3]]]), color, kind, lit, uv=np.array(uv, float)[[[0, 1, 2], [0, 2, 3]]], size=size)

        def block(x, y0, out, wide, tall, deep, color):
            """공포의 부재. 위와 벽 쪽 면은 보이지 않아 뺀다. out은 앞면까지의 거리."""
            tri = box(x, y0, out - deep / 2, wide, tall, deep)
            n = flat_normal(tri)[:, 0]
            m.add(turn(tri[(n[:, 1] < .5) & (n[:, 2] > -.5)]), color, PLAIN, lit)

        flat = lambda y0, x0, x1, v=1: [(x0, y0), (x1, y0), (x1, y0 + v), (x0, y0 + v)]
        if walls:
            if dado:
                panel(-length / 2, length / 2, y, y + dado, .08, RED, flat(0, 0, length, dado), WOOD)
            low, high_ = y + dado, y + high - beam_ - .14 * scale
            n = max(1, round(length / (1.35 * scale)))
            panel(-length / 2, length / 2, low, high_, .06, '#8f9668', flat(PANES, 0, n))
        # 붉은 인방, 머리초를 그린 창방, 평방
        block(0, y + high - beam_ - .16 * scale, .16, length, .16 * scale, .2, red)
        bay = length / bays
        for i in range(bays * 2):
            x0 = -length / 2 + bay / 2 * i
            u = (0, bay / 2 / beam_) if i % 2 == 0 else (bay / 2 / beam_, 0)
            panel(x0, x0 + bay / 2, y + high - beam_, y + high, .15, GREEN, flat(MORICHO, *u))
        block(0, y + high, .32 * scale, length + .6 * scale, .2 * scale, .5, '#8f3a22')
        # 포벽과 공포: 벽에서 밖으로 다섯 층이 나온다. 가로 첨차가 겹치고 그 사이는 그늘이다
        n = max(3, round(length / (1.25 * scale)))
        y0, step = y + high + .2 * scale, .29 * scale
        panel(-length / 2, length / 2, y0, y0 + 5 * step, .06, '#4a2416', flat(POBYEOK, 0, n))
        for i in range(n + 1):
            x = -length / 2 + length * i / n
            for k in range(5):
                r, at = (.32 + .24 * k) * scale, y0 + k * step
                block(x, at, r, .15 * scale, .22 * scale, r, ('#6f7f4c', '#5a7352')[k % 2])
                block(x, at + .05 * scale, r + .12 * scale, .11 * scale, .13 * scale, .12 * scale, '#b59c52')           # 쇠서의 끝
                wide = (.62 + .16 * ((k + 1) % 2) + .05 * k) * scale
                block(x, at + .13 * scale, r - .1 * scale, wide, .13 * scale, .13 * scale, ('#838f55', '#8f4a2e')[k % 2])   # 첨차
                for e_ in (-1, 1):                                                                                     # 소로
                    block(x + e_ * (wide / 2 - .07 * scale), at + .26 * scale, r - .07 * scale, .15 * scale, .07 * scale, .17 * scale, '#a89a58')
    return y + high + 1.6 * scale


# ── 광화문 ────────────────────────────────────────────────────
def parapet(m, lit, x, y, z, length, high, yaw):
    """여장: 검은 전돌 띠에 흰 무늬판이 박혀 있다. 무늬의 가로는 가운데가 0, 세로는 바닥이 0이다."""
    tri = box(0, 0, 0, length, high, .5)
    at = tri.copy()
    s, c = math.sin(yaw), math.cos(yaw)
    at = np.stack([tri[..., 0] * c + tri[..., 2] * s + x, tri[..., 1] + y, -tri[..., 0] * s + tri[..., 2] * c + z], -1)
    m.add(at, '#15181e', PARAPET, lit, uv=tri[..., :2], size=1.3 if lit else None)
    m.add(box(x, y + high, z, length + .2, .14, .72, yaw), '#2b2f37')


def gate():
    """폭과 높이의 비례는 정면 사진에서 잰 것이다. 아래 지붕이 석축보다 양쪽으로 3.5m쯤 더 나온다."""
    m = Model('gate', .01)
    W, D, H = 17.2, 6.8, 8.0
    lean = lambda p: np.concatenate([p[..., :1] * (1 - p[..., 1:2] / H * .03), p[..., 1:2], p[..., 2:] * (1 - p[..., 1:2] / H * .06)], -1)
    ground = [Lamp((x, .15, D + 2.2), 27, WARM, (x, 1.6, D), wide=2.2) for x in np.arange(-16.5, 17, 2.75)] + [Lamp((x, .2, D + 9), 4, WARM, (x * .9, 6, 0)) for x in (-15, -5, 5, 15)]
    ground += [Lamp((s * (W + 2), .15, z), 12, WARM, (s * W, 5, z), wide=.6) for s in (-1, 1) for z in (-4, 0, 4)] + [Lamp((x, .2, -D - 6), 30, WARM, (x, 6, 0)) for x in (-14, 0, 14)]
    m.lamps['stone'] = ground
    arches = [(-9.6, 2.15, 2.75), (0, 2.65, 3.35), (9.6, 2.15, 2.75)]
    m.lamps['arch'] = [Lamp((x + s * w * .6, .3, t * (D - .8)), 2.2, AMBER, soft=.8) for x, w, _ in arches for s in (-1, 1) for t in (-1, 1)]
    door = lambda x, w, h: Polygon([(x - w, 0), (x - w, h), *[(x + w * math.cos(a), h + w * math.sin(a)) for a in np.linspace(math.pi, 0, 25)], (x + w, 0)])
    holes = [door(*a) for a in arches]
    wall = shapely.box(-W, 0, W, H).difference(shapely.union_all(holes))
    # 바닥등이 덜 닿는 위쪽은 거리의 주변광까지 덜어 어둡게 한다
    stone = lambda tri: np.sqrt(linear(STONE)) * np.sqrt(np.interp(tri[..., 1:2], (2.5, 7.0), (1, .68)))
    shade = lambda tri: m.add(tri, stone(tri), ASHLAR, 'stone')
    for s in (1, -1):
        at = lambda z: lambda p: lean(np.concatenate([p, np.full((*p.shape[:2], 1), z)], -1))
        shade(face(wall, 1.0, at(s * D), (0, 0, s)))
        for (x, w, h), hole in zip(arches, holes):
            ring = door(x, w + .62, h).intersection(shapely.box(-W, 0, W, H)).difference(hole)
            shade(face(ring, .8, at(s * (D + .05)), (0, 0, s)))
            rim = door(x, w + .07, h).difference(hole)
            m.add(face(rim, None, at(s * (D + .06)), (0, 0, s)), '#fff0d8', PLAIN, light=4.5)                    # 안쪽 빛이 걸리는 모서리
            m.add(box(x, h + w + .55, s * (D - .1), .55, .62, .7), '#a39c98', PLAIN, 'stone')                          # 홍예 위의 서수
            c = np.array(hole.exterior.coords)[:-1]
            c = c[np.argsort([np.arctan2(p[1] - 1, p[0] - x) if p[1] > 0 else (-1.6 if p[0] > x else 3.3) for p in c])]
            c = np.vstack([c[:1] * [1, 0], c]) if c[0][1] > .01 else c
            c = np.array(shapely.segmentize(LineString(c), 1.0).coords)
            z = np.linspace(D, D - 1.9, 3) * s
            g = np.array([[(px, py, pz) for px, py in c] for pz in z])
            tri, n, quad = sheet(lean(g))
            middle = np.array([x, 2, 0])
            if ((tri.mean(1) - middle) * [1, 1, 0] * n.mean(1)).sum() > 0:
                tri, n = tri[:, ::-1], -n[:, ::-1]
            m.add((tri, n), STONE, ASHLAR, 'arch', light=np.array([2.2, 1.9, 1.5]))
            leaf = face(hole, .5, at(s * (D - 1.9)), (0, 0, s))
            edge = shapely.distance(hole.exterior, shapely.points(leaf[..., :2]))                                  # 빛은 바닥과 홍예의 가장자리에서 든다
            shine = (.34 + .9 * np.exp(-edge / .4) + .8 * np.exp(-leaf[..., 1] / 1.3))[..., None]
            m.add(leaf, np.sqrt(linear('#b0573d')) * np.sqrt((.5 + .5 * shine).clip(0, 1)), DANCHEONG, 'arch', light=shine * [1, .82, .64], uv=np.stack([leaf[..., 0] - x, DOOR + leaf[..., 1]], -1))
        for x in np.linspace(-14.4, 14.4, 10):                                                                   # 석축 위의 작은 투광등
            m.add(box(x, H - .85, s * (D * .945 + .15), .24, .42, .3), '#4a4b50', light=.2)
        # 옆면
        side = lambda p, s=s: lean(np.stack([np.full(p.shape[:2], s * W), p[..., 1], p[..., 0]], -1))
        shade(face(shapely.box(-D, 0, D, H), 1.0, side, (s, 0, 0)))
        # 궁장과 만나는 높은 담
        m.add(box(s * (W + 2.5), 0, 0, 5.4, 6.9, 3.2), STONE, ASHLAR, 'stone', size=1.1)
        m.add(box(s * (W + 2.5), 6.9, 0, 5.4, .75, 3.0), '#8d8580', CARVED, 'stone', size=1.3)
        for t in (-1, 1):
            q = np.array([[(-2.8, 7.6, t * 1.95), (2.8, 7.6, t * 1.95), (2.8, 8.3, 0)], [(-2.8, 7.6, t * 1.95), (2.8, 8.3, 0), (-2.8, 8.3, 0)]]) + [s * (W + 2.5), 0, 0]
            m.add(q if t > 0 else q[:, ::-1], ROOF, TILES, uv=np.stack([q[..., 0], q[..., 1]], -1) if t > 0 else np.stack([q[:, ::-1, 0], q[:, ::-1, 1]], -1))
        m.add(box(s * (W + 2.5), 7.55, 0, 5.6, .13, 3.9), '#3f454f', PLAIN)
        m.add(box(s * (W + 2.5), 8.2, 0, 5.6, .24, .34), WHITE, PLAIN)
    m.add(box(0, H, 0, W * 1.94 + .5, .28, D * 1.88 + .5), '#8f8a88', SLAB, 'stone', size=1.2)
    top = H + .28
    # 여장
    w, d = W * .97, D * .94
    for x, z, length, yaw in ((0, d, w * 2, 0), (0, -d, w * 2, 0), (w, 0, d * 2, math.pi / 2), (-w, 0, d * 2, math.pi / 2)):
        parapet(m, None, x, top, z, length, 1.4, yaw)
    row = lambda y, w, z, power: [Lamp((x, y, s * z), power, EAVE_LIGHT, (x, y + 4, s * (z - 1.6)), wide=1.2) for x in np.linspace(-w, w, 11) for s in (-1, 1)] + [Lamp((s * (w + 1.6), y, z_), power, EAVE_LIGHT, wide=.4) for s in (-1, 1) for z_ in (-2.5, 0, 2.5)]
    corner = lambda y, x, z, power: [Lamp((s * x, y, t * z), power, EAVE_LIGHT, (s * (x + .9), y + 4, t * (z + .9)), wide=7) for s in (-1, 1) for t in (-1, 1)]
    m.lamps['low'] = row(top + .3, 14.4, 6.2, 7) + corner(top + 1.0, 16.1, 5.6, 230)
    m.add(box(0, top, 0, 32.2, .12, 10.4), '#8f8a88', PLAIN, 'low', size=2)
    # 아래층
    eave = pavilion(m, 'low', (15.3, 4.5), top + .12, 2.4, (4, 3))
    Roof(20.0, 8.9, 14.0, 4.1, eave - .05, 1.8, 1.8).build(m, 'low', (15.3, 4.5), ridge=False)
    # 위층
    y = eave + 2.0
    m.lamps['high'] = row(y - .1, 12.4, 5.2, 2.4) + corner(y + .5, 14.1, 4.5, 210)
    eave = pavilion(m, 'high', (13.3, 3.5), y, 1.95, (4, 3))
    Roof(18.5, 7.7, 9.5, 0, eave - .05, 3.5, 2.0, rise=.4).build(m, 'high', (13.3, 3.5))
    print('  광화문 용마루 높이', round(eave + 3.5 + .6, 1), '현판 높이', round(y + 1.95 + .2, 2))
    return m


# ── 담 ───────────────────────────────────────────────────────
def tiled_wall(m, terrain, line, toward, lit):
    """기와를 얹은 돌담. toward(가운데, 담의 법선)는 길 쪽을 보는 법선, lit은 바닥등이 있는가."""
    for a, b in zip(line.coords, line.coords[1:]):
        a, b = np.array(a), np.array(b)
        length = np.linalg.norm(b - a)
        if length < .5:
            continue
        along = (b - a) / length
        n = toward((a + b) / 2, np.array([-along[1], along[0]]))
        yaw = math.atan2(-along[1], along[0])
        for k in range(max(1, round(length / 24))):  # 땅의 기울기를 따라 나눈다
            span = length / max(1, round(length / 24))
            c = a + along * span * (k + .5)
            g = float(terrain(np.array([a + along * span * k, c, a + along * span * (k + 1)])).min())
            m.lamps['w'] = [Lamp((*(c + along * t + n * 2.0)[[0]], g + .2, (c + along * t + n * 2.0)[1]), 17, WARM, wide=.4) for t in np.arange(-span / 2, span / 2 + 3, 3.2)] if lit else []
            m.add(box(c[0], g - .4, c[1], span + .05, 1.6, 1.0, yaw), '#b5aca6', ASHLAR, 'w', size=2.2 if lit else None, light=.12)
            m.add(box(c[0], g + 1.2, c[1], span + .05, 2.3, .84, yaw), '#a59d98', CARVED, 'w', size=2.2 if lit else None, light=.12)
            # 기와를 얹은 지붕
            for s in (-1, 1):
                q = lambda o, h: np.array([[c[0] + along[0] * t + n[0] * o * s, g + h, c[1] + along[1] * t + n[1] * o * s] for t in (-span / 2, span / 2)])
                tri = np.concatenate([[[q(.75, 3.45)[0], q(.75, 3.45)[1], q(0, 4.05)[1]], [q(.75, 3.45)[0], q(0, 4.05)[1], q(0, 4.05)[0]]]])
                if np.cross(tri[0, 1] - tri[0, 0], tri[0, 2] - tri[0, 0])[1] < 0:
                    tri = tri[:, ::-1]
                m.add(tri, ROOF, TILES, uv=np.stack([(tri[..., [0, 2]] * along).sum(-1), tri[..., 1]], -1))
            m.add(box(c[0], g + 3.4, c[1], span + .05, .08, 1.5, yaw), '#3f454f', PLAIN, 'w', size=3 if lit else None)
            m.add(box(c[0], g + 3.98, c[1], span + .05, .2, .26, yaw), '#8b8983', light=.08)


def palace_walls(terrain, elements):
    m = Model('walls', .015)
    for e in elements:
        if e['id'] not in PALACE_WALLS:
            continue
        p = np.stack(lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']]), -1)
        line = LineString(p).difference(shapely.box(-33.2, -690, .6, -660))
        line = max(shapely.get_parts(line), key=lambda g: g.length)
        near = LineString([(-260, -700), (210, -700)]).buffer(60).contains(line.centroid)
        tiled_wall(m, terrain, line, lambda c, n: -n if n[1] < 0 else n, near)
    return m


def deoksu_wall(terrain, elements, course):
    """덕수궁 돌담에서 코스가 보는 동쪽. 대한문 자리는 비운다."""
    m = Model('deoksu', .015)
    e = next(e for e in elements if e['id'] == DEOKSU_WALL)
    p = np.stack(lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']]), -1)
    seen = LineString(np.vstack([course.p, course.p[:1]])).buffer(75)
    for part in shapely.get_parts(LineString(p).intersection(seen).difference(DAEHANMUN)):
        if part.geom_type == 'LineString' and part.length > 4:
            tiled_wall(m, terrain, part, lambda c, n: n if n @ (course.p[np.argmin(np.linalg.norm(course.p - c, axis=1))] - c) > 0 else -n, True)
    return m


def corner_tower():
    """동십자각: 석축 위의 사모지붕 망루."""
    m = Model('tower')
    m.lamps['s'] = [Lamp((x, .2, z), 4.5, '#fff4ea', (0, 4, 0), wide=.5) for x, z in [(a, b) for a in (-6.6, 6.6) for b in (-3, 0, 3)] + [(a, b) for b in (-6.6, 6.6) for a in (-3, 0, 3)]]
    m.lamps['l'] = [Lamp((x, 5.7, z), 1.5, EAVE_LIGHT, wide=.4) for x, z in ((-3.8, -3.8), (3.8, -3.8), (3.8, 3.8), (-3.8, 3.8), (0, 4), (0, -4), (4, 0), (-4, 0))]
    # 돌마다 색이 다른 석축: 회갈색과 황갈색에 흰 돌이 드문드문 섞인다. 위의 두 단은 조금 밖으로 나온다
    rng = np.random.default_rng(6)
    m.add(box(0, -.3, 0, 9.9, 4.5, 9.9, taper=.92), '#3b342b', PLAIN, 's', size=2)
    tones = ('#5b554c', '#504c45', '#575045', '#625c52', '#45413b', '#56524b', '#6f6b63')
    for r in range(5):                                       # 켜마다 높이가 0.84m인 큰 돌
        a, b = r * .84, (r + 1) * .84
        w0, w1 = (5.0 * (1 - .08 * (h + .3) / 4.5) for h in (a, b))
        for side in range(4):
            c, s = math.cos(side * math.pi / 2), math.sin(side * math.pi / 2)
            cuts = np.append(0, np.cumsum(rng.uniform(1.1, 2.5, 12)))
            cuts = np.unique(np.clip(cuts / 10, 0, 1)) * 2 - 1
            for u, v in zip(cuts, cuts[1:]):
                g = .012 / 5
                q = np.array([(x * w, h, w) for x, h, w in ((u + g, a + .015, w0), (v - g, a + .015, w0), (v - g, b - .015, w1), (u + g, b - .015, w1))]) + [0, 0, .02]
                q = np.stack([q[:, 0] * c + q[:, 2] * s, q[:, 1], -q[:, 0] * s + q[:, 2] * c], -1)
                m.add(q[[[0, 1, 2], [0, 2, 3]]], tones[rng.choice(7, p=[.2, .2, .17, .15, .12, .11, .05])], GRANITE, 's', size=1.1)
    m.add(box(0, 4.2, 0, 9.6, .3, 9.6), '#5d574c', SLAB, 's', size=1.2)
    m.add(box(0, 4.5, 0, 9.2, .75, 9.2), '#554f46', SLAB, 's', size=1.1)
    m.add(box(0, 5.2, 0, 9.6, .3, 9.6), '#5d574c', SLAB, 's', size=1.2)
    # 여장: 갈색 벽돌에 십자 구멍을 두 줄로 낸 담. 모서리의 기둥돌과 갓돌은 밝다
    m.add(box(0, 5.5, 0, 9.1, .95, 9.1), '#5a4334', CARVED, 's', size=1.1)
    m.add(box(0, 6.45, 0, 9.3, .13, 9.3), '#8f8068', SLAB, 's', size=1.2)
    for x, z in ((-4.5, -4.5), (4.5, -4.5), (4.5, 4.5), (-4.5, 4.5)):
        m.add(box(x, 5.5, z, .42, .96, .42), '#a29378', GRANITE, 's')
    for r, y in enumerate((5.68, 6.05)):
        for t in np.arange(-3.95 + .27 * r, 4.0, .54):
            for e in (-4.56, 4.56):
                for w, h, up in ((.30, .10, .07), (.10, .24, 0)):
                    m.add(box(t, y + up, e, w, h, .02), '#17110d', PLAIN)
                    m.add(box(e, y + up, t, .02, h, w), '#17110d', PLAIN)
    eave = pavilion(m, 'l', (2.9, 2.9), 5.6, 3.2, (3, 3), .62, walls=False, red='#5a2a1e')
    Roof(5.2, 5.2, .35, .35, eave, 2.7, .7).build(m, 'l', (2.9, 2.9), scale=.7, ridge=False, tile='#454c50')
    for x, z, w, d in ((0, 9.1, 18.6, .3), (0, -9.1, 18.6, .3), (9.1, 0, .3, 18.6), (-9.1, 0, .3, 18.6)):   # 둘레 풀밭의 돌 턱
        m.add(box(x, 0, z, w, .32, d), '#a3a29d', GRANITE, light=.15)
    for i, (x, z) in enumerate(((-7.2, -6.8), (7.3, -7), (6.9, 7.2), (-7, 7))):
        m.add(box(x, .1, z, 1.5, .6 + .1 * (i % 4), 1.4, i, taper=.65), '#3a5a24', LEAF, light=.1)
    m.add(lathe(0, eave + 2.3, 0, [(.45, 0), (.5, .3), (.28, .5), (.36, .9), (.05, 1.4)], 8), '#8b8983', light=.2)
    return m


def shrine():
    """기념비전: 세종대로사거리 모퉁이의 사모지붕 비각."""
    m = Model('shrine')
    m.lamps['l'] = [Lamp((x, .3, z), 11, WARM, wide=.4) for x, z in ((-5, -5), (5, -5), (5, 5), (-5, 5), (0, 5.6), (0, -5.6), (5.6, 0), (-5.6, 0))]
    m.add(box(0, -.3, 0, 11.5, .9, 11.5), PALE, ASHLAR, 'l', size=1.3)
    eave = pavilion(m, 'l', (3.6, 3.6), .6, 3.0, (4, 4), .9, walls=False, red='#8a4428')
    for s in (-1, 1):                                        # 기둥 사이의 낮은 살울타리. 가운데 칸만 높다
        for i, p in enumerate((-2.4, 0, 2.4)):
            high = 1.75 if i == 1 else .85
            for turn in (0, math.pi / 2):
                at = lambda u, y, w, h, deep: box(*((p + u, y, s * 3.6) if not turn else (s * 3.6, y, p + u)), *((w, h, deep) if not turn else (deep, h, w)))
                for y in (.75, .6 + high):
                    m.add(at(0, y, 1.95, .09, .1), '#6a2f1e', PLAIN, 'l', light=.1)
                for u in np.linspace(-.9, .9, 11):
                    m.add(at(u, .62, .05, high, .05), '#6a2f1e', PLAIN, 'l', light=.1)
    m.add(box(0, .6, 0, 1.5, .55, 2.2), '#8d8a83', GRANITE, 'l', light=.3)                                      # 안에 선 비석: 거북 받침, 몸돌, 머릿돌
    m.add(box(0, 1.15, 0, 1.15, 1.9, .42), '#3a3b3e', GRANITE, 'l', light=.3)
    m.add(box(0, 3.05, 0, 1.35, .55, .5, taper=.8), '#8d8a83', GRANITE, 'l', light=.3)
    Roof(6.7, 6.7, .4, .4, eave, 3.3, .8).build(m, 'l', (3.6, 3.6), scale=.85, ridge=False, tile=TILE)
    e = 7.4
    for a, b in (((-e, -e), (e, -e)), ((e, -e), (e, e)), ((-e, e), (-e, -e)), ((-e, e), (-1.9, e)), ((1.9, e), (e, e))):
        n = round(math.dist(a, b) / 1.6)
        turn = math.atan2(-(b[1] - a[1]), b[0] - a[0])
        at = [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n + 1)]
        for x, z in at:                                      # 상을 앉힌 기둥
            m.add(box(x, -.3, z, .34, 1.75, .34), PALE, GRANITE, 'l', light=.1)
            m.add(lathe(x, 1.45, z, [(.2, 0), (.12, .08), (.19, .25), (.13, .42), (.02, .5)], 7), PALE, GRANITE, 'l', light=.1)
        for p, q in zip(at, at[1:]):
            x, z = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            m.add(box(x, -.3, z, math.dist(p, q), .8, .24, turn), '#b7b3ab', ASHLAR, 'l', light=.1)
            m.add(box(x, 1.05, z, math.dist(p, q), .18, .22, turn), PALE, GRANITE, 'l', light=.1)
    for x in (-1.75, 1.75):                                  # 만세문: 둥근 무지개꼴의 돌문과 쇠문
        m.add(box(x, -.3, e, .8, 3.0, .9), '#c9c4ba', ASHLAR, 'l', light=.15)
        m.add(box(x, 2.7, e, 1.0, .25, 1.1), PALE, GRANITE, 'l', light=.15)
    arch = Polygon([(1.75 * math.cos(t) + 0, 2.6 + 1.2 * math.sin(t)) for t in np.linspace(math.pi, 0, 17)] + [(2.2, 2.6), (2.2, 4.3), (-2.2, 4.3), (-2.2, 2.6)]).buffer(0)
    for z, n in ((e + .4, 1), (e - .4, -1)):
        m.add(face(arch, None, lambda p, z=z: np.concatenate([p, np.full((*p.shape[:2], 1), z)], -1), (0, 0, n)), '#c9c4ba', GRANITE, 'l', light=.2)
    m.add(box(0, 4.3, e, 4.8, .3, 1.2), PALE, GRANITE, 'l', light=.15)
    for x in np.linspace(-1.2, 1.2, 9):
        m.add(box(x, 0, e, .05, 2.5, .05), '#2c3532', light=.1)
    m.add(lathe(0, eave + 3.0, 0, [(.5, 0), (.55, .3), (.3, .5), (.4, .9), (.05, 1.5)], 8), '#8b8983', light=.2)
    return m


# ── 월대 ─────────────────────────────────────────────────────
def terrace():
    """월대: 남북 48.7m, 동서 29.7m. 가운데의 어도와 돌난간."""
    m = Model('terrace')
    W, L = 29.7 / 2, 48.7 / 2
    m.lamps['t'] = [Lamp((x, 1.0, z), .9, WARM, soft=.5) for x in (-W + 1, W - 1, -4.4, 4.4) for z in np.arange(-L + 2, L, 4.5)] + [Lamp((s * (W + 1.2), .1, z), 2.2, WARM) for s in (-1, 1) for z in np.arange(-L + 2, L, 3.5)]
    m.add(box(0, -.5, 0, 2 * W, 1.2, 2 * L), '#beb6b1', SLAB, 't', size=1.5)
    m.add(box(0, .7, 0, 7.0, .22, 2 * L), '#ece6dc', SLAB, 't', size=1.5, light=.12)            # 한 단 높고 밝은 어도
    for i in range(4):  # 남쪽 계단: 월대의 폭을 거의 다 쓰는 넓은 단. 가운데 어도와 양옆을 소맷돌이 나눈다
        for x, w in ((0, 7), (-9.2, 10.2), (9.2, 10.2)):
            m.add(box(x, -.4, L + .2 + .36 * (3 - i) * .5, w, .4 + .175 * (i + 1), .4 + .36 * (3 - i)), PALE, SLAB, 't', size=1.5)
    for x in (-14.55, -3.8, 3.8, 14.55):
        m.add(outward(np.array([[(x + a * .2, y, L + z) for y, z in t] for a in (-1, 1) for t in [((-.4, 0), (-.4, 1.75), (.95, 0)), ((.95, 0), (-.4, 1.75), (.22, 1.75))]] + [[(x + a * .2, y, L + z) for a, y, z in t] for t in (((-1, .95, 0), (1, .95, 0), (1, .22, 1.75)), ((-1, .95, 0), (1, .22, 1.75), (-1, .22, 1.75)), ((-1, .22, 1.75), (1, .22, 1.75), (1, -.4, 1.75)), ((-1, .22, 1.75), (1, -.4, 1.75), (-1, -.4, 1.75)))])), '#c9c1b8', GRANITE, 't', size=1.0)
    # 돌난대: 계단 자리만 비우고 기둥에서 기둥까지 잇는다.
    e, f = W - .2, L - .2
    rails = [[(s * e, -L), (s * e, f)] for s in (-1, 1)]
    for rail in rails:
        posts = [rail[0]]
        for a, b in zip(rail, rail[1:]):
            n = max(round(math.dist(a, b) / 2.4), 1)
            posts += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
        for x, z in posts:
            m.add(box(x, .7, z, .3, 1.0, .3), PALE, PLAIN, 't', light=.08)
            m.add(lathe(x, 1.7, z, [(.16, 0), (.1, .06), (.17, .2), (.13, .32), (.02, .4)], 8), PALE, PLAIN, 't', light=.08)
        for (x0, z0), (x1, z1) in zip(posts, posts[1:]):
            m.add(rod((x0, 1.42, z0), (x1, 1.42, z1), .1, sides=8), PALE, PLAIN, 't', light=.08)
            m.add(box((x0 + x1) / 2, .7, (z0 + z1) / 2, .22, .62, .3), PALE, PLAIN, 't', light=.08)
    # 어도 앞의 소맷돌과 난간 끝에 앉은 석수: 웅크린 몸, 세운 가슴과 머리
    for x, z, y in [(s_ * e, f + .1, 1.7) for s_ in (-1, 1)] + [(s_ * 3.8, L - .3, .9) for s_ in (-1, 1)]:
        m.add(box(x, y - .1, z - .1, .52, .16, 1.0), PALE, GRANITE, 't', light=.1)
        m.add(lathe(x, y + .06, z - .30, [(.02, 0), (.25, .04), (.28, .22), (.18, .42), (.02, .5)], 9), PALE, GRANITE, 't', light=.12)
        m.add(rod((x, y + .10, z - .05), (x, y + .52, z + .12), .19, .15, 9), PALE, GRANITE, 't', light=.12)
        m.add(lathe(x, y + .48, z + .18, [(.02, 0), (.18, .06), (.21, .2), (.14, .34), (.02, .38)], 9), PALE, GRANITE, 't', light=.12)
        m.add(box(x, y + .54, z + .36, .18, .15, .14), PALE, GRANITE, 't', light=.12)
        for q in (-.11, .11):
            m.add(rod((x + q, y + .05, z + .27), (x + q, y + .4, z + .2), .065, sides=6), PALE, GRANITE, 't', light=.12)
    return m


# ── 조각상 ────────────────────────────────────────────────────
def spotlights(radius, height, power, count, target, color=WARM):
    return [Lamp((math.sin(a) * radius, height, math.cos(a) * radius), power, color, (0, target, 0)) for a in np.arange(count) / count * 2 * math.pi + .4]


def pedestal(name, color, lamps):
    """statue/pedestal.py가 만든 돌 받침. 돌판마다 밝기가 조금씩 다르다."""
    m = Model(name)
    m.lamps['b'] = lamps
    stone = np.load(STATUE / f'{name}_stone.npz')
    tone = stone['tone'][:, 0]
    for t in np.unique(tone):
        m.add(stone['tri'][tone == t], np.sqrt(linear(color) * t), GRANITE, 'b', size=1.1)
    return m


def sculpture(name, part, lit, at, yaw=0.0):
    """statue/가 구운 조각을 자리에 놓는다. 행: 위치 3, 법선 3, uv 2(u16), 등이 보이는 정도 4(u8)"""
    step = .0004
    d = np.load(STATUE / f'{part}.npz')
    c, s = math.cos(yaw), math.sin(yaw)
    turn = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])      # 행벡터에 오른쪽에서 곱한다
    v, index = d['rows'].astype(float), d['index']
    p, n = v[:, :3] @ turn, v[:, 3:6] @ turn
    center = np.round((p.min(0) + p.max(0)) / 2)
    data = np.concatenate([np.round((p - center) / step), np.round(n * 127), np.round(v[:, 6:8] * 65535), np.round(v[:, 8:] * 255)], 1)
    (OUT / f'{name}.bin').write_bytes(data.astype(np.float32).tobytes() + index.tobytes())
    place_ = lambda q: (np.array(q) @ turn + at).round(3).tolist()
    lamps = [{'at': place_(l['at']), 'to': place_(l['to']), 'color': (linear(l['color']) * l['power']).round(2).tolist(), 'cos': l['cos']} for l in LAMPS[lit]]
    (OUT / f'{name}.json').write_text(json.dumps({'name': name, 'origin': (center + at).tolist(), 'step': step, 'vertices': len(data), 'indices': index.size, 'lamps': lamps}))
    print(f'  {name}: 삼각형 {index.size // 3}, 정점 {len(data)}')


def haetae_stand():
    """해태의 높은 석대. 지대석, 안상을 새긴 몸돌, 연꽃잎 모양으로 벌어진 갑석."""
    m = Model('haetae')
    m.lamps['h'] = [Lamp((x, .2, z), 5.5, WARM, (0, 1.6, 0), wide=.5) for x, z in ((-2.2, 2.8), (2.6, 2.2), (2.8, -1), (-3, -2))]
    add = lambda shape, color='#a8a69e', size=.9: m.add(shape, color, GRANITE, 'h', size=size)
    add(box(0, -.3, 0, 3.0, .50, 4.1), '#8f8e88')
    add(box(0, .20, 0, 2.7, .17, 3.8, taper=.96))
    add(box(0, .37, 0, 2.2, .80, 3.3), '#9d9b94')
    for w, l, yaw in ((2.2, 3.3, 0), (3.3, 2.2, math.pi / 2)):   # 면마다 도드라진 테두리
        c, s = math.cos(yaw), math.sin(yaw)
        turn = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
        for e in (-1, 1):
            z = e * (l / 2 + .02)
            for x, y, a, b in ((0, .37, w + .08, .12), (0, 1.05, w + .08, .12), *((x, .49, .12, .56) for x in ((-w / 2 + .03, w / 2 - .03) if yaw == 0 else (-w / 2 + .03, 0, w / 2 - .03)))):
                add(box(x, y, z, a, b, .05) @ turn, '#b2b0a8')
    for y, w, h, taper in ((1.17, 2.34, .10, 1.06), (1.27, 2.50, .14, 1.03), (1.41, 2.56, .14, 1.0)):
        add(box(0, y, 0, w, h, w + 1.05, taper=taper), '#b2b0a8')
    return m


# ── 세종문화회관 ───────────────────────────────────────────────
def eaves(x, z, w, d, y0, out0, y1, out1):
    """가운데가 (x, z)인 네모 둘레를 두르는 띠. 아래(y0)에서는 벽에서 out0, 위(y1)에서는 out1만큼 나온다."""
    ring = lambda y, o: np.array([(x + i * (w / 2 + o), y, z + j * (d / 2 + o)) for i, j in ((-1, 1), (1, 1), (1, -1), (-1, -1), (-1, 1))])
    a, b = ring(y0, out0), ring(y1, out1)
    return np.concatenate([np.stack([a[:-1], a[1:], b[1:]], 1), np.stack([a[:-1], b[1:], b[:-1]], 1)])


def arts_hall(m, x, w, d, high, front, side, corner):
    """세종문화회관의 한 채. 앞 모서리의 넓은 돌벽 사이에 흰 기둥이 서고, 그 위에 난간 같은 띠, 보가 드러나며 밖으로 비스듬히 오르는 밑면, 안으로 기운 두꺼운 처마가 차례로 얹힌다. x는 정면의 가운데, 정면은 z = 0이다."""
    fascia, band_, pale, white = '#8f897b', '#837c6e', '#b3ada2', '#d9d5cb'
    top, band, low = high * .60, high * .71, high * .83     # 기둥의 꼭대기, 띠의 꼭대기, 처마의 아랫단
    out = high * .30                                        # 처마가 벽에서 나온 길이
    m.lamps['f'] = [Lamp((a, 1.9, 2.0), 40, '#ffd9ae', (a, top * .7, -1.5), wide=.5) for a in np.linspace(x - w / 2 + corner, x + w / 2 - corner, front + 1)] + [Lamp((a, top - 2, -3), 16, '#ffe0b8', soft=1) for a in np.linspace(x - w / 2 + corner + 3, x + w / 2 - corner - 3, max(front - 2, 2))]
    m.lamps['s'] = [Lamp((x + s * (w / 2 + 3), .3, z), 34, WARM, (x + s * w / 2, 9, z)) for s in (-1, 1) for z in np.arange(-4, -d, -9)]
    m.add(box(x, -.5, -d / 2 - 2, w - 7, top + 1, d - 6), '#3a3530', CARVED, 'f', size=2.5, light=.1)
    deep = corner * 1.24
    for s in (-1, 1):
        at = x + s * (w / 2 - corner / 2)
        m.add(box(at, 2.6, -deep / 2, corner, top - 2.6, deep), pale, ASHLAR, 's', size=2, light=.36)
        m.add(box(at, -.5, -deep / 2, corner * .8, 3.1, deep * .8, taper=1.25), pale, ASHLAR, 's', size=2, light=.26)   # 아래로 좁아지는 밑동
        # 옆면의 뒤쪽: 작은 창이 드문드문 난 넓은 돌벽
        back = -deep - (d - deep) * .42
        m.add(box(x + s * (w / 2 - 2), -.5, (back - d) / 2, 4, top + .5, back + d), pale, ASHLAR, 's', size=2.4, light=.22)
        for k, b in enumerate(np.linspace(back - 2.5, -d + 2.5, 6)):
            for y in (top * .45, top * .66):
                m.add(box(x + s * (w / 2 + .01), y, b, .06, 1.1, .7), '#ffcf96' if (k + int(y)) % 3 == 0 else '#1d1f22', GLASS, light=.7 if (k + int(y)) % 3 == 0 else .05)
        for b in np.linspace(-deep, back, side + 1)[1:]:
            column = (x + s * (w / 2 - 1), b + 1.4)
            m.add(box(column[0], 0, column[1], 1.35, top - 1.3, 1.35, taper=.86), white, PLAIN, 's', size=2, light=.25)
            m.add(box(column[0], top - 1.3, column[1], 1.15, 1.3, 1.15, taper=2.1), white, PLAIN, 's', light=.25)
    for a in np.linspace(x - w / 2 + corner, x + w / 2 - corner, front + 2)[1:-1]:
        m.add(box(a, 0, -1, 1.35, top - 1.3, 1.35, taper=.86), white, PLAIN, 'f', size=1.6, light=.27)
        m.add(box(a, top - 1.3, -1, 1.15, 1.3, 1.15, taper=2.1), white, PLAIN, 'f', light=.27)
    z = -d / 2
    m.add(box(x, top, z, w + 1.6, .3, d + 1.6), '#5d574c', PLAIN, 'f', size=3, light=.12)
    m.add(eaves(x, z, w, d, top + .3, .9, band, 1.9), band_, SLAB, 'f', size=3, light=.24)
    m.add(eaves(x, z, w, d, band, 1.9, band + .02, .8), '#4d483f', PLAIN, light=.12)
    m.add(eaves(x, z, w, d, band, .8, low, out), '#625c50', PLAIN, light=.2)                   # 비스듬한 밑면. 아래에서 본다
    step = 2.4
    for a in np.arange(x - w / 2, x + w / 2 + .1, step):     # 밑면의 보
        m.add(beam((a, band - .1, .8), (a, low - .28, out - .5), .6, .7), '#7b7466', PLAIN, light=.20)
    for s in (-1, 1):
        for b in np.arange(0, -d - .1, -step):
            m.add(beam((x + s * (w / 2 + .8), band - .1, b), (x + s * (w / 2 + out - .5), low - .28, b), .6, .7), '#7b7466', PLAIN, light=.20)
    m.add(eaves(x, z, w, d, low, out, high, out - 1.7), fascia, SLAB, light=.34)
    for k in (.0, .34, .67):                                 # 처마 면의 얇은 턱
        y = low + (high - low) * k
        m.add(eaves(x, z, w, d, y, out - 1.7 * k + .12, y + .14, out - 1.7 * k + .10), '#a39d8f', PLAIN, light=.36)
    m.add(box(x, high - .2, z, w + 2 * out - 3.4, .2, d + 2 * out - 3.4), '#4a4c46', PLAIN, light=.12)


def arts_center():
    """앞은 광장 쪽(+Z), 왼쪽(-X)이 남쪽이다. 북쪽의 대극장과 남쪽의 작은 채가 같은 처마를 쓰고, 그 사이로 넓은 계단이 오른다. 원점은 대극장 정면 가운데의 바닥."""
    m = Model('arts', .01)
    pale = '#aea89c'
    # 작은 창이 줄지은 뒤쪽 몸체와 무대 위의 높은 상자
    arts_hall(m, 0, 73, 58, 25.0, 8, 4, 10.5)
    m.add(box(0, -.5, -90, 70, 20.5, 64), pale, ASHLAR, 's', size=4, light=.2)
    m.add(box(4, 20, -84, 40, 13, 34), '#a9a398', CARVED, light=.2)
    for a in np.linspace(-26, 26, 8):
        m.add(box(a, 0, -2.3, 4.6, 4.6, .3), '#ffcf96', GLASS, light=.9)
    # 남쪽의 작은 채
    arts_hall(m, -84.5, 35, 28, 16.0, 4, 2, 5)
    for a in (-92, -84.5, -77):
        m.add(box(a, 0, -2.3, 5, 3.8, .3), '#ffcf96', GLASS, light=.9)
    # 두 채 사이의 계단과 그 뒤의 낮은 몸체
    m.lamps['c'] = [Lamp((a, 7.2, -21), 26, WARM, (a, 5, -8), wide=.5) for a in (-60, -51, -42)]
    for i in range(24):
        m.add(box(-51.5, 0, -3.65 - i * .5, 27.5, (i + 1) * .25, .5), ('#aea89c', '#8d877c')[i % 2], PLAIN, 'c' if i % 2 else None, size=6 if i % 2 else None, light=.25)
    m.add(box(-51.5, 0, -20.9, 27.5, 6, 11), pale, PLAIN, 'c', size=6, light=.25)                          # 계단을 다 오른 곳
    for s in (-1, 1):
        m.add(box(-51.5 + s * 14.2, 0, -10, 1.2, 2.4, 16), '#a29c92', SLAB, light=.3)
    m.add(box(-51.5, -.5, -33, 30, 13.5, 14), pale, ASHLAR, 'c', size=2, light=.25)
    for a in np.linspace(-63, -40, 9):
        for y in (7.2, 10):
            for e in (-.45, .45):
                m.add(box(a + e, y, -25.9, .5, 1.5, .25), '#ffc98a', GLASS, light=.7 if (int(a * 7) + int(y)) % 3 else .15)
    return m


def shelter():
    """중앙버스전용차로가 아닌 가로변의 유리 승차대. 앞은 차도 쪽(+Z), 길이 10m."""
    m = Model('shelter')
    dark, steel = '#2b2f34', '#7d848a'
    m.lamps['c'] = [Lamp((x, 2.45, 0), 5, '#f4f0e4') for x in (-4, -2, 0, 2, 4)]
    m.add(box(0, 2.72, -.35, 11.6, .34, 2.8), '#e6e5e0', PLAIN, 'c', size=1.5, light=.6)   # 흰 평지붕
    m.add(box(0, 2.67, 0, 10.6, .05, .35), '#fff4dc', GLOW, light=1)
    for x in (-5, -1.7, 1.7, 5):
        m.add(box(x, 0, -.92, .16, 2.72, .40), dark, PLAIN, 'c', light=.1)
    for x in (-3.35, 0):
        m.add(box(x, .35, -1.05, 3.1, 2.1, .03), '#a9c3cc', PLAIN, light=.30)
        m.add(box(x, 1.38, -1.03, 3.1, .05, .04), steel, PLAIN, 'c')
    m.add(box(3.35, .35, -1.05, 3.1, 2.1, .03), '#a9c3cc', PLAIN, light=.30)
    m.add(box(3.35, .2, -.97, 1.7, 2.1, .10), steel, PLAIN, 'c')
    m.add(box(3.35, .35, -.90, 1.55, 1.85, .03), '#9fc6da', GLOW, light=.35)
    m.add(box(-2, .42, -.5, 5.4, .07, .42), '#7a5a3c', WOOD, 'c')
    for x in (-4.4, -2, .4):
        m.add(box(x, 0, -.5, .08, .42, .36), steel, PLAIN, 'c')
    m.add(box(4.6, 1.95, .3, .12, .5, 1.1), dark)
    m.add(box(4.53, 2.0, .3, .02, .4, 1.0), '#0c0a09')                                          # 버스 도착 안내판: 검은 바탕의 주황 글줄
    for k, (z, wide) in enumerate(((.12, .22), (.42, .3), (.10, .18), (.40, .34), (.14, .26), (.45, .24))):
        m.add(box(4.53, 2.07 + k // 2 * .11, z, .028, .055, wide), '#e06a10', GLOW, light=.1)
    return m


# ── 코스 뒤쪽의 랜드마크 ────────────────────────────────────────
DAEHANMUN = shapely.box(-50, 520, -30, 550)
GATE_SUNK = .82                                             # 대한문의 문 바닥(y = .9)이 광장에서 8cm만 솟도록 내린다


def walls_of(shape, low, high, pitch):
    """도형의 옆면. uv의 가로는 벽마다 pitch(m)의 칸이 꼭 맞게 늘이고, 세로는 low에서 잰 높이다."""
    tri, uv = [], []
    for part in shapely.get_parts(shape):
        c = np.array(shapely.geometry.polygon.orient(part, 1).exterior.coords)
        for a, b in zip(c, c[1:]):
            length = math.dist(a, b)
            u = max(1, round(length / pitch)) * pitch
            p = [(a[0], low, a[1]), (b[0], low, b[1]), (b[0], high, b[1]), (a[0], high, a[1])]
            q = [(u, 0), (0, 0), (0, high - low), (u, high - low)]
            for i in ((0, 2, 1), (0, 3, 2)):
                tri.append([p[k] for k in i])
                uv.append([q[k] for k in i])
    return np.array(tri, float), np.array(uv, float)


def lid(shape, y, up=True):
    v, f = triangulate(shape)
    tri = np.stack([v[f][:, :, 0], np.full((len(f), 3), y), v[f][:, :, 1]], -1)
    down = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])[:, 1] < 0
    tri[down] = tri[down][:, ::-1]
    return tri if up else tri[:, ::-1]


def bell_pavilion():
    """보신각: 돌난간을 두른 기단, 붉은 기둥의 아래층, 난간을 두른 위층에 매단 큰 종. 앞은 네거리 쪽(+Z)."""
    m = Model('bosingak')
    m.lamps['b'] = [Lamp((x, .2, s * 9.3), 9, WARM, wide=.5) for x in np.arange(-11, 12, 3.6) for s in (-1, 1)] + [Lamp((s * 12.4, .2, z), 9, WARM, wide=.5) for s in (-1, 1) for z in (-5, 0, 5)]
    m.lamps['l'] = [Lamp((x, 1.5, z), 7, EAVE_LIGHT, wide=.5) for x in np.arange(-10, 10.1, 4) for z in (-6.9, 6.9)] + [Lamp((s * 10, 1.5, z), 7, EAVE_LIGHT, wide=.5) for s in (-1, 1) for z in (-3, 3)]
    m.lamps['h'] = [Lamp((x, 5.5, z), 12, EAVE_LIGHT, soft=.8) for x in (-7, -2.4, 2.4, 7) for z in (-3.6, 3.6)] + [Lamp((x, 4.4, s * 8.6), 10, EAVE_LIGHT, (x, 8.5, s * 7), wide=.4) for x in np.arange(-9, 9.1, 3) for s in (-1, 1)] + [Lamp((s * 11.4, 4.4, z), 10, EAVE_LIGHT, wide=.4) for s in (-1, 1) for z in (-4, 0, 4)]
    m.add(box(0, -.5, 0, 23.4, 1.6, 17.6), PALE, ASHLAR, 'b', size=1.4)
    for i in range(4):
        m.add(box(0, -.3, 8.8 + .35 * (3 - i), 5, .3 + .28 * (i + 1), .72), PALE, SLAB, 'b')
    for x0, z0, x1, z1 in ((-11.4, 8.5, -2.7, 8.5), (2.7, 8.5, 11.4, 8.5), (-11.4, -8.5, 11.4, -8.5), (-11.4, -8.5, -11.4, 8.5), (11.4, -8.5, 11.4, 8.5)):
        n = max(1, round(math.dist((x0, z0), (x1, z1)) / 2.2))
        posts = [(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n) for i in range(n + 1)]
        turn = math.atan2(-(z1 - z0), x1 - x0)
        for x, z in posts:
            m.add(box(x, 1.1, z, .28, 1.05, .28), PALE, PLAIN, 'b', light=.1)
        for (a, b), (c, d) in zip(posts, posts[1:]):
            m.add(box((a + c) / 2, 1.9, (b + d) / 2, math.dist((a, b), (c, d)), .16, .22, turn), PALE, PLAIN, 'b', light=.1)
            for k in (.25, .5, .75):                         # 난간대를 받친 연잎 모양의 동자
                m.add(lathe(a + (c - a) * k, 1.1, b + (d - b) * k, [(.17, 0), (.10, .3), (.22, .62), (.24, .8)], 8), PALE, PLAIN, 'b', light=.1)
            m.add(box((a + c) / 2, 1.1, (b + d) / 2, math.dist((a, b), (c, d)), .2, .3, turn), PALE, PLAIN, 'b', light=.1)
    for x in np.linspace(-9, 9, 6):
        for z in np.linspace(-6, 6, 4):
            m.add(rod((x, 1.4, z), (x, 4.6, z), .40, sides=12), '#6e3024', PLAIN, 'l', light=.1)
            m.add(box(x, 1.1, z, 1.05, .32, 1.05, taper=.85), PALE, GRANITE, 'b', light=.1)
    m.add(box(0, 4.55, 0, 20.4, .5, 14.4), '#7f3a2b', EAVE, 'l', size=1.6, light=.06)
    for x, z, length, turn in ((0, 7.1, 20.2, 0), (0, -7.1, 20.2, 0), (10, 0, 14.2, math.pi / 2), (-10, 0, 14.2, math.pi / 2)):
        m.add(box(x, 5.95, z, length, .13, .16, turn), '#7f3a2b', PLAIN, 'h', light=.12)
        m.add(box(x, 4.75, z, length, .92, .09, turn), '#6f2c22', WOOD, 'h', light=.12)
        for t in np.arange(-length / 2, length / 2 + .1, 1.2):
            m.add(box(x + t * math.cos(turn), 5.05, z - t * math.sin(turn), .11, 1.0, .11), '#7f3a2b', PLAIN, 'h', light=.1)
    eave = pavilion(m, 'h', (9, 6), 5.05, 3.0, (6, 4), 1.0, walls=False, red='#7a3325')
    m.add(box(0, eave - .3, 0, 19, .1, 13), '#3c6a54', EAVE, 'h', size=1.8, light=.1)
    m.add(lathe(0, 5.6, 0, [(1.12, 0), (1.16, .3), (1.08, 1.3), (.98, 2.1), (.62, 2.6), (.05, 2.75)], 16), '#d8a23c', BRONZE, 'h', light=.5)
    Roof(14.0, 11.2, 9.2, 0, eave - .05, 5.7, 1.3).build(m, 'h', (9, 6), rafter=.5, tile=TILE)
    return m


def daehanmun():
    """대한문: 광장 바닥과 같은 높이에 선 세 칸 문. 앞은 길 쪽(+Z)이고 바닥은 y = GATE_SUNK이다."""
    m = Model('daehanmun')
    m.lamps['l'] = [Lamp((x, 1.2, 5.6), 5, EAVE_LIGHT, (x, 4, 2), wide=.4) for x in np.arange(-7.5, 7.6, 2.5)] + [Lamp((s * 9.2, 1, z), 7, EAVE_LIGHT, wide=.4) for s in (-1, 1) for z in (-2, 2)] + [Lamp((x, 1, -5.6), 9, WARM, wide=.4) for x in (-5, 0, 5)]
    m.add(box(0, .3, .2, 16.4, .6, 9.4), '#8f8b83', SLAB, 'l', size=1.5, light=.05)
    eave = pavilion(m, 'l', (6.9, 2.9), .9, 4.0, (4, 3), .95, walls=False, red='#3d1f19')
    red = '#381c17'
    for i in range(3):                                       # 세 칸 모두 열린 문: 안으로 젖힌 문짝, 문지방, 위의 홍살
        x = (i - 1) * 4.6
        m.add(box(x, 3.0, 0, 4.4, .22, .3), red, PLAIN, 'l', light=.1)
        m.add(box(x, .9, 0, 4.4, .2, .3), red, PLAIN, 'l', light=.1)
        for k in np.linspace(-2.0, 2.0, 15):
            m.add(box(x + k, 3.2, 0, .06, .9, .06), red, PLAIN, 'l', light=.1)
        for e in (-1, 1):
            m.add(box(x + e * 2.05, 1.1, -1.05, .1, 1.9, 1.9), '#50291f', WOOD, 'l', light=.12)
    for e in (-1, 1):                                        # 양 끝의 벽
        m.add(box(e * 6.9, .9, 0, .2, 3.4, 5.4), '#50291f', WOOD, 'l', light=.1)
    m.add(box(0, 4.55, 0, 13.4, .1, 5.4), '#3c6a54', EAVE, 'l', size=1.8, light=.1)
    Roof(9.5, 5.8, 5.9, 0, eave - .05, 3.4, .8).build(m, 'l', (6.9, 2.9), rafter=.5, scale=.92, tile=TILE)
    m.lamps['d'] = [Lamp((s * x, .3, 2.2), 14, WARM, wide=.4) for s in (-1, 1) for x in (8.5, 11, 13.5)]
    for s in (-1, 1):                                        # 문 양쪽에 붙는 돌담
        m.add(box(s * 11.2, -.4, 0, 8.6, 1.5, 1.1), '#b5aca6', ASHLAR, 'd', size=1.3, light=.12)
        m.add(box(s * 11.2, 1.1, 0, 8.6, 2.6, .9), '#b0a9a2', CARVED, 'd', size=1.3, light=.14)
        m.add(box(s * 11.2, 3.66, 0, 8.7, .1, 1.7), '#4c5357')
        for t in (-1, 1):
            q = np.array([[(-4.35, 3.74, t * .85), (4.35, 3.74, t * .85), (4.35, 4.45, 0)], [(-4.35, 3.74, t * .85), (4.35, 4.45, 0), (-4.35, 4.45, 0)]]) + [s * 11.2, 0, 0]
            q = q if t > 0 else q[:, ::-1]
            m.add(q, TILE, TILES, uv=q[..., :2], light=.42)
        m.add(box(s * 11.2, 4.38, 0, 8.7, .22, .3), '#9aa0a2', light=.08)
    return m


def temple_gate():
    """절 입구의 일주문: 한 줄로 선 굵은 기둥이 큰 지붕을 받친다. 앞은 길 쪽(+Z)."""
    m = Model('iljumun')
    m.lamps['l'] = [Lamp((x, .3, s * 3), 13, EAVE_LIGHT, (x, 5, 0), wide=.4) for x in (-7, -2.4, 2.4, 7) for s in (-1, 1)]
    for x in np.linspace(-6.9, 6.9, 4):
        m.add(lathe(x, 0, 0, [(.75, 0), (.75, .5), (.5, .55)], 12), PALE, PLAIN, 'l')
        m.add(rod((x, .5, 0), (x, 5.0, 0), .42, .38, 12), '#8a2c1e', PLAIN, 'l', light=.08)
    m.add(box(0, 4.3, 0, 14.4, .5, .4), GREEN, EAVE, 'l', size=1.4, light=.08)
    eave = pavilion(m, 'l', (7.1, .7), 4.0, 1.0, (4, 2), 1.0, walls=False)
    Roof(9.8, 4.6, 7.0, 0, eave - .05, 3.0, .9).build(m, 'l', (7.1, .7), rafter=.5, scale=.92, tile=TILE)
    return m


def old_city_hall(outline):
    """옛 시청 본관(1926): 회색 화강석 벽에 세로로 긴 창이 줄지은 4층, 가운데의 정문과 시계, 그 뒤의 돌탑과 둥근 지붕. outline은 가운데(78, 393)에서 잰 윤곽이고 앞은 광장 쪽(+Z)."""
    m = Model('oldhall', .005)
    stone, trim = '#a09f9a', '#b4b2ac'
    ring = lambda shape, gap, y, power, step=4.5: [Lamp((q[0], y, q[1]), power, '#fbf3ea', wide=.45) for q in (shape.buffer(gap, join_style='mitre').exterior.interpolate(d).coords[0] for d in np.arange(0, shape.length, step))]
    middle, tower = shapely.box(-9.6, -8, 9.7, 8.4), shapely.box(-5, -7.4, 5, 2.4)
    m.lamps['f'] = ring(outline, 1.6, .3, 13)
    m.lamps['t'] = [Lamp((x, 22, 6), 16, '#fbf3ea', (x * .5, 28, 0), wide=.5) for x in (-7, 0, 7)] + [Lamp((s * 9, 19, z), 12, '#fbf3ea', (s * 4, 28, -3), wide=.5) for s in (-1, 1) for z in (-5, 1)]

    def storey(shape, low, high, lit):
        tri, uv = walls_of(shape, low, high, 3.2)
        # 빛을 굽기 위해 층마다, 칸마다 자른다.
        m.add(tri, stone, HALL, lit, uv=uv, size=3.5, light=.06)
        for y, wide, tall in ((high, .55, .5), (low + 4.6, .25, .3)) if high - low > 12 else ((high, .5, .45),):
            band = shape.buffer(wide, join_style='mitre')
            m.add(walls_of(band, y, y + tall, 3.2)[0], trim, PLAIN, lit, size=5, light=.12)
            m.add(lid(band, y + tall), '#8f8a7c', PLAIN, light=.03)
            m.add(lid(band.difference(shape), y, False), trim, PLAIN, lit, light=.12)

    storey(outline, -.4, 18, 'f')
    storey(middle, -.4, 21.5, 'f')
    storey(tower, 21.9, 28.5, 't')
    for y, h, w, taper, color in ((28.9, .9, 9.6, .97, stone), (29.8, .5, 8.6, .97, trim), (30.3, 1.1, 8.2, .86, '#7f8a83'), (31.4, .9, 7.05, .74, '#7f8a83'), (32.3, .6, 5.2, .5, '#7f8a83'), (32.9, 1.0, 1.1, .8, trim), (33.9, .8, .9, .3, '#5f6862')):
        m.add(box(0, y, -2.5, w, h, w, taper=taper), color, GRANITE, 't', light=.25)                          # 낮고 각진 네모 지붕과 꼭대기의 작은 탑
    m.add(rod((0, 34.6, -2.5), (0, 37, -2.5), .09, .04, 6), '#8b8983', light=.2)
    m.add(rod((0, 20.2, 8.4), (0, 20.2, 8.62), 1.5, sides=28), '#6f6c66', GRANITE, 'f', light=.4)
    m.add(rod((0, 20.2, 8.62), (0, 20.2, 8.68), 1.25, sides=28), '#e9f0ff', GLOW, light=.3)
    m.add(box(-.05, 20.2, 8.69, .12, .95, .03), '#1b1b1b')
    m.add(box(.32, 20.15, 8.69, .7, .12, .03), '#1b1b1b')
    # 정문: 앞으로 층층이 물러나는 돌틀 안의 나무 문 세 짝, 넓은 계단
    front = 12.6                                            # 윤곽의 가운데 벽(z = 13.2)
    m.add(box(0, 9.9, 13.6, 12.2, 6.2, .08), '#d9cfb8', PLAIN, light=.24)                                       # 정문 위의 현수막: 가을 감 그림. 글자는 넣지 않는다
    for x, y, r, color in ((2.6, 12.4, 1.75, '#c8502a'), (-.2, 11.7, 1.25, '#d9702c'), (4.9, 11.5, .85, '#d9702c')):
        m.add(rod((x, y, 13.62), (x, y, 13.70 + r * .02), r, sides=22), color, PLAIN, light=.24)
        for k in range(4):
            m.add(beam((x, y + r * .82, 13.78), (x + (k - 1.5) * r * .32, y + r * (.98 - .12 * abs(k - 1.5)), 13.78), r * .20, .02), '#4f6b35', PLAIN, light=.24)
    m.add(beam((-5.9, 14.9, 13.70), (3.2, 14.6, 13.70), .13, .04), '#5a4632', PLAIN, light=.24)
    for x, y in ((-4.6, 14.3), (-3.1, 14.4), (-1.9, 14.2), (.9, 14.1)):
        m.add(beam((x - .45, y - .35, 13.72), (x + .45, y + .25, 13.72), .5, .02), '#7d8a3e' if x < -2 else '#b98a34', PLAIN, light=.24)
    for i, (w, h, z) in enumerate(((17.0, 9.2, .95), (11.0, 7.6, .7), (9.6, 6.9, .45))):
        for e in (-1, 1):
            inner = (11.0, 9.6, 8.0)[i]
            m.add(box(e * (w + inner) / 4, -.3, front + z / 2 + .6, (w - inner) / 2, h, z), stone, ASHLAR, 'f', size=2.5, light=.2)
        m.add(box(0, (7.6, 6.9, 6.0)[i], front + z / 2 + .6, w, h - (7.6, 6.9, 6.0)[i] - .3, z), stone, ASHLAR, 'f', size=2.5, light=.2)
    for e in (-1, 0, 1):
        m.add(box(e * 2.6, 0, front + .62, 2.4, 4.4, .14), '#6a3a22', WOOD, light=.9)
        m.add(box(e * 2.6, 4.5, front + .62, 2.4, 1.4, .1), '#ffd9a4', GLASS, light=.9)
    for k in range(5):
        m.add(box(0, -.4, front + 3.6 - k * .3 - .2, 15, .4 + (5 - 4 + k) * .11, 2.6), trim, SLAB, 'f', light=.1)
    return m


def new_city_hall():
    """신청사: 앞으로 넘실대는 유리 파도. 원점은 터의 가운데(125.6, 351)이고 앞은 광장 쪽(+Z)."""
    m = Model('newhall', .01)
    x = np.linspace(-53.3, 53.2, 41)
    swell = 1 - .03 * np.abs(x / 53.3) ** 6                 # 지붕선은 거의 수평이고 양 끝만 둥글다
    # (z, 높이): 앞 아래에서 올라 처마처럼 내밀었다가 뒤로 흘러내린다
    line = np.array([(10, 0), (8, 8), (8, 16), (11, 24), (19, 32), (29, 39.5), (36.5, 45), (37.5, 47.6), (36, 50), (28, 52), (6, 53.5), (-8, 50), (-16, 42), (-22, 30), (-24.5, 15), (-25, 0)], float)
    t = np.append(0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1)))
    fine = np.linspace(0, t[-1], 40)
    z, y = (np.interp(fine, t, line[:, k]) for k in (0, 1))
    for _ in range(1):
        z[1:-1], y[1:-1] = ((v[:-2] + 2 * v[1:-1] + v[2:]) / 4 for v in (z, y))
    lean = 1.12 + .10 * np.sin((x + 20) / 53 * 2.2)
    grid = np.stack([np.broadcast_to(x[:, None], (41, 40)), y[None] * swell[:, None], np.where(z > 14, 14 + (z - 14) * lean[:, None], z[None])], -1)
    tri, n, quad = sheet(grid)
    if (n[:, :, 1].mean()) < 0:
        tri, n = tri[:, ::-1], -n[:, ::-1]
    uv = quad(np.stack([np.broadcast_to(x[:, None] + 53.3, (41, 40)), np.broadcast_to(fine[None], (41, 40))], -1))
    uv = uv if n is None else (uv[:, ::-1] if (sheet(grid)[1][:, :, 1].mean()) < 0 else uv)
    m.add((tri, n), '#2f7469', CURTAIN, uv=uv + [250, 0], light=.85)                                    # seoul.ts가 x로 신청사의 유리를 가른다
    for a, w in ((-26, 44), (24, 40)):                       # 지붕 위에 뜬 태양광 판
        m.add(box(a, 54.4, 10, w, .5, 20, taper=.98), '#39444c', PLAIN, light=.22)
        m.add(box(a, 52, 10, w - 6, 2.4, 14), '#7f8c90', PLAIN, light=.2)
    edge = grid[:, int(np.argmax(grid[20, :, 2])), :]        # 처마 끝의 밝은 금속 띠
    for a, b in zip(edge, edge[1:]):
        m.add(beam(a, b, .5, .55), '#a9b8b8', PLAIN, light=.55)
    # 처마 밑에서 불룩 나온 유리 덩어리: 세모 판을 이어 붙였다
    a, h = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, 15), np.linspace(0, math.pi, 9))
    g = np.stack([14 + 25 * np.sin(a) * np.sin(h) ** .6, 14 - 13.5 * np.cos(h), 8.5 + 9.5 * np.cos(a) * np.sin(h)], -1)
    tri = sheet(g)[0]
    tri = tri[np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) > 1e-6]
    tri[flat_normal(tri)[:, 0, 2] < 0] = tri[flat_normal(tri)[:, 0, 2] < 0][:, ::-1]
    rng = np.random.default_rng(4)
    for part in np.array_split(rng.permutation(len(tri)), 5):
        m.add(tri[part], '#5d9088', CURTAIN, uv=planar_uv(tri[part], flat_normal(tri[part])) + [500, 0], light=float(rng.uniform(.7, 2.2)))
    for i in range(9):                                       # 세모 판의 이음쇠
        for k in range(15):
            for j, l in ((i, k + 1), (i + 1, k), (i + 1, k + 1)):
                if j < 9 and l < 15 and np.linalg.norm(g[i, k] - g[j, l]) > .1:
                    m.add(beam(g[i, k], g[j, l], .10, .10), '#9fb0b4', PLAIN, light=.35)
    for i, s in ((0, -1), (-1, 1)):  # 양 끝의 옆면
        side = Polygon(np.column_stack([grid[i, :, 2], grid[i, :, 1]]))
        tri = face(side, None, lambda p, i=i: np.stack([np.full(p.shape[:2], grid[i, 0, 0]), p[..., 1], p[..., 0]], -1), (s, 0, 0))
        m.add(tri, '#2f7469', CURTAIN, uv=np.stack([tri[..., 2] + 280, tri[..., 1]], -1), light=.85)
    # 정문: 유리 덩어리 밑의 청록색 틀과 유리문, 돌 디딤, 둥근 화분의 줄
    teal, X, Z = '#1f7f7c', 20.0, 17.0
    for s in (-1, 1):
        m.add(box(X + s * 4.9, 0, Z, .5, 5.4, 5.0), teal, PLAIN, light=.30)
        m.add(box(X + s * 2.6, 0, Z - 1.4, .14, 3.4, .14), '#b9bec0', PLAIN, light=.4)
    m.add(box(X, 4.9, Z, 10.3, .55, 5.0), teal, PLAIN, light=.30)
    m.add(box(X, 3.4, Z - 1.4, 9.4, 1.5, .2), teal, PLAIN, light=.5)
    m.add(box(X, 0, Z - 1.5, 9.4, 3.4, .1), '#ffe2b4', GLASS, light=1.1)
    for x in (-3, 0, 3):
        m.add(box(X + x, 4.86, Z + .6, .5, .05, .5), '#ffe6c0', GLOW)
    for k in range(3):
        m.add(box(X, -.3, Z + 3.4 + (2 - k) * .4, 16 - k * .5, .3 + .14 * (k + 1), 2.0), '#a3a29d', SLAB, light=.14)
    for x in (-30, -20, -10, 4, 36, 45):                     # 유리 밑의 바닥등
        m.add(rod((x, .02, 11.5), (x, .07, 11.5), .16, sides=10), '#d9f0ff', GLOW)
    return m


def ring_tower(shapes):
    """종로타워: 유리 몸체 두 단, 격자 기둥 셋, 허공에 뜬 고리. shapes는 가운데(585, -99)에서 잰 윤곽이다."""
    m = Model('ringtower', .01)
    body, upper, ring, core, posts = (shapes[k] for k in ('body', 'upper', 'ring', 'core', 'posts'))
    steel = '#dfe4e6'
    for shape, low, high in ((body, -.4, 45), (upper, 45, 79)):
        tri, uv = walls_of(shape.simplify(.4), low, high, 1.5)
        m.add(tri, '#3f8478' if shape is body else '#7fb2c8', CURTAIN, uv=uv + [0, 0 if shape is body else 600], light=.75 if shape is body else 2.4)
        m.add(lid(shape, high), '#3f4549', PLAIN, light=.05)
    m.add(walls_of(body.buffer(.6), 43.6, 45.2, 1.5)[0], steel, PLAIN, light=.7)

    def lattice(a, b, wide=.55, light=1.1):
        m.add(beam(a, b, wide, wide), steel, PLAIN, light=light)

    for y in np.arange(4, 43, 2):                             # 아래 몸체를 두른 가는 가로 띠: 층의 바닥마다 하나, 그 사이에 하나
        m.add(walls_of(body.simplify(.4).buffer(.18), y, y + .16, 6)[0], steel, PLAIN, light=.45 if y % 4 else .7)
    for shape in (*posts, core):
        c = np.array(shape.minimum_rotated_rectangle.exterior.coords)[:4]
        c = c + (np.array(shape.centroid.coords[0]) - c) * .08
        for i in range(4):
            p, q = c[i], c[(i + 1) % 4]
            lattice((p[0], -.3, p[1]), (p[0], 133, p[1]), 1.1)
            for k, y in enumerate(np.arange(0, 133, 13.3)):
                e, f = (p, q) if k % 2 else (q, p)
                lattice((e[0], y, e[1]), (f[0], y + 13.3, f[1]), .62)
                lattice((p[0], y + 13.3, p[1]), (q[0], y + 13.3, q[1]), .42)
    hoop = np.array(shapely.segmentize(body.buffer(1.2).simplify(.5).exterior, 6.0).coords)
    for k, (p, q) in enumerate(zip(hoop, hoop[1:])):        # 아래 몸체의 꼭대기를 두른 트러스
        for y in (44.5, 50):
            lattice((p[0], y, p[1]), (q[0], y, q[1]), .7)
        e, f = (p, q) if k % 2 else (q, p)
        lattice((e[0], 44.5, e[1]), (f[0], 50, f[1]), .5)
    out = ring.simplify(.8)
    tri, uv = walls_of(shapely.union_all([Polygon(g.exterior) for g in shapely.get_parts(out)]), 121, 125.4, 1.5)
    m.add(tri, '#a9c4c4', CURTAIN, uv=uv + [0, 400], light=2.2)  # 불 켜진 전망층
    m.add(lid(out, 120.6, False), '#8d979b', PLAIN, light=.7)
    m.add(lid(out, 126), '#4b5256', PLAIN, light=.1)
    for part in shapely.get_parts(out):
        c = np.array(shapely.segmentize(part.exterior, 7.0).coords)
        for y in (120.6, 126, 131.5):
            for p, q in zip(c, c[1:]):
                lattice((p[0], y, p[1]), (q[0], y, q[1]), .6, .8)
        for k, (p, q) in enumerate(zip(c, c[1:])):
            e, f = (p, q) if k % 2 else (q, p)
            lattice((e[0], 126, e[1]), (f[0], 131.5, f[1]), .4, .7)
    return m


def spiral():
    """청계광장의 다슬기 모양 탑(높이 20m)과 물길, 폭포. 작품의 겉을 베끼지 않고 원뿔 나선의 윤곽과 색 띠만 남겼다. 감은 띠는 한쪽으로 기운다."""
    m = Model('spiral', .01)
    m.lamps['l'] = [Lamp((5.5 * math.sin(a), .2, 5.5 * math.cos(a)), 26, '#fff4e6', (0, 9, 0), wide=.4) for a in np.arange(6) * math.pi / 3]
    H, turns, n = 20.0, 12, 12 * 18
    u = np.linspace(0, 1, n + 1)
    a, y = u * turns * 2 * math.pi, H * (1 - (1 - u) ** 1.35)
    r = 2.5 * (1 - u) ** 1.08
    pitch = np.gradient(y, a) * 2 * math.pi
    v = np.linspace(0, 1, 11)                                # 한 바퀴의 띠는 배가 붉고 골로 갈수록 푸르다
    bulge = lambda t: 1.0 - .30 * t ** 1.6 - .16 * np.maximum(0, .18 - t) / .18
    g = np.stack([np.stack([(r * bulge(t) + .03) * np.sin(a), y + .35 + pitch * t * .93 + .16 * r * np.sin(a), (r * bulge(t) + .03) * np.cos(a)], -1) for t in v])
    tri, normal, quad = sheet(g)
    blue = np.clip((v - .42) / .5, 0, 1)
    blue = (blue * blue * (3 - 2 * blue))[:, None, None]
    paint = quad(np.broadcast_to(np.sqrt(linear('#a32c30')) * (1 - blue) + np.sqrt(linear('#34508f')) * blue, g.shape))
    if (tri * [1, 0, 1] * normal).sum() < 0:
        tri, normal, paint = tri[:, ::-1], -normal[:, ::-1], paint[:, ::-1]
    m.add((tri, normal), paint, PLAIN, 'l', light=.07)
    m.add(rod((0, H - .8, 0), (0, H + 1.6, 0), .10, .01, 6), '#a32c30', PLAIN, light=.2)                        # 바늘처럼 뾰족한 끝
    m.add(lathe(0, .2, 0, [(1.7, .5), (1.05, 8), (.42, 15), (.02, 19)], 12), '#7a5528', PLAIN, light=.12)        # 틈으로 비치는 노란 속
    # 받침: 짙은 돌의 낮은 못, 안쪽의 층진 돌, 띠가 땅에서 말려 오르는 나팔꼴 밑동, 물속의 등
    m.add(lathe(0, -.3, 0, [(4.9, 0), (4.9, .62), (4.5, .64), (4.5, .46)], 32), '#6f6e6a', GRANITE, 'l', light=.12)
    m.add(lathe(0, 0, 0, [(4.5, .20), (.01, .20)], 32), '#1c2a33', PLAIN, light=.2)
    m.add(lathe(0, 0, 0, [(2.9, .1), (2.9, .38), (2.6, .40), (2.6, .62), (2.3, .64), (.01, .64)], 28), '#8d8a83', GRANITE, 'l', light=.16)
    m.add(lathe(0, .6, 0, [(2.25, 0), (1.95, .22), (1.75, .6), (1.7, 1.3)], 24), '#34508f', PLAIN, light=.1)
    for a in np.arange(8) * math.pi / 4:
        m.add(rod((3.7 * math.cos(a), .20, 3.7 * math.sin(a)), (3.7 * math.cos(a), .25, 3.7 * math.sin(a)), .13, sides=8), '#ffe6c0', GLOW)
    # 탑의 뒤에서 동쪽의 폭포로 흐르는 물길
    for x in np.arange(6, 72, 4):
        m.add(box(x + 2, 0, 0, 4, .03, 1.3), '#1c2a33', PLAIN, light=.3)
        for s in (-1, 1):
            m.add(box(x + 2, 0, s * .85, 4, .16, .4), '#a3a29d', GRANITE, light=.2)
            m.add(box(x + 2, .04, s * .63, 4, .03, .04), '#a8d4ff', GLOW)
    return m


def brick_bank():
    """광통관(1909): 붉은 벽돌에 흰 돌띠를 두른 2층, 길 쪽 양 끝의 둥근 지붕. 앞은 남대문로 쪽(+Z)이고 원점은 정면 가운데의 바닥."""
    m = Model('bank', .01)
    brick, white, slate = '#69392f', '#a59f93', '#6d7476'
    W, D, D2 = 30.0, 18.5, 34.0                              # 정면의 폭, 북쪽 채의 깊이, 남쪽 채의 깊이
    m.lamps['l'] = [Lamp((x, .3, 2.4), 13, WARM, (x, 6, 0), wide=.5) for x in np.arange(-14, 15, 3.5)] + [Lamp((s * (W / 2 + 2.2), .3, z), 12, WARM, (s * W / 2, 6, z), wide=.5) for s in (-1, 1) for z in np.arange(-2, -20, -4)]
    H = 10.4
    m.add(box(0, -.4, -D / 2, W, H + .4, D), brick, CARVED, 'l', size=2.2, light=.12)
    m.add(box(W / 2 - 4, -.4, -D - (D2 - D) / 2, 8, H + .4, D2 - D), brick, CARVED, 'l', size=2.5, light=.12)
    for y, h, o in ((-.4, 1.2, .16), (5.2, .32, .18), (H - .7, .3, .15), (H, .5, .45), (H + .5, .7, .1)):   # 기단, 층 사이의 띠, 처마와 난간벽
        m.add(box(0, y, -D / 2, W + 2 * o, h, D + 2 * o), white, PLAIN, 'l', size=3, light=.12)

    def opening(x, z, yaw, y, high, lit):
        s, c = math.sin(yaw), math.cos(yaw)
        put = lambda shape, color, kind=PLAIN, light=.12, lamp='l': m.add(np.stack([shape[..., 0] * c + shape[..., 2] * s + x, shape[..., 1] + y, -shape[..., 0] * s + shape[..., 2] * c + z], -1), color, kind, lamp, light=light)
        put(box(0, -.2, .02, 2.0, .2, .3), white)
        put(box(0, high, .02, 1.9, .3, .26), white)
        put(box(0, high + .42, .02, .5, .3, .34), white)
        for e in (-1, 1):
            put(box(e * .78, 0, .02, .18, high, .2), white)
        put(box(0, 0, .03, 1.38, high, .06), '#ffcf90' if lit else '#20262a', GLASS, .75 if lit else .06, None)

    for i, x in enumerate(np.linspace(-12.6, 12.6, 9)):
        opening(x, 0, 0, 1.4, 3.0, i % 3 != 1)
        opening(x, 0, 0, 6.2, 2.7, i % 4 == 2)
    for s in (-1, 1):
        for i, z in enumerate(np.linspace(-2.6, -D + 2.6, 6)):
            opening(s * W / 2, z, s * math.pi / 2, 1.4, 3.0, i % 2 == 0)
            opening(s * W / 2, z, s * math.pi / 2, 6.2, 2.7, i % 3 == 0)
        for x in (W / 2 - .5, W / 2 - 6.6):                  # 양 끝 채를 나누는 흰 벽기둥
            m.add(box(s * x, 1.0, .05, .8, H - 1, .3), white, PLAIN, 'l', size=2.5, light=.12)
        # 모서리의 둥근 지붕
        x = s * (W / 2 - 3.6)
        m.add(box(x, H + 1.0, -3.6, 6.4, 2.0, 6.4), white, PLAIN, 'l', light=.2)
        m.add(lathe(x, H + 3.0, -3.6, [(3.2, 0), (3.15, 1.0), (2.8, 2.2), (2.0, 3.3), (.9, 3.9), (.6, 4.0), (.6, 4.8), (.05, 5.6)], 18), slate, PLAIN, light=.32)
        m.add(rod((x, H + 3.0, -.75), (x, H + 3.0, -.35), .9, sides=14), white, PLAIN, 'l', light=.25)
    for x in (-5.2, 0, 5.2):                                 # 지붕 위의 둥근 창
        m.add(box(x, H + 1.4, -.5, 2.3, .8, .9), white, PLAIN, 'l', light=.2)
        m.add(rod((x, H + 2.2, -.9), (x, H + 2.2, -.1), 1.15, sides=16), white, PLAIN, 'l', light=.2)
        m.add(rod((x, H + 2.2, -.1), (x, H + 2.2, -.04), .6, sides=14), '#20262a', light=.05)
    m.add(box(0, H + .9, -D / 2 - .8, W - 3, 1.2, D - 4, taper=.8), slate, PLAIN, light=.1)
    return m


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    course = Course()
    terrain = Terrain(course)
    elements = json.loads((CACHE / 'osm.json').read_text())['elements']
    ground = lambda x, z: float(terrain(np.array([[x, z]], float))[0])
    yaw = -.0226

    footprints = {e['id']: e for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements']}

    def outline(key, x, z):
        return shapely.affinity.translate(polygon_of(footprints[key]), -x, -z).simplify(.3)

    # 자리(x, z). 광화문·동십자각·동상·해태·비각은 OSM의 자리다.
    front = ground(-16, -660)
    g = Model('gate', .01)
    g.merge(gate(), -16.3, front, -674.6, yaw)
    g.write(OUT)
    palace_walls(terrain, elements).write(OUT)
    river = stream.build(terrain, CURB)
    rows = np.concatenate(river.rows)
    part = np.digitize(rows[:, :, 0].mean(1), (290, 440, 600))
    for k in range(4):                                       # 보이지 않는 토막은 그리지 않도록 나눈다
        piece = Model(f'stream_{k}', river.step)
        piece.rows = [rows[part == k]]
        piece.write(OUT)
    deoksu_wall(terrain, elements, course).write(OUT)
    south = Model('terrace', .005)
    south.merge(terrace(), -15.9, front, -643.3, yaw)
    stand = haetae_stand()
    for name, x, z, turn in (('haetae_west', -38, -619, .25), ('haetae_east', 3, -617, -.25)):
        south.merge(stand, x, ground(x, z) + CURB, z, turn)
        sculpture(name, 'haetae_near', 'haetae', np.array((x, ground(x, z) + CURB + 1.53, z)), turn)
    south.write(OUT)
    for name, model, x, z, turn in (('tower', corner_tower(), 214.1, -694.8, .2), ('shrine', shrine(), 45.8, -70.0, 0), 
                                    ('admiral', pedestal('admiral', '#83878a', spotlights(7.5, .3, 3, 8, 5, '#fff2e4')), *STATUES[0], 0), ('king', pedestal('king', '#c4c2bb', spotlights(9, .2, 3, 8, 2, '#fff2e4')), *STATUES[1], 0),
                                    ('arts', arts_center(), -64.5, -302.9, math.pi / 2), ('bosingak', bell_pavilion(), 590.0, 6.9, -2.246), ('daehanmun', daehanmun(), -39.8, 534.8, 1.378),
                                    ('spiral', spiral(), 68.4, 70.4, 0), ('bank', brick_bank(), 522.6, 235.7, -1.523),
                                    ('iljumun', temple_gate(), 498.5, -444.1, 1.62), ('oldhall', old_city_hall(outline(10757526, 78, 393)), 78, 393, 0), ('newhall', new_city_hall(), 125.6, 351, 0),
                                    ('ringtower', ring_tower({'body': outline(142096703, 585, -99), 'upper': outline(1203371172, 585, -99), 'ring': outline(21361312, 585, -99), 'core': outline(1203371173, 585, -99),
                                                             'posts': [outline(i, 585, -99) for i in (1203368744, 1203368745)]}), 585, -99, 0)):
        at = Model(name, model.step)
        at.merge(model, x, ground(x, z) + CURB * (name != 'tower') - GATE_SUNK * (name == 'daehanmun'), z, turn)
        at.write(OUT)
    for name, (x, z) in zip(('admiral', 'king'), STATUES):
        for part, lit in (('near', name), ('far', name), ('plates', f'{name}_plates')):
            sculpture(f'{name}_{part}', f'{name}_{part}', lit, np.array((x, ground(x, z) + CURB, z)))
    # 승차대: OSM의 승강장 자리에서 가까운 연석을 따라 놓는다.
    stops = Model('shelters', .02)
    one = shelter()
    for (x, z), side in STOPS.items():
        i = int(np.argmin(np.linalg.norm(course.p - [x, z], axis=1)))
        q = course.p[i] + course.side[i] * side * (course.half[i] + STOP_OUT)
        toward = -course.side[i] * side
        stops.merge(one, q[0], ground(*q) + CURB, q[1], math.atan2(toward[0], toward[1]))
    stops.write(OUT)


STOP_OUT = 1.6                                              # 연석에서 승차대 가운데까지
# 승강장 노드의 z와 길의 어느 쪽인가(1 진행 방향의 오른쪽)
STOPS = {(0, -384): -1, (0, -416): -1, (2, -228): -1, (34, -272): 1, (33, -247): 1, (538, -270): -1, (527, -331): 1, (541, -206): -1, (516, 239): -1, (497, 133): 1, (343, 418): 1, (264, 440): -1, (155, 497): -1, (2, 487): -1}

if __name__ == '__main__':
    main()
