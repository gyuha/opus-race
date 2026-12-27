"""청계천: 두 청계천로 사이로 길보다 약 5m 낮게 흐르는 물길. mass.py가 부르는 cut()이 지면에 구멍을 내고, landmarks.py가 부르는 build()가 벽과 물을 만든다.

물길의 선, 청계천로, 다리의 자리는 OSM이다. 벽의 단, 산책로, 폭포의 모양과 치수는 사진에서 어림했다.
"""
import math

import numpy as np
import shapely
from shapely import LineString, Polygon
from shapely.ops import substring

from common import WORK
from city import triangulate
from kit import ASHLAR, CARVED, GLOW, GRANITE, LEAF, PLAIN, SLAB, Lamp, Model, beam, box, lathe

RIVER = 368276771
DEEP, STEP = 5.0, 6.0
OLD_BRIDGE, OLD_WIDE = 357, 14.4                               # 광통교: 놓인 x(OSM), 폭(서울시설공단)
STONES = (281, 569, 726, 766)                                # 디딤돌: 물길을 건너는 오솔길의 x(OSM)


def reach(river):
    """물길을 만드는 구간."""
    return substring(river, 6.0, 640.0)


def cut(river, drive, strip, bridges, apron):
    """지면에서 뺄 도형. 다리와 길 밑으로는 물길이 이어진다."""
    line = reach(river)
    wide = line.buffer(11, cap_style='flat')
    clear = shapely.union_all([drive.buffer(2.4), apron])
    at = np.arange(0, line.length + .1, STEP)
    p = np.array([line.interpolate(d).coords[0] for d in at])
    f = np.gradient(p, axis=0)
    n = np.stack([-f[:, 1], f[:, 0]], -1) / np.linalg.norm(f, axis=1, keepdims=True)   # 동쪽으로 흐를 때의 오른쪽(남쪽)
    half = np.full((len(at), 2), np.nan)
    for i in range(len(at)):
        for k, s in enumerate((-1, 1)):
            ray = LineString([p[i], p[i] + n[i] * s * 11]).difference(clear)
            first = min(shapely.get_parts(ray), key=lambda g: g.distance(shapely.Point(p[i])), default=None)
            if first is not None and not first.is_empty and first.distance(shapely.Point(p[i])) < .1:
                half[i, k] = first.length
    for k in (0, 1):
        ok = np.isfinite(half[:, k]) & (half[:, k] > 5)
        half[:, k] = np.interp(at, at[ok], half[ok, k])
        padded = np.pad(half[:, k], 2, mode='edge')
        low = np.min([padded[j:j + len(at)] for j in range(5)], axis=0)
        half[:, k] = np.convolve(np.pad(low, 1, mode='edge'), [.25, .5, .25], 'valid')
    outline = Polygon(np.concatenate([p - n * half[:, :1], (p + n * half[:, 1:])[::-1]])).buffer(0)
    hole = outline.difference(shapely.union_all([clear, strip.buffer(4.5)], grid_size=.01)).buffer(-.3).buffer(.3)
    hole = shapely.union_all([g for g in shapely.get_parts(hole) if g.area > 60])
    np.savez(WORK / 'stream.npz', p=p, n=n, half=half)
    (WORK / 'stream.wkb').write_bytes(shapely.to_wkb(hole))
    span = lambda a, b: max(shapely.get_parts(LineString([a - (b - a) * .5, b + (b - a) * .5]).intersection(hole.buffer(1.2))), key=lambda g: g.length).coords
    np.save(WORK / 'stream_bridges.npy', np.array([[*c[0], *c[-1]] for b in bridges for c in [span(*np.array([b.coords[0], b.coords[-1]]))]]))
    print('청계천', round(line.length), 'm, 폭', half.sum(1).min().round(1), half.sum(1).max().round(1), '열린 자리', len(shapely.get_parts(hole)))
    return hole


