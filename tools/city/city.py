"""노면·보도·연석·차선·지면·건물·교량·시설물을 구역별 메시로 나눠 .cache/city/work/pack에 쓴다.

pack.mjs가 이것을 public/data/city/*.glb로 묶는다. 벽과 지면의 모양은 dress.py가 쓰도록 dress.pickle에도 남긴다.
"""
import json
import pickle
import shutil

import mapbox_earcut
import numpy as np
import shapely
from shapely import LineString, Polygon, STRtree

from common import CACHE, FAR_BOX, PUBLIC, WORK, Dem, lonlat_to_xz
from roads import road_areas, triangles_union

DETAIL = 200.0          # 이 거리 안의 건물은 LOD2
GROUND = 215.0          # 이 거리 안의 지면은 상세
CELL, FAR_CELL = 200.0, 600.0
GRID = 8.0              # 지면 격자
CURB = 0.15             # 보도 높이
# JR 고가 밑(교대 사이)의 바닥. DEM에는 철길 둑의 높이가 들어 있어 노면 높이를 쓴다. 북쪽은 교대 속까지 넉넉히 잡는다.
UNDERPASS = shapely.box(46, -26, 82, 17)
BLEND = 12.0            # 노면 고도에서 DEM으로 넘어가는 거리
LANE = 3.25
MARK = 0.015            # 차선을 노면에서 띄우는 높이
PACK = WORK / 'pack'

FURNITURE = {'柵・壁', '柱', '照明施設', '交通信号機', '地下出入口', '規制標識', '停留所', '案内標識', '補助標識',
             '道路情報管理施設', '指示標識', '立像', '電話ボックス', '郵便ポスト', 'その他'}
# (키, OSM 건물 이름 또는 PLATEAU의 gml:name, 한글 이름)
LANDMARKS = [
    ('shibuya109', 'Shibuya 109', '시부야 109'),
    ('scrambleSquare', '渋谷スクランブルスクエア', '시부야 스크램블 스퀘어'),
    ('hikarie', '渋谷ヒカリエ', '시부야 히카리에'),
    ('shibuyaStation', '渋谷駅', '시부야역'),
    ('magnet', 'MAGNET SHIBUYA', '마그넷 시부야'),
    ('markCity', '渋谷マークシティEAST', '시부야 마크시티 이스트'),
    ('seibu', '西武渋谷店ロフト館', '세이부 시부야점'),
    ('miyashitaPark', 'MIYASHITA PARK CENTER', '미야시타 파크'),
    ('laforet', 'ラフォーレ原宿', '라포레 하라주쿠'),
    ('omokado', '東急プラザ表参道「オモカド」', '도큐 플라자 오모카도'),
    ('harakado', '東急プラザ原宿', '도큐 플라자 하라카도'),
    ('omotesandoHills', '表参道ヒルズ', '오모테산도 힐스'),
]

# PLATEAU 2025에는 재건축 중인 빈터로 남아 있는 건물. OSM 윤곽과 층수(7층)로 만든다.
SUPPLEMENT = {1073294162: 31.5}

# 스크램블 교차로의 횡단보도. OSM에는 조각나 있어 실제 배치대로 다시 잇는다. (선, 폭)
SCRAMBLE = [([(-31, -15), (-32, -5), (-34, 5)], 9.0), ([(-4, -21.5), (14, -17.5)], 9.0), ([(15.5, 11), (17, 1), (18.5, -8)], 9.0),
            ([(-27, 12.5), (4, 19.5)], 10.0), ([(8, 12.5), (-12, -16.5)], 7.0)]


class Course:
    def __init__(self):
        data = json.loads((PUBLIC / 'course.json').read_text())
        c = data['centerline']
        self.p = np.array([(q['x'], q['z']) for q in c])
        self.y = np.array([q['y'] for q in c])
        self.s = np.array([q['s'] for q in c])
        self.half = np.array([q['widthRight'] for q in c])
        self.half_left = np.array([q['widthLeft'] for q in c])
        # 오른쪽을 향하는 단위 벡터
        self.side = np.array([(q['x'], q['z']) for q in data['boundary']['right']]) - self.p
        self.side /= np.linalg.norm(self.side, axis=1, keepdims=True)
        self.left = np.array([(q['x'], q['z']) for q in data['boundary']['left']])
        self.right = np.array([(q['x'], q['z']) for q in data['boundary']['right']])
        self.length = data['length']
        self.streets = data['streets']
        q = np.roll(self.p, -1, 0)
        self.a, self.d = self.p, q - self.p
        self.tree = STRtree(shapely.linestrings(np.stack([self.p, q], 1)))
        quads = np.stack([self.left, np.roll(self.left, -1, 0), np.roll(self.right, -1, 0), self.right], 1)
        self.strip = shapely.union_all(shapely.polygons(quads))
        shapely.prepare(self.strip)
        self.edge = STRtree(shapely.linestrings(np.concatenate([np.stack([v, np.roll(v, -1, 0)], 1) for v in (self.left, self.right)])))
        # 교차로에서 넓힌 부분을 뺀, 원래 도로 폭의 띠
        plain = self.p - self.side * self.half[:, None]
        quads = np.stack([plain, np.roll(plain, -1, 0), np.roll(self.right, -1, 0), self.right], 1)
        self.lane = shapely.union_all(shapely.polygons(quads))

    def project(self, xz):
        """가장 가까운 중심선 지점의 (거리, 고도, 반폭)."""
        i = self.tree.nearest(shapely.points(xz))
        a, d = self.a[i], self.d[i]
        t = np.clip(((xz - a) * d).sum(1) / (d * d).sum(1), 0, 1)
        j = (i + 1) % len(self.p)
        mix = lambda v: v[i] + (v[j] - v[i]) * t
        return np.linalg.norm(xz - a - d * t[:, None], axis=1), mix(self.y), mix(self.half)

    def outside(self, xz):
        """달릴 수 있는 범위 밖으로 나간 거리. 안이면 0."""
        points = shapely.points(xz)
        (i, _), d = self.edge.query_nearest(points, return_distance=True, all_matches=False)
        out = np.zeros(len(points))
        out[i] = d
        out[shapely.contains_xy(self.strip, xz[:, 0], xz[:, 1])] = 0
        return out

    def follows(self, line):
        """코스와 나란히 노면 안을 지나는 선인가."""
        if line.intersection(self.strip).length < 0.5 * line.length:
            return False
        a, b = (np.array(line.interpolate(t, normalized=True).coords[0]) for t in (0.25, 0.75))
        d = self.d[self.tree.nearest(shapely.points((a + b) / 2))]
        return abs((b - a) @ d) > 0.85 * np.linalg.norm(b - a) * np.linalg.norm(d)


