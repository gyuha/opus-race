"""동상의 세부: 수염 가닥, 주름 새김, 천에 붙는 부조, 돌림 입체."""
import math

import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

from figure import mesh, verts


def grid(name, p, wrap=False, close=False):
    """(행, 열, 3) 격자를 메시로. wrap이면 열이 이어진 통, close면 양 끝을 막는다."""
    r, c = p.shape[:2]
    f = []
    for i in range(r - 1):
        for k in range(c if wrap else c - 1):
            a, b = i * c + k, i * c + (k + 1) % c
            f.append((a, b, b + c, a + c))
    if close:
        f += [tuple(range(c))[::-1], tuple((r - 1) * c + k for k in range(c))]
    return mesh(name, p.reshape(-1, 3), f)


def frames(path):
    """꺾은선을 따라가며 비틀리지 않는 (접선, 옆, 위) 축."""
    path = np.asarray(path, float)
    t = np.gradient(path, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    u = np.cross(t[0], [0, 0, 1] if abs(t[0][2]) < .9 else [1, 0, 0])
    side = []
    for q in t:
        u = u - q * (u @ q)
        u /= np.linalg.norm(u)
        side.append(u.copy())
    side = np.array(side)
    return t, side, np.cross(t, side)


def based(o, p):
    """얕은 요철을 뺀 자리 p를 함께 적어 둔다. low.py가 저해상도 모델을 만들 때 쓴다."""
    o.data.attributes.new('base', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.asarray(p, np.float32).ravel())
    return o


def smooth_path(points, n):
    """캣멀롬 곡선."""
    p = np.asarray(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for x in np.linspace(0, len(p) - 3 - 1e-6, n):
        i, t = int(x), x - int(x)
        a, b, c, d = p[i:i + 4]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def tube(name, path, radius, n=10, flat=1.0, up=None):
    """경로를 따라가는 통. radius는 수 또는 경로 길이의 배열, flat은 두께 비율, up은 납작한 면이 보는 쪽."""
    path = np.asarray(path, float)
    t, u, w = frames(path)
    if up is not None:
        up = np.broadcast_to(np.asarray(up, float), path.shape)
        w = up - t * (up * t).sum(1, keepdims=True)
        w /= np.linalg.norm(w, axis=1, keepdims=True)
        u = np.cross(w, t)
    r = np.broadcast_to(np.asarray(radius, float), len(path))[:, None, None]
    a = np.arange(n) / n * 2 * math.pi
    ring = np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * w[:, None] * flat
    return grid(name, path[:, None] + ring * r, wrap=True, close=True)


def turn(name, profile, center=(0, 0, 0), n=64, squash=(1, 1), shape=None):
    """(반지름, 높이) 단면을 돌린 입체. shape(angle, 높이) → 반지름 배율. 각도 0은 앞(-Y)."""
    profile = np.asarray(profile, float)
    a = np.arange(n) / n * 2 * math.pi
    r, z = profile[:, :1], profile[:, 1:]
    k = shape(a[None], z) if shape else 1
    p = np.stack([np.sin(a)[None] * r * k * squash[0], -np.cos(a)[None] * r * k * squash[1], np.broadcast_to(z, (len(profile), n))], -1)
    return grid(name, p + np.array(center), wrap=True, close=True)


def block(name, center, size, bevel=.004, turn_z=0.0, taper=1.0):
    """모서리를 깎은 상자. size는 전체 크기."""
    x, y, z = np.array(size) / 2
    v = np.array([(a * x * (taper if c > 0 else 1), b * y * (taper if c > 0 else 1), c * z) for c in (-1, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    s, c = math.sin(turn_z), math.cos(turn_z)
    v = np.c_[v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c, v[:, 2]] + np.array(center)
    o = mesh(name, v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], smooth=False)
    if bevel:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES', profile=.7)
        bm.to_mesh(o.data)
        bm.free()
    return o


def tree(o):
    return BVHTree.FromPolygons(verts(o).tolist(), [tuple(p.vertices) for p in o.data.polygons])


def displace(o, amount):
    """amount(v, n) → 법선 방향으로 미는 거리."""
    v = verts(o)
    n = np.empty(len(v) * 3, np.float32)
    o.data.vertices.foreach_get('normal', n)
    n = n.reshape(-1, 3)
    o.data.vertices.foreach_set('co', (v + n * np.asarray(amount(v, n))[:, None]).astype(np.float32).ravel())
    o.data.update()
    return o


def folds(o, strokes, facing=None):
    """strokes: (점들, 폭, 높이)의 목록. 점들을 지나는 곡선을 따라 옷주름의 등(+)이나 골(-)을 새긴다. 양 끝은 가늘어진다."""
    v = verts(o)
    total = np.zeros(len(v))
    for points, width, height in strokes:
        path = smooth_path(points, 60)
        kd = KDTree(60)
        for i, p in enumerate(path):
            kd.insert(p, i)
        kd.balance()
        low, high = path.min(0) - width * 4, path.max(0) + width * 4
        for i in np.nonzero(((v > low) & (v < high)).all(1))[0]:
            _, k, d = kd.find(v[i])
            if d > width * 3.5:
                continue
            s = k / 59
            end = min(1, s / .18, (1 - s) / .12 + .35)
            q = d / width
            total[i] += height * end * (math.exp(-q * q) - .45 * math.exp(-((q - 1.5) / .7) ** 2))
    return displace(o, lambda *_: total)


def strands(name, roots, radius, n=16, sides=7):
    """수염: roots의 각 (점들, 굵기 배율)을 끝이 뾰족한 가닥으로."""
    made = []
    for points, k in roots:
        path = smooth_path(points, n)
        t = np.linspace(0, 1, n)
        made.append(tube(name, path, radius * k * np.clip(np.minimum(1.0, (1 - t) * 1.6 + .08), .08, 1) * np.clip(.15 + t * 5, 0, 1), sides))
    return made


def stamp(name, bvh, origin, direction, up, size, height, n=220, lift=.004, back=.012, mask=None):
    """target의 겉에 size(가로, 세로) 부조를 붙인다. height(u, v)는 -1~1 좌표에서의 높이(m), mask(u, v)는 남길 곳."""
    origin, w = np.array(origin, float), np.array(direction, float)
    w /= np.linalg.norm(w)
    u = np.cross(w, np.array(up, float))
    u /= np.linalg.norm(u)
    up = np.cross(u, w)
    m = max(4, round(n * size[1] / size[0]))
    a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m))
    depth = np.full(a.shape, np.nan)
    for i in range(m):
        for k in range(n):
            hit = bvh.ray_cast(Vector(origin + u * a[i, k] * size[0] / 2 + up * b[i, k] * size[1] / 2), Vector(w))
            if hit[0] is not None:
                depth[i, k] = hit[3]
    fill = np.nanmedian(depth)
    depth = np.where(np.isnan(depth), fill, depth)
    # 잔주름에 부조가 찢기지 않게 바탕을 고른다.
    for _ in range(12):
        d = np.pad(depth, 1, mode='edge')
        depth = (d[:-2, 1:-1] + d[2:, 1:-1] + d[1:-1, :-2] + d[1:-1, 2:]) / 4
    h = height(a, b)
    at = lambda d: origin + u * (a * size[0] / 2)[..., None] + up * (b * size[1] / 2)[..., None] + w * d[..., None]
    front, rear = at(depth - lift - h), at(depth + back)
    keep = mask(a, b) if mask else np.ones(a.shape, bool)
    idx = np.arange(m * n).reshape(m, n)
    f, k = [], m * n
    cell = keep[:-1, :-1] & keep[1:, :-1] & keep[:-1, 1:] & keep[1:, 1:]
    for i, j in zip(*np.nonzero(cell)):
        q = (idx[i, j], idx[i, j + 1], idx[i + 1, j + 1], idx[i + 1, j])
        f += [q, tuple(x + k for x in q[::-1])]
        for di, dj, e in ((-1, 0, (0, 1)), (1, 0, (2, 3)), (0, -1, (3, 0)), (0, 1, (1, 2))):
            y, x = i + di, j + dj
            if not (0 <= y < m - 1 and 0 <= x < n - 1 and cell[y, x]):
                p, r = q[e[0]], q[e[1]]
                f.append((r, p, p + k, r + k))
    v = np.concatenate([front.reshape(-1, 3), rear.reshape(-1, 3)])
    used = np.unique(np.array(f).ravel())
    remap = np.full(len(v), -1)
    remap[used] = np.arange(len(used))
    return mesh(name, v[used], remap[np.array(f)])


# ── 부조 무늬 ─────────────────────────────────────────────────
def ridge(d, w):
    """거리 d에서 둥근 등."""
    return np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1))


