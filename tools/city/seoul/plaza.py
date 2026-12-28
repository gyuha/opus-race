"""광화문광장(2022년 재조성)에 놓는 것: 돌 턱을 두른 숲과 정원, 감사의 정원의 돌기둥, 이순신상 앞의 바닥분수, 세종대왕상 앞의 천문 기기, 해치마당, 사헌부 문 터, 터널분수, 역사물길.

자리는 OSM이고, OSM에 없는 터널분수·역사물길·화분의 자리는 사진에서 어림했다. layout()은 street.py가 불러 자리를 정하고 소품과 지면의 빛을 거리 자료에 더한다. build()는 frontage.py가 불러 형상을 만든다.
"""
import math

import numpy as np
import shapely
from shapely import LineString, Point

from kit import BRONZE, CARVED, GLASS, GLOW, GRANITE, LEAF, PLAIN, SLAB, WOOD, beam, box, lathe, outward, rod

SQUARE = shapely.box(-62, -606, 12, -20)
MEADOW = shapely.box(-40, -582, -4, -559)                   # 육조마당의 넓은 네모 잔디: 관목도 나무도 없다
FOUNTAIN = (-4.0, -97.0, 11.0, 18.0)                         # 가운데 x, z, 폭, 길이
GRATITUDE = (-47.5, -380.5, 1.02, 23)                        # 감사의 정원(way 1518476437): 첫 기둥의 x, z, 간격, 수
RELICS = (-46.0, -443, 15.0, 27.0)                           # 사헌부 문 터
TUNNEL = (-59.5, -330.0, 40.0)                               # 터널분수: 가운데 x, 북쪽 끝 z, 길이
WATERWAY = (-31.0, -556.0, -344.0)                           # 역사물길: x, z의 범위(212m)
YEARS = (-33.7, -32.2)                                       # 물길 옆 연표 띠의 x
POTS = ((-10.5, -108), (-13.5, -113), (2.2, -112), (-12.5, -136), (3.2, -140), (-14, -150), (-20, -160), (-24, -165))   # 이순신상 둘레의 둥근 흰 화분
COURT = -5.2                                                 # 해치마당의 바닥
WARM, COOL = '#ffd9a0', '#cfe6ff'
SHRUBS = ('#3a5a24', '#3a5a24', '#3a5a24', '#48602a', '#3a5a24', '#c8a030', '#3a5a24', '#a8487a', '#3a5a24')


