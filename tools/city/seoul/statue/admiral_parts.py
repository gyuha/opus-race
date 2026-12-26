"""이순신의 갑옷과 투구, 칼. admiral.py가 만든 admiral_robe.blend에서 이어져 admiral_high.blend를 쓴다."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from admiral import standing
from carve import block, cloud, goblin, grid, ridge, scales, shell, smooth_path, strands, studs, tree, tube, turn
from face import LINES, ageing, beard, brows, eyes, moustache
from figure import FINGERS, WORK, apply, bone_matrix, carry, flesh, reopen, sculpt, shots, verts
from king_parts import boots

HEAD = 1.07
SCALE = 3.43
FACE = [((0, -.14, 1.585), .013, (0, .005, 0)), ((0, -.150, 1.565), .011, (0, .004, 0)), ((0, -.162, 1.545), .012, (0, .007, .002)), ((.018, -.142, 1.538), .008, (-.0035, .001, 0)),
        ((.046, -.110, 1.540), .022, (.004, -.006, .001)), ((.064, -.045, 1.500), .030, (-.008, -.002, .003)), ((.022, -.142, 1.614), .015, (0, .003, 0)),
        ((.034, -.128, 1.600), .010, (0, -.005, -.0035)), ((.017, -.126, 1.592), .007, (0, -.004, -.002)), ((.036, -.128, 1.570), .010, (0, -.003, .0005)), ((.034, -.130, 1.5905), .006, (0, -.001, -.0024)),
        ((0, -.148, 1.509), .010, (0, .002, 0)), ((0, -.145, 1.475), .02, (0, -.002, -.001))]
# 몸통 갑옷의 단면: 높이, 반폭, 반깊이, 가운데 y
TRUNK = [(1.445, .080, .078, .020), (1.42, .125, .098, .022), (1.385, .172, .122, .022), (1.32, .204, .150, .015), (1.22, .212, .163, .005), (1.12, .198, .155, .002), (1.04, .190, .150, .002), (.98, .205, .168, .004),
         (.88, .240, .208, .008), (.76, .275, .245, .010), (.64, .305, .272, .012), (.56, .322, .286, .012)]


def trunk(z, a, grow=0.0):
    t = np.array(TRUNK)[::-1]
    f = lambda i: np.interp(z, t[:, 0], t[:, i])
    return np.stack([np.sin(a) * (f(1) + grow), f(3) - np.cos(a) * (f(2) + grow), np.broadcast_to(z, np.broadcast(z, a).shape)], -1)


def edged(pattern, u, v, w, pitch):
    """판의 가장자리에 두정을 박은 띠를 두른다. u, v는 (행, 열)의 거리, pattern은 안쪽 높이."""
    du, dv = np.minimum(u, u.max() - u), np.minimum(v, v.max() - v)
    d = np.minimum(du, dv)
    along = np.where(du < dv, v, u)
    stud = ridge(np.hypot(d - w * .5, ((along / pitch) % 1 - .5) * pitch), w * .28)
    lip = np.maximum(ridge(d - w * .06, w * .14), ridge(d - w * .96, w * .10))
    return np.where(d < w, np.maximum(.72, np.maximum(.72 + .55 * stud, .72 + .30 * lip)), pattern)


def spread(p):
    """격자의 (아래로 잰 거리, 옆으로 잰 거리)."""
    dv, du = np.linalg.norm(np.diff(p, axis=0), axis=2), np.linalg.norm(np.diff(p, axis=1), axis=2)
    v = np.vstack([np.zeros((1, p.shape[1])), np.cumsum(dv, 0)])
    u = np.hstack([np.zeros((p.shape[0], 1)), np.cumsum(du, 1)])
    return u, v


def armour():
    parts = []
    # 윗몸: 앞에서 여미는 비늘갑옷
    z, a = np.meshgrid(np.linspace(1.43, 1.03, 190), np.linspace(-math.pi, math.pi, 541)[:-1], indexing='ij')
    p = trunk(z, a)
    y = 1.43 - z
    h = scales(a * .185, y * 1.02, .0305, .0265)
    open_ = np.abs(p[..., 0] - .012)
    front = np.cos(a) > 0
    band = front & (open_ < .021)
    stud = ridge(np.hypot(open_, ((y / .036) % 1 - .5) * .036), .0085)
    h = np.where(band, .75 + .55 * stud + .3 * ridge(open_ - .018, .003), h)
    parts.append(shell('mail', p, h, .0085, .012, wrap=True))
    # 자락: 앞뒤가 트인 네 폭. 옆 폭이 앞뒤 폭 위에 겹친다.
    for a0, a1, lift, low in ((.07, 1.20, .000, .600), (1.94, 3.07, .000, .600), (1.02, 2.12, .014, .625)):
        for s in (-1, 1):
            z, a = np.meshgrid(np.linspace(1.045, low, 200), np.linspace(a0, a1, 220), indexing='ij')
            sway = .010 * np.sin(a * 7 + s) * np.clip((1.0 - z) / .35, 0, 1) ** 1.5
            p = trunk(z, a * s, lift + sway)
            u, v = spread(p)
            h = edged(scales((a - a0) * .27, v, .0325, .0285), v, u, .026, .034)
            parts.append(shell('mail', p, h, .0085, .010))
    return parts


def limb(figure, side):
    """어깨에서 팔꿈치, 손목까지의 뼈 자리와 바깥 방향."""
    s, e, w = (figure.at(k + side) for k in ('arm', 'fore', 'hand'))
    return s, e, w


def around(axis_a, axis_b, outward, t, a, r):
    """a→b 축 둘레의 점. 각도 0이 outward 쪽."""
    d = (axis_b - axis_a) / np.linalg.norm(axis_b - axis_a)
    u = outward - d * (outward @ d)
    u /= np.linalg.norm(u)
    w = np.cross(d, u)
    c = axis_a + (axis_b - axis_a) * t[..., None]
    return c + r[..., None] * (np.cos(a)[..., None] * u + np.sin(a)[..., None] * w)


def arms(figure):
    parts = []
    for side, x in (('L', 1), ('R', -1)):
        s, e, w = limb(figure, side)
        out = np.array([x, -.15, .35])
        # 소매: 팔 전체의 속옷. 팔꿈치에 주름이 잡힌다.
        path = smooth_path([s + [-x * .06, 0, .0], s * .55 + e * .45, e + (e - (s + w) / 2) * .10, e * .4 + w * .6, w * .93 + e * .07], 70)
        t = np.linspace(0, 1, 70)
        crease = .0045 * np.sin(t * 85) * np.exp(-((t - .52) / .16) ** 2)
        sleeve = tube('sleeve', path, np.interp(t, [0, .3, .55, .8, 1], [.074, .070, .062, .054, .047]) + crease, 40)
        apply(sleeve, 'SUBSURF', levels=1)
        parts.append(sleeve)
        # 어깨 갑옷: 어깨를 덮고 팔꿈치 위까지 내려오는 비늘판
        a, k = np.meshgrid(np.linspace(-1.95, 1.95, 250), np.linspace(0, 1, 210))
        top = s + np.array([-x * .055, .005, .052])
        d = (e - s) / np.linalg.norm(e - s)
        arc = np.clip(k / .30, 0, 1)                          # 목 쪽에서 어깨 끝까지 둥글게 넘어간다
        r = .092 + .016 * k + .006 * np.cos(a * 2)
        p = around(s - d * .012, e, out, np.clip(k - .10, -.04, 1) * .92, a, r)
        cap = top + np.stack([np.zeros_like(a), .070 * np.sin(a) * x * -1, .012 * np.cos(a) - .010 * np.sin(a) ** 2], -1)
        q = np.sin(arc * math.pi / 2)[..., None]
        ease = (1 - np.cos(arc * math.pi)) / 2
        p = cap * (1 - q) + p * q + (np.array([x * .3, 0, 1.]) * (.030 * np.sin(ease * math.pi))[..., None])
        u, v = spread(p)
        h = edged(scales((a + 2) * .098, v, .0305, .0265), v, u, .022, .030)
        parts.append(shell('pauldron', p, h, .0085, .009))
        # 어깨 끝의 귀면 장식
        boss = around(s, e, out, np.array(.20), np.array(0.), np.array(.107))
        n = out - d * (out @ d)
        n /= np.linalg.norm(n)
        g = mask_plate('mask', goblin, .072, .024)
        up = -d
        side_ = np.cross(up, n)
        m = Matrix(np.vstack([np.c_[side_, -n * 1.0, up, boss], [0, 0, 0, 1]]).tolist())
        parts += carry([g], m)
        # 팔뚝 가리개: 세로로 긴 쇳조각을 엮은 완갑
        a, k = np.meshgrid(np.linspace(0, 2 * math.pi, 241)[:-1], np.linspace(.20, .90, 130))
        r = np.interp(k, [.20, .45, .90], [.060, .059, .049])
        p = around(e, w, out, k, a, r)
        plates = .25 + .6 * np.clip(np.abs(((a / (2 * math.pi) * 14) % 1) - .5) * -9 + 4.2, 0, 1)
        ringy = np.maximum.reduce([ridge(k - c, .022) for c in (.225, .40, .55, .70, .875)])
        h = np.maximum(plates, 1.15 * ringy + .35 * (ringy > .1) * np.abs(np.cos(a * 14)))
        parts.append(shell('bracer', p, h, .0065, .008, wrap=True))
        parts.append(tube('cuff', [w * .92 + e * .08, w * .97 + e * .03, w + (w - e) * .02], [.050, .053, .050], 40))
    return parts


def mask_plate(name, relief, r, depth, n=170):
    """앞(-Y)을 보는 둥근 부조판. 가운데가 볼록하다."""
    a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n))
    d = np.maximum(np.hypot(a, b), 1e-6)
    k = np.maximum(np.abs(a), np.abs(b)) / d                    # 네모를 원으로
    a, b = a * k, b * k
    d = np.hypot(a, b)
    rim = np.clip((1 - d) / .10, 0, 1) ** .5
    front = np.stack([a * r, -depth * (.25 * (1 - d * d) + .75 * relief(a, b) * rim), b * r], -1)
    back = np.stack([a * r, np.full(a.shape, .012), b * r], -1)
    return grid(name, np.concatenate([front, back[:, ::-1]], 1), wrap=True, close=True)


def girdle():
    """허리띠: 두꺼운 가죽띠, 귀면 버클, 늘어뜨린 끈."""
    a = np.linspace(-math.pi, math.pi, 361)[:-1]
    prof = [(1.012, 0), (1.010, .010), (1.014, .017), (1.022, .014), (1.058, .014), (1.066, .017), (1.070, .010), (1.068, 0)]
    rows = np.array([trunk(np.full(360, z), a, .014 + g) for z, g in prof])
    parts = [grid('belt', np.concatenate([rows, rows[:1]]), wrap=True)]
    for k in range(-9, 10):
        t = k * math.pi / 9.5
        if abs(t) < .30:
            continue
        c = trunk(np.array(1.040), np.array(t), .028)
        o = turn('belt_boss', [(0, -.003), (.0135, 0), (.0125, .004), (.006, .0065), (0, .007)], (0, 0, 0), 24)
        parts += carry([o], Matrix.Translation(Vector(c)) @ Matrix.Rotation(t, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    c = trunk(np.array(1.040), np.array(0.), .026)
    parts += carry([mask_plate('buckle', goblin, .058, .026)], Matrix.Translation(Vector(c)))
    for s, l in ((-1, .30), (1, .36)):
        zs = np.linspace(1.02, 1.02 - l, 9)
        pts = [trunk(np.array(z), np.array(s * (.10 + .06 * (1.02 - z))), .026 + .004 * math.sin(z * 40)) for z in zs]
        parts.append(tube('sash', smooth_path(pts, 60), np.linspace(.015, .021, 60), 16, flat=.28, up=(0, -1, .2)))
        end = pts[-1]
        parts += strands('tassel', [([end + [x, 0, .01], end + [x * 1.3, -.002, -.03], end + [x * 1.5, 0, -.062]], 1) for x in np.linspace(-.016, .016, 9)], .0036, 8, 6)
    return parts


def helmet(rng):
    """투구: 네 가닥 쇠띠를 두른 감투, 이마가리개와 챙, 삼지창이 선 간주와 상모, 세 폭 드림. 머리의 기본 자세 좌표."""
    c = np.array([0, -.036, 1.600])
    k = (1.0, 1.17)
    dome = [(.104, 0), (.106, .004), (.106, .034), (.1015, .038), (.101, .060), (.096, .090), (.086, .118), (.070, .142), (.050, .160), (.030, .170), (.022, .174), (0, .175)]
    parts = []
    # 감투: 쇠띠, 테의 두정, 사이의 구름 무늬
    z, a = np.meshgrid(np.linspace(0, 1, 260), np.linspace(-math.pi, math.pi, 541)[:-1], indexing='ij')
    line = smooth_path([(r, h, 0) for r, h in dome], 260)
    r, y = line[:, 0][:, None], line[:, 1][:, None]
    p = np.stack([np.sin(a) * np.maximum(r, .0005) * k[0], -np.cos(a) * np.maximum(r, .0005) * k[1], np.broadcast_to(y, a.shape)], -1) + c
    q = (a / (math.pi / 2) + .5) % 1 - .5
    strap = np.abs(q) * math.pi / 2 * np.maximum(r, .02)
    side = np.where(y > .040, np.maximum(.60 * (strap < .0125), .60 * (strap < .0125) + .55 * ridge(np.hypot(strap, ((y / .022) % 1 - .5) * .022), .0060)), 0)
    side = np.maximum(side, .85 * ridge(strap - .0125, .0024) * (y > .040))
    lobes = np.zeros(a.shape)
    qq = (a / (math.pi / 2)) % 1 * 2 - 1                         # 쇠띠 사이 칸의 가운데가 0
    for x0, y0, rr, t in ((-.28, .078, .24, 1), (.28, .078, .24, -1), (0, .112, .20, 1)):
        lobes = np.maximum(lobes, .5 * cloud(qq, (y - y0) / .078 + 0 * qq, x0, 0, rr, t))
    side = np.maximum(side, lobes * (np.abs(qq) < .75) * (y > .045) * (y < .150))
    rim = (y > .003) & (y < .036)
    side = np.where(rim, .25 + .8 * ridge(np.hypot((y - .019), ((a * 24 / (2 * math.pi)) % 1 - .5) * .028), .0085), side)
    parts.append(shell('helmet', p, side, .0062, .010, wrap=True))
    # 챙
    u, v = np.meshgrid(np.linspace(-1.12, 1.12, 120), np.linspace(0, 1, 26))
    reach = .040 * np.cos(u / 1.12 * math.pi / 2) ** .6
    p = c + np.stack([np.sin(u) * (.103 + reach * v), -np.cos(u) * (.103 * 1.17 + reach * v), .006 - .016 * v ** 1.4], -1)
    parts.append(shell('peak', p[:, ::-1], .5 * ridge(v - .9, .10), .004, .006))
    # 이마의 장식
    parts += carry([mask_plate('mask', goblin, .030, .012, 120)], Matrix.Translation((0, c[1] - .124, c[2] + .050)) @ Matrix.Rotation(-.20, 4, 'X'))
    # 간주: 받침, 연봉, 대, 상모, 삼지창
    top = c + [0, 0, .172]
    parts.append(turn('finial', [(0, -.004), (.030, -.002), (.031, .004), (.022, .008), (.014, .014), (.013, .020), (.021, .028), (.024, .037), (.020, .047), (.010, .053), (.0085, .062), (.0085, .100), (.013, .104), (.014, .110), (.009, .116), (.0065, .122), (.0065, .150), (0, .152)], top, 40))
    parts += strands('plume', [([top + [0, 0, .101], top + [math.sin(t) * .017, -math.cos(t) * .017, .098], top + [math.sin(t) * .029, -math.cos(t) * .029, .072 + rng.uniform(-.004, .004)], top + [math.sin(t) * .031, -math.cos(t) * .031, .044 + rng.uniform(-.007, .007)]], rng.uniform(.8, 1.2)) for t in np.linspace(0, 2 * math.pi, 41)[:-1]], .0030, 10, 6)
    blade = lambda pts, w, f: tube('trident', smooth_path(pts, 26), w * np.sin(np.clip(np.linspace(.12, 1, 26), 0, 1) * math.pi) ** .7 + .0008, 12, flat=f, up=(0, -1, 0))
    parts.append(blade([top + [0, 0, .140], top + [0, 0, .185], top + [0, 0, .238]], .0095, .42))
    for s in (-1, 1):
        parts.append(blade([top + [0, 0, .146], top + [s * .018, 0, .150], top + [s * .026, 0, .172], top + [s * .021, 0, .205]], .0065, .5))
    # 드림: 옆 두 폭과 뒤 한 폭. 두정을 박고 테에 털을 두른다.
    for a0, a1, low in ((1.02, 2.28, -.150), (-2.28, -1.02, -.150), (2.36, 3.92, -.172)):
        t, a = np.meshgrid(np.linspace(0, 1, 130), np.linspace(a0, a1, 150), indexing='ij')
        mid = (a - (a0 + a1) / 2) / ((a1 - a0) / 2)
        z = .010 + (low - .010) * t * (1 - .06 * mid ** 2)
        r = .102 + .010 * t + .040 * t ** 2.2
        p = c + np.stack([np.sin(a) * r, -np.cos(a) * r * (1.17 - .10 * t), z], -1)
        u, v = spread(p)
        parts.append(shell('neck_guard', p, edged(.15 + .85 * studs(u, v, .026, .024, .0065), v, u, .013, .018), .0062, .007))
        edge = [p[i, 0] for i in range(18, 130, 5)] + [p[-1, j] for j in range(4, 146, 5)] + [p[i, -1] for i in range(129, 17, -5)]
        mid_p = p.mean((0, 1))
        parts.append(tube('low_fur', edge, .0065, 6))
        fur = []
        for e in edge:
            n = (e - c) * [1, 1, 0]
            n /= np.linalg.norm(n)
            away = e - mid_p
            away /= np.linalg.norm(away)
            for _ in range(3):
                j = rng.normal(0, .0022, 3)
                fur.append(([e + j - away * .003, e + away * .006 + n * .005 + j, e + away * .013 + n * .002 + j * 2 + [0, 0, -.004]], rng.uniform(.8, 1.2)))
        parts += strands('fur', fur, .0032, 7, 6)
    return parts


def sword(figure):
    """세워 짚은 환도. 칼집에 넣은 채 코등이 바로 밑을 쥔다."""
    c = np.mean([figure.at(f'{f}{k}R') for f in FINGERS[1:] for k in (0, 1, 2)], 0)
    foot = np.array([c[0] - .012, c[1] - .030, .0])
    d = (c - foot) / np.linalg.norm(c - foot)
    at = lambda z: foot + d * z
    g = float(np.linalg.norm(c - foot)) + .068
    parts = []
    t = np.linspace(0, 1, 120)
    parts.append(tube('scabbard', [at(z) for z in .02 + (g - .024) * t], np.interp(t, [0, .02, .2, 1], [.012, .0185, .0215, .0225]), 28, flat=.62, up=(-1, 0, 0)))
    for z0, z1, w in ((.0, .085, .0235), (.30, .322, .0245), (g - .36, g - .335, .0258), (g - .20, g - .178, .0258), (g - .030, g - .003, .0262)):
        z = np.linspace(z0, z1, 12)
        parts.append(tube('ring', [at(q) for q in z], w * (1 - .16 * np.abs(np.linspace(-1, 1, 12)) ** 6) * (np.linspace(.55, 1, 12) ** .5 if z0 == 0 else 1), 28, flat=.66, up=(-1, 0, 0)))
    # 칼집에 매단 고리와 끈
    for z in (g - .347, g - .189):
        parts.append(tube('hook', smooth_path([at(z) + [.0, .012, .008], at(z) + [0, .032, .010], at(z) + [0, .036, -.006], at(z) + [0, .014, -.008]], 20), .0045, 8))
    parts.append(tube('strap', smooth_path([at(g - .347) + [0, .034, 0], at(g - .30) + [0, .075, -.02], at(g - .23) + [0, .070, -.03], at(g - .189) + [0, .034, 0]], 40), .0055, 10))
    rot = Vector((0, 0, 1)).rotation_difference(Vector(d)).to_matrix().to_4x4()
    guard = turn('guard', [(0, -.004), (.034, -.004), (.040, -.0045), (.0415, 0), (.040, .0045), (.034, .004), (0, .004)], (0, 0, 0), 64, (.86, 1.0), lambda a, z: 1 + .05 * np.cos(a * 4))
    parts += carry([guard], Matrix.Translation(Vector(at(g))) @ rot)
    # 자루: 마름모로 감은 끈
    a, k = np.meshgrid(np.linspace(0, 2 * math.pi, 97)[:-1], np.linspace(0, 1, 220))
    z = g + .004 + .245 * k
    r = .0180 + .0016 * np.cos(k * math.pi * 2)
    s1, s2 = (a / math.pi * 2 + k * 18) % 1 - .5, (a / math.pi * 2 - k * 18) % 1 - .5
    wrap_ = np.maximum(ridge(s1, .30), ridge(s2, .30))
    rr = r + .0030 * wrap_
    side_ = np.array([1., 0, 0]) - d * d[0]
    side_ /= np.linalg.norm(side_)
    other = np.cross(d, side_)
    p = foot + d * z[..., None] + rr[..., None] * (np.cos(a)[..., None] * side_ * .72 + np.sin(a)[..., None] * other)
    parts.append(grid('hilt', p, wrap=True, close=True))
    pommel = turn('pommel', [(0, -.006), (.020, -.006), (.0225, .0), (.0225, .016), (.018, .026), (.009, .030), (0, .031)], (0, 0, 0), 48, (.76, 1.0))
    parts += carry([pommel], Matrix.Translation(Vector(at(g + .249))) @ rot)
    end = at(g + .262)
    parts.append(tube('cord', smooth_path([end + [0, -.018, 0], end + [-.006, -.040, -.030], end + [-.004, -.044, -.090], end + [0, -.040, -.140]], 40), .0045, 10))
    parts += strands('tassel', [([end + [0, -.040, -.132], end + [x, -.040 + y, -.150], end + [x * 1.4, -.040 + y * 1.3, -.215]], 1) for x, y in [(.012 * math.sin(q), .012 * math.cos(q)) for q in np.linspace(0, 2 * math.pi, 13)[:-1]] + [(0, 0)]], .0050, 10, 6)
    return parts


def build():
    figure = reopen(WORK / 'admiral_robe.blend')
    figure.pose(standing(figure))
    rng = np.random.default_rng(5)
    under = bpy.data.objects['under_draped']
    under.name = 'robe'
    under.hide_render = False
    apply(under, 'SMOOTH', factor=.5, iterations=2)
    apply(under, 'SUBSURF', levels=2)
    apply(under, 'SOLIDIFY', thickness=.010, offset=-1)
    parts = [under, *armour(), *arms(figure), *girdle(), *sword(figure), *boots(figure, .0, .02)]
    for s in 'LR':                                          # 장화의 목
        a, k = figure.at('foot' + s), figure.at('shin' + s)
        parts.append(tube('boot', [a * [1, 1, 0] + [0, .0, .03], a + [0, 0, .02], a * .7 + k * .3, a * .45 + k * .55], [.050, .052, .064, .074], 32))
    # 목을 감싼 깃
    n = figure.at('neck')
    for r, z, w in ((.090, .012, .017), (.076, .030, .012)):
        a = np.linspace(0, 2 * math.pi, 61)
        parts.append(tube('collar', n + np.stack([np.sin(a) * r, .002 - np.cos(a) * r * 1.05, z - .022 * np.cos(a) - .006], -1), w, 14, flat=1.4))
    sculpt(figure, FACE)
    figure.arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    head = flesh(figure, 3, hands=False, below=1.415)
    ageing(head, LINES)
    bvh = tree(head)
    face = [head, *eyes(figure, (0, -1, -.16)), *brows(bvh, rng, .0027, .0025), *moustache(bvh, rng, .040, .45, .0026), *beard(bvh, rng, .085, .042, (0, -.142), wave=.006), *helmet(rng)]
    figure.arm.data.pose_position = 'POSE'
    bpy.context.view_layer.update()
    pivot = Matrix.Translation((0, 0, 1.45))
    parts += carry(face, bone_matrix(figure, 'head') @ pivot @ Matrix.Scale(HEAD, 4) @ pivot.inverted())
    parts.append(flesh(figure, 3, head=False))
    # 발밑의 청동 판
    parts.append(block('plinth', (-.02, -.10, -.030), (.98, .86, .062), .010))
    keep = set(parts)
    for o in list(bpy.data.objects):
        if o not in keep:
            bpy.data.objects.remove(o)
    print('OBJ 이순신 부품', len(parts), sum(len(o.data.polygons) for o in parts), '높이', max(verts(o)[:, 2].max() for o in parts))
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'admiral_high.blend'))


if __name__ == '__main__':
    build()
    m = (0, 0, .95)
    shots('/tmp/st/y', {'a': (m, 0, 2.1, 0), 'b': (m, .75, 2.1, 0), 'c': (m, 1.57, 2.1, 0), 'd': (m, 3.14, 2.1, 0), 'e': ((0, -.1, 1.45), .3, .95, -.15), 'f': (m, -.75, 2.1, 0)}, 1000)