def polyline(u, v, path, width):
    """경로까지의 (거리, 경로 위의 비율, 옆 방향의 부호 있는 거리)."""
    best = np.full(u.shape, 9.)
    along, across = np.zeros(u.shape), np.zeros(u.shape)
    seg = np.linalg.norm(np.diff(path, axis=0), axis=1)
    s0 = np.r_[0, np.cumsum(seg)]
    for i in range(len(path) - 1):
        a, d = path[i], path[i + 1] - path[i]
        t = np.clip(((u - a[0]) * d[0] + (v - a[1]) * d[1]) / (d @ d), 0, 1)
        dx, dy = u - a[0] - t * d[0], v - a[1] - t * d[1]
        q = np.hypot(dx, dy)
        near = q < best
        best = np.where(near, q, best)
        along = np.where(near, s0[i] + t * seg[i], along)
        across = np.where(near, np.sign(d[0] * dy - d[1] * dx) * q, across)
    return best, along, across


def cloud(u, v, x, y, r, turn_=1):
    """말린 구름 하나."""
    a = np.linspace(0, 2.2 * 2 * math.pi, 50)
    rr = r * (1 - a / a[-1] * .85)
    path = np.stack([x + turn_ * rr * np.cos(a), y + rr * np.sin(a)], -1)
    d, _, _ = polyline(u, v, path, r)
    return ridge(d, r * .17)