def layout(st, course, lawn, taken, planted):
    ground = lambda x, z: st.height((x, z)) + .15
    out = {'spots': [[x, ground(x, z), z] for x, z, *_ in planted if SQUARE.contains(Point(x, z))], 'curbs': [], 'shrubs': [], 'nozzles': []}
    rng = np.random.default_rng(8)
    for part in shapely.get_parts(lawn):
        if not SQUARE.contains(part.centroid) or part.area < 40 or part.contains(MEADOW.centroid):
            continue
        c = np.array(shapely.segmentize(part.exterior, 3.6).coords)
        for a, b in zip(c, c[1:]):
            out['curbs'].append([a[0], ground(*a), a[1], b[0], ground(*b), b[1]])
        inner = part.buffer(-1.0)
        for ring in shapely.get_parts(inner):
            for d in np.arange(0, ring.exterior.length, 1.5):
                q = ring.exterior.interpolate(d)
                if rng.random() < .8:
                    out['shrubs'].append([q.x, ground(q.x, q.y), q.y, float(rng.uniform(.35, 1.0)), int(rng.integers(0, 9))])
        x0, z0, x1, z1 = part.bounds                          # 나무 밑의 낮은 관목과 꽃
        core = part.buffer(-2.4)
        for q in rng.uniform((x0, z0), (x1, z1), (round((x1 - x0) * (z1 - z0) / 7), 2)):
            if shapely.contains_xy(core, *q):
                out['shrubs'].append([q[0], ground(*q), q[1], float(rng.uniform(.3, .8)), int(rng.integers(0, 9))])
    cx, cz, w, l = FOUNTAIN
    for x in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5):
        for z in np.linspace(-l / 2 + 1.4, l / 2 - 1.4, 8):
            q = (cx + x, cz + z)
            out['nozzles'].append([q[0], ground(*q), q[1]])
            st.prop('jet', q, 0.0, up=.15 + .03)
    for z in np.linspace(-l / 2 + 2, l / 2 - 2, 4):
        st.floods.extend([cx, ground(cx, cz) + 1.6, cz + z, 0, 0, 0, 26, 32, 40, 1])
    out['fountain'] = [[x, ground(x, z), z] for x in np.linspace(cx - w / 2, cx + w / 2, 7) for z in np.linspace(cz - l / 2, cz + l / 2, 10)]
    # 밤 8시부터 11시까지 기둥 꼭대기에서 하늘로 쏘는 빛
    x, z, step, count = GRATITUDE
    out['pillars'] = [[x, ground(x, z + i * step), z + i * step] for i in range(count)]
    for q in out['pillars'][::2]:
        st.prop('skybeam', (q[0], q[2]), 0.0, up=.15 + 6.25)
    for i in (3, 11, 19):
        st.floods.extend([x + 3.5, ground(x, z) + 1.2, z + i * step, 0, 0, 0, 22, 19, 15, 1])
    out['court'] = [[float(v), ground(-8, v)] for v in np.linspace(-237, -161, 20)]
    out['relics'] = ground(*RELICS[:2])
    out['tunnel'] = [[TUNNEL[0], ground(TUNNEL[0], v), float(v)] for v in np.linspace(TUNNEL[1], TUNNEL[1] + TUNNEL[2], 39)]
    out['way'] = [[WATERWAY[0], ground(WATERWAY[0], v), float(v)] for v in np.arange(*WATERWAY[1:], 5) + 2.5 if not any(abs(v - a) < b for a, b in ((-443, 2),))]
    # 물길 옆 바닥에 이어진 연표 띠. 짙은 판석과 금빛 줄눈이고 연도는 street.py가 쓴다. 잔디에 걸리는 자리는 뺀다
    out['years'] = [[float(z), *(ground(x, z + e) for x in YEARS for e in (0, 1))] for z in np.arange(*WATERWAY[1:], 1.) if not lawn.intersects(shapely.box(YEARS[0], z, YEARS[1], z + 1).buffer(.3))]
    out['pots'] = [[a, ground(a, b), b] for a, b in POTS]
    out['tools'] = {k: [a, ground(a, b), b] for k, (a, b) in {'sphere': (-7.6, -309.9), 'gauge': (-7.7, -313.8), 'dial': (-7.8, -318.0)}.items()}
    # 곧은 기둥형 가로등: 광장의 산책로와 동쪽 가장자리
    out['poles'] = [[x, ground(x, z), float(z)] for x, zs in ((-33.8, np.arange(-560, -90, 28)), (-66, np.arange(-420, -240, 30))) for z in zs]
    out['benches'] = [[x, ground(x, z), z] for x, z in ((-36.5, -300), (-36.5, -292), (-36.5, -284), (-36.5, -276))]
    out['entry'] = [-8.0, ground(-8, -348), -347.6]
    out['posts'] = [[a, ground(a, b), b] for a in (-14.6, -1.4) for b in (-346.0, -349.5, -353.0)]
    return out


def planters(st, course, lawn):
    """건물 앞뜰의 화단마다 코스의 자리 s, 테두리 턱의 선, 관목의 자리."""
    rng, out = np.random.default_rng(31), []
    for part in shapely.get_parts(lawn):
        if part.area > 22 or part.distance(course.strip) > 95 or SQUARE.contains(part.centroid):
            continue
        q = np.array(part.centroid.coords[0])
        c = np.array(part.simplify(.1).exterior.coords)
        line = LineString(np.array([(c[0] + c[3]) / 2, (c[1] + c[2]) / 2])) if len(c) == 5 else part.simplify(2).exterior
        out.append({'s': float(course.s[np.argmin(np.linalg.norm(course.p - q, axis=1))]), 'curb': [[x, st.height((x, z)) + .15, z] for x, z in c],
                    'shrubs': [[p.x, st.height((p.x, p.y)) + .15, p.y, float(rng.uniform(.4, .95)), int(rng.integers(0, 9))] for p in (line.interpolate(d) for d in np.arange(.8, line.length, 1.35)) if part.contains(p.buffer(.3))]})
    return out


