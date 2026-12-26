"""광화문, 월대, 해태, 궁궐 담, 동십자각, 두 동상, 세종문화회관, 기념비전, 버스 승차대를 만들어 .cache/seoul/work/models에 쓴다.

자리와 바닥 윤곽은 OSM, 크기는 공개된 치수와 사진에서 어림한 것이다. 동상과 해태는 실물을 베끼지 않고 새로 만든 단순한 상이다.
야간 투광은 정점마다 역제곱으로 구워 넣는다. mass.py 다음에 실행하고 pack_models.mjs로 묶는다.
"""
import json
import math
import shutil

import fast_simplification
import numpy as np
import shapely
import shapely.affinity
from scipy.ndimage import map_coordinates
from shapely import LineString, Polygon
from skimage.measure import marching_cubes

import place  # noqa: F401
import city
from city import CURB, Course, Terrain, gridded, triangulate
from common import CACHE, WORK, lonlat_to_xz
from mass import polygon_of
from kit import ASHLAR, BRONZE, CARVED, CURTAIN, EAVE, GLASS, GLOW, HALL, PARAPET, PLAIN, SLAB, TILES, WOOD, Lamp, Model, beam, box, lathe, linear, outward, rod, sheet

city.BLEND = 60.0
OUT = WORK / 'models'
STONE, PALE, RED, GREEN = '#cbc0ab', '#d9d4c8', '#8a2c1e', '#2f7358'
ROOF, WHITE = '#3c3f44', '#d8d5cc'
WARM, AMBER = '#ffe4c2', '#ffb25e'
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
    """처마 반폭 (w, d)에서 안쪽 반폭 (r, q)까지 h만큼 오르는 네 면의 지붕. 추녀 쪽이 들리고 밖으로 나온다."""

    def __init__(self, w, d, r, q, y, h, lift=.9, sag=.42):
        self.w, self.d, self.r, self.q, self.y, self.h, self.lift, self.sag = w, d, r, q, y, h, lift, sag

    def at(self, side, u, t):
        """side 0 앞, 1 오른쪽, 2 뒤, 3 왼쪽. u는 -1~1, t는 처마 0에서 용마루 1."""
        corner = np.abs(u) ** 5 * (1 - t) ** 2
        w, d = self.w + (self.r - self.w) * t + .3 * corner, self.d + (self.q - self.d) * t + .3 * corner
        y = self.y + self.h * (t * (1 - self.sag) + self.sag * t * t) + self.lift * corner
        a, b = (u * w, d) if side % 2 == 0 else (u * d, w)
        x, z = [(a, b), (b, -a), (-a, -b), (-b, a)][side]
        return np.stack(np.broadcast_arrays(x, y, z), -1)

    def build(self, m, lit, body, rafter=.42, ridge=True, scale=1.0):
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
            m.add((tri, n), ROOF, TILES, uv=uv)
            # 처마 끝의 기와 단면과 밑면
            edge = self.at(side, u, np.zeros_like(u))
            low = edge - [0, thick, 0]
            tri, n, quad = sheet(np.stack([low, edge]))
            m.add((tri, n), '#5b5d60', EAVE, lit, uv=quad(np.stack([np.stack([u * half, np.zeros_like(u)], -1), np.stack([u * half, np.full_like(u, thick)], -1)])) + [0, 50])
            inner = 1 - ((body[1] if side % 2 == 0 else body[0]) * .9) / (self.d if side % 2 == 0 else self.w)
            tu = np.linspace(0, min(inner, 1), 5)
            uu, tt = np.meshgrid(u, tu)
            tri, n, quad = sheet(self.at(side, uu, tt) - [0, thick, 0])
            m.add((tri, n), '#5c2a20', WOOD, lit, flip=True, uv=quad(np.stack([uu * half, tt * run], -1)))
            # 서까래와 부연
            for x in np.arange(-half + .25, half, rafter * scale):
                inside = self.r if side % 2 == 0 else self.q
                reach = min(inner, (half - abs(x)) / max(half - inside, 1e-6))
                if reach < .04:
                    continue
                p = [self.at(side, np.array(x / (half + (inside - half) * v)), np.array(v)) - [0, thick + .08 * scale, 0] for v in (.015, reach)]
                m.add(beam(p[0], p[1], .13 * scale, .15 * scale), GREEN, EAVE, lit, size=1.4)
                q = p[0] + (p[0] - p[1]) / np.linalg.norm(p[0] - p[1]) * .015
                m.add(beam(p[0] + (p[1] - p[0]) * .001, q, .15 * scale, .17 * scale), '#e8dcc0', PLAIN, lit)
        # 추녀마루, 용마루
        for sx in (-1, 1):
            for side in (0, 2):
                line = self.at(side, np.full(9, float(sx)), np.linspace(.04, 1, 9)) + [0, .12, 0]
                for a, b in zip(line, line[1:]):
                    m.add(beam(a, b, .42 * scale, .62 * scale), WHITE, PLAIN, light=.22)
                    m.add(beam(a + [0, .36 * scale, 0], b + [0, .36 * scale, 0], .5 * scale, .12 * scale), ROOF)
                # 잡상: 추녀마루 끝에 앉은 작은 상
                for i in range(7 if scale > .9 else 4):
                    p = self.at(side, np.array(float(sx)), np.array(.06 + i * .055)) + [0, .5 * scale, 0]
                    k = scale * (1.15 if i == 0 else .9)
                    m.add(lathe(*p, [(.17 * k, 0), (.13 * k, .2 * k), (.15 * k, .34 * k), (.06 * k, .44 * k), (.12 * k, .55 * k), (.02, .68 * k)], 6), '#77756f', light=.25)
                    m.add(box(p[0], p[1] + .45 * k, p[2] + .12 * k * (1 if side == 0 else -1), .1 * k, .12 * k, .16 * k), '#77756f', light=.25)
        if ridge:
            y = self.y + self.h
            m.add(box(0, y - .15, 0, self.r * 2 + .5, .95 * scale, .5 * scale), WHITE, light=.25)
            m.add(box(0, y + .8 * scale, 0, self.r * 2 + .7, .14 * scale, .62 * scale), ROOF)
            for sx in (-1, 1):  # 취두
                x = sx * (self.r + .1)
                m.add(box(x, y - .1, 0, .75 * scale, 1.5 * scale, .55 * scale, taper=.7), '#6b6a66', light=.2)
                m.add(beam((x, y + 1.3 * scale, 0), (x + sx * .5 * scale, y + 1.75 * scale, 0), .4 * scale, .3 * scale), '#6b6a66', light=.2)