class Terrain:
    """노면 옆은 노면 고도, 멀어지면 DEM."""

    def __init__(self, course):
        self.course, self.dem = course, Dem()
        self.base = json.loads((PUBLIC / 'projection.json').read_text())['originElevation']

    def natural(self, xz):
        h = self.dem.elevation(xz[:, 0], xz[:, 1])
        bad = np.isnan(h)
        if bad.any():
            h[bad] = h[~bad][STRtree(shapely.points(xz[~bad])).nearest(shapely.points(xz[bad]))]
        return h - self.base

    def __call__(self, xz):
        _, road, _ = self.course.project(xz)
        w = np.clip(self.course.outside(xz) / BLEND, 0, 1)
        w = w * w * (3 - 2 * w)
        w[shapely.contains_xy(UNDERPASS, xz[:, 0], xz[:, 1])] = 0
        return road * (1 - w) + self.natural(xz) * w


def triangulate(shape):
    """도형 하나를 (정점 xz, 위를 향하는 삼각형)으로."""
    points, faces, base = [], [], 0
    for part in shapely.get_parts(shape):
        if part.geom_type != 'Polygon' or part.area < 1e-3:
            continue
        rings = [np.array(r.coords)[:-1] for r in (part.exterior, *part.interiors)]
        v = np.vstack(rings)
        f = mapbox_earcut.triangulate_float64(v, np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1, 3)
        a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
        cross = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
        f = np.where((cross > 0)[:, None], f[:, ::-1], f)[np.abs(cross) > 1e-5]
        points.append(v)
        faces.append(f.astype(np.int64) + base)
        base += len(v)
    if not points:
        return np.zeros((0, 2)), np.zeros((0, 3), np.int64)
    return np.vstack(points), np.vstack(faces)


def gridded(shape, size):
    """도형을 격자로 잘라 삼각형 (n, 3, 2)로. 지면이 지형을 따르게 한다."""
    x0, z0, x1, z1 = np.array(shape.bounds) // size
    gx, gz = (g.ravel() * size for g in np.meshgrid(np.arange(x0, x1 + 1), np.arange(z0, z1 + 1)))
    boxes = shapely.box(gx, gz, gx + size, gz + size)
    parts = shapely.get_parts(shape)
    i, j = STRtree(boxes).query(parts, 'intersects')
    pieces = shapely.intersection(boxes[j], parts[i])
    out = []
    for piece in pieces[shapely.area(pieces) > 1e-3]:
        v, f = triangulate(piece)
        out.append(v[f])
    return np.concatenate(out)


def lift(xz, height):
    """평면 삼각형 (n, 3, 2)에 높이를 줘 (n, 3, 3)으로."""
    y = height(xz.reshape(-1, 2)).reshape(-1, 3)
    return np.stack([xz[..., 0], y, xz[..., 1]], -1)


class Mesh:
    """이름별 삼각형 묶음. 삼각형마다 구역과 지물 번호를 갖는다."""

    def __init__(self):
        self.parts = {}

    def add(self, name, tri, uv, feature=None, normal=None, cell=None, extra=None):
        if not len(tri):
            return
        if normal is None:
            normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
            normal = np.repeat((normal / np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-12))[:, None], 3, 1)
        if cell is None:
            cell = np.floor(tri[:, :, [0, 2]].mean(1) / CELL).astype(int)
        self.parts.setdefault(name, []).append(
            (tri, normal, uv, np.zeros(len(tri), int) if feature is None else feature, cell, np.zeros((len(tri), 0)) if extra is None else extra))

    def cells(self):
        """{(구역): {이름: (정점 행 [위치3, 법선3, uv2, 지물1, 벽4], 색인)}}"""
        out = {}
        for name, parts in self.parts.items():
            tri, normal, uv, feature, cell, extra = (np.concatenate(v) for v in zip(*parts))
            rows = np.concatenate([tri, normal, uv, np.repeat(feature[:, None, None], 3, 1), np.repeat(extra[:, None], 3, 1)], 2)
            keys, inverse = np.unique(cell, axis=0, return_inverse=True)
            for k, key in enumerate(keys):
                block = rows[inverse.ravel() == k].reshape(-1, rows.shape[2])
                rounded = np.round(block, 3)
                _, first, index = np.unique(rounded, axis=0, return_index=True, return_inverse=True)
                out.setdefault(tuple(int(v) for v in key), {})[name] = (block[first], index.reshape(-1).astype(np.uint32))
        return out


def wall_uv(tri, normal, feature, base):
    """벽은 u = 벽면을 따라 잰 거리(m, 벽면의 한쪽 끝이 0), v = 건물 바닥에서의 높이(m). 벽면 번호도 돌려준다."""
    n = normal[:, 0]
    h = np.stack([n[:, 2], -n[:, 0]], -1)
    h /= np.maximum(np.linalg.norm(h, axis=1, keepdims=True), 1e-9)
    u = (tri[:, :, [0, 2]] * h[:, None]).sum(2)
    plane = np.round((tri[:, 0] * n).sum(1) * 5)
    key = np.stack([feature, np.round(n[:, 0] * 40), np.round(n[:, 2] * 40), plane], 1).astype(np.int64)
    _, group = np.unique(key, axis=0, return_inverse=True)
    group = group.ravel()
    low = np.full(group.max() + 1, np.inf)
    np.minimum.at(low, group, u.min(1))
    return np.stack([u - low[group][:, None], tri[:, :, 1] - base[feature][:, None]], -1), group


