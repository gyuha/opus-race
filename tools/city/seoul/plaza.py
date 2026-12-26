"""광화문광장에 놓는 것: 이순신상 앞의 바닥분수, 화단과 벤치, 낮은 기둥등, 바닥등, 나무 밑의 투광등, 배너.

layout()은 street.py가 불러 자리를 정하고 간판·소품·지면의 빛을 거리 자료에 더한다. build()는 frontage.py가 불러 형상을 만든다.
두 동상과 광화문을 잇는 축(AXIS)에는 바닥에 묻은 것만 둔다.
"""
import math

import numpy as np
import shapely
from shapely import Point

from kit import GLOW, GRANITE, LEAF, PLAIN, box, rod

AXIS = (-15.5, 2.5)
NORTH, SOUTH = -596, -78
FOUNTAIN = (-4.0, -97.0, 11.0, 18.0)                         # 가운데 x, z, 폭, 길이
WARM = '#ffd9a0'


def layout(st, course, lawn, taken, planted):
    clear = lambda x, z, r: not taken.intersects(Point(x, z).buffer(r)) and course.outside(np.array([[x, z]]))[0] > r + .4
    ground = lambda x, z: st.height((x, z)) + .15
    curb = lambda z: float(np.interp(-z, [70, 130, 190, 220, 280, 370, 460, 550, 580], [3, 7, 10, 9, 8, 6, 4, 1, 1]))   # 광장 동쪽 연석의 x
    out = {k: [] for k in ('beds', 'posts', 'discs', 'spots', 'poles', 'nozzles')}
    grass = lawn.buffer(1.2)
    for i, z in enumerate(np.arange(SOUTH - 10, NORTH, -13.0)):
        for j, x in enumerate((-22.5, -28.5, -34.5)):
            if (i + j) % 2 == 0 and clear(x, z, 3.8) and not grass.intersects(shapely.box(x - 1.3, z - 3.6, x + 1.3, z + 3.6)):
                out['beds'].append([x, ground(x, z), float(z), i])
    for z in np.arange(SOUTH, NORTH, -11.0):
        for x in (curb(z) - 3.0, -17.0):
            if clear(x, z, .8) and not grass.contains(Point(x, z)):
                out['posts'].append([x, ground(x, z), float(z)])
                st.floods.extend([x, ground(x, z) + .85, z, 0, 0, 0, 5.5, 4.4, 3.0, 1])
    for z in np.arange(SOUTH - 5.5, NORTH, -5.5):
        for x in (AXIS[0], curb(z) - 5.5):
            if clear(x, z, .3) and math.dist((x, z), (-8, -339)) > 10.5:
                out['discs'].append([x, ground(x, z), float(z)])
    for i, z in enumerate(np.arange(-168, NORTH + 20, -52.0)):
        x = -19.5
        if clear(x, z, 1):
            out['poles'].append([x, ground(x, z), float(z)])
            for s in (-1, 1):
                st.sign(f'ban_{i % 4}', np.array([x + s * .58, z]), 4.15, 0.0, .92, 2.76, .03, .20, both=1)
    for x, z, big in planted:
        if -62 < x < 6 and NORTH < z < -60:
            out['spots'].append([x, ground(x, z), z])
    cx, cz, w, l = FOUNTAIN
    for x in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5):
        for z in np.linspace(-l / 2 + 1.4, l / 2 - 1.4, 8):
            q = (cx + x, cz + z)
            out['nozzles'].append([q[0], ground(*q), q[1]])
            st.prop('jet', q, 0.0, up=.15 + .03)
    for z in np.linspace(-l / 2 + 2, l / 2 - 2, 4):
        st.floods.extend([cx, ground(cx, cz) + 1.6, cz + z, 0, 0, 0, 26, 32, 40, 1])
    out['fountain'] = [[x, ground(x, z), z] for x in np.linspace(cx - w / 2, cx + w / 2, 7) for z in np.linspace(cz - l / 2, cz + l / 2, 10)]
    return out