def pavilion(m, lit, half, y, high, columns, scale=1.0, walls=True):
    """기둥, 벽(walls가 거짓이면 트인 누각), 창방, 공포. half는 기둥 줄의 반폭, y는 바닥, high는 기둥 높이. 공포의 꼭대기 높이를 돌려준다."""
    w, d = half
    xs, zs = np.linspace(-w, w, columns[0]), np.linspace(-d, d, columns[1])
    spots = [(x, s * d) for x in xs for s in (-1, 1)] + [(s * w, z) for z in zs[1:-1] for s in (-1, 1)]
    for x, z in spots:
        m.add(lathe(x, y - .02, z, [(.42 * scale, 0), (.42 * scale, .18), (.3 * scale, .19)], 10), PALE, PLAIN, lit)
        m.add(lathe(x, y + .15, z, [(.29 * scale, 0), (.28 * scale, high * .5), (.25 * scale, high)], 10), RED, PLAIN, lit, size=1.0)
    for (a, b, c, e) in ((-w, d, w, d), (w, d, w, -d), (w, -d, -w, -d), (-w, -d, -w, d)):
        length = math.hypot(c - a, e - b)
        yaw = math.atan2((e - b) / length * -1, (c - a) / length)
        cx, cz = (a + c) / 2, (b + e) / 2
        if walls:
            m.add(box(cx, y, cz, length, high * .34, .16, yaw), RED, WOOD, lit, size=1.2)
            m.add(box(cx, y + high * .34, cz, length, .16 * scale, .26, yaw), '#3f1a14', PLAIN, lit, size=1.2)
            m.add(box(cx, y + high * .34 + .16 * scale, cz, length, high * .5, .12, yaw), GREEN, WOOD, lit, size=1.2)
        # 창방과 평방: 단청 띠
        m.add(box(cx, y + high * .86, cz, length + .5, high * .14 + .1, .32, yaw), GREEN, EAVE, lit, size=1.0)
        m.add(box(cx, y + high + .1, cz, length + .9, .22 * scale, .62 * scale, yaw), '#9c3a26', EAVE, lit, size=1.0)
        # 공포: 밖으로 층층이 나오는 받침
        n = max(3, round(length / (1.25 * scale)))
        nx, nz = (e - b) / length * -1, (c - a) / length
        nx, nz = -(e - b) / length, (c - a) / length
        for i in range(n + 1):
            px, pz = a + (c - a) * i / n, b + (e - b) * i / n
            for k, color in enumerate(('#2f7358', '#2d5f94', '#2f7358')):
                r = (.3 + .34 * k) * scale
                hy = y + high + .32 * scale + k * .3 * scale
                m.add(box(px + nx * r / 2, hy, pz + nz * r / 2, .2 * scale, .2 * scale, r + .35 * scale, yaw), color, PLAIN, lit)
                m.add(box(px + nx * (r + .18 * scale), hy + .02, pz + nz * (r + .18 * scale), .22 * scale, .14 * scale, .05, yaw), '#e9dcc0', PLAIN, lit)
                m.add(box(px + nx * r * .5, hy + .1 * scale, pz + nz * r * .5, (.95 - .12 * k) * scale, .13 * scale, .16 * scale, yaw), '#b24a2e' if k % 2 else GREEN, PLAIN, lit)
        m.add(box(cx + nx * .1, y + high + .3 * scale, cz + nz * .1, length, 1.0 * scale, .1, yaw), '#6d2418', EAVE, lit, size=1.0)
    return y + high + 1.25 * scale