def describe_walls(tri, normal, uv, group, feature, base, terrain, street, strip):
    """벽면마다 (폭, 지면 높이, 꼭대기 높이, 표시). 표시: 1 길에 면함, 2 코스에 면함, 4 이웃 건물에 붙어 창이 없음."""
    count = group.max() + 1
    low, high = np.full((count, 2), np.inf), np.full((count, 2), -np.inf)
    np.minimum.at(low, group, uv.min(1))
    np.maximum.at(high, group, uv.max(1))
    first = np.zeros(count, int)
    first[group] = np.arange(len(group))
    n = normal[first, 0][:, [0, 2]]
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    along = np.stack([n[:, 1], -n[:, 0]], -1)
    origin = tri[first, 0][:, [0, 2]] - along * uv[first, 0, 0][:, None]
    width, b = high[:, 0], base[feature[first]]
    middle = origin + along * (width / 2)[:, None]
    at = lambda q, d: q + n * d
    # 이웃 건물까지의 거리
    tree = STRtree(shapely.linestrings(np.stack([origin, origin + along * np.maximum(width, .01)[:, None]], 1)))
    ray = shapely.linestrings(np.stack([at(middle, .35), at(middle, 9.0)], 1))
    i, j = tree.query(ray, 'intersects')
    ok = (low[j, 1] < 8) & (high[j, 1] + b[j] > b[i] + high[i, 1] * .6)
    clear = np.full(count, 9.0)
    np.minimum.at(clear, i[ok], shapely.distance(shapely.points(middle[i[ok]]), shapely.intersection(ray[i[ok]], tree.geometries[j[ok]])))
    ground = np.min([terrain(at(origin + along * (width * t)[:, None], .8)) for t in (.1, .5, .9)], 0) - b
    front = (clear > 3) & (shapely.distance(street, shapely.points(middle)) < 5) & (width > 1.5)
    main = front & (shapely.distance(strip, shapely.points(middle)) < 14)
    flag = front * 1 + main * 2 + (clear < 1.6) * 4
    walls = {'origin': origin, 'along': along, 'normal': n, 'width': width, 'base': b, 'ground': ground, 'low': low[:, 1], 'high': high[:, 1],
             'flag': flag, 'feature': feature[first], 'clear': clear}
    return np.stack([np.clip(width, 0, 500), np.clip(ground + 16, 0, 400), np.clip(high[:, 1], 0, 400), flag.astype(float)], -1), walls


def load(kind):
    data = np.load(WORK / f'{kind}.npz')
    return data['p'][data['tri']].astype(float), data['feature'], json.loads(str(data['records']))


def compact(tri, feature, keep):
    """남길 지물만 고르고 번호를 0부터 다시 매긴다."""
    keep = np.sort(keep)
    number = np.full(max(feature.max(), keep.max()) + 1, -1)
    number[keep] = np.arange(len(keep))
    chosen = number[feature] >= 0
    return tri[chosen], number[feature[chosen]], keep


def extent(tri, feature, count):
    low, high = np.full((count, 3), np.inf), np.full((count, 3), -np.inf)
    np.minimum.at(low, feature, tri.min(1))
    np.maximum.at(high, feature, tri.max(1))
    return low, high


def ground_height(mesh, terrain, xz):
    """실제 지면 메시의 높이. 8m 격자라서 terrain 함수와 조금 다르다. 겹치는 면이 있으면 낮은 쪽이다."""
    surface = np.concatenate([p[0] for name in ('ground', 'sidewalk', 'carriageway', 'curb') for p in mesh.parts[name]])
    n = np.cross(surface[:, 1] - surface[:, 0], surface[:, 2] - surface[:, 0])
    flat = n[:, 1] > 1e-3
    surface, n = surface[flat], n[flat]
    i, j = STRtree(shapely.polygons(surface[:, :, [0, 2]])).query(shapely.points(xz), 'intersects')
    height = np.full(len(xz), np.inf)
    a = surface[j, 0]
    np.minimum.at(height, i, a[:, 1] - ((xz[i] - a[:, [0, 2]]) * n[j][:, [0, 2]]).sum(1) / n[j, 1])
    missing = np.isinf(height)
    height[missing] = terrain(xz[missing])
    return height


def extrude(outline, terrain, height):
    ring = np.array(shapely.geometry.polygon.orient(outline, 1).exterior.coords)
    base = terrain(ring).min()
    low, high = (np.column_stack([ring[:, 0], np.full(len(ring), h), ring[:, 1]]) for h in (base, base + height))
    v, f = triangulate(outline)
    # orient(1)은 (x, z) 평면에서 반시계 방향이므로 위(+Y)에서 보면 시계 방향이다.
    walls = [np.stack([low[:-1], high[1:], low[1:]], 1), np.stack([low[:-1], high[:-1], high[1:]], 1)]
    roof = np.stack([v[f][:, :, 0], np.full((len(f), 3), base + height), v[f][:, :, 1]], -1)
    return np.concatenate([*walls, roof])


