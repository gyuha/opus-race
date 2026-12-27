"""동상의 돌 받침과 청동 부조판, 한글 이름. 게임과 같은 치수(m)이고 앞은 -Y다. 부조는 높이장에서 바로 노멀과 AO를 뽑아 1K 한 장에 담는다."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from bake import BRONZE, blur, paint, save
from carve import cloud, grid, polyline, ridge, smooth_path
from figure import WORK, clear, lettering, mesh

ATLAS, PANEL = 1024, 496                                    # 부조 두 장(1024×496)과 남는 띠(민무늬 청동)
RELIEF = .11                                                # 부조의 깊이(m)
WIDE, TALL = 3.4, 3.4 * PANEL / ATLAS


def molding(name, profile, w, d):
    """단면 (안으로 들인 거리, 높이)를 네모 둘레로 두른 돌. w, d는 들임이 0일 때의 폭과 깊이."""
    rows = np.array([[(sx * (w / 2 - i), sy * (d / 2 - i), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for i, z in profile])
    return grid(name, rows, wrap=True, close=True)


def slab_box(lo, hi, c, top=None):
    """모서리를 깎은 돌판 하나. lo, hi는 (x, z)의 범위를 y=0 평면에 놓은 것. c는 깎는 폭."""
    (x0, z0), (x1, z1) = lo, hi
    return [(x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1), (x0 + c, -c, z0 + c), (x1 - c, -c, z0 + c), (x1 - c, -c, z1 - c), (x0 + c, -c, z1 - c)]


FACES = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def ashlar(name, z0, z1, size0, size1, rows, across, c=.040, gap=.034):
    """돌판을 줄눈을 두고 붙인 네 면. size0, size1은 아래와 위의 (폭, 깊이). across는 줄마다 (앞뒤, 옆)의 돌 수."""
    v, f, tone = [], [], []
    rng = np.random.default_rng(3)
    edges = z0 + (z1 - z0) * np.concatenate([[0], np.cumsum(rows)]) / sum(rows)
    for r, (a, b) in enumerate(zip(edges[:-1], edges[1:])):
        for side in range(4):
            count = across[r % len(across)][side % 2]
            for k in range(count):
                q = np.array(slab_box((-1 + 2 * k / count, a + gap / 2), (-1 + 2 * (k + 1) / count, b - gap / 2), 0))
                t = (q[:, 2] - z0) / (z1 - z0)
                size = np.array(size0) + (np.array(size1) - size0) * t[:, None]
                half, deep = size[:, side % 2] / 2, size[:, 1 - side % 2] / 2
                inset = np.array([0] * 4 + [c] * 4)
                first, last = k == 0, k == count - 1
                x = q[:, 0] * half
                left = np.array([1, 0, 0, 1] * 2)
                x += np.where(left == 1, 1, -1) * (np.where(left == 1, 0 if first else gap / 2, 0 if last else gap / 2) + inset)
                z = q[:, 2] + np.array([1, 1, -1, -1] * 2) * inset
                y = -(deep - c + inset)
                # 모서리의 돌은 옆면의 돌과 맞닿는다
                corner = np.where(((left == 1) & first) | ((left == 0) & last), 1, 0) * (1 - np.array([0] * 4 + [1] * 4)) * c
                x -= np.where(left == 1, -1, 1) * corner
                ang = side * math.pi / 2
                p = np.stack([x * math.cos(ang) - y * math.sin(ang), x * math.sin(ang) + y * math.cos(ang), z], -1)
                f += [tuple(i + len(v) for i in q_) for q_ in FACES]
                v += p.tolist()
                tone += [rng.uniform(.80, 1.10)] * 8
    o = mesh(name, np.array(v), f)
    o.data.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', np.array(tone, np.float32))
    return o


def core(name, z0, z1, size0, size1, by=.045):
    """줄눈 뒤로 보이는 어두운 속."""
    rows = np.array([[(sx * (s[0] / 2 - by), sy * (s[1] / 2 - by), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for s, z in ((size0, z0), (size1, z1))])
    return grid(name, rows, wrap=True, close=True)


def waves(u, v, top, seed=0):
    """이랑마다 말린 물마루."""
    h = np.zeros(u.shape)
    for r in range(5):
        y = top - r * .115
        crest = y + .030 * np.sin(u * 9 + r * 2.1 + seed) + .016 * np.sin(u * 23 + r)
        inside = np.clip((crest - v) / .02, 0, 1)
        lines = .06 * np.abs(np.sin((crest - v) * 60 + np.sin(u * 14 + r) * .8))
        h = np.where(inside > 0, inside * (.20 + r * .055 + lines + .16 * np.exp(-((crest - v) / .022) ** 2)), h)
    return h


def within(u, v, pts, soft=.02):
    """다각형 안이면 1, 가장자리에서 soft만큼 둥글어진다. 볼록하지 않아도 된다."""
    p = np.array(pts, float)
    inside = np.zeros(u.shape, bool)
    d = np.full(u.shape, 9.)
    for a, b in zip(p, np.roll(p, -1, 0)):
        with np.errstate(divide='ignore', invalid='ignore'):
            inside ^= ((a[1] > v) != (b[1] > v)) & (u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0])
        e = b - a
        t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / max(e @ e, 1e-9), 0, 1)
        d = np.minimum(d, np.hypot(u - a[0] - e[0] * t, v - a[1] - e[1] * t))
    return np.where(inside, np.sqrt(np.clip(1 - (1 - np.clip(d / soft, 0, 1)) ** 2, 0, 1)), 0)


def turtle_ship(u, v):
    """거북선: 용머리 뱃머리(왼쪽), 쇠못 박은 등딱지, 노와 포문, 물결. u는 -2~2, v는 -1~1."""
    h = np.maximum(waves(u, v, -.42), 0)
    for x, y, r, t in ((-1.55, .62, .15, 1), (-1.25, .72, .11, -1), (1.45, .55, .16, -1), (1.72, .68, .11, 1), (.95, .80, .09, 1)):
        h = np.maximum(h, .28 * cloud(u, v, x, y, r, t))
    # 돛대 둘과 돛
    for x, w, top in ((-.38, .30, .86), (.48, .34, .92)):
        sail = within(u, v, [(x - w, .26), (x + w, .30), (x + w * .92, top - .02), (x - w * .86, top - .06)], .03)
        batten = .10 * (np.abs(((v - .26) / .105) % 1 - .5) > .40)
        belly = .10 * np.cos(np.clip((u - x) / w, -1, 1) * 1.5)
        h = np.where(sail > 0, np.maximum(h, sail * (.30 + batten + belly)), h)
        h = np.maximum(h, .52 * ridge(u - x, .022) * (v > .1) * (v < top + .05))
    # 등딱지
    dome = [(-1.02 + 2.14 * t, .02 + .36 * math.sin(math.pi * min(1, t * .96 + .02)) ** .62) for t in np.linspace(0, 1, 40)] + [(1.12, -.02), (-1.02, -.02)]
    shell_ = within(u, v, dome, .16)
    row = np.floor((v + .02) / .072)
    a, b = (((u / .125 + .5 * (row % 2)) % 1) - .5) * .125, (((v + .02) / .072) % 1 - .5) * .072
    plate = .07 * np.clip(np.minimum(.0625 - np.abs(a), .036 - np.abs(b)) / .010, 0, 1)
    spike = .20 * np.clip(1 - np.hypot(a, b) / .020, 0, 1)
    h = np.where(shell_ > 0, np.maximum(h * 0, .40 + .30 * shell_ + (plate + spike)), h)
    # 방패판과 포문
    wall = within(u, v, [(-1.10, .0), (1.18, .0), (1.14, -.17), (-1.04, -.17)], .012)
    port = np.hypot(((u / .235) % 1 - .5) * .235, v + .085)
    seam = .08 * (np.abs((u / .235) % 1 - .5) > .455)
    face = .58 + seam * 1 + .16 * ridge(port - .050, .014)
    face = np.where(port < .036, .30, face)
    h = np.where(wall > 0, wall * face, h)
    h = np.maximum(h, .74 * ridge(v - .0, .018) * (np.abs(u - .04) < 1.16))
    h = np.maximum(h, .74 * ridge(v + .17, .016) * (np.abs(u - .04) < 1.13))
    # 선체: 널빤지
    hull = within(u, v, [(-1.04, -.18), (1.13, -.18), (1.02, -.36), (.86, -.52), (-.80, -.52), (-.98, -.34)], .03)
    planks = .06 * np.clip(np.abs(((v + .5) / .075) % 1 - .5) * -12 + 5.6, 0, 1)
    sea = waves(u, v, -.42)
    h = np.where((hull > 0) & (v > -.46 + .03 * np.sin(u * 9)), hull * (.46 + planks), h)
    h = np.maximum(h, np.where(v < -.40, sea, 0))
    # 노
    for k in range(9):
        x = -.86 + k * .215
        d, s, _ = polyline(u, v, np.array([[x, -.19], [x + .10, -.62]]), .1)
        h = np.maximum(h, .80 * ridge(d, np.where(s > .62, .026, .012)))
    # 용머리: 목, 주둥이, 뿔, 갈기, 연기
    for pts, w0, w1, top in (([(-1.00, -.02), (-1.16, .06), (-1.24, .22), (-1.32, .30)], .105, .085, .82), ([(-1.30, .31), (-1.42, .30), (-1.56, .27)], .085, .050, .88), ([(-1.32, .22), (-1.42, .19), (-1.52, .17)], .042, .024, .78), ([(-1.27, .37), (-1.20, .47), (-1.08, .50)], .026, .006, .85), ([(-1.33, .38), (-1.30, .50), (-1.20, .58)], .022, .006, .85)):
        d, s, _ = polyline(u, v, smooth_path([list(p) for p in pts], 24), .1)
        h = np.maximum(h, top * ridge(d, w0 + (w1 - w0) * s))
    r = np.hypot(u + 1.36, v - .335)
    h = np.where(r < .030, .55 + .45 * ridge(r, .020), h)
    for k in range(6):
        d, s, _ = polyline(u, v, smooth_path([[-1.20 + k * .022, .34 - k * .062], [-1.10 + k * .02, .36 - k * .06], [-1.03 + k * .02, .31 - k * .055]], 10), .1)
        h = np.maximum(h, .66 * ridge(d, .020 * (1.1 - s)))
    for x, y, r, t in ((-1.70, .20, .10, 1), (-1.82, .34, .08, -1)):
        h = np.maximum(h, .40 * cloud(u, v, x, y, r, t))
    return h


def small_ship(u, v, x, y, s):
    """판옥선: 넓은 상갑판과 누각, 깃발."""
    a, b = (u - x) / s, (v - y) / s
    h = np.zeros(u.shape)
    for pts, top, soft in (([(-.95, .0), (.95, .0), (.72, -.34), (-.72, -.34)], .50, .06), ([(-1.0, .20), (1.0, .20), (.96, .0), (-.96, .0)], .62, .03), ([(-.30, .52), (.30, .52), (.30, .20), (-.30, .20)], .56, .04), ([(-.46, .52), (.46, .52), (.26, .72), (-.26, .72)], .66, .05)):
        w = within(a, b, pts, soft)
        line = .08 * (np.abs((a / .19) % 1 - .5) > .42) if top == .62 else .06 * (np.abs((b / .10) % 1 - .5) > .40)
        h = np.where(w > 0, w * (top + line), h)
    h = np.maximum(h, .6 * ridge(a - .62, .030) * (b > .2) * (b < 1.25))
    flag = within(a, b, [(.62, 1.22), (1.12, 1.12 + .0), (1.08, .90), (.62, .92)], .03)
    h = np.maximum(h, flag * (.45 + .10 * np.sin(a * 16)))
    for k in range(7):
        d, q, _ = polyline(a, b, np.array([[-.62 + k * .2, -.12], [-.54 + k * .2, -.56]]), .1)
        h = np.maximum(h, .66 * ridge(d, .028))
    return h


def fleet(u, v):
    """학익진: 날개처럼 벌려 선 판옥선들."""
    h = np.maximum(waves(u, v, .16, 1.3), 0)
    peak = np.maximum(.52 - .55 * np.abs(u + 1.25), .44 - .5 * np.abs(u - 1.35)) + .03 * np.sin(u * 17)
    h = np.where((v < peak) & (v > .16), .16 + .10 * np.abs(np.sin((u + v * .4) * 21)) * np.clip((peak - v) * 8, 0, 1), h)
    for x, y, r, t in ((-.35, .78, .13, 1), (.30, .74, .12, -1), (-1.72, .74, .11, 1), (1.72, .72, .11, -1)):
        h = np.maximum(h, .26 * cloud(u, v, x, y, r, t))
    for x, y, s in ((-1.62, .13, .17), (1.62, .13, .17), (-1.16, -.03, .23), (1.16, -.03, .23), (-.64, -.22, .29), (.64, -.22, .29), (0, -.44, .38)):
        own = small_ship(u, v, x, y, s)
        h = np.where(own > 0, own, h)
        foam = ridge(np.hypot((u - x) / (1.05 * s), (v - y + .47 * s) / (.16 * s)), 1)
        h = np.maximum(h, foam * (.42 + .22 * np.abs(np.sin(u * 60))))
    return h


def panels():
    """부조 두 장의 텍스처. 아래쪽 행이 먼저다."""
    heights = np.zeros((ATLAS, ATLAS), np.float32)
    m = WIDE / ATLAS
    for i, f in enumerate((fleet, turtle_ship)):
        a, b = np.meshgrid((np.arange(ATLAS) + .5) / ATLAS * 4 - 2, (np.arange(PANEL) + .5) / PANEL * 2 - 1)
        heights[i * PANEL:(i + 1) * PANEL] = np.clip(f(a, b), 0, 1.05)
    z = heights * RELIEF
    dv, du = np.gradient(z, m)
    n = np.dstack([-du, -dv, np.ones_like(z)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    ao = np.clip(1 - sum(np.clip(blur(z, r) - z, 0, None) / (r * m) * k for r, k in ((3, .9), (10, 1.3), (28, 1.5))), 0, 1)
    edge = np.clip((z - blur(z, 2)) / .006, -1, 1) * .35
    yy, xx = np.mgrid[:ATLAS, :ATLAS] * m
    place = np.dstack([xx, z, yy]) * .45
    c, orm = paint(BRONZE['admiral'], place, ao, edge, np.zeros_like(z))
    top = ATLAS - 14                                         # 맨 위 띠: 닦아 놓은 청동(글자)
    c[top:] = np.array(BRONZE['king'][0]) * 1.1
    orm[top:] = (1, .45, .45)
    c[top - 18:top] *= .45                                   # 그 아래 띠: 이름판과 틀의 어두운 바탕
    save(n * .5 + .5, WORK / 'plates_n.png')
    save(c, WORK / 'plates_c.png', srgb=True)
    save(orm, WORK / 'plates_m.png')


def picture(name, i, center, yaw):
    """부조 한 장과 둘레의 청동 틀. UV는 판이 i번째 칸, 틀은 민무늬 띠."""
    w, h, t = WIDE / 2, TALL / 2, .11
    v = [(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)]
    ring = lambda g, y: [(-w - g, y, -h - g), (w + g, y, -h - g), (w + g, y, h + g), (-w - g, y, h + g)]
    v += ring(0, 0) + ring(.02, -.07) + ring(t - .03, -.07) + ring(t, -.03) + ring(t, .12)
    f = [(0, 1, 2, 3)] + [(4 + r * 4 + k, 4 + r * 4 + (k + 1) % 4, 8 + r * 4 + (k + 1) % 4, 8 + r * 4 + k)[::-1] for r in range(4) for k in range(4)]
    p = np.array(v, float)
    c, s = math.cos(yaw), math.sin(yaw)
    o = mesh(name, np.stack([p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c, p[:, 2]], -1) + center, f)
    uv = o.data.uv_layers.new(name='UVMap')
    q = np.empty((len(o.data.loops), 2), np.float32)
    lo = i * PANEL / ATLAS
    q[:4] = [(0, lo), (1, lo), (1, lo + PANEL / ATLAS), (0, lo + PANEL / ATLAS)]
    index = np.array([l.vertex_index for l in o.data.loops])[4:]
    q[4:] = np.stack([(p[index, 0] * .2 + p[index, 1]) % 1 * .9 + .05, np.full(len(index), .978)], -1)
    uv.data.foreach_set('uv', q.ravel())
    return o


def letters(name, text, width, center, lean, depth=.05, row=.978):
    """폭이 width인 도드라진 글자. row는 색을 가져올 띠의 세로 자리."""
    o = lettering(name, text, 1, depth, 'serif', fine=2)
    p = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', p)
    p = p.reshape(-1, 3)
    p[:, [0, 2]] -= (p[:, [0, 2]].max(0) + p[:, [0, 2]].min(0)) / 2
    p[:, [0, 2]] *= width / np.ptp(p[:, 0])
    c, s = math.cos(lean), math.sin(lean)
    p = np.stack([p[:, 0], p[:, 1] * c + p[:, 2] * s, p[:, 2] * c - p[:, 1] * s], -1) + center
    return strip(o, p, row)


def strip(o, p, row):
    """민무늬 띠의 색을 입힌다."""
    o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
    uv = o.data.uv_layers[0] if o.data.uv_layers else o.data.uv_layers.new(name='UVMap')   # 글자는 이미 갖고 있다
    index = np.empty(len(o.data.loops), np.int32)
    o.data.loops.foreach_get('vertex_index', index)
    uv.data.foreach_set('uv', np.stack([np.clip(p[index, 0] * .1 + .5, .02, .98), np.full(len(index), row)], -1).astype(np.float32).ravel())
    return o


def turtle_model(name, at):
    """받침 앞에 놓인 작은 청동 거북선: 선체, 등딱지, 용머리, 노."""
    x0, y0, z0 = at
    t = np.linspace(-1, 1, 9)
    ring = lambda w, z, k: [(w * math.sin(a) * k + x0, y0 + .95 * math.cos(a) * k, z0 + z) for a in np.linspace(0, 2 * math.pi, 16, endpoint=False)]
    parts = [grid(name, np.array([ring(.34, 0, .8), ring(.46, .30, 1), ring(.50, .34, 1.04), ring(.50, .42, 1.04)] + [ring(.48, .42 + .34 * math.sin(a), math.cos(a) + .02) for a in np.linspace(0, 1.5, 6)]), wrap=True, close=True)]
    parts.append(grid(name, np.array([[(x0 + r * c, y0 - y, z0 + z + r * s) for c, s in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y, z, r in ((.80, .40, .10), (1.02, .56, .09), (1.10, .78, .10), (1.30, .80, .06))]), wrap=True, close=True))
    for e in (-1, 1):
        for y in t[1:-1] * .7:
            parts.append(grid(name, np.array([[(x0 + e * (x + a), y0 + y + b, z0 + z) for a, b in ((.02, 0), (0, .02), (-.02, 0), (0, -.02))] for x, z in ((.44, .30), (.72, .02))]), wrap=True, close=True))
    return [strip(o, np.array([v.co for v in o.data.vertices]), .978) for o in parts]


def admiral():
    """석대: 낮은 받침돌 위에 곧게 선 돌기둥(돌판 여덟 줄). 앞면에 세로로 쓴 이름, 앞 디딤돌 위에 작은 거북선."""
    n, out = 'admiral_stone', []
    w, d = 4.5, 4.9
    out += [ashlar(n, 0, 1.45, (w, d), (w, d), [1, 1], [(3, 3), (2, 2)], .02, .02), core(n, 0, 1.45, (w, d), (w, d), .03)]
    out.append(molding(n, [(.02, 1.45), (.0, 1.47), (.0, 1.55), (.20, 1.62)], w, d))
    s0, s1 = (3.75, 4.15), (3.35, 3.75)
    out += [ashlar(n, 1.6, 10.3, s0, s1, [1] * 8, [(2, 2), (3, 3)], .015, .02), core(n, 1.6, 10.3, s0, s1, .03)]
    out.append(molding(n, [(.03, 10.28), (.0, 10.31), (.0, 10.47), (.03, 10.50)], *s1))
    step = grid(n, np.array([[(sx * 1.1, -2.6 + (sy - 1) * .85, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (0, 1.75)]), wrap=True, close=True)
    step.data.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', np.full(len(step.data.vertices), .95, np.float32))
    out.append(step)
    lean = math.atan((s0[1] - s1[1]) / 2 / 8.7)
    at = lambda z: -(s0[1] / 2 - math.tan(lean) * (z - 1.6))
    plates = turtle_model('admiral_plates', (0, -3.45, 1.75))
    for s in (-1, 1):                                        # 옆면의 해전 부조
        plates.append(picture('admiral_plates', 1 - (s > 0), (s * (s0[0] / 2 + .02), 0, 3.1), s * math.pi / 2))
    for k, c in enumerate('충무공이순신장군상'):
        z = 9.0 - k * .56
        plates.append(letters('admiral_plates', c, .40, (0, at(z) - .03, z), lean, .035, .993))
    return out, plates


def king():
    """기단(높이 4.2m): 네 면이 비스듬히 오르는 넓은 돌단과 그 위의 낮은 네모 단. 비스듬한 앞면에 검은 글씨의 이름."""
    n, out = 'king_stone', []
    s0, s1, top = (12.4, 12.8), (8.8, 9.0), 3.3
    out += [ashlar(n, 0, top, s0, s1, [1] * 5, [(7, 7), (6, 6)], .02, .022), core(n, 0, top, s0, s1, .03)]
    out.append(molding(n, [(.0, top - .02), (-.04, top), (-.04, top + .14), (.0, top + .17)], *s1))
    out += [ashlar(n, top + .16, 4.02, (6.0, 6.0), (5.9, 5.9), [1], [(3, 3)], .02), core(n, top + .1, 4.02, (6.0, 6.0), (5.9, 5.9))]
    out.append(molding(n, [(.10, 4.0), (.0, 4.03), (.0, 4.15), (.05, 4.20)], 6.1, 6.1))
    slope = (s0[1] - s1[1]) / 2 / top
    z = 1.95
    return out, [letters('king_plates', '세종대왕', 4.6, (0, -(s0[1] / 2 - slope * z) - .01, z), math.atan(slope), .06, 1 - 24 / ATLAS)]


if __name__ == '__main__':
    clear()
    panels()
    for build in (admiral, king):
        stone, plates = build()
        for parts in (stone, plates):
            bpy.ops.object.select_all(action='DESELECT')
            for o in parts:
                if 'tone' not in o.data.attributes and parts is stone:
                    o.data.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', np.full(len(o.data.vertices), 1.0 if len(o.data.vertices) > 8 else .06, np.float32))
                o.select_set(True)
            bpy.context.view_layer.objects.active = parts[0]
            bpy.ops.object.join()
            o = parts[0]
            print('OBJ', o.name, '삼각형', sum(len(p.vertices) - 2 for p in o.data.polygons))
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'pedestal.blend'))