# ── 광화문 ────────────────────────────────────────────────────
def gate():
    m = Model('gate', .01)
    W, D, H = 17.2, 6.8, 7.7
    lean = lambda p: np.concatenate([p[..., :1] * (1 - p[..., 1:2] / H * .03), p[..., 1:2], p[..., 2:] * (1 - p[..., 1:2] / H * .06)], -1)
    ground = [Lamp((x, .15, D + 1.7), 46, WARM, (x, 5, D), wide=.6) for x in np.arange(-16.5, 17, 2.75)] + [Lamp((x, .2, D + 9), 200, WARM, (x * .9, 6, 0)) for x in (-15, -5, 5, 15)]
    ground += [Lamp((s * (W + 1.6), .15, z), 26, WARM, (s * W, 5, z), wide=.6) for s in (-1, 1) for z in (-4, 0, 4)] + [Lamp((x, .2, -D - 6), 160, WARM, (x, 6, 0)) for x in (-14, 0, 14)]
    m.lamps['stone'] = ground
    arches = [(-9.6, 2.15, 2.75), (0, 2.65, 3.35), (9.6, 2.15, 2.75)]
    m.lamps['arch'] = [Lamp((x + s * w * .7, .3, D - z), 5, AMBER, soft=.6) for x, w, _ in arches for s in (-1, 1) for z in (.8, 3.2)]
    door = lambda x, w, h: Polygon([(x - w, 0), (x - w, h), *[(x + w * math.cos(a), h + w * math.sin(a)) for a in np.linspace(math.pi, 0, 17)], (x + w, 0)])
    holes = [door(*a) for a in arches]
    wall = shapely.box(-W, 0, W, H).difference(shapely.union_all(holes))
    for s in (1, -1):
        at = lambda z: lambda p: lean(np.concatenate([p, np.full((*p.shape[:2], 1), z)], -1))
        m.add(face(wall, 1.0, at(s * D), (0, 0, s)), STONE, ASHLAR, 'stone')
        for (x, w, h), hole in zip(arches, holes):
            ring = door(x, w + .62, h).intersection(shapely.box(-W, 0, W, H)).difference(hole)
            m.add(face(ring, .8, at(s * (D + .07)), (0, 0, s)), PALE, ASHLAR, 'stone')
            c = np.array(hole.exterior.coords)[:-1]
            c = c[np.argsort([np.arctan2(p[1] - 1, p[0] - x) if p[1] > 0 else (-1.6 if p[0] > x else 3.3) for p in c])]
            c = np.vstack([c[:1] * [1, 0], c]) if c[0][1] > .01 else c
            c = np.array(shapely.segmentize(LineString(c), 1.0).coords)
            z = np.linspace(D, D - 4.6, 6) * s
            g = np.array([[(px, py, pz) for px, py in c] for pz in z])
            tri, n, quad = sheet(lean(g))
            middle = np.array([x, 2, 0])
            if ((tri.mean(1) - middle) * [1, 1, 0] * n.mean(1)).sum() > 0:
                tri, n = tri[:, ::-1], -n[:, ::-1]
            m.add((tri, n), STONE, ASHLAR, 'arch', light=.25)
            m.add(face(hole, .8, at(s * (D - 4.6)), (0, 0, s)), '#74271a', WOOD, 'arch', light=np.array([.1, .055, .025]))
            m.add(box(x, 0, s * (D - 4.4), .12, h + w * .97, .16), '#3f1a14', PLAIN, 'arch')
        # 옆면
        side = lambda p, s=s: lean(np.stack([np.full(p.shape[:2], s * W), p[..., 1], p[..., 0]], -1))
        m.add(face(shapely.box(-D, 0, D, H), 1.0, side, (s, 0, 0)), STONE, ASHLAR, 'stone')
    m.add(box(0, H, 0, W * 1.94 + .55, .32, D * 1.88 + .55), PALE, SLAB, 'stone', size=1.2)
    top = H + .32
    # 여장
    w, d = W * .97, D * .94
    for x, z, length, yaw in ((0, d, w * 2, 0), (0, -d, w * 2, 0), (w, 0, d * 2, math.pi / 2), (-w, 0, d * 2, math.pi / 2)):
        tri = box(x, top, z, length, 1.15, .5, yaw)
        m.add(tri, '#5a5550', PARAPET, 'stone', size=1.2, light=.12)
        m.add(box(x, top + 1.15, z, length + .2, .14, .72, yaw), '#45474b', PLAIN, light=.1)
    m.lamps['low'] = [Lamp((x, top + .25, s * 5.5), 17, '#ffe2a2', (x, top + 4, s * 3), wide=.5) for x in np.arange(-14, 14.1, 2.8) for s in (-1, 1)] + [Lamp((s * 14.4, top + .25, z), 17, '#ffe2a2', wide=.5) for s in (-1, 1) for z in (-2.5, 2.5)]
    m.add(box(0, top, 0, 25.4, .4, 9.9), PALE, ASHLAR, 'low', size=1.2)
    # 아래층
    eave = pavilion(m, 'low', (11.3, 3.7), top + .4, 2.75, (4, 3))
    low = Roof(15.4, 7.4, 10.6, 3.2, eave - .05, 2.25)
    low.build(m, 'low', (11.3, 3.7), ridge=False)
    # 위층
    y = eave + 2.0
    m.lamps['high'] = [Lamp((x, y - .5, s * 5.2), 11, '#ffe2a2', (x, y + 3, s * 3), wide=.4) for x in np.arange(-12.6, 12.7, 2.8) for s in (-1, 1)] + [Lamp((s * 13, y - .5, z), 11, '#ffe2a2', wide=.4) for s in (-1, 1) for z in (-2, 2)]
    eave = pavilion(m, 'high', (10.2, 2.9), y, 1.75, (4, 3))
    Roof(14.2, 6.4, 8.6, 0, eave - .05, 3.7, 1.0).build(m, 'high', (10.2, 2.9))
    print('  광화문 용마루 높이', round(eave + 3.7 + .8, 1))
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
            m.lamps['w'] = [Lamp((*(c + along * t + n * 1.3)[[0]], g + .2, (c + along * t + n * 1.3)[1]), 7.5, WARM, wide=.4) for t in np.arange(-span / 2, span / 2 + 3, 3.2)] if lit else []
            m.add(box(c[0], g - .4, c[1], span + .05, 1.6, 1.0, yaw), '#b3a68f', ASHLAR, 'w', size=1.3 if lit else None, light=.12)
            m.add(box(c[0], g + 1.2, c[1], span + .05, 2.3, .84, yaw), '#a39a88', CARVED, 'w', size=1.3 if lit else None, light=.12)
            # 기와를 얹은 지붕
            for s in (-1, 1):
                q = lambda o, h: np.array([[c[0] + along[0] * t + n[0] * o * s, g + h, c[1] + along[1] * t + n[1] * o * s] for t in (-span / 2, span / 2)])
                tri = np.concatenate([[[q(.75, 3.45)[0], q(.75, 3.45)[1], q(0, 4.05)[1]], [q(.75, 3.45)[0], q(0, 4.05)[1], q(0, 4.05)[0]]]])
                if np.cross(tri[0, 1] - tri[0, 0], tri[0, 2] - tri[0, 0])[1] < 0:
                    tri = tri[:, ::-1]
                m.add(tri, ROOF, TILES, uv=np.stack([(tri[..., [0, 2]] * along).sum(-1), tri[..., 1]], -1))
            m.add(box(c[0], g + 3.4, c[1], span + .05, .08, 1.5, yaw), '#5b5d60', PLAIN, 'w', size=1.6 if lit else None)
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
    m.lamps['s'] = [Lamp((x, .2, z), 24, WARM, (0, 4, 0), wide=.5) for x, z in [(a, b) for a in (-6.6, 6.6) for b in (-3, 0, 3)] + [(a, b) for b in (-6.6, 6.6) for a in (-3, 0, 3)]]
    m.lamps['l'] = [Lamp((x, 5.7, z), 7, '#ffe2a2', wide=.4) for x, z in ((-3.8, -3.8), (3.8, -3.8), (3.8, 3.8), (-3.8, 3.8), (0, 4), (0, -4), (4, 0), (-4, 0))]
    m.add(box(0, -.3, 0, 10, 5.6, 10, taper=.9), STONE, ASHLAR, 's', size=1.1)
    m.add(box(0, 5.3, 0, 9.5, .25, 9.5), PALE, SLAB, 's', size=1.2)
    for x, z, yaw in ((0, 4.4, 0), (0, -4.4, 0), (4.4, 0, math.pi / 2), (-4.4, 0, math.pi / 2)):
        m.add(box(x, 5.55, z, 9, .95, .4, yaw), '#5a5550', PARAPET, 's', size=1.3, light=.1)
    eave = pavilion(m, 'l', (2.6, 2.6), 5.6, 2.3, (3, 3), .8)
    Roof(4.7, 4.7, .35, .35, eave, 2.5, .6).build(m, 'l', (2.6, 2.6), scale=.75, ridge=False)
    m.add(lathe(0, eave + 2.3, 0, [(.45, 0), (.5, .3), (.28, .5), (.36, .9), (.05, 1.4)], 8), '#8b8983', light=.2)
    return m


def shrine():
    """기념비전: 세종대로사거리 모퉁이의 사모지붕 비각."""
    m = Model('shrine')
    m.lamps['l'] = [Lamp((x, .3, z), 11, WARM, wide=.4) for x, z in ((-5, -5), (5, -5), (5, 5), (-5, 5), (0, 5.6), (0, -5.6), (5.6, 0), (-5.6, 0))]
    m.add(box(0, -.3, 0, 11.5, .9, 11.5), PALE, ASHLAR, 'l', size=1.3)
    eave = pavilion(m, 'l', (3.6, 3.6), .6, 3.0, (4, 4), .9)
    Roof(6.7, 6.7, .4, .4, eave, 3.3, .8).build(m, 'l', (3.6, 3.6), scale=.85, ridge=False)
    m.add(lathe(0, eave + 3.0, 0, [(.5, 0), (.55, .3), (.3, .5), (.4, .9), (.05, 1.5)], 8), '#8b8983', light=.2)
    return m


