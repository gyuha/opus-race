"""1층의 문·기둥·차양·처마와 옥상의 설비·광고판 틀을 .cache/seoul/work/models에 쓴다. street.py가 정한 자리(frontage.json)를 읽는다.

모두 landmarks.glb의 재질 하나로 그린다. 코스를 따라 REGION마다 한 덩어리로 묶어, 보이지 않는 덩어리는 그리지 않는다.
"""
import json
import math

import numpy as np
import shapely

import place  # noqa: F401
import plaza
from common import WORK
from kit import GLOW, GRANITE, LEAF, PLAIN, Model, box, rod
from landmarks import OUT
from street import Surface

REGION = 420.0
METAL, DARK, WARM = '#8f959a', '#24282c', '#ffdfae'
AWNING = (('#7d1f1a', '#e8dcc4'), ('#1f4a3a', '#e6e0cc'), ('#23406e', '#e8e4da'), ('#3a2a1e', '#c8a070'), ('#a8501a', '#ecdcc0'))
PIERS = ('#8f8a80', '#5b5f63', '#a59a88', '#6d5a4c', '#b5b2aa')


def panel(x0, x1, y0, y1, z, back=0.0):
    """벽에 붙은 상자의 앞, 위아래, 옆면. 벽에 닿는 뒷면은 없다."""
    b = box((x0 + x1) / 2, y0, (z + back) / 2, x1 - x0, y1 - y0, z - back)
    return b[2:]


def quad(a, b, c, d):
    return np.array([[a, b, c], [a, c, d]], float)


def place_at(m, shape, at, yaw):
    """(삼각형)을 앞이 +Z인 자리에서 돌려 놓는다."""
    s, k = math.sin(yaw), math.cos(yaw)
    return np.stack([shape[..., 0] * k + shape[..., 2] * s, shape[..., 1], -shape[..., 0] * s + shape[..., 2] * k], -1) + at


def door(add, x, wide=1.7, high=2.45):
    """유리문 두 짝: 틀과 세로 손잡이."""
    for a in (x - wide / 2, x + wide / 2, x):
        add(panel(a - .035, a + .035, 0, high, .17), METAL)
    add(panel(x - wide / 2 - .035, x + wide / 2 + .035, high, high + .10, .19), METAL)
    for a in (-.12, .12):
        add(box(x + a, .75, .22, .03, 1.0, .03), '#d8d6cf', light=.25)


def grand(m, u):
    """사옥의 저층부 한 칸: 저층부 높이를 다 쓰는 통유리 앞에 건물의 벽과 같은 색의 기둥이 선다. 점포와 간판은 없다."""
    at, yaw, w, high = np.array(u['at']), u['yaw'], u['wide'], u['high']
    add = lambda shape, color, kind=PLAIN, light=.10: m.add(place_at(m, shape, at, yaw), color, kind, light=light)
    h, stone = w / 2, np.sqrt(np.array(u['wall'] or (.4, .39, .37)) * .92)
    if u['drop'] > .04:
        add(box(0, -u['drop'] - .1, .2, w + .04, u['drop'] + .1, .44), stone, GRANITE)
    for x in (-h, h):
        if u['square']:
            add(panel(x - .42, x + .42, 0, high + .5, .62), stone, GRANITE, .16)
        else:
            add(rod((x, 0, .42), (x, high + .3, .42), .40, sides=12)[0], stone, GRANITE, .16)
        add(panel(x - .55, x + .55, 0, .3, .8), stone, GRANITE)
    add(panel(-h, h, high, high + .55, .5), stone, GRANITE, .16)
    add(quad((-h, high - .01, .1), (h, high - .01, .1), (h, high - .01, .5), (-h, high - .01, .5)), WARM, GLOW, 0)
    for y in np.arange(2.75, high - .8, 2.2):                 # 유리벽의 가로대
        add(panel(-h + .3, h - .3, y, y + .07, .16), METAL)
    if u['door']:
        door(add, 0, 2.6, 2.5)
        if not u['bare']:
            add(box(0, 3.1, 1.1, min(w, 6.4), .18, 2.0), DARK, light=.05)
            add(box(0, 3.07, 1.1, min(w, 6.4) - .6, .03, .1), WARM, GLOW, 0)


