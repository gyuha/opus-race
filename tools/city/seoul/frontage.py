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
from kit import GLOW, GRANITE, LEAF, PLAIN, WOOD, Model, beam, box, rod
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
    if u['glass']:                                             # 유리가 바닥까지 내려오는 건물: 돌기둥 대신 가는 쇠기둥
        for x in (-h, h):
            add(rod((x, 0, .2), (x, high + .3, .2), .11, sides=8)[0], METAL)
    for x in () if u['glass'] else (-h, h):
        if u['square']:
            add(panel(x - .42, x + .42, 0, high + .5, .62), stone, GRANITE, .16)
        else:
            add(rod((x, 0, .42), (x, high + .3, .42), .40, sides=12)[0], stone, GRANITE, .16)
        add(panel(x - .55, x + .55, 0, .3, .8), stone, GRANITE)
    add(panel(-h, h, high, high + .55, .5), stone, GRANITE, .16)
    add(quad((-h, high - .01, .1), (h, high - .01, .1), (h, high - .01, .5), (-h, high - .01, .5)), '#cfe0ff' if u['glass'] else WARM, GLOW, 0)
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
        add(panel(-h + .3, h - .3, head + .02, head + .11, .15), '#c9a878', GLOW)
        door(add, 0, 2.6 if u['kind'] == 'entry' else 1.7)
        if u['kind'] == 'entry' and not u['bare']:                             # 현관: 떠 있는 처마와 두 기둥, 화분
            e = min(h, 3.4)
            deep = 2.0
            add(box(0, 3.02, deep / 2 + .1, e * 2, .22, deep), DARK, light=.04)
            add(quad((-e + .15, 3.01, .2), (e - .15, 3.01, .2), (e - .15, 3.01, deep - .05), (-e + .15, 3.01, deep - .05)), '#6b655a', light=1.4)
            for z in (.6, 1.5):
                add(box(0, 2.985, z, e * 1.6, .03, .11), '#c9a878', GLOW)
            for s in (-1, 1):
                add(box(s * (e - .3), 0, deep - .15, .16, 3.02, .16), METAL)
                add(box(s * (e + .1), 0, .75, .7, .55, .7), '#55585a', GRANITE)
                add(box(s * (e + .1), .5, .75, .6, .75, .6), '#3a5a24', LEAF)
        return
    # 점포: 문, 창 아래 턱, 차양
    door(add, (h - 1.3) * (1 if tone > .5 else -1), 1.5, 2.35)
    if u['bare']:                                             # 바로 앞에 승차대 지붕이 있다
        return
    if (tone * 7) % 1 < (.3 if u['market'] else .2):
        a, b = AWNING[int(tone * 97) % 5]
        b = b if (tone * 23) % 1 < .35 else a                 # 줄무늬는 셋 가운데 하나, 나머지는 한 색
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