def add_buildings(mesh, tri, feature, count, cell_size, prefix, describe=None):
    """벽과 지붕을 나눠 넣고 (바닥 높이, 꼭대기 높이, 중심, 구역 안 번호)를 돌려준다."""
    low, high = extent(tri, feature, count)
    center = (low + high) / 2
    cell = np.floor(center[:, [0, 2]] / cell_size).astype(int)
    local = np.zeros(count, int)
    for key in np.unique(cell, axis=0):
        same = (cell == key).all(1)
        local[same] = np.arange(same.sum())
    cross = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    area = np.linalg.norm(cross, axis=1)
    n = cross / np.maximum(area, 1e-12)[:, None]
    # 바닥면과 넓이가 없는 삼각형은 뺀다.
    floor = (n[:, 1] < -0.9) & (tri[:, :, 1].max(1) < low[feature, 1] + 0.3)
    ok = (area > 1e-4) & ~floor
    tri, feature, n = tri[ok], feature[ok], np.repeat(n[ok][:, None], 3, 1)
    wall = np.abs(n[:, 0, 1]) < 0.5
    uv, group = wall_uv(tri[wall], n[wall], feature[wall], low[:, 1])
    extra = walls = None
    if describe:
        extra, walls = describe(tri[wall], n[wall], uv, group, feature[wall], low[:, 1])
        extra = extra[group]
    mesh.add(f'{prefix}_wall', tri[wall], uv, local[feature[wall]], n[wall], cell[feature[wall]], extra)
    mesh.add(f'{prefix}_roof', tri[~wall], tri[~wall][:, :, [0, 2]], local[feature[~wall]], n[~wall], cell[feature[~wall]])
    return low, high, cell, local, walls


def road_mesh(mesh, course):
    """노면. uv는 (중심선에서 오른쪽으로 잰 거리, s)."""
    count, lateral = len(course.p), np.array([-1, -0.5, 0, 0.5, 1])
    r = course.side
    index = np.arange(count + 1) % count
    s = np.append(course.s, course.length)
    across = np.where(lateral < 0, course.half_left[index][:, None], course.half[index][:, None]) * lateral
    xz = course.p[index][:, None] + r[index][:, None] * across[..., None]
    y = np.repeat(course.y[index][:, None], len(lateral), 1)
    v = np.stack([xz[..., 0], y, xz[..., 1]], -1)
    uv = np.stack([across, np.repeat(s[:, None], len(lateral), 1)], -1)
    grade = np.gradient(np.concatenate([course.y[-1:], course.y, course.y[:2]]))[1:-1] / np.gradient(
        np.concatenate([[-course.length + course.s[-1]], course.s, [course.length, course.length + course.s[1]]]))[1:-1]
    d = np.stack([r[:, 1], -r[:, 0]], -1)[index]
    normal = np.stack([-grade * d[:, 0], np.ones(count + 1), -grade * d[:, 1]], -1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    normal = np.repeat(normal[:, None], len(lateral), 1)
    quads = lambda g: np.concatenate([np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], 2).reshape(-1, 3, g.shape[-1]),
                                      np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1]], 2).reshape(-1, 3, g.shape[-1])])
    mesh.add('road', quads(v), quads(uv), normal=quads(normal))


def ribbon(course, start, end, offset, width):
    """중심선에서 offset만큼 떨어져 s 구간을 따라가는 띠."""
    s = np.append(course.s, course.length)
    ring = lambda v: np.concatenate([v, v[:1]])
    t = np.concatenate([[start], s[(s > start + 0.05) & (s < end - 0.05)], [end]])
    r = course.side
    at = lambda v: np.interp(t, s, ring(v))
    p = np.stack([at(course.p[:, 0]), at(course.p[:, 1])], -1)
    n = np.stack([at(r[:, 0]), at(r[:, 1])], -1)
    o = offset(t) if callable(offset) else np.full(len(t), offset)
    return Polygon(np.vstack([p + n * (o - width / 2)[:, None], (p + n * (o + width / 2)[:, None])[::-1]]))