def dragon(u, v, claws=5):
    """둥근 바탕에 몸을 감은 용과 구름, 테두리. 높이 0~1."""
    r = np.hypot(u, v)
    a = np.linspace(-.55 * math.pi, 1.35 * math.pi, 60)
    rr = np.linspace(.70, .40, 60) + .05 * np.sin(a * 5)
    path = np.stack([rr * np.cos(a), rr * np.sin(a)], -1)
    head = np.array([.02, .04])
    path = np.vstack([path, smooth_path([path[-1], [-.12, -.30], [.16, -.22], [.14, -.02], head], 24)[1:]])
    d, s, q = polyline(u, v, path, .2)
    w = .125 * np.clip(s / .5, .12, 1)
    # 비늘: 몸의 길이를 따라 어긋난 반원
    ss, qq = s / .055, q / .055
    row = np.floor(ss)
    f = np.hypot(ss - row, ((qq + .5 * (row % 2)) % 1) - .5)
    h = ridge(d, w) * (.78 + .22 * np.clip(1.15 - f, 0, 1))
    # 등지느러미
    fin = np.clip(1 - np.abs(q - w * 1.15) / .035, 0, 1) * (np.abs((s / .06) % 1 - .5) < .33)
    h = np.maximum(h, fin * .5)
    # 머리: 이마, 주둥이, 눈, 뿔, 갈기, 수염
    for x, y, rx, ry, k in ((.0, .08, .15, .13, 1.1), (-.02, -.05, .115, .1, 1.18), (-.07, .11, .04, .035, 1.3), (.065, .11, .04, .035, 1.3), (-.055, -.07, .032, .03, 1.28), (.02, -.075, .032, .03, 1.28)):
        h = np.maximum(h, k * ridge(np.hypot((u - x) / rx, (v - y) / ry), 1))
    for m in (-1, 1):
        for pts, w2 in ((([.05 * m, .17], [.09 * m, .29], [.2 * m, .36]), .026), (([.12 * m, .1], [.24 * m, .14], [.3 * m, .24]), .03), (([.12 * m, .04], [.25 * m, .03], [.33 * m, .1]), .03), (([.09 * m, -.08], [.2 * m, -.12], [.26 * m, -.03]), .014)):
            d2, s2, _ = polyline(u, v, smooth_path(pts, 14), .1)
            h = np.maximum(h, .85 * ridge(d2, w2 * (1.1 - s2 * 1.6)))
    # 네 발: 다리와 발톱
    for ang, base in ((.1, .62), (.75, .6), (1.35, .52), (-.38, .68)):
        c = np.array([math.cos(ang * math.pi), math.sin(ang * math.pi)])
        t = np.array([-c[1], c[0]])
        foot = c * (base - .28) + t * .12
        d2, _, _ = polyline(u, v, smooth_path([c * base, c * (base - .14) + t * .1, foot], 10), .1)
        h = np.maximum(h, .8 * ridge(d2, .04))
        for k in range(claws):
            b = ang * math.pi + math.pi + (k - (claws - 1) / 2) * .5
            tip = foot + np.array([math.cos(b), math.sin(b)]) * .085
            d2, s2, _ = polyline(u, v, np.array([foot, tip]), .1)
            h = np.maximum(h, .75 * ridge(d2, .018 * (1.25 - s2 * 9)))
    for x, y, rr, t in ((.45, .5, .1, 1), (-.62, .42, .085, -1), (-.42, -.58, .1, 1), (.64, -.36, .08, -1), (-.3, .12, .07, 1), (.36, -.12, .07, -1), (0, .52, .07, 1)):
        h = np.maximum(h, .42 * cloud(u, v, x, y, rr, t) * (h < .3))
    border = np.maximum(ridge(np.abs(r - .955), .035), .7 * ridge(np.abs(r - .875), .018))
    bead = .8 * ridge(np.hypot(r - .915, ((np.arctan2(v, u) / (2 * math.pi) * 64) % 1 - .5) * .09), .024)
    return np.maximum(np.where(r < .86, h, 0), np.maximum(border, bead))