# ── 월대 ─────────────────────────────────────────────────────
def terrace():
    """월대: 남북 48.7m, 동서 29.7m. 가운데의 어도와 돌난간."""
    m = Model('terrace')
    W, L = 29.7 / 2, 48.7 / 2
    m.lamps['t'] = [Lamp((x, 1.0, z), 3.2, WARM, soft=.5) for x in (-W + 1, W - 1, -4.4, 4.4) for z in np.arange(-L + 2, L, 4.5)] + [Lamp((s * (W + 1.2), .1, z), 3.5, WARM) for s in (-1, 1) for z in np.arange(-L + 2, L, 3.5)]
    m.add(box(0, -.5, 0, 2 * W, 1.2, 2 * L), '#bdb4a2', SLAB, 't', size=1.5)
    m.add(box(0, .7, 0, 7.0, .1, 2 * L), '#d2cbbb', SLAB, 't', size=1.5)
    for i in range(3):  # 남쪽 계단
        for x, w in ((0, 7), (-9.5, 4), (9.5, 4)):
            m.add(box(x, -.4, L + .2 + .38 * (2 - i) * .5, w, .4 + .23 * (i + 1), .4 + .38 * (2 - i)), PALE, SLAB, 't', size=1.5)
    # 돌난대: 계단 자리만 비우고 기둥에서 기둥까지 잇는다.
    e, f = W - .2, L - .2
    rails = [[(s * e, -L), (s * e, f), (s * 11.75, f)] for s in (-1, 1)] + [[(s * 7.25, f), (s * 3.75, f)] for s in (-1, 1)]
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
    return m


# ── 조각상 ────────────────────────────────────────────────────
class Clay:
    """부드럽게 이어 붙인 거리장."""

    def __init__(self, low, high, step):
        self.low, self.step = np.array(low, float), step
        axes = [np.arange(a, b, step) for a, b in zip(low, high)]
        self.p = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
        self.d = np.full(self.p.shape[:3], 9.0)

    def join(self, d, k=.12):
        h = np.clip(.5 + .5 * (self.d - d) / k, 0, 1)
        self.d = self.d * (1 - h) + d * h - k * h * (1 - h)
        return self

    def carve(self, d, k=.05):
        h = np.clip(.5 - .5 * (self.d + d) / k, 0, 1)
        self.d = self.d * (1 - h) - d * h + k * h * (1 - h)
        return self

    def ball(self, c, r, k=.12, turn=0.0, do=None):
        """타원체. turn은 x축 둘레로 숙인 각도."""
        q = self.p - np.array(c)
        s, e = math.sin(turn), math.cos(turn)
        q = np.stack([q[..., 0], q[..., 1] * e + q[..., 2] * s, -q[..., 1] * s + q[..., 2] * e], -1)
        r = np.broadcast_to(np.array(r, float), 3)
        a, b = np.linalg.norm(q / r, axis=-1), np.linalg.norm(q / (r * r), axis=-1)
        return (do or self.join)(a * (a - 1) / np.maximum(b, 1e-6), k)

    def limb(self, a, b, r0, r1, k=.12, do=None):
        a, b = np.array(a, float), np.array(b, float)
        t = np.clip(((self.p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        return (do or self.join)(np.linalg.norm(self.p - a - t[..., None] * (b - a), axis=-1) - (r0 + (r1 - r0) * t), k)

    def block(self, c, half, r=.05, k=.06, do=None, turn=0.0):
        q = self.p - np.array(c)
        s, e = math.sin(turn), math.cos(turn)
        q = np.abs(np.stack([q[..., 0], q[..., 1] * e + q[..., 2] * s, -q[..., 1] * s + q[..., 2] * e], -1)) - np.array(half) + r
        return (do or self.join)(np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r, k)

    def skirt(self, y0, y1, r0, r1, folds=0, k=.12, center=(0, 0), deep=.05):
        """아래로 퍼지는 옷자락. r은 (x, z) 반지름."""
        x, y, z = self.p[..., 0] - center[0], self.p[..., 1], self.p[..., 2] - center[1]
        t = np.clip((y - y0) / (y1 - y0), 0, 1)
        rx, rz = r0[0] + (r1[0] - r0[0]) * t, r0[1] + (r1[1] - r0[1]) * t
        wave = deep * np.cos(np.arctan2(x, z) * folds) * (1 - t) if folds else 0
        side = (np.hypot(x / rx, z / rz) - 1) * np.minimum(rx, rz) + wave
        return self.join(np.maximum(side, np.maximum(y0 - y, y - y1)), k)

    def cast(self, faces):
        v, f, _, _ = marching_cubes(self.d, 0.0)
        v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=faces)
        grad = np.stack([map_coordinates(g, v.T, order=1) for g in np.gradient(self.d)], -1)
        grad /= np.maximum(np.linalg.norm(grad, axis=1, keepdims=True), 1e-6)
        tri, n = (v * self.step + self.low)[f].astype(float), grad[f]
        # 겨드랑이나 옷 주름처럼 오목한 곳은 둘레에 막혀 어둡다.
        open_ = [map_coordinates(self.d, (v + grad * r / self.step).T, order=1, mode='nearest') / r for r in (.12, .3, .6)]
        shade = np.clip(np.mean(open_, 0) * 1.15 - .12, .12, 1)[f]
        wrong = (np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]) * n.sum(1)).sum(1) < 0
        tri[wrong], n[wrong], shade[wrong] = tri[wrong][:, ::-1], n[wrong][:, ::-1], shade[wrong][:, ::-1]
        return tri, n, shade[..., None]


def spotlights(radius, height, power, count, target, color=WARM):
    return [Lamp((math.sin(a) * radius, height, math.cos(a) * radius), power, color, (0, target, 0)) for a in np.arange(count) / count * 2 * math.pi + .4]