def build(terrain, curb):
    d = np.load(WORK / 'stream.npz')
    p, n, half = d['p'], d['n'], d['half']
    hole = shapely.from_wkb((WORK / 'stream.wkb').read_bytes())
    m = Model('stream', .02)
    top = np.stack([terrain(p + n * half[:, k:k + 1] * s) + curb for k, s in ((0, -1), (1, 1))], -1)
    bed = np.convolve(np.pad(top.min(1), 4, mode='edge'), np.ones(9) / 9, 'valid') - DEEP
    rng = np.random.default_rng(11)
    spot = lambda i, k, inward, y: np.array([*(p[i] + n[i] * (1, -1)[k == 0] * (half[i, k] - inward)), y])[[0, 2, 1]]
    m.lamps['w'] = [Lamp(spot(i, k, 1.7, bed[i] + .3), 7, '#ffd3a0', soft=.6) for i in range(1, len(p), 2) for k in (0, 1)]

    def sheet_(a, b, face, color, kind, lit='w', size=4, light=.10, where=slice(None)):
        """점 줄 a, b(각 (n, 3)) 사이의 면. face가 가리키는 쪽이 앞이다."""
        a0, a1, b0, b1, face = (v[where] for v in (a[:-1], a[1:], b[:-1], b[1:], face[:-1]))
        tri = np.concatenate([np.stack([a0, b0, b1], 1), np.stack([a0, b1, a1], 1)])
        back = (np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]) * np.concatenate([face, face])).sum(1) < 0
        tri[back] = tri[back][:, ::-1]
        m.add(tri, color, kind, lit, size=size, light=light)

    # 다리와 길 밑에서는 윗벽을 세우지 않는다. 길의 경사를 뚫고 올라올 수 있다
    seen = shapely.contains_xy(hole, *p.T)
    seen = seen[:-1] | seen[1:]
    up = np.tile([0., 1, 0], (len(p), 1))
    water = []
    for k, s in ((0, -1), (1, 1)):
        row = lambda inward, y: np.column_stack([p[:, 0] + n[:, 0] * s * (half[:, k] - inward), y, p[:, 1] + n[:, 1] * s * (half[:, k] - inward)])
        inner = np.column_stack([-n[:, 0] * s, 0 * bed, -n[:, 1] * s])
        path = np.maximum(half[:, k] - 3.6, 1.6)             # 물가까지
        edge, ledge = top[:, k], np.maximum(top[:, k] - 1.3, bed + 2.4)
        sheet_(row(0, edge), row(0, ledge), inner, '#a59d90', CARVED, where=seen)
        sheet_(row(0, ledge), row(1.1, ledge), up, '#42602c', LEAF)
        sheet_(row(1.1, ledge), row(1.1, bed), inner, '#a59d90', CARVED)
        sheet_(row(1.1, bed), row(path, bed), up, '#9a958c', SLAB)
        sheet_(row(path, bed), row(path + .9, bed - .5), up, '#4e4a43', GRANITE)
        water.append(row(path + .6, bed - .34))
        for i in range(len(p) - 1):                          # 물가의 바위와 풀, 화단의 덤불
            for t in rng.uniform(0, 1, 3):
                q = row(path + rng.uniform(.1, .6), bed - .3)
                x, y, z = q[i] + (q[i + 1] - q[i]) * t
                if rng.random() < .62:
                    m.add(box(x, y, z, rng.uniform(.5, 1.0), rng.uniform(.35, .7), rng.uniform(.5, .9), rng.uniform(0, 3), .7), '#77726a', GRANITE, 'w', light=.08)
                else:
                    m.add(box(x, y, z, rng.uniform(.9, 1.6), rng.uniform(.7, 1.5), rng.uniform(.9, 1.4), rng.uniform(0, 3), .6), '#3f5c2a', LEAF, 'w', light=.06)
            if rng.random() < .7:
                x, y, z = row(.55, ledge)[i] + (row(.55, ledge)[i + 1] - row(.55, ledge)[i]) * rng.random()
                m.add(box(x, y - .05, z, 1.8, rng.uniform(.4, .9), .8, math.atan2(-(p[i + 1] - p[i])[1], (p[i + 1] - p[i])[0]), .75), '#3f5c2a', LEAF, light=.07)
    sheet_(water[0], water[1], up, '#1b2a31', PLAIN, light=.35)

    # ── 폭포: 서쪽 끝의 벽에서 두 갈래로 떨어지는 물, 위의 돌 넷, 북쪽 벽을 따라 내려오는 계단 ──
    e = (p[1] - p[0]) / np.linalg.norm(p[1] - p[0])
    turn = math.atan2(e[0], e[1])
    across = lambda a, y, out=0.0: np.array([p[0, 0] + n[0, 0] * a + e[0] * out, y, p[0, 1] + n[0, 1] * a + e[1] * out])
    lo, hi, y1, y0 = -half[0, 0], half[0, 1], top[0].min(), bed[0]
    put = lambda a, y, out, w, h, deep, color, kind=GRANITE, **more: m.add(box(*across(a, y, out), w, h, deep, turn, **{k: more.pop(k) for k in ('taper',) if k in more}), color, kind, more.pop('lit', 'w'), **more)
    put((lo + hi) / 2, y0 - .6, -.5, hi - lo, y1 - y0 + .6, 1.0, '#4a4844', CARVED, light=.12)
    put((lo + hi) / 2, y1 - .1, -.5, hi - lo, .55, 1.0, '#3b3d40', light=.15)
    falls = lo + 4.2, hi - 1.2
    for a in np.arange(*falls, .28):
        gap = abs(a - sum(falls) / 2) < .7
        f = rng.uniform(.25, 1.0) * (.35 if gap else 1)
        for low, high, out in ((y1 - 1.0, y1 - .15, .10), (y0 - .4, y1 - 1.0, .55)):
            put(a, low, out, .25, high - low, .06, '#a9c6cc', PLAIN, lit=None, light=np.array([.8, 1.0, 1.05]) * f * 1.5)
    put(sum(falls) / 2, y1 - 1.12, .3, falls[1] - falls[0], .12, .6, '#3b3d40', light=.2)
    for a in np.linspace(falls[0] + .9, falls[1] - .9, 4):
        put(a, y1 - .5, .1, 1.0, 1.15, .7, '#8f8c85', light=.2)
    a, b = p[-1] - n[-1] * half[-1, 0], p[-1] + n[-1] * half[-1, 1]     # 동쪽 끝의 벽
    m.add(beam((a[0], (top[-1, 0] + bed[-1]) / 2 - .3, a[1]), (b[0], (top[-1, 0] + bed[-1]) / 2 - .3, b[1]), .6, top[-1, 0] - bed[-1] + .5), '#a59d90', CARVED, light=.12)
    steps = 26
    for j in range(steps):
        put(lo + 2.3, y0, .4 + .36 * j, 2.0, (y1 - y0) * (1 - (j + 1) / steps), .37, '#a39e95', GRANITE, light=.12)

    # ── 다리의 옆면과 검은 쇠 난간: 구멍의 둘레를 따라 두른다 ──
    for part in shapely.get_parts(hole):
        c = np.array(shapely.segmentize(part.exterior, 3.0).coords)
        y = terrain(c) + curb
        for a, b, ya, yb in zip(c, c[1:], y, y[1:]):
            length = math.dist(a, b)
            if length < .3:
                continue
            q, r = np.array([a[0], ya, a[1]]), np.array([b[0], yb, b[1]])
            m.add(beam(q - [0, .30, 0], r - [0, .30, 0], .5, .62), '#8f8a82', GRANITE, light=.16)
            if hole.distance(shapely.Point(p[0])) < 1 and math.dist((a + b) / 2, p[0] + e * 4) < 9.5 and abs((((a + b) / 2) - p[0]) @ e) < 1.2:
                continue                                     # 폭포 위에는 난간이 없다
            for h in (.42, .78, 1.12):
                m.add(beam(q + [0, h, 0], r + [0, h, 0], .06, .06), '#23282a', PLAIN, light=.12)
            m.add(box(a[0], ya, a[1], .10, 1.12, .10), '#23282a', PLAIN, light=.12)
    arches(m, p, n, half, bed, hole, terrain, curb)
    for x in STONES:                                         # 물 위의 디딤돌
        i = int(np.argmin(np.abs(p[:, 0] - x)))
        for a in np.arange(3.4 - half[i, 0], half[i, 1] - 3.4, 1.15):
            q = p[i] + n[i] * a
            m.add(box(q[0], bed[i] - .5, q[1], .85, .42, 1.3, math.atan2(-n[i][1], n[i][0]), .94), '#a9a49a', GRANITE, 'w', light=.16)
    for bridge in np.load(WORK / 'stream_bridges.npy'):      # 걸어서 건너는 다리: 가운데가 조금 솟는다
        a, b = bridge[:2], bridge[2:]
        t = np.linspace(0, 1, 9)
        g = a + (b - a) * t[:, None]
        ends = terrain(np.array([a, b])) + curb
        y = ends[0] + (ends[1] - ends[0]) * t + .7 * np.sin(math.pi * t)
        v = (b - a) / math.dist(a, b)
        w = np.array([-v[1], v[0]])
        if abs((a[0] + b[0]) / 2 - OLD_BRIDGE) < 20:
            old_bridge(m, a, b, ends, v, w, float(bed[np.argmin(np.abs(p[:, 0] - a[0]))]))
            continue
        for i in range(8):
            q, r = np.array([g[i, 0], y[i], g[i, 1]]), np.array([g[i + 1, 0], y[i + 1], g[i + 1, 1]])
            m.add(beam(q - [0, .2, 0], r - [0, .2, 0], 3.6, .4), '#a39e95', GRANITE, light=.2)
            for s in (-1, 1):
                o = np.array([w[0], 0, w[1]]) * s * 1.7
                for h in (.6, 1.1):
                    m.add(beam(q + o + [0, h, 0], r + o + [0, h, 0], .07, .07), '#23282a', PLAIN, light=.12)
                m.add(box(*(q + o), .1, 1.1, .1), '#23282a', PLAIN, light=.12)
    return m