def onto(bvh, direction, points, lift=0.0):
    """direction에서 본 (가로 세계점) 목록을 겉면에 내린다. points는 세계 좌표이고 direction 반대편 1m에서 쏜다."""
    d = Vector(direction).normalized()
    out = []
    for p in points:
        hit = bvh.ray_cast(Vector(p) - d, d)
        if hit[0] is not None:
            out.append(np.array(hit[0]) + np.array(hit[1]) * lift)
    return out


def eye_panel(u, v, n, ratio):
    """안상(眼象): 위가 뾰족하고 아래가 둥근 눈 모양을 n칸 새긴 판. ratio는 판의 가로/세로."""
    p = ((u + 1) / 2 * n) % 1 * 2 - 1
    x, y = np.abs(p) * ratio / n, v
    half = ratio / n * .80
    t = np.clip(x / half, 0, 1)
    top = .62 - .30 * np.sqrt(t) + .10 * np.sin(t * math.pi * 2.0)
    low = -.62 + .34 * t ** 3
    inside = np.minimum(np.minimum(top - y, y - low), half - x)
    frame = np.maximum(np.abs(p), np.abs(v))
    rim = np.clip(1 - np.abs(inside) / .07, 0, 1)
    sink = np.clip(inside / .07, 0, 1)
    flower = .7 * np.clip(1 - np.hypot(x, y * 1.0 + .03) / (.20 + .07 * np.cos(np.arctan2(y + .03, x) * 6)), 0, 1) ** .5
    return .55 + .45 * rim - .55 * sink + flower * (inside > .05) * .9 + .25 * (frame > .93)


def hexes(u, v, ratio, n=9):
    """거북등 무늬와 칸마다의 꽃."""
    x, y = (u + 1) / 2 * n, (v + 1) / 2 * n / ratio
    s3 = math.sqrt(3)
    best = np.full(u.shape, 9.)
    cx, cy = np.zeros(u.shape), np.zeros(u.shape)
    for ox, oy in ((0, 0), (.5, s3 / 2)):
        qx, qy = np.round(x - ox) + ox, np.round((y - oy) / s3) * s3 + oy
        d = np.hypot(x - qx, y - qy)
        near = d < best
        best, cx, cy = np.where(near, d, best), np.where(near, qx, cx), np.where(near, qy, cy)
    dx, dy = np.abs(x - cx), np.abs(y - cy)
    edge = .5 - np.maximum(dx, dx * .5 + dy * s3 / 2)
    line = np.clip(1 - edge / .055, 0, 1) ** .6
    inner = .45 * np.clip(1 - np.abs(edge - .13) / .025, 0, 1)
    a = np.arctan2(y - cy, x - cx)
    flower = .75 * np.clip(1 - best / (.17 + .055 * np.cos(a * 6)), 0, 1) ** .45
    frame = np.maximum(np.abs(u), 1 - (1 - np.abs(v)) / ratio)
    return np.where(frame > .955, .95, np.where(frame > .935, .0, np.maximum.reduce([line, inner, flower])))


def fret(u, v, across=9):
    """번개무늬 띠."""
    p = (u * across) % 2 - 1
    d = np.minimum.reduce([np.abs(np.maximum(np.abs(p), np.abs(v) * 1.25) - k) for k in (.32, .72)])
    return np.clip(1 - d / .11, 0, 1)