def unit(m, u, rng):
    at, yaw, w, tone = np.array(u['at']), u['yaw'], u['wide'], u['tone']
    add = lambda shape, color, kind=PLAIN, light=.10: m.add(place_at(m, shape, at, yaw), color, kind, light=light)
    h, pier = w / 2, PIERS[int(tone * 50) % 5]
    top = 4.5 if u['market'] else 4.35
    if u['drop'] > .04:                                       # 비탈에서는 높은 쪽에 바닥을 맞추고 낮은 쪽은 돌 기단으로 메운다
        add(box(0, -u['drop'] - .1, .2, w + .04, u['drop'] + .1, .44), pier, GRANITE)
    # 칸 사이의 기둥과 간판 위의 처마 띠
    add(panel(h - .22, h + .02, 0, top, .24), pier, GRANITE)
    add(panel(-h - .02, -h + .22, 0, top, .24), pier, GRANITE)
    add(panel(-h, h, top, top + .16, .42), pier, GRANITE)
    if u['kind'] == 'shut':
        return
    if u['kind'] in ('entry', 'lobby', 'hall'):
        head = 3.3 if u['market'] or u['kind'] == 'hall' else 3.9
        add(panel(-h + .2, h - .2, head, top, .12), '#3c4043')
        add(panel(-h + .3, h - .3, head + .03, head + .08, .15), WARM, GLOW)
        door(add, 0, 2.6 if u['kind'] == 'entry' else 1.7)
        if u['kind'] == 'entry' and not u['bare']:                             # 현관: 떠 있는 처마와 두 기둥, 화분
            e = min(h, 3.4)
            deep = 2.0
            add(box(0, 3.02, deep / 2 + .1, e * 2, .22, deep), DARK, light=.04)
            add(quad((-e + .15, 3.01, .2), (e - .15, 3.01, .2), (e - .15, 3.01, deep - .05), (-e + .15, 3.01, deep - .05)), '#6b655a', light=1.4)
            for z in (.6, 1.5):
                add(box(0, 2.985, z, e * 1.6, .02, .07), WARM, GLOW)
            for s in (-1, 1):
                add(box(s * (e - .3), 0, deep - .15, .16, 3.02, .16), METAL)
                add(box(s * (e + .1), 0, .75, .7, .55, .7), '#55585a', GRANITE)
                add(box(s * (e + .1), .5, .75, .6, .75, .6), '#3a5a24', LEAF)
        return
    # 점포: 문, 창 아래 턱, 차양
    door(add, (h - 1.3) * (1 if tone > .5 else -1), 1.5, 2.35)
    if u['bare']:                                             # 바로 앞에 승차대 지붕이 있다
        return
    if (tone * 7) % 1 < (.55 if u['market'] else .4):
        a, b = AWNING[int(tone * 97) % 5]
        n, deep = max(6, int(w / .45)), .95
        x = np.linspace(-h + .25, h - .25, n + 1)
        for i in range(n):
            c = a if i % 2 else b
            add(quad((x[i], 2.62, deep), (x[i + 1], 2.62, deep), (x[i + 1], 3.22, .2), (x[i], 3.22, .2)), c, light=.22)
            add(quad((x[i], 2.42, deep), (x[i + 1], 2.42, deep), (x[i + 1], 2.62, deep), (x[i], 2.62, deep)), c, light=.22)
        add(quad((x[-1], 2.60, deep), (x[0], 2.60, deep), (x[0], 3.20, .2), (x[-1], 3.20, .2)), a, light=.5)
    else:                                                     # 간판을 비추는 갈고리등
        for c in np.linspace(-h * .6, h * .6, max(2, int(w / 2.2))):
            add(box(c, 4.36, .55, .035, .03, .62), DARK)
            add(box(c, 4.28, .84, .14, .08, .12), WARM, GLOW)
    if rng.random() < .35:                                    # 입간판이나 화분
        c = (h - 1.0) * (-1 if tone > .5 else 1)
        if rng.random() < .5:
            add(box(c, .06, .75, .55, .95, .14), DARK)
            add(box(c, .16, .825, .47, .75, .01), ('#f0e0b8', '#bfe0d0', '#f2c0a0')[int(tone * 31) % 3], GLOW, 0)
        else:
            add(box(c, 0, .6, .45, .42, .45), '#6d4a36')
            add(box(c, .4, .6, .5, .6, .5), '#3a5a24', LEAF)