def arches(m, p, n, half, bed, hole, terrain, curb):
    """차가 다니는 다리(모전교, 광교)의 옆면: 완만한 무지개꼴 하나를 낸 돌벽과 그 안쪽의 둥근 천장. 길이 물길을 덮은 자리마다 하나씩 둔다."""
    d = np.append(0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1)))
    fine = np.arange(0, d[-1], .25)
    at = lambda v: np.column_stack([np.interp(fine, d, v[:, i]) for i in range(v.shape[1])])
    c, s, h, low = at(p), at(n), at(half), np.interp(fine, d, bed)
    banks = [c + s * k * (h[:, i:i + 1] - .35) for i, k in ((0, -1), (1, 1))]
    inside = [shapely.contains_xy(hole, *b.T) for b in banks]
    turns = [np.flatnonzero(np.diff(v.astype(int))) for v in inside]
    middle = np.flatnonzero(np.diff(shapely.contains_xy(hole, *c.T).astype(int)))
    rims = []
    for i in middle:
        ends = [b[t[np.argmin(np.abs(t - i))] + (0 if inside_[t[np.argmin(np.abs(t - i))]] else 1)] for b, t, inside_ in zip(banks, turns, inside)]
        opens = bool(shapely.contains_xy(hole, *c[i]))       # 물길이 끝나고 다리가 시작되는 쪽
        f = c[min(i + 1, len(c) - 1)] - c[i]
        a, b = ends
        if math.dist(a, b) > 1.8 * h[i].sum():               # 폭포 쪽 끝에는 다리가 없어 짝이 맞지 않는다
            continue
        length, top = math.dist(a, b), float(terrain(np.array([a, b])).min()) + curb
        y0, crown, spring = low[i] - .6, top - 1.0, low[i] + 1.3
        t = np.linspace(math.pi, 0, 25)
        arc = np.column_stack([length / 2 + length * .44 * np.cos(t), spring + (crown - spring) * np.sin(t)])
        world = lambda q, out=0.0: np.stack([a[0] + (b[0] - a[0]) * q[..., 0] / length - f[0] / .25 * out * (1 if opens else -1), q[..., 1], a[1] + (b[1] - a[1]) * q[..., 0] / length - f[1] / .25 * out * (1 if opens else -1)], -1)
        open_ = Polygon([(arc[0, 0], y0), *arc, (arc[-1, 0], y0)])
        toward = np.array([-f[0], 0, -f[1]]) * (1 if opens else -1)

        def put(shape, out, color, kind, light):
            v, k = triangulate(shape)
            tri = world(v[k], out)
            if np.cross(tri[0, 1] - tri[0, 0], tri[0, 2] - tri[0, 0]) @ toward < 0:
                tri = tri[:, ::-1]
            m.add(tri, color, kind, 'w', size=3, light=light)

        wall = shapely.box(0, y0, length, top + .02).difference(open_)
        put(wall, .10, '#a59d90', ASHLAR, .14)
        put(open_.buffer(.55).intersection(shapely.box(0, y0, length, top)).difference(open_), .16, '#bdb6a9', GRANITE, .2)
        put(shapely.box(0, top - .28, length, top + .05), .22, '#bdb6a9', GRANITE, .2)
        rims.append((opens, world(np.vstack([[arc[0, 0], y0], arc, [arc[-1, 0], y0]]))))
    for (o0, r0), (o1, r1) in zip(rims, rims[1:]):
        if o0 and not o1:                                    # 두 옆면 사이의 천장
            tri = np.concatenate([np.stack([r0[:-1], r0[1:], r1[1:]], 1), np.stack([r0[:-1], r1[1:], r1[:-1]], 1)])
            center = (r0.mean(0) + r1.mean(0)) / 2
            back = (np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]) * (center - tri.mean(1))).sum(1) < 0
            tri[back] = tri[back][:, ::-1]
            m.add(tri, '#8a8378', ASHLAR, light=.10)
    print('다리의 옆면', len(rims))