def admiral():
    """갑옷을 입고 칼을 짚은 장수. 높은 석대 위에 선다. 전체 17m."""
    m = Model('admiral')
    m.lamps['b'] = spotlights(7.5, .3, 70, 8, 5) + spotlights(3.8, 1.8, 14, 6, 6)
    m.lamps['f'] = [Lamp((x, 1, z), p, '#ffeace', (0, 14, 0)) for x, z, p in ((-7, 11, 1900), (8, 10, 1200), (-11, -4, 500), (11, -4, 500))]
    m.add(box(0, 0, 0, 10.5, .45, 12), '#a7a297', SLAB, 'b', size=1.3)
    m.add(box(0, .45, 0, 8.6, .45, 10), '#b5afa3', SLAB, 'b', size=1.3)
    m.add(box(0, .9, 0, 5.8, 1.5, 6.8), '#bcb5a6', ASHLAR, 'b', size=1.1)
    m.add(box(0, 2.4, 0, 4.9, 6.9, 5.4, taper=.86), '#c8c1b1', ASHLAR, 'b', size=1.1)
    m.add(box(0, 9.3, 0, 4.7, .5, 5.2), '#d2cbbb', PLAIN, 'b', size=1.2)
    m.add(box(0, 9.8, 0, 4.0, .7, 4.4), '#c8c1b1', PLAIN, 'b', size=1.2)
    m.add(box(0, 5.2, 2.55, 2.6, 2.2, .16), '#4a4030', BRONZE, 'b', size=1.0)
    c = Clay((-2.2, -.1, -1.6), (2.2, 7.0, 1.7), .055)
    for s in (-1, 1):
        c.limb((s * .45, .1, .1), (s * .42, 2.0, 0), .36, .42).ball((s * .47, .12, .35), (.3, .2, .55), .1)
    c.skirt(.9, 3.2, (1.3, .95), (.82, .6), 9, deep=.09).skirt(2.2, 3.4, (1.12, .82), (.8, .6), 0, .04)
    c.ball((0, 4.0, 0), (.9, 1.15, .62), .2).ball((0, 4.55, .12), (.8, .55, .52), .2)
    c.block((0, 3.25, 0), (.86, .13, .66), .06, .03)
    for s in (-1, 1):
        c.ball((s * 1.02, 4.75, 0), (.5, .42, .48), .08).ball((s * 1.2, 4.4, 0), (.42, .4, .44), .05)
    c.limb((-1.2, 4.5, 0), (-1.5, 3.55, .25), .32, .27).limb((-1.5, 3.55, .25), (-1.22, 3.15, .95), .27, .2).ball((-1.2, 3.15, 1.0), .25, .06)
    c.limb((1.2, 4.5, 0), (1.62, 3.6, -.05), .32, .27).limb((1.62, 3.6, -.05), (1.0, 3.2, .45), .27, .2)
    c.limb((-1.2, 3.75, 1.02), (-1.15, .15, 1.12), .085, .085, .02).block((-1.2, 3.55, 1.02), (.26, .05, .16), .03, .02)
    c.limb((0, 5.0, 0), (0, 5.4, .05), .3, .28).ball((0, 5.68, .1), (.36, .47, .4), .08).ball((0, 5.62, .47), (.07, .13, .1), .06)
    c.ball((0, 5.98, .05), (.5, .42, .52), .04).skirt(5.35, 5.95, (.62, .6), (.46, .46), 0, .04, (0, -.12)).block((0, 5.86, .5), (.42, .04, .16), .03, .03)
    c.limb((0, 6.3, .05), (0, 6.75, .05), .1, .03, .06)
    c.ball((0, 5.62, .38), (.2, .22, .16), .06)
    c.ball((0, 3.0, -.62), (1.0, 2.1, .25), .2)
    tri, n, shade = c.cast(12000)
    m.add((tri + [0, 10.5, 0], n), np.sqrt(linear('#5a5040') * shade), BRONZE, 'f', light=.1)
    return m


def king():
    """책을 펴 들고 의자에 앉은 임금. 기단 3.3m 위에 6.2m."""
    m = Model('king')
    m.lamps['b'] = spotlights(9, .2, 60, 8, 3) + spotlights(6, .2, 14, 8, 2)
    m.lamps['f'] = [Lamp((x, .8, z), p * .75, '#ffe8c8', (0, 7, 0)) for x, z, p in ((-6, 10, 620), (7, 9, 420), (-10, -4, 160), (10, -4, 160))]
    m.add(box(0, 0, 0, 15, .3, 13), '#a7a297', SLAB, 'b', size=1.4)
    m.add(box(0, .3, 0, 11.5, .9, 9.2), '#bcb5a6', SLAB, 'b', size=1.2)
    m.add(box(0, 1.2, 0, 9.0, 2.1, 7.4, taper=.94), '#cfc8b8', ASHLAR, 'b', size=1.1)
    c = Clay((-2.6, -.1, -2.1), (2.6, 6.6, 3.0), .06)
    c.block((0, 1.0, -.5), (1.75, 1.0, 1.3), .1).block((0, 2.7, -1.55), (1.6, 2.6, .22), .1, .05)
    for s in (-1, 1):
        c.block((s * 1.72, 2.1, -.4), (.2, .16, 1.2), .08, .06).limb((s * 1.72, 1.0, .75), (s * 1.72, 2.1, .75), .16, .16, .05).ball((s * 1.72, 2.25, .85), .25, .08)
        c.limb((s * .75, 2.05, -.3), (s * .85, 1.95, 1.35), .62, .56, .25).limb((s * .85, 1.95, 1.35), (s * .78, .35, 1.55), .56, .5, .25).ball((s * .68, .18, 1.95), (.3, .2, .5), .1)
    c.skirt(.05, 1.9, (1.65, .85), (1.35, .75), 11, .2, (0, 1.15), .07)
    c.ball((0, 3.0, -.5), (1.15, 1.35, .8), .25).ball((0, 3.75, -.45), (1.15, .6, .7), .25)
    c.block((0, 2.62, -.4), (1.2, .09, .84), .05, .04)
    c.limb((-1.05, 3.8, -.4), (-1.6, 2.9, .3), .42, .42, .15).limb((-1.6, 2.9, .3), (-1.35, 3.35, 1.35), .42, .33, .15).ball((-1.33, 3.6, 1.55), (.2, .3, .13), .08)
    c.limb((1.05, 3.8, -.4), (1.6, 2.8, .2), .42, .42, .15).limb((1.6, 2.8, .2), (.95, 2.75, 1.2), .42, .33, .15).ball((.8, 2.85, 1.35), .22, .06)
    c.block((.62, 3.05, 1.5), (.52, .05, .38), .03, .02, turn=-.5)
    c.limb((0, 4.1, -.45), (0, 4.6, -.4), .32, .3).ball((0, 4.88, -.33), (.42, .55, .46), .08).ball((0, 4.84, .1), (.08, .14, .1), .06).ball((0, 4.4, -.02), (.2, .3, .16), .1)
    c.limb((0, 5.15, -.38), (0, 5.45, -.42), .47, .42, .04).ball((0, 5.62, -.62), (.36, .42, .3), .06)
    for s in (-1, 1):
        c.ball((s * .22, 5.95, -.78), (.13, .34, .06), .03).ball((s * .43, 4.85, -.35), (.08, .16, .1), .05)
    tri, n, shade = c.cast(12000)
    # 등받이는 몸보다 어두워야 멀리서도 따로 보인다.
    shade = shade * np.where(tri[..., 2:] < -1.24, .3, 1)
    m.add((tri + [0, 3.3, 0], n), np.sqrt(linear('#5c4e36') * shade), BRONZE, 'f', light=.12)
    return m