def bush(x, y, z, r, high, color, add, turn=0.0):
    """둥글게 다듬은 관목 한 덩이."""
    a = np.arange(7) * 2 * math.pi / 7 + turn
    ring = lambda k, h: np.stack([x + r * k * np.cos(a), np.full(7, y + high * h), z + r * k * np.sin(a)], -1)
    rows = [ring(.82, 0), ring(1.0, .45), ring(.62, .88)]
    tri = [t for p, q in zip(rows, rows[1:]) for i in range(7) for j in [(i + 1) % 7] for t in ((p[i], q[i], q[j]), (p[i], q[j], p[j]))]
    tri += [(rows[2][i], (x, y + high, z), rows[2][(i + 1) % 7]) for i in range(7)]
    add(outward(np.array(tri)), color, LEAF, light=.05)


def planter(add, one):
    a, b, c = np.array(one['curb'])[:3]                       # 돌 상자 하나와 그 위의 흙과 풀
    long, wide = np.linalg.norm(b - a), np.linalg.norm(c - b)
    x, y, z = (a + c) / 2
    turn = math.atan2(-(b - a)[2], (b - a)[0])
    add(box(x, y - .1, z, long + .3, .42, wide + .3, turn), '#a9a7a1', GRANITE, light=.16)
    add(box(x, y + .3, z, long - .1, .05, wide - .1, turn), '#33481f', LEAF, light=.06)
    for x, y, z, high, k in one['shrubs']:
        bush(x, y + .28, z, .66, high * .8, SHRUBS[k], add, k)


def disc(x, y, z, r, sides=10):
    a = np.linspace(0, 2 * math.pi, sides + 1)
    ring = np.stack([x + r * np.sin(a), np.full(sides + 1, y), z + r * np.cos(a)], -1)
    return np.stack([np.repeat([[x, y, z]], sides, 0), ring[:-1], ring[1:]], 1)


def hoop(at, r, thick, turn, sides=20):
    """turn(가로로 돈 각, 기운 각)만큼 돌린 고리."""
    a = np.linspace(0, 2 * math.pi, sides + 1)
    p = np.stack([r * np.cos(a), r * np.sin(a), 0 * a], -1)
    c, s, e, f = math.cos(turn[0]), math.sin(turn[0]), math.cos(turn[1]), math.sin(turn[1])
    p = np.stack([p[:, 0], p[:, 1] * e, p[:, 1] * f], -1)
    p = np.stack([p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c], -1) + at
    return [rod(u, v, thick, sides=5) for u, v in zip(p, p[1:])]


def pillar():
    """감사의 정원의 돌기둥: 길게 누운 받침에서 휘어 오르며 가늘어진다. 받침은 +X로 뻗는다."""
    t = np.linspace(0, 1, 9)
    # 바깥(서쪽) 선은 곧게 서고, 안쪽 선은 받침의 윗면에서 기둥으로 휜다
    inner = [(6.0, .42), (3.4, .52), (2.2, .72), (1.45, 1.15), (1.02, 1.9), (.80, 3.0), (.66, 4.2), (.56, 5.2), (.48, 6.25)]
    outer = [(6.0, 0.0), (3.4, 0.0), (1.0, 0.0), (0.0, 0.0), (0.02, 1.2), (.06, 2.6), (.10, 4.0), (.13, 5.2), (.16, 6.25)]
    tri = []
    quad = lambda a, b, c, d: tri.extend([[a, b, c], [a, c, d]])
    for (a, b), (c, d), k, l in zip(zip(inner, inner[1:]), zip(outer, outer[1:]), t, t[1:]):
        w, v = .19 - .07 * k, .19 - .07 * l
        p = lambda q, z: (q[0], q[1], z)
        quad(p(c, w), p(a, w), p(b, v), p(d, v))
        quad(p(a, -w), p(c, -w), p(d, -v), p(b, -v))
        quad(p(a, w), p(a, -w), p(b, -v), p(b, v))
        if d[1] > 0 or c[1] > 0:
            quad(p(c, -w), p(c, w), p(d, v), p(d, -v))
    quad((6.0, 0, .19), (6.0, 0, -.19), (6.0, .42, -.19), (6.0, .42, .19))
    quad((.48, 6.25, .12), (.48, 6.25, -.12), (.16, 6.25, -.12), (.16, 6.25, .12))
    return np.array(tri, float)


