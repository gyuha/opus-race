"""얼굴의 세부. 모두 기본 자세의 좌표로 만들고 머리뼈를 따라 옮긴다."""
import math

import bpy
import numpy as np
from mathutils import Vector

from carve import folds, smooth_path, strands, tree, tube
from figure import apply, verts


def skin(bvh, x, z, out=0.0):
    """얼굴 앞면의 점과 법선."""
    p, n, _, _ = bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
    if p is None:
        return np.array([x, 0, z]), np.array([0, -1, 0])
    return np.array(p) + np.array(n) * out, np.array(n)


def eyes(figure, look=(0, -1, -.12)):
    """청동상의 눈: 눈동자 둘레를 파고 가운데를 깊이 뚫는다."""
    look = np.array(look, float) / np.linalg.norm(look)
    made = []
    for e in figure.eyes:
        v = verts(e)
        c = v.mean(0)
        o = e.copy()
        o.data = e.data.copy()
        bpy.context.scene.collection.objects.link(o)
        o.modifiers.clear()
        o.hide_render = False
        apply(o, 'SUBSURF', levels=2)
        q = verts(o) - c
        r = np.linalg.norm(q, axis=1)
        a = np.degrees(np.arccos(np.clip((q / r[:, None]) @ look, -1, 1)))
        dent = -.0011 * np.exp(-((a - 27) / 3.5) ** 2) - .0045 * np.clip((15 - a) / 5, 0, 1) - .0008 * np.clip((26 - a) / 6, 0, 1)
        o.data.vertices.foreach_set('co', (c + q * ((r + dent) / r)[:, None] * 1.015).astype(np.float32).ravel())
        made.append(o)
    return made


def brows(bvh, rng, thick=.0021, rise=.004):
    out = []
    for s in (-1, 1):
        for i in range(34):
            t = i / 33
            x = .011 + .036 * t
            z = 1.5985 + rise * math.sin(min(t * 1.35, 1) * math.pi * .75) - .006 * max(0, t - .7) / .3 + rng.uniform(-.0022, .0022) * (1 - t * .6)
            a, _ = skin(bvh, s * x, z, .0006)
            b, _ = skin(bvh, s * (x + .008), z + .0016 - .002 * t, .0022)
            c, _ = skin(bvh, s * (x + .0135), z + .0008 - .004 * t, .0004)
            out.append(([a, b, c], thick * (1.1 - .45 * t) / .002 * .85))
    return strands('brow', out, .002, 8, 6)


def moustache(bvh, rng, length=.045, droop=.6, thick=.0024):
    out = []
    for s in (-1, 1):
        for i in range(26):
            t = i / 25
            x, z = .0025 + .024 * t, 1.5235 - .002 * t + rng.uniform(-.0022, .0022)
            a, n = skin(bvh, s * x, z, .0002)
            reach = length * (.72 + .28 * t) * rng.uniform(.88, 1.08)
            m, _ = skin(bvh, s * (x + reach * .4), z - .003 - .010 * droop, .0045)
            e = m + np.array([s * reach * .34, .006, -reach * (.35 + .6 * droop)])
            hit, _ = skin(bvh, e[0], e[2], .0035)
            if hit[1] < -.05:
                e[1] = min(e[1], hit[1])
            out.append(([a, m, e], 1 + .25 * rng.uniform(-1, 1)))
    return strands('moustache', out, thick, 12, 6)


def beard(bvh, rng, length=.12, width=.05, tip=(0, -.15), thick=.0029, count=230, cheeks=True, wave=.004):
    """턱수염: 턱 둘레에서 나와 앞으로 휘며 뾰족하게 모인다. tip은 끝의 (x, y). 속은 찬 덩어리로 메운다."""
    out, whiskers = [], []
    chin = 1.470
    for i in range(count):
        a, k = rng.uniform(-1, 1), rng.uniform(0, 1) ** .8     # k: 0 아랫입술 밑, 1 턱 밑
        x = a * width * (.4 + .6 * k)
        z = 1.494 - .024 * k - .010 * abs(a) * k
        p, n = skin(bvh, x, max(z, 1.462))
        if p[1] > -.095:                                    # 턱을 지나 목에 닿았다
            continue
        l = length * (1 - .42 * a * a) * rng.uniform(.74, 1.04)
        end = np.array([tip[0] + x * .3 + rng.uniform(-.003, .003), tip[1] + .022 * k + .012 * abs(a), chin - l])
        q = p + n * .0035 + np.array([x * .06, -.001, -.012])
        mid = q * .45 + end * .55 + np.array([x * .2 + wave * math.sin(i * 2.1), -.006 * (1 - k), .008])
        out.append(([p - n * .003, q, mid, end], rng.uniform(.7, 1.3)))
    for s in (-1, 1) if cheeks else ():                        # 구레나룻에서 턱선을 따라 내려오는 수염
        for i in range(95):
            t = rng.uniform(0, 1)
            yy, zz = -.042 - .072 * t, 1.548 - .064 * t ** 1.15 + rng.uniform(-.010, .007)
            hit = bvh.ray_cast(Vector((s * .3, yy, zz)), Vector((-s, 0, 0)))
            if hit[0] is None:
                continue
            p, n = np.array(hit[0]), np.array(hit[1])
            l = (.020 + .036 * t) * rng.uniform(.8, 1.2)
            whiskers.append(([p - n * .002, p + n * .0022 + [0, -.004, -l * .4], p + n * .002 + [-s * .010 * t, -.011 - .008 * t, -l]], rng.uniform(.5, .85)))
    core = [[0, -.112, chin + .012], [0, -.128, chin - .012], [tip[0] * .5, tip[1] * .5 - .066, chin - length * .4], [tip[0], tip[1] + .012, chin - length * .82]]
    return strands('beard', out, thick, 14, 6) + strands('whisker', whiskers, thick, 14, 6) + [tube('beard_core', smooth_path(core, 12), np.linspace(1, .12, 12) ** .8 * width * .62, 16, flat=.55, up=(0, -1, 0))]


def ageing(o, lines):
    """피부의 주름. lines: (점 (x, z)들, 폭, 깊이)."""
    bvh = tree(o)
    folds(o, [([skin(bvh, s * x, z)[0] for x, z in pts], w, -d) for pts, w, d in lines for s in ((1, -1) if pts[0][0] > .004 else (1,))])


LINES = [([(.0185, 1.548), (.027, 1.535), (.032, 1.518)], .0030, .0014),                   # 팔자 주름
         ([(.024, 1.5675), (.034, 1.5635), (.043, 1.5665)], .0026, .0007)]                  # 눈 밑