def markings(course, crossings, junctions):
    """차선(중앙선, 차로 경계선, 바깥선)과 횡단보도. 교차로 안에는 차선을 긋지 않는다."""
    s = np.append(course.s, course.length)
    half = lambda t: np.interp(t, s, np.append(course.half, course.half[0]))
    clear = shapely.union_all([junctions, *[LineString(c).buffer(w / 2 + 2, cap_style='flat') for c, w in crossings]])
    zebras = shapely.union_all([LineString(c).buffer(w / 2 + 2, cap_style='flat') for c, w in crossings])
    shapes = []
    # 중앙선은 교차로와 횡단보도 앞에서 직각으로 끝난다. 40m 이하의 갈림길에서는 횡단보도만 비우고 지난다.
    t = np.arange(0, course.length, 0.25)
    center = np.stack([np.interp(t, s, np.append(course.p[:, i], course.p[0, i])) for i in (0, 1)], -1)
    shut = shapely.dwithin(clear, shapely.points(center), 0.3)
    painted = shapely.dwithin(zebras, shapely.points(center), 0.3)
    turns = [0, *(np.where(np.diff(shut))[0] + 1), len(t)]
    for a, b in zip(turns, turns[1:]):
        if shut[a] and b - a < 160:
            z = np.where(painted[a:b])[0]
            shut[a:b] = False
            if len(z):
                shut[a + z[0]:a + z[-1] + 1] = True
    turns = [0, *(np.where(np.diff(shut))[0] + 1), len(t)]
    middle_lines = [ribbon(course, t[a], min(t[b - 1] + 0.25, course.length), sign * 0.12, 0.12) for a, b in zip(turns, turns[1:]) if not shut[a] and b - a > 8 for sign in (-1, 1)]
    # 횡단보도 앞에서는 정지선을 긋고 중앙선을 거기에 맺는다. 왼쪽 통행이라 가는 길은 왼쪽 반, 오는 길은 오른쪽 반이다.
    for a, b in zip(turns, turns[1:]):
        if shut[a] and b - a > 8:
            for near, at, side in ((painted[a:a + 24].any(), t[a] - 0.45, -1), (painted[max(a, b - 24):b].any(), t[b - 1] + 0.25, 1)):
                if near and 0 < at < course.length - 1:
                    wide = half(at) - 0.6
                    middle_lines.append(ribbon(course, at, at + 0.45, side * (wide / 2 + 0.06), wide - 0.12))
    for start in np.arange(0, course.length - 10, 10):
        width = half(np.array([start, start + 10])).min()
        lanes = max(1, int((width - 0.6) // LANE))
        lines = [ribbon(course, start, start + 10, lambda t, k=k: k * (half(t) - 0.5), 0.15) for k in (-1, 1)]
        for k in range(1, lanes):
            lines += [ribbon(course, start, start + 5, sign * k * (width - 0.5) / lanes, 0.13) for sign in (-1, 1)]
        shapes += lines
    shapes = [part for part in shapely.difference(shapes, clear) if not part.is_empty] + middle_lines
    bars, middle = [], LineString(np.vstack([course.p, course.p[:1]]))
    for c, w in crossings:
        line = LineString(c)
        # 옆길을 건너는 횡단보도가 코스 노면으로 넘어오면 길 가운데서 끊긴 것처럼 보인다.
        beside = w == 4.0 and not line.intersects(middle)
        for d in np.arange(0.45, line.length - 0.3, 0.9):
            p, q = (np.array(line.interpolate(v).coords[0]) for v in (d, d + 0.45))
            t = (q - p) / max(np.linalg.norm(q - p), 1e-6)
            n = np.array([-t[1], t[0]]) * w / 2
            bar = Polygon([p - n, q - n, q + n, p + n])
            bars.append(bar.difference(course.strip) if beside else bar)
    # 대각선 횡단보도와 겹치는 부분은 합친다.
    return shapes, shapely.union_all(bars)


def main():
    course = Course()
    terrain = Terrain(course)
    strip = course.strip
    shapely.prepare(strip)
    zone = LineString(np.vstack([course.p, course.p[:1]])).buffer(GROUND)

    # ── 지면 구분 ─────────────────────────────────────────────
    surface = lambda p: (p.get('uro_RoadStructureAttribute_uro_sectionType') not in ('高架橋', '橋梁', 'トンネル')
                         and p.get('tran_Road_tran_function', p.get('tran_function')) != '都市高速道路')
    lod1 = [a.intersection(zone) for _, p, a in road_areas('lod1') if surface(p) and a.intersects(zone)]
    lod2 = [(p['tran_function'], a.intersection(zone)) for _, p, a in road_areas('lod2') if surface(p) and a.intersects(zone)]
    walk2 = shapely.union_all([a for f, a in lod2 if f == '歩道部'], grid_size=0.01)
    # 코스가 지나는 도로 자신의 차도에서 노면 밖으로 남는 부분은 보도로 본다. 교차로 면은 그대로 차도다.
    own = [f == '車道部' and a.intersection(strip).area > 0.25 * a.area for f, a in lod2]
    drive2 = shapely.union_all([a for (f, a), mine in zip(lod2, own) if f != '歩道部' and not mine], grid_size=0.01)
    walk2 = shapely.union_all([walk2, *[a for (_, a), mine in zip(lod2, own) if mine]], grid_size=0.01)
    main_street = [a for a in lod1 if a.intersection(strip).area > 0.25 * a.area]
    side_street = shapely.union_all([a for a in lod1 if a.intersection(strip).area <= 0.25 * a.area], grid_size=0.01)
    site = shapely.union_all(main_street, grid_size=0.01)
    elements = json.loads((CACHE / 'osm.json').read_text())['elements']
    place = lambda e: np.stack(lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']]), -1)
    cross_roads, cross_lines = [], []
    for e in elements:
        tags = e.get('tags', {})
        if tags.get('highway') in ('trunk', 'primary', 'secondary', 'tertiary') and not tags.get('tunnel') and not tags.get('bridge'):
            line = LineString(place(e))
            if not course.follows(line):
                cross_lines.append(line)
                cross_roads.append(line.buffer(int(tags.get('lanes', 2)) * LANE / 2 + 0.8, cap_style='flat'))
    detailed = shapely.union_all([walk2, drive2], grid_size=0.01).buffer(0.05)
    cross = shapely.union_all(cross_roads).intersection(shapely.union_all([site, side_street])).difference(detailed)
    drive = shapely.union_all([drive2, cross, side_street.difference(detailed)], grid_size=0.01).buffer(0.05).buffer(-0.05)
    # 코스와 나란히 남는 차도 자투리(원래 도로보다 코스가 좁은 곳)는 보도로 돌린다. 교차로에서 넓게 열린 곳만 차도다.
    drive = drive.difference(strip)
    opened = drive.buffer(-1.9).buffer(1.95)
    drive = drive.difference(drive.difference(opened).intersection(strip.buffer(6.0)))
    walk = shapely.union_all([walk2, site, strip.buffer(2.5)], grid_size=0.01).difference(shapely.union_all([strip, drive], grid_size=0.001))
    walk = shapely.union_all([p for p in shapely.get_parts(walk) if p.geom_type == 'Polygon' and p.area > 1.0])
    curb = walk.intersection(strip.buffer(0.2))
    paved = walk.difference(strip.buffer(0.2))
    ground = zone.difference(shapely.union_all([strip, drive, walk], grid_size=0.001))

    mesh = Mesh()
    road_mesh(mesh, course)
    flat = lambda t: t[:, :, [0, 2]]
    for name, shape, raise_ in (('carriageway', drive, 0.0), ('sidewalk', paved, CURB), ('curb', curb, CURB), ('ground', ground, 0.0)):
        tri = lift(gridded(shape, GRID), lambda q, r=raise_: terrain(q) + r)
        mesh.add(name, tri, flat(tri))
    # 보도 가장자리의 수직면
    for part in shapely.get_parts(walk):
        for ring in (part.exterior, *part.interiors):
            c = np.array(shapely.segmentize(ring, GRID).coords)
            top = terrain(c) + CURB
            a = np.column_stack([c[:, 0], top, c[:, 1]])
            b = a - [0, CURB + 0.05, 0]
            side = np.concatenate([np.stack([a[:-1], b[:-1], a[1:]], 1), np.stack([a[1:], b[:-1], b[1:]], 1)])
            # shapely의 바깥 고리 방향에 관계없이 보도 바깥을 향하게 한다.
            m = np.cross(side[:, 1] - side[:, 0], side[:, 2] - side[:, 0])
            probe = side.mean(1)[:, [0, 2]] + m[:, [0, 2]] / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9) * 0.02
            inward = shapely.contains_xy(part, probe[:, 0], probe[:, 1])
            side[inward] = side[inward][:, ::-1]
            mesh.add('curb', side, flat(side))

    # ── 옆길 입구의 방호벽: 충돌 경계인데 보도가 없는 곳 ───────────────
    near_drive = drive.buffer(0.3)
    shapely.prepare(near_drive)
    openings = 0
    for line, sign in ((course.left, -1), (course.right, 1)):
        along = np.roll(line, -1, 0) - line
        out = np.stack([-along[:, 1], along[:, 0]], -1) / np.maximum(np.linalg.norm(along, axis=1, keepdims=True), 1e-6) * sign
        probe = line + out * 0.8
        open_ = shapely.contains_xy(near_drive, probe[:, 0], probe[:, 1])
        for i in np.where(open_)[0]:
            j = (i + 1) % len(line)
            openings += np.linalg.norm(line[j] - line[i])
            ring = np.array([line[i] + out[i] * 0.05, line[j] + out[i] * 0.05, line[j] + out[i] * 0.45, line[i] + out[i] * 0.45])
            y = np.array([course.y[i], course.y[j], course.y[j], course.y[i]])
            low = np.column_stack([ring[:, 0], y - 0.05, ring[:, 1]])
            high = low + [0, 0.9, 0]
            box = [[high[0], high[1], high[2]], [high[0], high[2], high[3]]]
            for m, n in ((0, 1), (1, 2), (2, 3), (3, 0)):
                box += [[low[m], low[n], high[n]], [low[m], high[n], high[m]]]
            box = np.array(box)
            normal = np.cross(box[:, 1] - box[:, 0], box[:, 2] - box[:, 0])
            outward = ((box.mean(1) - box.reshape(-1, 3).mean(0)) * normal).sum(1) > 0
            box[~outward] = box[~outward][:, ::-1]
            along = np.where(np.isclose(box[:, :, [0, 2]], line[j] + out[i] * 0.05).all(2) | np.isclose(box[:, :, [0, 2]], line[j] + out[i] * 0.45).all(2),
                             course.s[i] + 2, course.s[i])
            mesh.add('barrier', box, np.stack([along, box[:, :, 1] - y[0]], -1))

    # ── 차선 ─────────────────────────────────────────────────
    asphalt = shapely.union_all([strip, drive])
    crossings = [(place(e), 4.0) for e in elements if e.get('tags', {}).get('footway') == 'crossing' and e['tags'].get('crossing:markings') != 'no']
    crossings = [c for c in crossings if LineString(c[0]).intersects(strip.buffer(15)) and np.linalg.norm(c[0].mean(0) - [-6, 0]) > 36] + SCRAMBLE
    zebra_lines = [(np.array(c, float), w) for c, w in crossings]
    junctions = shapely.union_all([a for a in shapely.get_parts(cross.intersection(strip)) if a.area > 0]
                                  + [a for f, a in lod2 if f == '車道交差部' and a.area > 250] + [strip.difference(course.lane.buffer(.1)).buffer(1)])
    lines, zebra = markings(course, crossings, junctions.buffer(1.0))
    zebra = zebra.intersection(asphalt)
    for shape in (shapely.multipolygons([q for part in lines for q in shapely.get_parts(part) if q.geom_type == 'Polygon']), zebra):
        tri = lift(gridded(shape, GRID / 2), lambda q: terrain(q) + MARK)
        mesh.add('marking', tri, flat(tri))

    # ── 건물 ─────────────────────────────────────────────────
    tri, feature, records = load('bldg')
    tri[:, :, 1] -= terrain.base
    for e in elements:
        if e['id'] in SUPPLEMENT:
            extra = extrude(Polygon(place(e)), terrain, SUPPLEMENT[e['id']])
            tri = np.concatenate([tri, extra])
            feature = np.append(feature, np.full(len(extra), len(records)))
            records.append({'gml:id': f"osm_way_{e['id']}", 'bldg:usage': '商業施設'})
    near = shapely.intersects(LineString(np.vstack([course.p, course.p[:1]])).buffer(DETAIL), shapely.points(tri[:, :, [0, 2]].reshape(-1, 2))).reshape(-1, 3).any(1)
    tri, feature, keep = compact(tri, feature, np.unique(feature[near]))
    detail_records = [records[k] for k in keep]
    detail_ids = {r['gml:id'] for r in detail_records}
    # 지형이 바닥보다 낮은 건물만 벽을 땅속까지 내린다.
    low, _ = extent(tri, feature, len(keep))
    bottom = tri[:, :, 1] < low[feature, 1][:, None] + 0.05
    owner = np.repeat(feature[:, None], 3, 1)[bottom]
    under = np.full(len(keep), np.inf)
    np.minimum.at(under, owner, ground_height(mesh, terrain, tri[bottom][:, [0, 2]]))
    drop = np.where(under - 0.1 < low[:, 1], low[:, 1] - under + 0.2, 0)
    tri[bottom] -= np.stack([np.zeros(len(owner)), drop[owner], np.zeros(len(owner))], -1)
    street = shapely.union_all([strip, drive, walk], grid_size=0.01)
    shapely.prepare(street)
    low, high, cell, local, walls = add_buildings(mesh, tri, feature, len(keep), CELL, 'building',
                                                  lambda t, n, uv, g, f, b: describe_walls(t, n, uv, g, f, b, terrain, street, strip))
    level = (np.abs(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])[:, 1]) > 1) & (np.ptp(tri[:, :, 1], axis=1) < 0.3) & (tri[:, :, 1].min(1) > low[feature, 1] + 3)
    pickle.dump({'walls': walls, 'usage': [r.get('bldg:usage', '不明') for r in detail_records], 'id': [r['gml:id'] for r in detail_records],
                 'low': low, 'high': high, 'roof': (tri[level], feature[level]), 'walk': walk, 'drive': drive, 'side': side_street, 'crossings': zebra_lines,
                 'alleys': [place(e) for e in elements if e.get('tags', {}).get('highway') in ('residential', 'unclassified', 'pedestrian', 'living_street')],
                 'cross': [np.array(LineString(c).coords) for c in cross_lines]}, open(WORK / 'dress.pickle', 'wb'))

    # ── 교량, 시설물 ───────────────────────────────────────────
    b_tri, b_feature, b_records = load('brid')
    b_tri[:, :, 1] -= terrain.base
    inside = shapely.intersects_xy(zone, b_tri[:, :, 0], b_tri[:, :, 2]).any(1)
    b_tri, b_feature = b_tri[inside], b_feature[inside]
    mesh.add('bridge', b_tri, np.stack([b_tri[:, :, 0] + b_tri[:, :, 2], b_tri[:, :, 1]], -1), b_feature)

    f_tri, f_feature, f_records = load('frn')
    f_tri[:, :, 1] -= terrain.base
    kinds = [r.get('frn:function') for r in f_records]
    wanted = np.array([bool(FURNITURE & set(k if isinstance(k, list) else [k])) for k in kinds])
    inside = shapely.intersects_xy(zone, f_tri[:, :, 0], f_tri[:, :, 2]).any(1) & wanted[f_feature]
    f_tri, f_feature = f_tri[inside], f_feature[inside]
    f_low, f_high = extent(f_tri, f_feature, len(f_records))
    used = np.unique(f_feature)
    middle = (f_low[used] + f_high[used])[:, [0, 2]] / 2
    shift = np.zeros(len(f_records))
    shift[used] = terrain(middle) - terrain.natural(middle)
    f_tri[:, :, 1] += shift[f_feature][:, None]
    # 넓힌 노면 위에 서게 된 시설물은 뺀다.
    on_road = shapely.intersects(strip, shapely.polygons(f_tri[:, :, [0, 2]]))
    height = f_tri[:, :, 1].min(1) - course.project(f_tri.mean(1)[:, [0, 2]])[1]
    blocked = np.unique(f_feature[on_road & (height < 5)])
    f_tri = f_tri[~np.isin(f_feature, blocked)]
    mesh.add('furniture', f_tri, np.stack([f_tri[:, :, 0] + f_tri[:, :, 2], f_tri[:, :, 1]], -1))

    # ── 원경 ─────────────────────────────────────────────────
    far = Mesh()
    tri, feature, records = load('far')
    tri[:, :, 1] -= terrain.base
    f_low, f_high = extent(tri, feature, len(records))
    middle = (f_low + f_high) / 2
    ring = LineString(np.vstack([course.p, course.p[:1]]))
    away = shapely.distance(ring, shapely.points(middle[:, [0, 2]]))
    x, z = lonlat_to_xz([FAR_BOX[0], FAR_BOX[2]], [FAR_BOX[3], FAR_BOX[1]])
    # 멀리 있는 낮은 건물은 앞 건물에 가려 보이지 않는다.
    visible = (f_high - f_low)[:, 1] > np.clip((away - 250) / 500 * 16, 0, 22)
    outside = np.array([r['gml:id'] not in detail_ids for r in records])
    framed = (middle[:, 0] > x[0]) & (middle[:, 0] < x[1]) & (middle[:, 2] > z[0]) & (middle[:, 2] < z[1])
    tri, feature, far_keep = compact(tri, feature, np.where(visible & outside & framed)[0])
    _, _, far_cell, far_local, _ = add_buildings(far, tri, feature, len(far_keep), FAR_CELL, 'far')
    far_records = [records[k] for k in far_keep]
    sheet = shapely.box(x[0], z[0], x[1], z[1]).difference(zone.buffer(-12))
    tri = lift(gridded(sheet, 60.0), lambda q: terrain.natural(q) - 0.8)
    far.add('far_ground', tri, flat(tri), cell=np.floor(flat(tri).mean(1) / FAR_CELL).astype(int))

    write(mesh, far, course, terrain, detail_records, low, high, cell, local, far_records, far_cell, far_local, elements, place)
    counts = lambda m: {k: sum(len(p[0]) for p in v) for k, v in m.parts.items()}
    print('삼각형(상세)', counts(mesh))
    print('삼각형(원경)', counts(far))
    print(f'상세 건물 {len(detail_records)}, 원경 건물 {len(far_records)}, 바닥을 내린 건물 {(drop > 0).sum()}'
          f'(최대 {drop.max():.2f}m), 노면에 걸려 뺀 시설물 {len(blocked)}, 방호벽 {openings:.0f}m')