def haetae():
    """높은 석대 위에 앉은 해태. 고개를 조금 돌린다."""
    m = Model('haetae')
    m.lamps['h'] = [Lamp((x, .2, z), 7.5, WARM, (0, 2.5, 0), wide=.5) for x, z in ((-2.2, 2.8), (2.6, 2.2), (2.8, -1), (-3, -2))]
    m.add(box(0, -.3, 0, 2.9, .65, 3.7), '#a99f8c', PLAIN, 'h', size=.8)
    m.add(box(0, .35, 0, 2.3, 1.05, 3.1, taper=.95), '#bdb29d', CARVED, 'h', size=.7)
    m.add(box(0, 1.4, 0, 2.5, .25, 3.3), '#c4baa6', PLAIN, 'h', size=.8)
    c = Clay((-1.15, -.05, -1.5), (1.15, 2.6, 1.45), .035)
    c.block((0, .06, 0), (1.0, .1, 1.35), .04, .03)
    c.ball((0, .95, -.25), (.62, .72, .85), .15, -.5).ball((0, 1.2, .3), (.6, .62, .5), .15)
    for s in (-1, 1):
        c.ball((s * .52, .55, -.55), (.38, .5, .58), .1).ball((s * .62, .22, .05), (.2, .15, .42), .08)
        c.limb((s * .4, 1.15, .48), (s * .42, .25, .72), .24, .19, .1).ball((s * .42, .2, .85), (.22, .15, .28), .06)
    c.ball((.05, 1.75, .5), (.58, .52, .55), .1).ball((.09, 1.62, .95), (.42, .3, .3), .08).block((.1, 1.5, 1.12), (.33, .035, .2), .02, .03, do=c.carve)
    c.ball((.1, 1.75, 1.22), (.15, .09, .08), .04)
    for s in (-1, 1):
        c.ball((.07 + s * .26, 1.92, .96), .13, .03).ball((.05 + s * .52, 2.05, .35), (.12, .2, .16), .04)
    rng = np.random.default_rng(5)
    for _ in range(46):  # 갈기의 소용돌이
        a, b = rng.uniform(0, 2 * math.pi), rng.uniform(-.5, 1.1)
        q = np.array([math.sin(a) * math.cos(b) * .6, math.sin(b) * .52, math.cos(a) * math.cos(b) * .56])
        if q[2] < .22:
            c.ball(np.array([.05, 1.72, .46]) + q, .125, .03)
    c.limb((0, .5, -1.05), (0, 1.35, -1.15), .22, .17, .08).ball((0, 1.5, -1.1), .22, .05)
    tri, n, shade = c.cast(9000)
    m.add((tri + [0, 1.65, 0], n), np.sqrt(linear('#c9bfaa') * shade), PLAIN, 'h', light=.06)
    return m


# ── 세종문화회관 ───────────────────────────────────────────────
def arts_center():
    """앞은 광장 쪽(+Z). 두꺼운 처마의 평지붕을 높은 돌기둥이 받친다. 원점은 정면 가운데의 바닥."""
    m = Model('arts', .01)
    grey, pale = '#a8a39a', '#c2bcb0'
    # 큰 홀: 정면 폭 73, 깊이 124
    m.lamps['f'] = [Lamp((x, 1.9, -3.0), 48, '#ffd29a', (x, 14, -5.5), wide=.5) for x in np.arange(-32, 33, 5.8)] + [Lamp((x, 15, -2.2), 26, '#ffd9a8', soft=1) for x in np.arange(-29, 30, 9.7)]
    m.lamps['s'] = [Lamp((s * 39, .3, z), 60, WARM, (s * 36, 12, z)) for s in (-1, 1) for z in np.arange(-10, -110, -11)]
    m.add(box(0, -.5, -63, 71, 19.5, 114), grey, ASHLAR, 's', size=3, light=.16)
    m.add(box(0, 0, -5.9, 68, 19, .3), pale, CARVED, 'f', size=1.5, light=.12)
    for i in range(6):
        m.add(box(0, 0, 3.4 - i * .7, 73 - i * .4, (i + 1) * .25, .72), pale, PLAIN, light=.5)
    m.add(box(0, 0, -3.3, 71, 1.52, 5.4), pale, SLAB, 'f', size=2, light=.2)
    for x in np.linspace(-33, 33, 12):
        m.add(box(x, 1.5, -1.3, 1.5, 16.6, 1.5), '#cfc9bd', PLAIN, 'f', size=1.2, light=.25)
        m.add(box(x, 1.5, -1.3, 1.9, .7, 1.9), pale, PLAIN, 'f', light=.25)
        m.add(box(x, 17.3, -1.3, 2.0, .8, 2.0, taper=1.15), pale, PLAIN, 'f', light=.25)
    # 유리문과 그 위의 창
    for x in np.linspace(-30, 30, 11):
        m.add(box(x, 1.5, -5.7, 4.2, 5.2, .25), '#ffcf96', GLASS, light=1)
        m.add(box(x, 8.2, -5.7, 2.6, 7.6, .25), '#ffc98a', GLASS, light=1)
    m.add(box(0, 18.1, -4.0, 79, .6, 13), '#d6d0c4', PLAIN, 'f', size=2.2, light=.2)
    m.add(box(0, 18.7, -4.0, 80, 2.5, 14), '#b9b3a7', PLAIN, light=.3)
    m.add(box(0, 18.7, -64, 74, 2.2, 118), '#9b968c', PLAIN, light=.18)
    m.add(box(0, 20.9, -70, 48, 8, 62), grey, CARVED, light=.16)
    return m


def shelter():
    """중앙버스전용차로가 아닌 가로변의 유리 승차대. 앞은 차도 쪽(+Z), 길이 10m."""
    m = Model('shelter')
    dark, steel = '#2b2f34', '#7d848a'
    m.lamps['c'] = [Lamp((x, 2.45, 0), 5, '#f4f0e4') for x in (-4, -2, 0, 2, 4)]
    m.add(box(0, 2.62, 0, 10.4, .16, 2.3), dark, PLAIN, 'c', size=1.5, light=.12)
    m.add(box(0, 2.56, 0, 9.6, .05, .35), '#fff4dc', GLOW, light=1)
    for x in (-5, -1.7, 1.7, 5):
        m.add(box(x, 0, -.95, .12, 2.62, .12), steel, PLAIN, 'c', light=.1)
    for x in (-3.35, 0):
        m.add(box(x, .35, -.97, 3.1, 2.1, .03), '#5f7480', GLASS, light=.16)
    m.add(box(3.35, .2, -.97, 2.2, 2.2, .14), dark, PLAIN, 'c')
    m.add(box(3.35, .35, -.88, 1.9, 1.9, .03), '#9fc6da', GLOW, light=.35)
    m.add(box(-2, .42, -.5, 5.4, .07, .42), '#7a5a3c', WOOD, 'c')
    for x in (-4.4, -2, .4):
        m.add(box(x, 0, -.5, .08, .42, .36), steel, PLAIN, 'c')
    m.add(box(4.6, 1.95, .3, .12, .5, 1.1), dark)
    m.add(box(4.53, 2.0, .3, .02, .4, 1.0), '#ff9a38', GLOW, light=.6)
    return m