def rooftop(m, r, rng, tops, taken):
    """tops는 그려진 지붕의 높이, taken은 이미 놓은 설비의 (지붕, 자리)."""
    at, n = np.array(r['at']), np.array(r['n'])
    yaw, top = math.atan2(n[0], n[1]), r['top']
    add = lambda shape, color, kind=PLAIN, light=.05: m.add(place_at(m, shape, np.array([at[0], top, at[1]]), yaw), color, kind, light=light)
    w = r['wide']
    if 'ad' in r:                                             # 광고판의 틀: 다리, 가로대, 아래 등
        a, b = r['ad']['w'], r['ad']['h']
        for x in np.linspace(-a * .42, a * .42, 4):
            add(box(x, 0, -1.42, .14, b + 1.3, .14), DARK)
            add(rod((x, 0, -3.4), (x, b, -1.5), .06, sides=5)[0], DARK)
        for y in (1.0, 1.2 + b):
            add(box(0, y, -1.25, a + .3, .16, .42), DARK)
        for x in np.linspace(-a * .4, a * .4, 5):
            add(box(x, 1.02, -.55, .05, .05, .9), DARK)
            add(box(x, 1.05, -.12, .30, .10, .16), WARM, GLOW)
    v = np.array([n[1], -n[0]])

    def put(x, z, wide, deep, *shapes):
        """설비 하나. 바닥 전체가 평평한 지붕에 닿는 가까운 자리로 옮기고, 자리가 없으면 놓지 않는다."""
        for dx, dz in sorted(((a, b) for a in np.arange(-6, 6.1, .75) for b in np.arange(-3, 6.1, .75)), key=lambda o: math.hypot(*o)):
            if abs(x + dx) + wide / 2 > max(w / 2, abs(x) + wide / 2) or z + dz + deep / 2 > max(-.3, z + deep / 2):
                continue
            foot = np.array([at + v * (x + dx + a * wide) + n * (z + dz + b * deep) for a in np.linspace(-.5, .5, 5) for b in np.linspace(-.5, .5, 5)])
            high, area = tops(foot), shapely.MultiPoint(foot).convex_hull
            if not np.isfinite(high).all() or np.ptp(high) > .1 or any(area.intersects(o) for name, o in taken if name != id(r) or dx or dz):
                continue
            taken.append((id(r), area))
            for shape, color, *kind in shapes:
                add(shape + [dx, high.min() - top, dz], color, *kind)
            return

    # 설비: 계단실, 물탱크, 실외기 줄
    x = float(rng.uniform(-.25, .25)) * w
    size = min(6.0, w * .35)
    put(x, -7, size, 4.2, (box(x, 0, -7, size, 3.0, 4.2), '#6a6c6e'), (box(x, 3.0, -7, size + .4, .16, 4.6), '#4c4f52'))
    side = -1 if x > 0 else 1
    if r['high'] < 45:
        if rng.random() < .6:
            c = x + side * (size * .5 + 1.8)
            put(c, -6.5, 2.1, 2.1, *((box(c + q, 0, -6.5, .1, 1.1, 1.6), DARK) for q in (-.7, .7)), (rod((c, 1.1, -6.5), (c, 3.1, -6.5), 1.05, sides=12)[0], rng.choice(['#3f6f9a', '#b8a25a', '#8f9496'])))
        for i in range(int(rng.integers(2, 5))):
            c = side * w * .2 + side * i * 1.15
            if abs(c) < w / 2 - .6:
                put(c, -2.2, .95, .95, (box(c, .15, -2.2, .95, .95, .42), '#a9aba8'))
    else:                                                     # 높은 건물은 가림벽과 항공 장애등
        put(-x, -5, w * .4, 5, (box(-x, 0, -5, w * .4, 4.0, 5), '#565a5e'))
        for s in (-1, 1):
            c = s * (w / 2 - .6)
            put(c, -.7, .28, .28, (box(c, 0, -.7, .08, 1.6, .08), DARK), (box(c, 1.6, -.7, .28, .34, .28), '#ff2a18', GLOW))


def main():
    data = json.loads((WORK / 'frontage.json').read_text())
    for old in OUT.glob('front_*'):
        old.unlink()
    rng = np.random.default_rng(12)
    groups = {}
    model = lambda s: groups.setdefault(int(s // REGION), Model(f'front_{int(s // REGION)}', .01))
    for u in data['units']:
        grand(model(u['s']), u) if u['kind'] == 'grand' else unit(model(u['s']), u, rng)
    tops, taken = Surface(('building_roof',)), []
    for r in data['roofs']:
        if r['wide'] > 5:
            rooftop(model(r['s']), r, rng, tops, taken)
    for one in data['planters']:
        plaza.planter(model(one['s']).add, one)
    plaza.build(lambda z: groups.setdefault(f'plaza{int(-z // 260)}', Model(f'front_plaza{int(-z // 260)}', .01)), data['plaza'])
    for m in groups.values():
        m.write(OUT)


if __name__ == '__main__':
    main()