def old_bridge(m, a, b, ends, v, w, bed):
    """광통교: 돌기둥 여러 줄이 긴 돌판을 받치는 평평한 다리. 난간은 연꽃 머리의 기둥과 둥근 돌란대다."""
    length, y = math.dist(a, b), float(ends.mean())
    at = lambda s, o, h: np.array([*(a + v * s + w * o)[[0]], h, (a + v * s + w * o)[1]])
    turn = math.atan2(-v[1], v[0])
    m.add(beam(at(0, 0, y - .2), at(length, 0, y - .2), OLD_WIDE, .42), '#a39d92', SLAB, light=.2)
    for o in np.linspace(-OLD_WIDE / 2 + .5, OLD_WIDE / 2 - .5, 9):
        m.add(beam(at(.4, o, y - .62), at(length - .4, o, y - .62), .55, .45), '#8d867b', GRANITE, 'w', light=.12)
    for s in np.linspace(length * .2, length * .8, 4):       # 두 단으로 쌓은 네모 돌기둥과 그 위의 멍에
        m.add(beam(at(s, -OLD_WIDE / 2 + .2, y - 1.05), at(s, OLD_WIDE / 2 - .2, y - 1.05), .7, .45), '#8d867b', GRANITE, 'w', light=.12)
        for o in np.linspace(-OLD_WIDE / 2 + .8, OLD_WIDE / 2 - .8, 6):
            m.add(box(*at(s, o, bed - .8), .85, 1.7, .85, turn), '#7d766b', GRANITE, 'w', light=.12)
            m.add(box(*at(s, o, bed + .9), .66, y - 1.2 - bed - .9, .66, turn), '#979085', GRANITE, 'w', light=.12)
    for e in (-1, 1):
        o = e * (OLD_WIDE / 2 - .3)
        posts = np.linspace(.3, length - .3, 9)
        for s in posts:
            m.add(box(*at(s, o, y), .34, 1.05, .34, turn), '#b3ada1', GRANITE, light=.22)
            m.add(lathe(*at(s, o, y + 1.05), [(.12, 0), (.2, .12), (.17, .3), (.02, .42)], 8), '#b3ada1', GRANITE, light=.22)
        m.add(beam(at(posts[0], o, y + .82), at(posts[-1], o, y + .82), .2, .18), '#b3ada1', GRANITE, light=.22)
        m.add(beam(at(posts[0], o, y + .2), at(posts[-1], o, y + .2), .26, .36), '#a59e92', GRANITE, light=.2)
        for s, t in zip(posts, posts[1:]):
            m.add(box(*at((s + t) / 2, o, y + .36), .3, .4, .2, turn), '#b3ada1', GRANITE, light=.2)