# ── 코스 뒤쪽의 랜드마크 ────────────────────────────────────────
DAEHANMUN = shapely.box(-50, 524, -30, 546)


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
    m.lamps['l'] = [Lamp((x, 1.5, z), 13, '#ffe6c8', wide=.5) for x in np.arange(-10, 10.1, 4) for z in (-6.9, 6.9)] + [Lamp((s * 10, 1.5, z), 12, '#ffe6c8', wide=.5) for s in (-1, 1) for z in (-3, 3)]
    m.lamps['h'] = [Lamp((x, 5.5, z), 12, '#fff0d4', soft=.8) for x in (-7, -2.4, 2.4, 7) for z in (-3.6, 3.6)] + [Lamp((x, 4.4, s * 8.6), 10, '#fff0d4', (x, 8.5, s * 7), wide=.4) for x in np.arange(-9, 9.1, 3) for s in (-1, 1)] + [Lamp((s * 11.4, 4.4, z), 10, '#fff0d4', wide=.4) for s in (-1, 1) for z in (-4, 0, 4)]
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
            m.add(box((a + c) / 2, 1.2, (b + d) / 2, math.dist((a, b), (c, d)) * .7, .45, .1, turn), PALE, PLAIN, 'b', light=.1)
    for x in np.linspace(-9, 9, 6):
        for z in np.linspace(-6, 6, 4):
            m.add(rod((x, 1.1, z), (x, 4.6, z), .34, sides=10), '#76241a', PLAIN, 'l', light=.1)
    m.add(box(0, 4.55, 0, 20.4, .5, 14.4), '#8a2c1e', EAVE, 'l', size=1.6, light=.06)
    for x, z, length, turn in ((0, 7.1, 20.2, 0), (0, -7.1, 20.2, 0), (10, 0, 14.2, math.pi / 2), (-10, 0, 14.2, math.pi / 2)):
        m.add(box(x, 5.95, z, length, .13, .16, turn), '#82291c', PLAIN, 'h', light=.12)
        m.add(box(x, 5.05, z, length, .5, .07, turn), '#76241a', WOOD, 'h', light=.1)
        for t in np.arange(-length / 2, length / 2 + .1, 1.2):
            m.add(box(x + t * math.cos(turn), 5.05, z - t * math.sin(turn), .11, 1.0, .11), '#82291c', PLAIN, 'h', light=.1)
    eave = pavilion(m, 'h', (9, 6), 5.05, 3.0, (6, 4), 1.0, walls=False)
    m.add(box(0, eave - .3, 0, 19, .1, 13), '#3c6a54', EAVE, 'h', size=1.8, light=.1)
    m.add(lathe(0, 5.6, 0, [(1.12, 0), (1.16, .3), (1.08, 1.3), (.98, 2.1), (.62, 2.6), (.05, 2.75)], 16), '#d8a23c', BRONZE, 'h', light=.5)
    Roof(12.6, 9.9, 8.2, 0, eave - .05, 4.3, 1.1).build(m, 'h', (9, 6), rafter=.5)
    return m


def daehanmun():
    """대한문: 낮은 월대 위의 세 칸 문. 앞은 길 쪽(+Z)."""
    m = Model('daehanmun')
    m.lamps['l'] = [Lamp((x, 1.2, 5.6), 11, '#ffe6c4', (x, 4, 2), wide=.4) for x in np.arange(-7.5, 7.6, 2.5)] + [Lamp((s * 9.2, 1, z), 12, '#ffe6c4', wide=.4) for s in (-1, 1) for z in (-2, 2)] + [Lamp((x, 1, -5.6), 9, WARM, wide=.4) for x in (-5, 0, 5)]
    m.add(box(0, -.4, .6, 18.4, 1.3, 11.2), PALE, SLAB, 'l', size=1.5, light=.05)
    for i in range(3):
        m.add(box(0, -.3, 6.3 + .34 * (2 - i), 12, .3 + .28 * (i + 1), .7), PALE, SLAB, 'l')
    eave = pavilion(m, 'l', (6.9, 2.9), .9, 4.0, (4, 3), .95)
    Roof(9.5, 5.8, 5.9, 0, eave - .05, 3.4, .8).build(m, 'l', (6.9, 2.9), rafter=.5, scale=.92)
    return m


def temple_gate():
    """절 입구의 일주문: 한 줄로 선 굵은 기둥이 큰 지붕을 받친다. 앞은 길 쪽(+Z)."""
    m = Model('iljumun')
    m.lamps['l'] = [Lamp((x, .3, s * 3), 13, '#ffe2b4', (x, 5, 0), wide=.4) for x in (-7, -2.4, 2.4, 7) for s in (-1, 1)]
    for x in np.linspace(-6.9, 6.9, 4):
        m.add(lathe(x, 0, 0, [(.75, 0), (.75, .5), (.5, .55)], 12), PALE, PLAIN, 'l')
        m.add(rod((x, .5, 0), (x, 5.0, 0), .42, .38, 12), '#8a2c1e', PLAIN, 'l', light=.08)
    m.add(box(0, 4.3, 0, 14.4, .5, .4), GREEN, EAVE, 'l', size=1.4, light=.08)
    eave = pavilion(m, 'l', (7.1, .7), 4.0, 1.0, (4, 2), 1.0, walls=False)
    Roof(9.8, 4.6, 7.0, 0, eave - .05, 3.0, .9).build(m, 'l', (7.1, .7), rafter=.5, scale=.92)
    return m


def old_city_hall(outline):
    """옛 시청 본관(1926): 돌빛 벽에 세로로 긴 창이 줄지은 4층, 가운데의 시계탑. outline은 가운데(78, 393)에서 잰 윤곽이고 앞은 광장 쪽(+Z)."""
    m = Model('oldhall', .005)
    stone, trim = '#c9b998', '#d8ccb2'
    ring = lambda shape, gap, y, power, step=4.5: [Lamp((q[0], y, q[1]), power, WARM, wide=.45) for q in (shape.buffer(gap, join_style='mitre').exterior.interpolate(d).coords[0] for d in np.arange(0, shape.length, step))]
    middle, tower = shapely.box(-9.6, -8, 9.7, 8.4), shapely.box(-5, -1.6, 5, 8.6)
    m.lamps['f'] = ring(outline, 1.6, .3, 30)
    m.lamps['t'] = [Lamp((x, 19, 11), 34, WARM, (x * .5, 28, 6), wide=.5) for x in (-7, 0, 7)] + [Lamp((s * 9, 19, z), 24, WARM, (s * 4, 28, 3), wide=.5) for s in (-1, 1) for z in (0, 6)]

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
    top = [np.array([(x, 28.95, z) for x, z in ((-5.4, 9.0), (5.4, 9.0), (5.4, -2.0), (-5.4, -2.0))][i]) for i in range(4)]
    for i in range(4):  # 푸른 동판 지붕
        m.add(outward(np.array([[top[i], top[(i + 1) % 4], np.array([0, 32.8, 3.5])], [top[0], top[2], top[1]], [top[0], top[3], top[2]]]))[:1], '#7f9f9c', PLAIN, 't', light=.25)
    m.add(rod((0, 32.6, 3.5), (0, 36, 3.5), .09, .04, 6), '#8b8983', light=.2)
    m.add(rod((0, 25.4, 8.6), (0, 25.4, 8.75), 1.55, sides=28), '#fff3d6', GLOW, light=.3)
    m.add(box(-.05, 25.4, 8.77, .14, 1.15, .03), '#1b1b1b')
    m.add(box(.35, 25.35, 8.77, .8, .14, .03), '#1b1b1b')
    for x in (-7.6, -3.8, 3.8, 7.6):  # 현관의 기둥
        m.add(rod((x, 0, 10.4), (x, 4.7, 10.4), .4, sides=12), trim, PLAIN, 'f', light=.2)
    m.add(box(0, 4.7, 9.7, 17.2, .8, 2.8), trim, PLAIN, 'f', light=.2)
    return m