def build(model, out):
    """model(z)는 그 자리의 덩어리."""
    def at(x, y, z, light=.10):
        def add(shape, color, kind=PLAIN, light=light, **more):
            tri, n = shape if isinstance(shape, tuple) else (np.asarray(shape), None)
            model(z).add((tri + [x, y, z], n) if n is not None else tri + [x, y, z], color, kind, light=light, **more)
        return add

    for x, y, z, x1, y1, z1 in out['curbs']:                  # 걸터앉는 높이의 화강석 턱. 밑에서 간접등이 샌다
        a, b = np.array([x, y, z]), np.array([x1, y1, z1])
        e = (b - a) / np.linalg.norm(b - a) * .15
        model(z).add(beam(a - e + [0, .17, 0], b + e + [0, .17, 0], .42, .52), '#a3a29d', GRANITE, light=.16)
        model(z).add(beam(a - e + [0, .04, 0], b + e + [0, .05, 0], .46, .06), '#c9a878', GLOW)
    for x, y, z, high, k in out['shrubs']:
        at(x, y, z, .05)(box(0, 0, 0, 1.3, high, 1.2, k * .7, taper=.7), SHRUBS[k], LEAF)
    for x, y, z in out['spots']:
        add = at(x, y, z, .06)
        add(box(.75, .05, .35, .26, .20, .26), '#24282b')
        add(disc(.75, .262, .35, .09, 8), WARM, GLOW)
    g = np.array(out['fountain']).reshape(7, 10, 3) + [0, .015, 0]
    q = lambda a, b: np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:]], 2).reshape(-1, 3, 3) if b else np.stack([a[:-1, :-1], a[1:, 1:], a[1:, :-1]], 2).reshape(-1, 3, 3)
    model(g[0, 0, 2]).add(np.concatenate([q(g, True), q(g, False)]), '#5b5e61', GRANITE, light=.08)
    for x, y, z in out['nozzles']:
        model(z).add(disc(x, y + .024, z, .20, 12), '#8f9498', PLAIN, light=.3)
        model(z).add(disc(x, y + .030, z, .13), COOL, GLOW)

    # ── 감사의 정원 ──
    one = pillar()
    for x, y, z in out['pillars']:
        add = at(x, y, z)
        glow = .10 + .55 * np.exp(-one[..., 1:2] / 1.6) * [1, .93, .82]
        add(one, '#4a4b4e', GRANITE, light=glow)
        add(box(.32, 6.25, 0, .16, .03, .16), '#e6f2ff', GLOW, light=0)
        add(box(3.2, .47, .0, 2.4, .012, .05), WARM, GLOW, light=0)

    # ── 해치마당: 남쪽으로 내려가는 바닥, 서쪽의 계단 자리, 돌벽과 난간 ──
    court = np.array(out['court'])
    zs, tops = court[:, 0], court[:, 1]
    floor = tops + np.interp(zs, [-233, -176], [0, COURT])
    strip = lambda x0, x1, y0, y1: np.array([t for i in range(len(zs) - 1) for a, b, c, d in [((x0, y0[i], zs[i]), (x0, y0[i + 1], zs[i + 1]), (x1, y1[i + 1], zs[i + 1]), (x1, y1[i], zs[i]))] for t in ((a, b, c), (a, c, d))], float)
    begin = int(np.argmax(tops - floor > .35))                # 얕은 곳에서는 단이 바닥과 겹쳐 깜박이므로 여기서부터 단을 놓는다
    whole = lambda tri, color, kind, light: [model(z).add(tri[m], color, kind, light=light) for z in np.unique(np.round(zs[:-1] // 40) * 40 + 20) for m in [np.abs(tri[:, :, 2].mean(1) - z) <= 20.0001] if m.any()]
    whole(strip(-18, 1.2, floor, floor), '#8f8d88', SLAB, .35)
    for k in range(9):                                        # 계단 자리: 서쪽 벽에서 안으로 낮아진다
        y = floor + (tops - floor) * (1 - k / 9)
        x0 = -18 + k * .72
        whole(strip(x0, x0 + .72, y, y)[begin * 2:], '#9a7a52' if k % 2 else '#a5a29c', WOOD if k % 2 else GRANITE, .4)
        at(x0 + .36, floor[begin], zs[begin], .4)(box(0, 0, 0, .72, y[begin] - floor[begin], .05), '#8c8982', GRANITE)
        whole(strip(x0 + .72, x0 + .72, floor + (tops - floor) * (1 - (k + 1) / 9), y)[begin * 2:, ::-1], '#8c8982', GRANITE, .55)
    whole(strip(1.2, 1.2, floor - .1, tops + .02), '#a19e97', CARVED, .5)
    whole(strip(-18, -18, tops + .02, floor - .1), '#a19e97', CARVED, .5)
    y, low = tops[-1], floor[-1]                              # 지하로 드는 문
    add = at(-8.4, low, zs[-1], .5)
    add(np.array([[(9.6, 0, 0), (-9.6, 0, 0), (-9.6, y - low, 0)], [(9.6, 0, 0), (-9.6, y - low, 0), (9.6, y - low, 0)]], float), '#a19e97', CARVED)
    add(box(0, 0, -.1, 9, 3.0, .12), '#ffe2b4', GLASS, light=.9)
    add(box(0, 3.0, -.9, 11, .35, 2.0), '#3c4043')
    for i in range(len(zs) - 1):                              # 난간: 돌 턱 위의 유리와 손잡이
        for x in (-18.1, 1.3):
            a, b = (x, tops[i], zs[i]), (x, tops[i + 1], zs[i + 1])
            up = lambda p, h: (p[0], p[1] + h, p[2])
            m = model(zs[i])
            m.add(beam(up(a, .12), up(b, .12), .3, .3), '#a3a29d', GRANITE, light=.12)
            m.add(beam(up(a, 1.05), up(b, 1.05), .06, .05), '#8f959a', PLAIN, light=.2)
            m.add(box(a[0], a[1], a[2], .05, 1.05, .05), '#8f959a', PLAIN, light=.2)
    for x in np.arange(-18, 1.3, 2.4):
        at(x, tops[-1], zs[-1])(box(0, 0, 0, .05, 1.05, .05), '#8f959a')
    at(-8.4, tops[-1], zs[-1])(box(0, 1.03, 0, 19.4, .05, .06), '#8f959a', light=.2)

    # ── 사헌부 문 터: 유리를 얹어 조금 기운 넓은 지붕과 짙은 기둥, 그 아래 드러난 유구 ──
    x, z, w, l = RELICS
    add = at(x, out['relics'], z, .2)
    steel = '#33383b'
    add(box(0, .0, 0, w - 2, .03, l - 3), '#6b5a44', PLAIN, light=.45)
    for s in (-1, 1):
        add(box(s * (w / 2 - 1), 0, 0, .4, .55, l - 2), '#a3a29d', GRANITE)
        add(box(0, 0, s * (l / 2 - 1.5), w - 2, .55, .4), '#a3a29d', GRANITE)
        add(box(s * (w / 2 - 1), .55, 0, .04, .75, l - 2.2), '#6d8a92', PLAIN, light=.12)
        for b in np.linspace(-l / 2 + 2, l / 2 - 2, 5):
            add(beam((s * (w / 2 - 2), 0, b), (s * (w / 2 - 2), 4.3 + s * .55, b), .42, .42), steel, PLAIN, light=.16)
    slope = lambda a, b, h=0.0: (a, 4.55 + a * .085 + h, b)     # 동쪽이 들린 지붕
    W, L = w / 2 + .6, l / 2 + .6
    q = lambda h: np.array([[slope(-W, -L, h), slope(-W, L, h), slope(W, L, h)], [slope(-W, -L, h), slope(W, L, h), slope(W, -L, h)]], float)
    add(q(.30), '#5d7a76', PLAIN, light=.22)
    add(q(.0)[:, ::-1], '#8d9a98', PLAIN, light=.5)
    for s in (-1, 1):
        add(beam(slope(-W, s * L, .1), slope(W, s * L, .1), .22, .62), steel, PLAIN, light=.2)
        add(beam(slope(s * W, -L, .1), slope(s * W, L, .1), .22, .62), steel, PLAIN, light=.2)
    for a in np.linspace(-W, W, 9)[1:-1]:                      # 유리판의 이음
        add(beam(slope(a, -L, .33), slope(a, L, .33), .07, .06), '#aeb8b8', PLAIN, light=.25)
    for b in np.linspace(-L, L, 15)[1:-1]:
        add(beam(slope(-W, b, .33), slope(W, b, .33), .07, .06), '#aeb8b8', PLAIN, light=.25)
    for b in (-8, 0, 8):
        add(beam(slope(-W + 1, b, -.06), slope(W - 1, b, -.06), .12, .05), WARM, GLOW, light=0)
    rng = np.random.default_rng(3)
    for row in (-4.4, -1.5, 1.5, 4.4):
        for b in np.arange(-l / 2 + 3, l / 2 - 2.5, 1.2):
            if rng.random() < .8:
                add(box(row + rng.uniform(-.2, .2), .02, b, rng.uniform(.6, 1.1), rng.uniform(.18, .42), rng.uniform(.6, 1.0), rng.uniform(-.2, .2), taper=.85), '#9b9184', GRANITE, light=.6)

    # ── 터널분수: 낮은 노즐에서 마주 넘는 물줄기 ──
    arc = np.linspace(0, math.pi, 9)
    curve = np.stack([np.cos(arc) * 1.7, np.sin(arc) * 2.7, 0 * arc], -1)
    for x, y, z in out['tunnel']:
        add = at(x, y, z)
        for a, b in zip(curve, curve[1:]):
            add(beam(a, b, .05, .05), '#a9cbe0', PLAIN, light=np.array([1.5, 2.0, 2.6]))
        for s in (-1, 1):
            add(box(s * 1.7, 0, 0, .24, .05, .24), COOL, GLOW, light=0)
    fall = lambda z: float(np.interp(z, [w[2] for w in out['way']], [w[1] for w in out['way']]))
    for x, y, z in out['way']:                                # 역사물길: 화강석 사이로 흐르는 얕은 물과 양옆의 줄조명
        add = at(x, y, z, .2)
        for k in range(5):                                    # 1m마다 밝기가 조금 다른 짙은 판돌과 금빛 줄눈
            lift = fall(z + k - 2) - y
            add(box(0, lift - .1, k - 2, .96, .17, .985), ('#1d2b34', '#17242c', '#22323b')[int(z + k) % 3], PLAIN, light=.45)
            add(box(0, lift + .062, k - 1.5, .96, .012, .022), '#b08d50', PLAIN, light=.4)
        for s in (-1, 1):
            add(box(s * .66, 0, 0, .36, .28, 5), '#c6c3bb', GRANITE)
            add(box(s * .475, 0, 0, .02, .26, 5), '#5a6064', GRANITE, light=.3)
        for k in (-1.25, 1.25):
            add(box(.46, .15, k, .02, .07, .07), WARM, GLOW, light=0)
    for z, a0, a1, b0, b1 in out['years']:
        add = at(YEARS[0], 0, z, .3)
        flat = lambda x0, x1, z0, z1, up: (lambda y: np.array([[(x0, y(x0, z0), z0), (x1, y(x1, z1), z1), (x1, y(x1, z0), z0)], [(x0, y(x0, z0), z0), (x0, y(x0, z1), z1), (x1, y(x1, z1), z1)]]))(
            lambda x, t: up + (a0 * (1 - t) + a1 * t) * (1 - x / 1.5) + (b0 * (1 - t) + b1 * t) * x / 1.5)
        add(flat(0, 1.5, 0, 1, .02), ('#4b4e50', '#424547', '#54575a')[int(z) % 3], SLAB)
        for g in ((0, 1.5, 0, .025), (0, .025, 0, 1), (1.475, 1.5, 0, 1)):
            add(flat(*g, .024), '#b08d50', PLAIN)
    for x, y, z in out['poles']:                              # 곧은 기둥형 가로등: 짙은 네모 기둥의 윗부분이 통째로 빛난다
        add = at(x, y, z)
        add(box(0, 0, 0, .34, .12, .34), '#54585b')
        add(box(0, .1, 0, .16, 4.2, .16), '#54585b', PLAIN, light=.14)
        add(box(0, 4.3, 0, .15, 1.0, .15), WARM, GLOW, light=0)
        add(box(0, 5.3, 0, .22, .08, .22), '#54585b')
    for x, y, z in out['benches']:                            # 문화쉼터의 넓은 벤치
        add = at(x, y, z, .2)
        add(box(0, 0, 0, 2.2, .32, 5.4), '#b5b2aa', GRANITE)
        add(box(0, .32, 0, 2.3, .10, 5.5), '#8a6844', WOOD, light=.3)
    # ── 이순신상 앞의 북 두 개, 분수 양쪽의 승전비 ──
    hx, hz = -4.0, -124.0
    hy = out['pots'][0][1]
    for s in (-1, 1):
        add = at(hx + s * 2.5, hy, hz + 4.6, .3)
        add(box(0, 0, 0, .9, .5, .9), '#8f8d86', GRANITE)
        for e in (-1, 1):
            add(box(e * .5, .4, 0, .1, .8, .16), '#4d3d28', BRONZE)
        add(lathe(0, 0, 0, [(.02, -.5), (.44, -.5), (.56, -.2), (.58, 0), (.56, .2), (.44, .5), (.02, .5)], 14)[0][..., [1, 0, 2]] * [1, 1, 1] + [0, 1.05, 0], '#5d4a30', BRONZE, flip=True)
    for s in (-1, 1):
        for k in range(6):
            q = (FOUNTAIN[0] + s * (FOUNTAIN[2] / 2 + 1.5), FOUNTAIN[1] - FOUNTAIN[3] / 2 + 1.8 + k * 2.9)
            add = at(q[0], hy, q[1], .22)
            add(box(0, 0, 0, .5, .12, 1.7), '#c9c6be', GRANITE)
            add(box(0, .12, 0, .5, .42, 1.45, taper=.8), '#dedbd2', GRANITE, light=.4)
    for x, y, z in out['pots']:                               # 둥근 콘크리트 화분: 굽, 배, 두 줄 홈, 두툼한 테두리와 흙, 낮은 풀
        at(x, y, z, .16)(lathe(0, 0, 0, [(.46, 0), (.48, .05), (.60, .09), (.74, .30), (.775, .34), (.745, .36), (.785, .42), (.755, .44), (.79, .56), (.84, .58), (.84, .68), (.74, .69), (.72, .60), (.01, .60)], 20), '#a19e96', GRANITE)
        at(x, y, z)(disc(0, .61, 0, .72, 14), '#2e2a20', GRANITE)
        for k in range(7):
            a = k * 2 * math.pi / 7 + x
            at(x, y, z, .05)(box(.46 * math.cos(a), .58, .46 * math.sin(a), .34, .18 + .07 * (k % 3), .34, a, taper=.55), SHRUBS[(k * 2 + int(-z)) % 9], LEAF)

    # ── 세종대왕상 받침 뒤에 붙은 지하 전시관 입구 ──
    x, y, z = out['entry']
    add = at(x, y, z, .16)
    for s in (-1, 1):
        add(box(s * 4.9, 0, .6, 4.6, 3.8, 3.4), '#cbc9c2', SLAB, light=.3)
        add(box(s * 2.45, 0, -1.2, .22, 2.8, .25), '#2c3033')
    add(box(0, 3.65, -.1, 14.6, .55, 4.6), '#d2d0c9', SLAB, light=.34)
    add(box(0, 2.95, .4, 5.2, .75, .5), '#cbc9c2', SLAB, light=.3)
    add(box(0, 0, .3, 5.0, 2.75, .1), '#3a3a34', GLASS, light=.55)
    for v in (-1.2, 0, 1.2):
        add(box(v, 0, .2, .07, 2.75, .08), '#2c3033')
    add(box(0, 0, -2.6, 5.4, .015, 2.6), '#4c4f50', GRANITE)

    # ── 세종대왕상 앞의 천문 기기와 뒤의 기둥 ──
    bronze = '#5c4a30'
    x, y, z = out['tools']['sphere']
    add = at(x, y, z, .35)
    add(box(0, 0, 0, 2.0, .45, 2.0), '#a3a29d', GRANITE)
    add(box(0, .45, 0, 1.5, .25, 1.5), '#8f8e88', GRANITE)
    for a in range(4):
        add(rod((.6 * math.cos(a * math.pi / 2 + .8), .7, .6 * math.sin(a * math.pi / 2 + .8)), (.78 * math.cos(a * math.pi / 2 + .8), 1.65, .78 * math.sin(a * math.pi / 2 + .8)), .05, sides=6), bronze, BRONZE)
    for r, turn in ((.85, (0, math.pi / 2)), (.85, (0, 0)), (.80, (math.pi / 2, 0)), (.76, (.6, .9)), (.70, (2.1, .7))):
        for piece in hoop((0, 1.65, 0), r, .035, turn):
            add(piece, bronze, BRONZE)
    add(lathe(0, 1.55, 0, [(.02, 0), (.12, .06), (.12, .14), (.02, .2)], 8), bronze, BRONZE)
    x, y, z = out['tools']['gauge']
    add = at(x, y, z, .35)
    add(box(0, 0, 0, 1.2, .3, 1.2), '#a3a29d', GRANITE)
    add(box(0, .3, 0, .75, .9, .75), '#b0aea8', GRANITE)
    add(lathe(0, 1.2, 0, [(.2, 0), (.2, .62), (.17, .62), (.17, .1), (.01, .1)], 14), bronze, BRONZE)
    x, y, z = out['tools']['dial']
    add = at(x, y, z, .35)
    add(box(0, 0, 0, 1.7, .35, 1.7), '#a3a29d', GRANITE)
    add(lathe(0, .35, 0, [(.45, 0), (.32, .15), (.32, .45), (.5, .55)], 14), '#b0aea8', GRANITE)
    add(lathe(0, .9, 0, [(.1, 0), (.5, .12), (.72, .4), (.72, .46), (.64, .46), (.45, .2), (.01, .12)], 18), bronze, BRONZE)
    for a in np.arange(4) * math.pi / 2 + .8:
        add(rod((.7 * math.cos(a), .35, .7 * math.sin(a)), (.62 * math.cos(a), 1.3, .62 * math.sin(a)), .05, sides=6), bronze, BRONZE)
    for x, y, z in out['posts']:                              # 청동 띠를 두른 돌기둥
        add = at(x, y, z, .4)
        add(rod((0, 0, 0), (0, 3.9, 0), .42, sides=14), '#b9b7b1', GRANITE)
        add(rod((0, 2.5, 0), (0, 3.3, 0), .44, sides=14), '#8a5a34', BRONZE)