def scales(x, y, w, h):
    """비늘갑옷: 폭 w, 줄 간격 h. x는 옆으로, y는 아래로 잰 거리(m). 높이 0~1. 윗줄이 아랫줄을 덮는다."""
    out = np.zeros(np.broadcast(x, y).shape)
    done = np.zeros(out.shape, bool)
    for k in (1, 0):                                       # 앞줄(위)이 먼저 자리를 차지한다
        row = np.floor(y / h) - k
        a = ((x / w + .5 * (row % 2)) % 1) - .5
        b = (y / h - row) / 1.55
        end = 1 - .62 * (np.abs(a) * 2) ** 2.4 * .75
        inside = (b < end) & ~done
        rim = np.clip((end - b) / .10, 0, 1) ** .5 * np.clip((.5 - np.abs(a)) / .07, 0, 1) ** .5
        rivet = .35 * np.clip(1 - np.hypot(a * w, (b - .66) * h * 1.55) / (w * .12), 0, 1) ** .5
        out = np.where(inside, (.25 + .65 * b) * rim + rivet, out)
        done |= inside
    return out


def studs(x, y, w, h, r):
    """어긋나게 박은 두정."""
    row = np.floor(y / h)
    a, b = (((x / w + .5 * (row % 2)) % 1) - .5) * w, ((y / h) % 1 - .5) * h
    return ridge(np.hypot(a, b), r)


def shell(name, p, height, depth, thick=.010, wrap=False):
    """격자 p의 겉에 height(0~1)*depth를 새기고 두께를 준 판. 겉은 열×행 방향의 법선(가운데에서 바깥)을 따른다."""
    du = np.gradient(p, axis=1)
    if wrap:
        q = np.concatenate([p[:, -2:], p, p[:, :2]], 1)
        du = np.gradient(q, axis=1)[:, 2:-2]
    n = np.cross(du, np.gradient(p, axis=0))
    n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
    center = p.mean((0, 1)) if not wrap else p.mean(1, keepdims=True)
    if ((p - center) * n).sum() < 0:
        n = -n
    def form(h):
        front, back = p + n * (depth * h)[..., None], p - n * thick
        if wrap:                                           # 통: 겉을 내려가 속으로 올라오는 고리
            return np.concatenate([front, back[::-1], front[:1]], 0)
        return np.concatenate([front, back[:, ::-1]], 1)
    return based(grid(name, form(height), wrap=True, close=not wrap), form(np.full(height.shape, .55)))


def goblin(u, v):
    """귀면: 부릅뜬 눈, 뭉툭한 코, 송곳니, 뿔과 갈기. 높이 0~1."""
    m = np.abs(u)
    e = lambda x, y, rx, ry, k=1.0: k * ridge(np.hypot((m - x) / rx, (v - y) / ry), 1)
    h = .55 * ridge(np.hypot(u / .80, (v + .02) / .82), 1)
    h = np.maximum.reduce([h, e(.30, .20, .20, .17, .85), e(.0, -.10, .17, .17, 1.0), e(.17, -.16, .10, .09, .9), e(.42, -.18, .20, .15, .75)])
    h = np.where(np.hypot(m - .30, v - .19) < .06, h - .30, h)
    for pts, w in ((([.08, .30], [.28, .46], [.56, .40], [.66, .54]), .075), (([.20, .55], [.30, .78], [.52, .92]), .085), (([.02, -.36], [.25, -.34], [.50, -.44], [.62, -.30]), .055), (([.02, -.64], [.24, -.66], [.46, -.58]), .055)):
        d, s, _ = polyline(m, v, smooth_path([list(p) for p in pts], 16), .1)
        h = np.maximum(h, .95 * ridge(d, w * (1.1 - .7 * s)))
    h = np.where((v < -.38) & (v > -.60) & (m < .42), np.maximum(.12, .8 * (np.abs((m / .105) % 1 - .5) < .38)), h)
    for x in (.24,):
        d, s, _ = polyline(m, v, np.array([[x, -.40], [x + .03, -.72]]), .1)
        h = np.maximum(h, 1.0 * ridge(d, .055 * (1.15 - 2.6 * s)))
    for k in range(5):                                      # 볼의 갈기
        a = -.5 + k * .30
        d, s, _ = polyline(m, v, smooth_path([[.62 * math.cos(a), .62 * math.sin(a)], [.82 * math.cos(a + .1), .80 * math.sin(a + .1)], [.95 * math.cos(a + .35), .93 * math.sin(a + .35)]], 8), .1)
        h = np.maximum(h, .6 * ridge(d, .07 * (1.1 - 1.8 * s)))
    return np.clip(h, 0, 1.1)