def disc(x, y, z, r, sides=10):
    a = np.linspace(0, 2 * math.pi, sides + 1)
    ring = np.stack([x + r * np.sin(a), np.full(sides + 1, y), z + r * np.cos(a)], -1)
    return np.stack([np.repeat([[x, y, z]], sides, 0), ring[:-1], ring[1:]], 1)


def build(model, out):
    """model(z)는 그 자리의 덩어리."""
    for x, y, z, i in out['beds']:
        add = lambda shape, color, kind=PLAIN, light=.12: model(z).add(np.asarray(shape) + [x, y, z], color, kind, light=light)
        for s in (-1, 1):
            add(box(s * 1.12, 0, 0, .16, .48, 7), '#8d9092', GRANITE)
            add(box(0, 0, s * 3.42, 2.08, .48, .16), '#8d9092', GRANITE)
        flower = ('#b03050', '#d8a020', '#c07a98', '#a04090')[i % 4]
        rng = np.random.default_rng(i)
        for k in range(9):                                    # 높낮이가 다른 포기
            a, b = rng.uniform(-.55, .55), -3.0 + k * .75
            add(box(a * .3, .38, b, 1.9, rng.uniform(.3, .75), .8, taper=.62), flower, LEAF)
        # 동쪽 턱에 기댄 나무 벤치
        for b in (-1.7, 1.7):
            for k in range(4):
                add(box(1.36 + k * .13, .42, b, .10, .05, 2.4), '#7a4e2c')
            for q in (-1, 0, 1):
                add(box(1.56, 0, b + q * .95, .46, .42, .08), '#3a3e42')
        add(box(1.27, .10, 0, .02, .03, 6.6), WARM, GLOW)       # 턱 밑의 간접등
    for x, y, z in out['posts']:
        add = lambda shape, color, kind=PLAIN, light=.06: model(z).add(np.asarray(shape) + [x, y, z], color, kind, light=light)
        add(box(0, 0, 0, .17, .70, .17), '#33373a')
        add(box(0, .70, 0, .13, .13, .13), WARM, GLOW)
        add(box(0, .83, 0, .20, .05, .20), '#33373a')
    for x, y, z in out['discs']:
        model(z).add(box(x, y, z, .16, .022, 2.8), '#9a9da0', PLAIN, light=.2)
        model(z).add(box(x, y + .022, z, .08, .006, 2.7), WARM, GLOW)
    for x, y, z in out['spots']:
        add = lambda shape, color, kind=PLAIN, light=.06: model(z).add(np.asarray(shape) + [x, y, z], color, kind, light=light)
        add(box(.75, .05, .35, .26, .20, .26), '#24282b')
        add(disc(.75, .262, .35, .09, 8), WARM, GLOW)
    for x, y, z in out['poles']:
        add = lambda shape, color, kind=PLAIN, light=.10: model(z).add(np.asarray(shape) + [x, y, z], color, kind, light=light)
        add(rod((0, 0, 0), (0, 5.9, 0), .06, .045, 8)[0], '#8f959a')
        add(box(0, 0, 0, .4, .06, .4), '#55595c')
        for h in (2.70, 5.56):
            add(box(0, h, 0, 2.1, .035, .035), '#8f959a')
    g = np.array(out['fountain']).reshape(7, 10, 3) + [0, .015, 0]
    q = lambda a, b: np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:]], 2).reshape(-1, 3, 3) if b else np.stack([a[:-1, :-1], a[1:, 1:], a[1:, :-1]], 2).reshape(-1, 3, 3)
    model(g[0, 0, 2]).add(np.concatenate([q(g, True), q(g, False)]), '#3c4043', GRANITE, light=.05)
    for x, y, z in out['nozzles']:
        model(z).add(disc(x, y + .024, z, .20, 12), '#8f9498', PLAIN, light=.3)
        model(z).add(disc(x, y + .030, z, .13), '#cfe6ff', GLOW)