def wall(m, w, rng):
    """상가 건물의 벽에 붙은 것: 옥상 난간벽과 난간, 층 띠, 창턱과 창 위의 눈썹, 홈통, 실외기, 배기관, 밖으로 나온 계단실, 계량기함."""
    at, h, top, tone = np.array(w['at']), w['wide'] / 2, w['top'], w['tone']
    add = lambda shape, color, kind=PLAIN, light=.07: m.add(place_at(m, shape, at, w['yaw']), color, kind, light=light)
    pick = lambda k: (tone * k) % 1
    trim = ('#8c867b', '#6f7173', '#a39a8a', '#55585b', '#7a6656')[int(pick(97) * 5)]
    add(box(0, top - .12, -.02, w['wide'] + .16, .42, .46), trim, GRANITE)                            # 난간벽의 갓돌
    add(panel(-h, h, top - .55, top - .45, .10), trim, GRANITE)
    if pick(13) < .55:
        for y in (.72, 1.02):
            add(box(0, top + y, -.22, w['wide'] - .3, .045, .045), METAL)
        for x in np.linspace(-h + .2, h - .2, max(2, int(w['wide'] / 1.8) + 1)):
            add(box(x, top + .3, -.22, .045, .74, .045), METAL)
    add(panel(-h, h, w['first'] - .18, w['first'] + .10, .17), trim, GRANITE)
    levels = [k for k in range(int((top - w['first']) / w['storey'] + .1)) if w['first'] + (k + 1) * w['storey'] < top - .5]
    sill, tall = w['storey'] * (1 - w['up']) * .55, w['storey'] * w['up']
    bay, glass = w['bay'], w['bay'] * w['across']
    column = lambda j: (j + .5) * bay - h
    stair = None
    if w['wide'] > 9 and pick(29) < .45:                      # 계단실: 벽보다 앞으로 나와 옥상 위까지 솟고 층마다 불 켜진 좁은 창이 있다
        stair = 0 if pick(31) < .5 else w['bays'] - 1
        x, half = column(stair), min(bay * .5, 1.35)
        add(box(x, w['first'] + .1, -.6, half * 2, top + 2.3 - w['first'], 1.9), trim, GRANITE)
        add(box(x, top + 2.4, -.6, half * 2 + .2, .14, 2.1), '#4a4d50')
        for k in levels:
            y = w['first'] + (k + .55) * w['storey']
            add(panel(x - .42, x + .42, y - .08, y + 1.35, .40, .3), '#3a3d40')
            add(quad((x - .35, y, .41), (x + .35, y, .41), (x + .35, y + 1.28, .41), (x - .35, y + 1.28, .41)), '#e8d9b4', GLOW, 0 if pick(7) < .7 else .02)
    brow = pick(41) < .4
    for k in levels:
        y = w['first'] + k * w['storey'] + sill
        if w['punched']:
            for j in range(w['bays']):
                if j != stair:
                    add(panel(column(j) - glass / 2 - .08, column(j) + glass / 2 + .08, y - .11, y, .15), trim, GRANITE)
                    if brow:
                        add(panel(column(j) - glass / 2 - .08, column(j) + glass / 2 + .08, y + tall, y + tall + .09, .24), trim, GRANITE)
        elif k:
            add(panel(-h, h, y - sill * .5 - .06, y - sill * .5 + .06, .09), trim, GRANITE)
    for s in (-1, 1):                                        # 홈통과 고리
        if s < 0 or w['wide'] > 12:
            x = s * (h - .28)
            add(rod((x, .15, .12), (x, top - .1, .12), .055, sides=5)[0], '#7d8184')
            add(box(x, top - .42, .12, .26, .24, .2), '#7d8184')
            for y in np.arange(1.6, top - 1, 2.8):
                add(box(x, y, .09, .17, .05, .16), '#5d6164')
    for _ in range(int(rng.integers(1, 3 + w['bays'] // 2)) if levels else 0):                          # 실외기와 받침, 내려가는 배관
        j, k = int(rng.integers(w['bays'])), int(rng.choice(levels))
        if j == stair:
            continue
        x, y = column(j) + rng.uniform(-.2, .2) * glass, w['first'] + k * w['storey'] + sill - .86
        if y < max(w['first'], 4.5) + .12:                    # 1층 간판과 처마 띠를 가리지 않게 위층으로 올린다
            y += w['storey'] * math.ceil((max(w['first'], 4.5) + .12 - y) / w['storey'])
        if y > top - 1.2:
            continue
        add(box(x, y, .29, .84, .62, .32), '#b4b2aa')
        t = np.arange(9) * math.pi / 4
        fan = np.stack([x - .14 + .23 * np.cos(t), y + .31 + .23 * np.sin(t), np.full(9, .455)], -1)
        add(np.stack([np.repeat([[x - .14, y + .31, .455]], 8, 0), fan[:-1], fan[1:]], 1), '#34383b')
        add(box(x, y - .05, .24, .9, .05, .46), '#44484b')
        add(box(x + .48, y - .4, .05, .05, .8, .07), '#d5d2c8')
    if w['market'] and pick(53) < .4 and levels:             # 음식점의 배기관
        x = -h + .75
        add(rod((x, 3.3, .3), (x, top + .9, .3), .15, sides=8)[0], '#a7abad')
        for y in np.arange(3.6, top, 1.5):
            add(rod((x, y, .3), (x, y + .05, .3), .175, sides=8)[0], '#6f7376')
        add(rod((x, top + .9, .3), (x, top + 1.05, .65), .17, sides=8)[0], '#a7abad')
    x = h - .75
    add(box(x, 1.25, .1, .36, .5, .16), '#8d9194')
    add(box(x, 1.75, .06, .04, min(w['first'], 4) - 1.9, .05), '#8d9194')


BIKES = ('#3a6b4a', '#8a8f92', '#9a3a30', '#2f4a6a', '#c9ccca')


def thing(m, o):
    """보도의 시설물. +Z가 차도 쪽이다."""
    at, tone = np.array(o['at']), o['tone']
    add = lambda shape, color, kind=PLAIN, light=.06: m.add(place_at(m, shape[0] if isinstance(shape, tuple) else shape, at, o['yaw']), color, kind, light=light)
    pick = lambda k: (tone * k) % 1
    if o['kind'] == 'bollard':
        add(rod((0, -.05, 0), (0, .82, 0), .06, sides=8), '#9a9ea0')
        add(rod((0, .80, 0), (0, .86, 0), .068, .045, 8), '#6d7275')
        for y in (.60, .72):
            add(rod((0, y, 0), (0, y + .045, 0), .063, sides=8), '#d8a020')
        add(rod((0, 0, 0), (0, .04, 0), .11, sides=8), '#55595c')
    elif o['kind'] == 'planter':
        stone = pick(7) < .5
        add(box(0, 0, 0, 1.8, .46, .62), '#8f8c85' if stone else '#5a4634', GRANITE if stone else WOOD)
        for y, h in ((-.02, .07), (.42, .06)):
            add(box(0, y, 0, 1.88, h, .70), '#77746d' if stone else '#3c3f41', GRANITE if stone else PLAIN)
        if not stone:
            for x in (-.86, 0, .86):
                add(box(x, 0, 0, .07, .46, .66), '#3c3f41')
        bloom = ('#c8a030', '#a8487a', '#48602a', '#b8602a')[int(pick(13) * 4)]
        for i in range(5):
            plaza.bush(-.68 + i * .34, .44, .05 * math.sin(tone * 40 + i * 2), .24, .30 + .14 * pick(17 + i * 5), '#3a5a24' if (i + int(tone * 9)) % 2 else bloom, add, i)
    elif o['kind'] == 'rack':
        for x in (-.95, -.32, .32, .95):                      # ㄷ자 거치대
            for z in (-.32, .32):
                add(rod((x, 0, z), (x, .72, z), .024, sides=6), '#a4a8aa')
            add(rod((x, .72, -.33), (x, .72, .33), .024, sides=6), '#a4a8aa')
        for i, x in enumerate((-.75, -.12, .52)):             # 세워 둔 자전거: 바퀴 둘, 뼈대, 안장, 손잡이, 바구니
            if pick(19 + i * 7) > .62:
                continue
            paint, lean = BIKES[int(pick(23 + i * 11) * 5)], .05 * math.sin(tone * 50 + i)
            spot = lambda z, y: (x + lean * y, y, z)
            for z in (-.52, .52):
                a = np.arange(13) * math.tau / 12
                for p, q in zip(a, a[1:]):
                    add(beam(spot(z + .32 * math.cos(p), .34 + .32 * math.sin(p)), spot(z + .32 * math.cos(q), .34 + .32 * math.sin(q)), .035, .04), '#17191b')
                for p in a[:6:2]:
                    add(beam(spot(z - .3 * math.cos(p), .34 - .3 * math.sin(p)), spot(z + .3 * math.cos(p), .34 + .3 * math.sin(p)), .008, .008), '#9a9ea0')
            for a, b in (((-.52, .34), (-.08, .30)), ((-.08, .30), (-.24, .82)), ((-.52, .34), (-.21, .70)), ((-.08, .30), (.40, .74)), ((-.21, .70), (.38, .84)), ((.52, .34), (.36, .98))):
                add(beam(spot(*a), spot(*b), .035, .035), paint)
            add(box(x + lean * .8, .82, -.25, .13, .06, .26), '#1b1d1f')
            add(box(x + lean, .97, .34, .52, .03, .03), '#1b1d1f')
            add(box(x + lean * .8, .70, .60, .32, .24, .24), '#6d7275')
    elif o['kind'] == 'bin':
        for x, lid in ((-.24, '#3f6b8a'), (.24, '#4a4d50')):   # 일반과 재활용
            add(box(x, .06, 0, .44, .84, .44), '#7d8285')
            add(box(x, .90, 0, .47, .09, .47, taper=.86), lid)
            add(box(x, .66, .222, .28, .13, .012), '#101214')
            add(box(x, .22, .222, .30, .30, .012), '#989c9e')
            add(box(x, 0, 0, .36, .08, .36), '#33373a')
    elif o['kind'] == 'cabinet':
        wide, high = (1.15, 1.35) if pick(11) < .6 else (.75, 1.15)
        body = ('#7f8a84', '#8d9194', '#75807a')[int(pick(29) * 3)]
        add(box(0, -.02, 0, wide + .12, .14, .60), '#8a877f', GRANITE)
        add(box(0, .12, 0, wide, high, .48), body)
        add(box(0, .12 + high, 0, wide + .08, .06, .56), '#676e6b')
        for z in (-1, 1):
            f = z * .243
            add(box(0, .20, f, .014, high - .16, .012), '#3a3f3d')
            for x in (-wide / 4, wide / 4):
                for k in range(4):                            # 바람 빠지는 살
                    add(box(x, high - .16 + k * .055, f, wide * .32, .022, .014), '#454b49')
                add(box(x, .30 + k * 0, f, wide * .34, .010, .012), '#59605d')
            add(box(wide * .06, .72, f, .03, .16, .03), '#2c302f')
    else:                                                     # 지하철 환기구: 화강석 턱과 쇠살
        w, d, h = 4.0, 1.5, .42
        for x, z, a, b in ((0, d / 2, w, .2), (0, -d / 2, w, .2), (w / 2 - .1, 0, .2, d), (-w / 2 + .1, 0, .2, d)):
            add(box(x, -.05, z, a, h, b), '#8f8c85', GRANITE)
            add(box(x, h - .05, z, a + .06, .06, b + .06), '#a5a29b', GRANITE)
        add(quad((-w / 2, .18, d / 2), (w / 2, .18, d / 2), (w / 2, .18, -d / 2), (-w / 2, .18, -d / 2)), '#0b0c0d', light=.0)
        for x in np.arange(-w / 2 + .25, w / 2 - .2, .10):
            add(box(x, h - .09, 0, .022, .07, d - .2), '#8b9093')
        for z in (-.25, .25):
            add(box(0, h - .08, z, w - .3, .05, .03), '#73787b')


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
    for w in data['walls']:
        wall(model(w['s']), w, rng)
    for o in data['things']:
        thing(model(o['s']), o)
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