def new_city_hall():
    """신청사: 앞으로 넘실대는 유리 파도. 원점은 터의 가운데(125.6, 351)이고 앞은 광장 쪽(+Z)."""
    m = Model('newhall', .01)
    x = np.linspace(-53.3, 53.2, 41)
    swell = .84 + .16 * np.cos((x - 8) / 53 * 2.6)
    # (z, 높이): 앞 아래에서 올라 처마처럼 내밀었다가 뒤로 흘러내린다
    line = np.array([(17, 0), (16.5, 9), (18, 18), (21.5, 28), (25.5, 38), (27, 45), (24.5, 50), (17, 53.5), (6, 54), (-6, 50), (-16, 42), (-22, 30), (-24.5, 15), (-25, 0)], float)
    t = np.append(0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1)))
    fine = np.linspace(0, t[-1], 40)
    z, y = (np.interp(fine, t, line[:, k]) for k in (0, 1))
    for _ in range(2):
        z[1:-1], y[1:-1] = ((v[:-2] + 2 * v[1:-1] + v[2:]) / 4 for v in (z, y))
    lean = 1 + .14 * np.sin((x + 20) / 53 * 2.2)
    grid = np.stack([np.broadcast_to(x[:, None], (41, 40)), y[None] * swell[:, None], np.where(z > 17, 17 + (z - 17) * lean[:, None], z[None])], -1)
    tri, n, quad = sheet(grid)
    if (n[:, :, 1].mean()) < 0:
        tri, n = tri[:, ::-1], -n[:, ::-1]
    uv = quad(np.stack([np.broadcast_to(x[:, None] + 53.3, (41, 40)), np.broadcast_to(fine[None], (41, 40))], -1))
    uv = uv if n is None else (uv[:, ::-1] if (sheet(grid)[1][:, :, 1].mean()) < 0 else uv)
    m.add((tri, n), '#7ea3ad', CURTAIN, uv=uv, light=.9)
    for i, s in ((0, -1), (-1, 1)):  # 양 끝의 옆면
        side = Polygon(np.column_stack([grid[i, :, 2], grid[i, :, 1]]))
        tri = face(side, None, lambda p, i=i: np.stack([np.full(p.shape[:2], grid[i, 0, 0]), p[..., 1], p[..., 0]], -1), (s, 0, 0))
        m.add(tri, '#7ea3ad', CURTAIN, uv=np.stack([tri[..., 2] + 30, tri[..., 1]], -1), light=.9)
    return m


def ring_tower(shapes):
    """종로타워: 유리 몸체 두 단, 격자 기둥 셋, 허공에 뜬 고리. shapes는 가운데(585, -99)에서 잰 윤곽이다."""
    m = Model('ringtower', .01)
    body, upper, ring, core, posts = (shapes[k] for k in ('body', 'upper', 'ring', 'core', 'posts'))
    steel, glass = '#c3cacd', '#6f9ba0'
    for shape, low, high in ((body, -.4, 50), (upper, 50, 90), (core, -.4, 120)):
        tri, uv = walls_of(shape.simplify(.4), low, high, 1.5)
        m.add(tri, glass if shape is not core else '#5d6a70', CURTAIN, uv=uv + [0, 0 if low < 0 else low], light=.9 if shape is not core else .3)
        m.add(lid(shape, high), '#3f4549', PLAIN, light=.05)
    m.add(walls_of(body.buffer(.6), 48.6, 50.2, 1.5)[0], steel, PLAIN, light=.7)

    def lattice(a, b, wide=.55, light=.55):
        m.add(beam(a, b, wide, wide), steel, PLAIN, light=light)

    for shape in posts:
        c = np.array(shape.minimum_rotated_rectangle.exterior.coords)[:4]
        c = c + (np.array(shape.centroid.coords[0]) - c) * .08
        for i in range(4):
            p, q = c[i], c[(i + 1) % 4]
            lattice((p[0], -.3, p[1]), (p[0], 133, p[1]), .8)
            for k, y in enumerate(np.arange(0, 133, 13.3)):
                e, f = (p, q) if k % 2 else (q, p)
                lattice((e[0], y, e[1]), (f[0], y + 13.3, f[1]), .42)
                lattice((p[0], y + 13.3, p[1]), (q[0], y + 13.3, q[1]), .42)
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
    deoksu_wall(terrain, elements, course).write(OUT)
    south = Model('terrace', .005)
    south.merge(terrace(), -15.9, front, -643.3, yaw)
    stone = haetae()
    for x, z in ((-38, -619), (3, -617)):
        south.merge(stone, x, ground(x, z) + CURB, z, .25 if x < -20 else -.25)
    south.write(OUT)
    for name, model, x, z, turn in (('tower', corner_tower(), 214.1, -694.8, .2), ('shrine', shrine(), 45.8, -70.0, 0), ('admiral', admiral(), -4, -124, 0), ('king', king(), -8, -339, 0),
                                    ('arts', arts_center(), -64.5, -302.9, math.pi / 2), ('bosingak', bell_pavilion(), 590.0, 6.9, -2.246), ('daehanmun', daehanmun(), -39.8, 534.8, 1.378),
                                    ('iljumun', temple_gate(), 498.5, -444.1, 1.62), ('oldhall', old_city_hall(outline(10757526, 78, 393)), 78, 393, 0), ('newhall', new_city_hall(), 125.6, 351, 0),
                                    ('ringtower', ring_tower({'body': outline(142096703, 585, -99), 'upper': outline(1203371172, 585, -99), 'ring': outline(21361312, 585, -99), 'core': outline(1203371173, 585, -99),
                                                             'posts': [outline(i, 585, -99) for i in (1203368744, 1203368745)]}), 585, -99, 0)):
        at = Model(name, model.step)
        at.merge(model, x, ground(x, z) + CURB * (name != 'tower'), z, turn)
        at.write(OUT)
    # 승차대: OSM의 승강장 자리에서 가까운 연석을 따라 놓는다.
    stops = Model('shelters', .02)
    one = shelter()
    for (x, z), side in STOPS.items():
        i = int(np.argmin(np.linalg.norm(course.p - [x, z], axis=1)))
        q = course.p[i] + course.side[i] * side * (course.half[i] + 2.0)
        toward = -course.side[i] * side
        stops.merge(one, q[0], ground(*q) + CURB, q[1], math.atan2(toward[0], toward[1]))
    stops.write(OUT)


# 승강장 노드의 z와 길의 어느 쪽인가(1 진행 방향의 오른쪽)
STOPS = {(0, -384): -1, (0, -416): -1, (2, -228): -1, (34, -272): 1, (33, -247): 1, (538, -270): -1, (527, -327): 1, (541, -206): -1, (516, 239): -1, (497, 130): 1, (343, 418): 1, (264, 440): -1, (155, 497): -1, (2, 487): -1}

if __name__ == '__main__':
    main()