def write(mesh, far, course, terrain, records, low, high, cell, local, far_records, far_cell, far_local, elements, place):
    shutil.rmtree(PACK, ignore_errors=True)
    PACK.mkdir(parents=True)
    tiles, buildings, far_buildings = [], {}, {}
    for group, size, step in ((mesh, CELL, 0.01), (far, FAR_CELL, 0.03)):
        for key, meshes in sorted(group.cells().items()):
            detail = group is mesh
            name = f"{'detail' if detail else 'far'}_{key[0]}_{key[1]}"
            origin = [(key[0] + 0.5) * size, 0, (key[1] + 0.5) * size]
            doc, blob, offset = [], [], 0
            for label, (rows, index) in sorted(meshes.items()):
                rows = rows.astype(np.float64)
                rows[:, [0, 2]] -= [origin[0], origin[2]]
                data = [rows[:, :8].astype(np.float32).tobytes(), rows[:, 8].astype(np.uint16).tobytes(), index.tobytes()]
                if rows.shape[1] > 9:
                    data.append((rows[:, 9:] * [64, 64, 64, 1]).round().astype(np.uint16).tobytes())
                doc.append({'name': label, 'wall': rows.shape[1] > 9, 'vertices': len(rows), 'indices': len(index), 'offset': offset,
                            'feature': label not in ('road', 'marking', 'sidewalk', 'curb', 'ground', 'carriageway', 'barrier', 'furniture', 'far_ground')})
                for part in data:
                    blob.append(part)
                    offset += len(part)
                    if offset % 4:
                        blob.append(bytes(4 - offset % 4))
                        offset += 4 - offset % 4
            (PACK / f'{name}.json').write_text(json.dumps({'origin': origin, 'step': step, 'meshes': doc}))
            (PACK / f'{name}.bin').write_bytes(b''.join(blob))
            tiles.append({'file': f'{name}.glb', 'kind': 'detail' if detail else 'far', 'center': [origin[0], origin[2]], 'size': size})
    for i, r in enumerate(records):
        buildings.setdefault(f'detail_{cell[i][0]}_{cell[i][1]}', []).append(
            [r['gml:id'], r.get('bldg:usage', '不明'), round(high[i, 1] - low[i, 1], 1), round(low[i, 1], 2),
             round((low[i, 0] + high[i, 0]) / 2, 1), round((low[i, 2] + high[i, 2]) / 2, 1)])
    for i, r in enumerate(far_records):
        far_buildings.setdefault(f'far_{far_cell[i][0]}_{far_cell[i][1]}', []).append(r['gml:id'])

    # 랜드마크: OSM의 이름 있는 건물 윤곽과 가장 많이 겹치는 PLATEAU 건물
    tri, feature, all_records = load('bldg')
    polygons = shapely.polygons(tri[:, :, [0, 2]])
    solid = shapely.area(polygons) > 1e-3
    tree = STRtree(polygons)
    footprint = lambda k: shapely.union_all(polygons[(feature == k) & solid], grid_size=0.01)
    where = {r['gml:id']: i for i, r in enumerate(records)}
    landmarks = []
    for key, name, name_ko in LANDMARKS:
        found = [(footprint(k), r['gml:id']) for k, r in enumerate(all_records) if r.get('gml:name') == name]
        for e in elements if not found else []:
            if e.get('tags', {}).get('name') != name or 'building' not in e['tags']:
                continue
            outline = Polygon(place(e)).buffer(0)
            if e['id'] in SUPPLEMENT:
                found.append((outline, f"osm_way_{e['id']}"))
                continue
            for k in np.unique(feature[tree.query(outline, 'intersects')]):
                shape = footprint(k)
                if shape.intersection(outline).area > 0.5 * min(shape.area, outline.area) and shape.area > 0.08 * outline.area:
                    found.append((shape, all_records[k]['gml:id']))
        assert found, name
        found.sort(key=lambda v: -v[0].area)
        ids = [g for _, g in found]
        number = [where[g] for g in ids]
        c = found[0][0].centroid
        landmarks.append({'key': key, 'name': name, 'nameKo': name_ko, 'gmlIds': ids,
                          'tiles': [f'detail_{cell[i][0]}_{cell[i][1]}' for i in number],
                          'features': [int(local[i]) for i in number],
                          'x': round(c.x, 1), 'z': round(c.y, 1), 'top': round(float(high[number, 1].max()), 1)})
    # 나무: OSM과 PLATEAU 식생의 위치. 노면 위로 온 것은 보도로 밀어낸다.
    osm_trees = json.loads((CACHE / 'osm_trees.json').read_text())['elements']
    spots = [np.stack(lonlat_to_xz(e['lon'], e['lat'])) for e in osm_trees if e['type'] == 'node']
    for e in osm_trees:
        if e['type'] == 'way':
            row = LineString(place(e))
            spots += [np.array(row.interpolate(d).coords[0]) for d in np.arange(0, row.length, 9.0)]
    v_tri, v_feature, v_records = load('veg')
    v_low, v_high = extent(v_tri, v_feature, len(v_records))
    for i, r in enumerate(v_records):
        c = (v_low[i] + v_high[i])[[0, 2]] / 2
        if r['feature_type'] == 'veg:SolitaryVegetationObject' and min(np.linalg.norm(c - q) for q in spots) > 3:
            spots.append(c)
    spots = np.array(spots)
    distance, _, half = course.project(spots)
    near = distance < GROUND
    spots, distance, half = spots[near], distance[near], half[near]
    i = course.tree.nearest(shapely.points(spots))
    out = spots - course.p[i]
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    push = np.maximum(half + 1.1 - distance, 0)
    spots = spots + out * push[:, None]
    ok = course.project(spots)[0] > half + 0.8
    spots = spots[ok]
    y = terrain(spots)
    trees = [[round(float(a), 2), round(float(h), 2), round(float(b), 2)] for (a, b), h in zip(spots, y)]

    dump = lambda name, value: (PUBLIC / name).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))
    dump('city.json', {'version': 1, 'tiles': tiles, 'landmarks': landmarks, 'trees': trees})
    dump('buildings.json', {'fields': ['gmlId', 'usage', 'height', 'base', 'x', 'z'], 'tiles': buildings})
    dump('buildings_far.json', far_buildings)
    for m in landmarks:
        print(m['nameKo'], m['gmlIds'], m['tiles'], f"꼭대기 {m['top']}m")
    print('나무', len(trees))


if __name__ == '__main__':
    main()
