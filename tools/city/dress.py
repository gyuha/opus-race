"""간판·매장·소품·보행자를 놓을 자리를 정해 public/data/dress.json에 쓴다. city.py와 look/textures.py 다음에 실행한다.

방향(yaw)은 물건의 앞(+Z)이 (sin, cos) = (x, z)를 향하는 각도다. 형식은 src/world/dress.ts의 Dress에 있다.
"""
import json
import math
import pickle

import numpy as np
import shapely
from shapely import LineString, STRtree

from city import CURB, Course, Terrain
from common import CACHE, PUBLIC, WORK

rng = np.random.default_rng(20260)
course, terrain = Course(), Terrain(Course())
data = pickle.load(open(WORK / 'dress.pickle', 'rb'))
walls, usage = data['walls'], np.array(data['usage'])
atlas = json.loads((CACHE.parent / 'signs/lit.json').read_text())
SPRITES = atlas['sprites']
KIND = {}
for number, sprite in enumerate(SPRITES):
    KIND.setdefault(sprite['kind'], []).append(number)
ID = {s['id']: i for i, s in enumerate(SPRITES)}

strip = course.strip
drive, walk = data['drive'], data['walk']
tri, owner = data['roof']
footprints = shapely.polygons(tri[:, :, [0, 2]])
footprint_tree = STRtree(footprints)
for g in (strip, drive, walk):
    shapely.prepare(g)
keep_out = strip.buffer(.7)
shapely.prepare(keep_out)

signs, shops, screens, props, paint, wires = [], [], [], {}, [], []
right = course.side


def ground(x, z):
    q = np.array([[x, z]])
    return float(terrain(q)[0]) + (0 if shapely.contains_xy(drive, x, z) else CURB)


def in_building(q, margin=0.0):
    points = shapely.points(np.atleast_2d(q))
    hit = np.zeros(len(points), bool)
    i, _ = footprint_tree.query(points, 'dwithin', distance=max(margin, 1e-6))
    hit[i] = True
    return hit


def at(s, offset):
    """코스 거리 s에서 중심선의 오른쪽으로 offset(음수는 왼쪽) 떨어진 점과 진행 방향."""
    s = s % course.length
    i = min(int(np.searchsorted(course.s, s, 'right')) - 1, len(course.p) - 1)
    j = (i + 1) % len(course.p)
    d = course.p[j] - course.p[i]
    n = np.linalg.norm(d)
    d = d / n
    r = right[i] / np.linalg.norm(right[i])
    return course.p[i] + d * (s - course.s[i]) + r * offset, d


def half(s, side=1):
    return float(np.interp(s % course.length, course.s, course.half if side > 0 else course.half_left))


def edge(sgn, step):
    """경계를 따라 step마다 (점, 진행 방향, 바깥 방향)."""
    line = course.right if sgn > 0 else course.left
    ring = LineString(np.vstack([line, line[:1]]))
    for t in np.arange(step / 2, ring.length - step / 2, step):
        a, b = (np.array(ring.interpolate(t + e).coords[0]) for e in (-.2, .2))
        d = (b - a) / np.linalg.norm(b - a)
        yield (a + b) / 2, d, np.array([-d[1], d[0]]) * sgn


yaw_of = lambda n: math.atan2(n[0], n[1])


def sign(sprite, x, y, z, yaw, w, h, depth=.18, glow=1.0, both=False):
    signs.append([sprite, x, y, z, yaw, w, h, depth, glow, int(both)])


def prop(name, x, y, z, yaw=0.0, scale=1.0):
    props.setdefault(name, []).append([x, y, z, yaw, scale])


class Deck:
    """섞은 카드처럼 뽑아, 같은 그림이 가까이서 되풀이되지 않게 한다."""

    def __init__(self, cards):
        self.cards, self.used = list(cards), []
        self.pile = []

    def draw(self, x, z, gap):
        recent = {c for c, a, b in self.used if math.hypot(a - x, b - z) < gap}
        for _ in range(2):
            if not self.pile:
                self.pile = list(rng.permutation(self.cards))
            for k, c in enumerate(self.pile):
                if c not in recent:
                    self.pile.pop(k)
                    self.used.append((c, x, z))
                    return int(c)
            self.pile += list(rng.permutation(self.cards))
        c = self.pile.pop(0)
        self.used.append((c, x, z))
        return int(c)


blades, fascias, directories, boards, posters = (Deck(KIND[k]) for k in ('blade', 'fascia', 'directory', 'board', 'poster'))
bright = Deck([i for i in KIND['fascia'] if SPRITES[i]['room'] in (0, 1, 7, 8, 13)])
vending, banners = Deck(KIND['vending']), Deck(KIND['banner'])

# ── 대형 전광판: (벽의 가운데 근처, 바깥 방향, 폭, 높이, 바닥에서의 높이, 첫 그림) ──────────────
SCREENS = [((-11, -31), (0, 1), 15.4, 20.0, 8.5, 0), ((-31, -39), (-.6, .8), 9.0, 12.0, 13.0, 5), ((-1, -41), (1, 0), 13.0, 9.5, 14.0, 3),
           ((34, -13), (0, 1), 12.5, 8.0, 15.0, 1), ((22, -17), (-.6, .7), 6.6, 11.0, 12.0, 6), ((22, -45), (-1, 0), 17.0, 9.5, 14.0, 2),
           ((-47, 35), (1, 0), 21.0, 12.5, 13.0, 4), ((-50, 12), (.6, -.8), 9.5, 14.0, 9.5, 7), ((-57, -28), (0, 1), 20.0, 9.0, 11.0, 6), ((-44, -29), (.4, .9), 8.0, 10.0, 11.0, 1),
           ((3, -78), (1, 0), 14.0, 8.0, 13.0, 7), ((110, -12), (0, 1), 11.0, 7.0, 12.0, 2), ((34, -90), (-1, 0), 9.0, 12.0, 11.0, 0)]
mid = walls['origin'] + walls['along'] * walls['width'][:, None] / 2
taken = {}
for (x, z), n, w, h, y, first in SCREENS:
    score = np.linalg.norm(mid - [x, z], axis=1) + 14 * (1 - walls['normal'] @ (np.array(n) / np.linalg.norm(n))) + 40 * (walls['width'] < w * .75) + 40 * (walls['high'] - walls['low'] < 12) + 60 * ((walls['flag'] & 1) == 0)
    k = int(np.argmin(score))
    w = min(w, walls['width'][k] * .94)
    g = walls['base'][k] + walls['ground'][k]
    h = min(h, walls['base'][k] + walls['high'][k] - g - y - 1)
    c = mid[k] + walls['normal'][k] * .35
    screens.append([c[0], g + y + h / 2, c[1], yaw_of(walls['normal'][k]), w, h, first])
    taken[k] = (y - .6, y + h + .6)

# ── 길에 면한 벽: 매장, 간판, 자판기 ────────────────────────────────────
COMMERCIAL = {'商業施設', '店舗等併用住宅', '業務施設', '不明', '宿泊施設', '作業所併用住宅'}
floor_height = lambda u, h: 3.0 if u in ('住宅', '共同住宅') else 3.9 if u == '業務施設' or h > 45 else 3.4
near_course = shapely.distance(strip, shapely.points(mid))
order = np.argsort(near_course)
arches = np.array([[-31, -27.0]])
for k in order:
    flag, w, n, a, f = walls['flag'][k], walls['width'][k], walls['normal'][k], walls['along'][k], walls['feature'][k]
    if not flag & 1 or w < 2.4 or near_course[k] > 95 or walls['low'][k] > walls['ground'][k] + 1.5:
        continue
    main, u = bool(flag & 2), usage[f]
    top = walls['base'][k] + walls['high'][k]
    tall = data['high'][f][1] - data['low'][f][1]
    yaw, shop_like = yaw_of(n), u in COMMERCIAL
    p = lambda t, out=0.0: walls['origin'][k] + a * t + n * out
    # 매장: 벽을 4~8m 칸으로 나눈다.
    count = max(1, round(w / rng.uniform(4.2, 7.5)))
    bay = w / count
    for i in range(count):
        c = p((i + .5) * bay, .07)
        g = ground(*p((i + .5) * bay, 1.0))
        if top - g < 3.4:
            continue
        h = min(3.1 if bay > 3 else 2.7, top - g - .3)
        roll = rng.random()
        open_ = shop_like and roll < (.94 if main else .72)
        width = min(bay - .3, 9.0)
        if not open_:
            shops.append([c[0], g, c[1], yaw, min(width, 3.2 if not shop_like else width), min(h, 2.6), 15, rng.random(), 1 if shop_like else 2])
            continue
        deck = bright if rng.random() < .3 else fascias
        card = deck.draw(*c, 70)
        shops.append([c[0], g, c[1], yaw, width, h, SPRITES[card]['room'], rng.random(), 0])
        if main and SPRITES[card]['room'] in (0, 1, 7, 8, 10) and bay > 3:
            for side in (-1, 1):
                if rng.random() < .75:
                    s = p((i + .5 + side * .3) * bay, .85)
                    prop('wagon', s[0], g, s[1], yaw)
        room = top - g - h
        if room > .7:
            ratio = SPRITES[card]['h'] / SPRITES[card]['w']
            sh = min(width * .96 * ratio, 1.15, room - .1)
            s = p((i + .5) * bay, .22)
            sign(card, s[0], g + h + .1 + sh / 2, s[1], yaw, min(sh / ratio, width * .98), sh, .3, 1.0)
        if main and rng.random() < .28:
            s = p((i + .08) * bay, 1.1)
            sign(banners.draw(*s, 40), s[0], g + 1.25, s[1], yaw + rng.uniform(-.5, .5), .52, 1.7, .012, .25, True)
            prop('post', s[0], g, s[1], yaw, .72)
        if rng.random() < .16:
            for q in range(rng.integers(1, 4)):
                s = p((i + .5) * bay + (q - 1) * 1.1, .5)
                if abs((q - 1) * 1.1) < bay / 2 - .4:
                    sign(vending.draw(*s, 3), s[0], g + .93, s[1], yaw, 1.02, 1.82, .72, .85)
        elif rng.random() < .3:
            s = p(i * bay + .5, .16)
            card = posters.draw(*s, 30)
            sign(card, s[0], g + 1.65, s[1], yaw, .95, 1.34, .1, .6)
    if not shop_like or tall < 9:
        continue
    g = walls['base'][k] + walls['ground'][k] + CURB
    free = lambda lo, hi: k not in taken or hi < taken[k][0] + g or lo > taken[k][1] + g
    # 모서리에 층층이 달린 세로 돌출 간판
    ends = [.55] if w < 9 else [.55, w - .55]
    for t in ends:
        if w < 3.4 or rng.random() > (.9 if main else .55):
            continue
        y, limit = g + rng.uniform(4.5, 5.2), min(top - .6, g + 32)
        size = rng.uniform(.95, 1.35) if main else rng.uniform(.75, 1.05)
        if rng.random() < .3:
            card = directories.draw(*p(t), 60)
            h = size * SPRITES[card]['h'] / SPRITES[card]['w']
            if y + h < limit:
                s = p(t, size / 2 + .2)
                sign(card, s[0], y + h / 2, s[1], yaw_of(a), size, h, .2, .85, True)
                y += h + .25
        while rng.random() < .87:
            card = blades.draw(*p(t), 85)
            h = size * SPRITES[card]['h'] / SPRITES[card]['w']
            if y + h > limit:
                break
            s = p(t, size / 2 + .2)
            sign(card, s[0], y + h / 2, s[1], yaw_of(a), size, h, .24, rng.choice([1, 1, 1, 1.15, .8, .06], p=[.3, .2, .2, .12, .13, .05]), True)
            y += h + rng.choice([.12, .3, 1.2])
    # 층 사이의 가로 간판과 벽면 광고
    step = floor_height(u, tall)
    if near_course[k] < 60 and tall < 45:
        level = 2
        while g + step * level + 1.2 < min(top, g + 26):
            y = g + step * level + .25
            if w > 4 and rng.random() < (.34 if main else .16) and free(y - 1, y + 1.5):
                card = fascias.draw(*p(w / 2), 60)
                sw = min(rng.uniform(3.2, 6.0), w * .75)
                sh = sw * SPRITES[card]['h'] / SPRITES[card]['w']
                s = p(rng.uniform(sw / 2 + .4, w - sw / 2 - .4) if w > sw + 1 else w / 2, .14)
                sign(card, s[0], y, s[1], yaw, sw, sh, .2, rng.uniform(.6, 1.0))
            level += 1
    if w > 9 and top - g > 15 and k not in taken and rng.random() < (.5 if main else .2):
        card = boards.draw(*p(w / 2), 130)
        bw = min(w * .7, rng.uniform(6, 11), (top - g - 9) * 1.5)
        s = p(w / 2 + rng.uniform(-.5, .5) * (w - bw) * .8, .2)
        sign(card, s[0], rng.uniform(g + 6.5 + bw / 3, top - 1 - bw / 3), s[1], yaw, bw, bw / 1.5, .3, .8)

# ── 옥상: 급수탑, 실외기, 안테나, 광고판 ───────────────────────────────
area = shapely.area(footprints)
centers = tri.mean(1)
for f in range(len(usage)):
    height = data['high'][f][1] - data['low'][f][1]
    face = np.where(owner == f)[0]
    c = (data['low'][f] + data['high'][f])[[0, 2]] / 2
    away = strip.distance(shapely.Point(c))
    if height < 9 or not len(face) or away > 110:
        continue
    top = face[tri[face, 0, 1] > data['high'][f][1] - max(4, height * .12)]
    if not len(top):
        continue
    for _ in range(int(np.clip(area[top].sum() / 60, 1, 6))):
        t = rng.choice(top, p=area[top] / area[top].sum())
        if area[t] < 6:
            continue
        r = np.sort(rng.random(2)) * .5 + .25
        q = tri[t, 0] * r[0] + tri[t, 1] * (r[1] - r[0]) + tri[t, 2] * (1 - r[1])
        prop(rng.choice(['roof_unit', 'roof_unit', 'water_tank', 'water_drum']), q[0], q[1], q[2], rng.integers(4) * math.pi / 2 + .2)
    if height > 24:
        corners = tri[top].reshape(-1, 3)
        for q in corners[[np.argmin(corners @ [1, 0, 1]), np.argmax(corners @ [1, 0, 1])]] if height > 55 else corners[:1]:
            q = q * .92 + np.append(c, 0)[[0, 2, 1]] * .08 * [1, 0, 1] + [0, q[1] * .08, 0]
            prop('antenna', q[0], q[1], q[2], 0, .9 if height > 55 else .6)
    if 11 < height < 48 and away < 22 and rng.random() < .42:
        own = np.where((walls['feature'] == f) & ((walls['flag'] & 2) > 0) & (walls['width'] > 5))[0]
        if len(own):
            k = own[np.argmax(walls['width'][own])]
            bw = min(walls['width'][k] * .9, 11.0)
            s = mid[k] - walls['normal'][k] * .8
            # 달려오는 차를 향해 살짝 돌린다.
            _, d = at(course.s[course.tree.nearest(shapely.Point(s))], 0)
            n = walls['normal'][k] * .8 - d * .6
            sign(boards.draw(*s, 160), s[0], walls['base'][k] + walls['high'][k] + 1.0 + bw / 3, s[1], yaw_of(n), bw, bw / 1.5, .35, .85)

# 벽걸이 실외기: 골목 쪽 벽
side = np.where(((walls['flag'] & 4) == 0) & (walls['width'] > 2.5) & (near_course < 45) & (walls['high'] - walls['low'] > 5) & ((walls['flag'] & 2) == 0))[0]
for k in side:
    f = walls['feature'][k]
    height = data['high'][f][1] - data['low'][f][1]
    if height > 34 or usage[f] in ('業務施設', '官公庁施設'):
        continue
    step = floor_height(usage[f], height)
    for level in range(1, int((walls['high'][k] - walls['ground'][k]) / step)):
        if rng.random() < .3:
            t = rng.uniform(.8, walls['width'][k] - .8)
            q = walls['origin'][k] + walls['along'][k] * t + walls['normal'][k] * .02
            prop('ac_unit', q[0], walls['base'][k] + walls['ground'][k] + level * step + .1, q[1], yaw_of(walls['normal'][k]))

# ── 길가: 가드파이프, 볼라드, 바리케이드, 가로등, 신호등, 표지 ─────────────────
bands = shapely.union_all([LineString(c).buffer(w / 2, cap_style='flat') for c, w in data['crossings']]).buffer(1.0)
shapely.prepare(bands)
closed = []  # 바리케이드로 막은 곳


def footing(q, sgn, gap):
    """기둥을 세울 곳. 노면 폭이 갑자기 넓어지는 곳에서는 at()이 노면 안을 가리키므로, 가장 가까운 실제 경계 밖 보도로 옮긴다."""
    if strip.distance(shapely.Point(q)) > gap - .25:
        return q
    spots = [p + out * gap for p, d, out in edge(sgn, 1.0)]
    spots = [p for p in spots if not shapely.contains_xy(drive, *p) and not in_building(p, .6)[0] and strip.distance(shapely.Point(p)) > gap - .1]
    return min(spots, key=lambda p: np.linalg.norm(p - q))


for sgn in (-1, 1):
    for p, d, out in edge(sgn, 2.0):
        q, outside = p + out * .55, p + out * 1.5
        y, yaw = ground(*q), yaw_of(-out)
        if shapely.contains_xy(drive, *outside):
            closed.append((p, out))
            y -= 0 if shapely.contains_xy(drive, *q) else CURB
            prop('barricade' if len(closed) % 5 else 'water_barrier', q[0], y, q[1], yaw)
            if len(closed) % 5 == 3:
                e = q + out * .8
                prop('beacon', e[0], ground(*e), e[1], yaw)
        elif shapely.contains_xy(bands, *q):
            prop('bollard', q[0], y, q[1])
        elif not in_building(q)[0]:
            prop('guardpipe', q[0], y, q[1], yaw)
    for s in np.arange(12.0 + 13 * (sgn > 0), course.length, 26.0):
        q, d = at(s, sgn * (half(s, sgn) + 1.05))
        if 548 < s < 594 or shapely.contains_xy(drive, *q) or in_building(q, .6)[0]:
            continue
        q = footing(q, sgn, 1.05)
        prop('lamp', q[0], ground(*q), q[1], yaw_of(at(s, 0)[0] - q))

# 고가 밑 보도의 천장등
for sgn in (-1, 1):
    for s in np.arange(553, 592, 5.2):
        q, d = at(s, sgn * (half(s, sgn) + 2.6))
        prop('tube', q[0], ground(*q), q[1], yaw_of(d))

PLACES = {'placeMiyamasu': (150, -4), 'placeScramble': (20, 5), 'placeJingumae': (415, -1010), 'placeOmotesando': (1010, -640)}
stops = []
for c, _ in data['crossings']:
    line = LineString(c)
    if line.intersection(strip).length > 6:
        m = line.interpolate(.5, normalized=True)
        stops.append(float(course.s[course.tree.nearest(m)]))
stops = sorted(stops)
groups = [[stops[0]]]
for s in stops[1:]:
    groups[-1].append(s) if s - groups[-1][-1] < 22 else groups.append([s])
for g in groups:
    for s, sgn, back in ((g[-1] + 5, -1, 1), (g[0] - 5, 1, -1)):
        q, d = at(s, sgn * (half(s, sgn) + .8))
        if in_building(q, .3)[0] or 550 < s < 592:
            continue
        q = footing(q, sgn, .8)
        yaw, y = yaw_of(-d * back), ground(*q)
        prop('signal_go', q[0], y, q[1], yaw)
        arm = np.array([math.cos(yaw), -math.sin(yaw)])
        for name, c in PLACES.items():
            if np.linalg.norm(q - c) < 45:
                e = q + arm * 1.6
                sign(ID[name], e[0], y + 5.75, e[1], yaw, 1.7, .425, .05, .55)
GUIDES = [('guideMiyamasu', 428), ('guideScramble', 520), ('guideJingu', 694), ('guideJingu', 1010), ('guideMeiji', 1215), ('guideMeiji', 1560), ('guideOmotesando', 1830), ('guideOmotesando', 2300), ('guideAoyama', 2620), ('guideAoyama', 90)]
for name, s in GUIDES:
    q, d = at(s, -(half(s, -1) + .75))
    q = footing(q, -1, .75)
    yaw, y = yaw_of(-d), ground(*q)
    prop('gantry', q[0], y, q[1], yaw)
    e = q + np.array([math.cos(yaw), -math.sin(yaw)]) * 3.6
    sign(ID[name], e[0], y + 6.55, e[1], yaw, 3.52, 2.2, .06, .42)
for i, s in enumerate(np.arange(60, course.length, 85)):
    q, d = at(s, -(half(s, -1) + .7))
    if shapely.contains_xy(drive, *q) or in_building(q, .2)[0]:
        continue
    q = footing(q, -1, .7)
    yaw, y = yaw_of(-d), ground(*q)
    prop('post', q[0], y, q[1], yaw)
    for j, name in enumerate([('limit40', 'noStopping'), ('crossing',), ('noStopping',)][i % 3]):
        sign(ID[name], q[0] - d[0] * .05, y + 2.72 - j * .62, q[1] - d[1] * .05, yaw, .6, .6, .03, .3)

# ── 노면 도색: 추격 카메라에서 읽히도록 글자를 폭의 네 배쯤으로 늘인다. 횡단보도와 정지선을 피한다 ─────────
clear = shapely.union_all([LineString(c).buffer(w / 2, cap_style='flat') for c, w in data['crossings']]).buffer(3.0)
for i, s in enumerate(np.arange(90, course.length - 30, 58)):
    name = ['paint40', 'paintSlow', 'paintSchool', 'paintCaution'][i % 4]
    w, h = 2.5, 7.0
    for shift in (0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20):
        q, d = at(s + shift, -half(s + shift) * .33)
        box = LineString([q - d * h / 2, q + d * h / 2]).buffer(w / 2, cap_style='flat')
        if not box.intersects(clear) and strip.contains(box):
            paint.append([ID[name], q[0], ground(*q) - (0 if shapely.contains_xy(drive, *q) else CURB), q[1], yaw_of(-d), w, h])
            break

# ── 특수: 센터가이 아치, 109, 역 간판 ─────────────────────────────────
x, z = arches[0]
sign(ID['centerGai'], x, ground(x, z) + 6.4, z, yaw_of((.72, .7)), 13.5, 2.25, .5, 1.1, True)
for e in (-6.6, 6.6):
    prop('utility_pole', x + e * .7, ground(x, z) - 3.4, z - e * .72)
k = int(np.argmin(np.linalg.norm(mid - [48, 18], axis=1) + 60 * (walls['width'] < 8) + 30 * (1 - walls['normal'] @ [0, -1])))
s = mid[k] + walls['normal'][k] * .3
sign(ID['station'], s[0], walls['base'][k] + walls['ground'][k] + 5.2, s[1], yaw_of(walls['normal'][k]), 10.0, 1.4, .3, 1.0)
# 109: 원통 탑(중심과 반지름은 모델에서 잰 값) 위쪽에 글자를 하나씩 둥글게 붙인다.
cx, cz, r, roof = -142.0, -9.5, 5.95, 49.9
for i, digit in enumerate('109'):
    a = math.radians(88 + (i - 1) * 36)
    sign(ID[f'tower{digit}'], cx + math.sin(a) * r, roof - 4.2, cz + math.cos(a) * r, a, 3.5, 5.0, .02, 1.3)

# 원통 앞의 세로 광고와, 스크램블에서 보이는 양 날개의 대형 광고: (벽의 가운데, 벽을 따라 간 거리, 높이, 그림, 폭)
sign(ID['poster1'], cx + r + .1, 18.6, cz, math.radians(90), 7.6, 10.7, 1.3, .9)
of109 = np.array([data['id'][f].startswith('bldg_aba50b67') for f in walls['feature']])
for c, t, y, card, w in (((-159.6, 4.1), 6.5, 22.0, 'poster9', 9.0), ((-159.6, 4.1), 19.5, 23.0, 'board6', 13.5), ((-159.6, 4.1), 33.0, 22.0, 'poster3', 9.0),
                         ((-156.4, -19.7), 8.7, 22.0, 'board12', 14.0), ((-173.2, -33.3), 8.0, 22.0, 'poster4', 9.0), ((-139.8, -17.9), 3.2, 20.5, 'poster6', 5.6)):
    k = int(np.argmin(np.linalg.norm(mid - c, axis=1) + 1e6 * ~of109))
    # 스크램블에 가까운 끝에서부터 잰다.
    a, width = walls['along'][k], walls['width'][k]
    q = walls['origin'][k] + a * (width - t if a[0] > 0 else t) + walls['normal'][k] * .35
    sign(ID[card], q[0], y, q[1], yaw_of(walls['normal'][k]), w, w * SPRITES[ID[card]]['h'] / SPRITES[ID[card]]['w'], .5, .95)

# ── JR 고가 밑의 벽(교대): 전선관, 배수관, 포스터 ──────────────────────────────
for a, b, cards in (((76.9, -14.69), (48.5, -13.21), (5, 13, 8, 3, 7)), ((48.9, 15.99), (80.2, 14.71), (2, 7, 12, 5, 9))):
    a, b = np.array(a), np.array(b)
    d = (b - a) / np.linalg.norm(b - a)
    n = np.array([-d[1], d[0]])
    n *= np.sign(-n[1] * a[1])  # 노면 쪽
    g = lambda q: float(terrain(np.array([q]))[0])
    for i, t in enumerate(np.arange(1.5, np.linalg.norm(b - a) - 1.4, 3.0)):
        q = a + d * t
        prop('conduit', q[0], g(q + n), q[1], yaw_of(n))
        if i % 3 == 1:
            prop('downpipe', q[0], g(q + n), q[1], yaw_of(n))
        elif i % 3 == 2 and i // 3 < len(cards):
            for k in (0, 1):
                e = q + d * (k * 1.45 + .7) + n * .05
                sign(ID[f'poster{(cards[i // 3] + k * 4) % 14}'], e[0], g(q + n) + 1.72, e[1], yaw_of(n), 1.15, 1.62, .07, .42)

# ── 건물이 물러난 곳: 재개발 공사장의 흰 가림막(渋谷駅 둘레의 실제 풍경) ──────────────
walls_near = STRtree(shapely.linestrings(np.stack([walls['origin'], walls['origin'] + walls['along'] * walls['width'][:, None]], 1)))
for sgn in (-1, 1):
    for p, d, out in edge(sgn, 3.0):
        q = p + out * 5.6
        s = float(course.s[course.tree.nearest(shapely.Point(p))])
        ray = LineString([p + out * 1.5, p + out * 17])
        if 556 < s < 660 or len(walls_near.query(ray, 'intersects')) or in_building(q, 1.5)[0] or drive.distance(shapely.Point(q)) < 2 and shapely.contains_xy(drive, *(p + out * 1.5)):
            continue
        if any(shapely.contains_xy(drive, *(p + out * t)) for t in (1.5, 3.5, 5.6, 7.5)) or shapely.contains_xy(keep_out, *q):
            continue
        g, yaw = ground(*q), yaw_of(-out)
        prop('hoarding', q[0], g, q[1], yaw)
        if rng.random() < .34:
            e = q - out * .1
            sign(posters.draw(*q, 40), e[0], g + 1.75, e[1], yaw, 1.25, 1.76, .03, .3)

# ── 옆길의 택시 ──────────────────────────────────────────────────
used = []
for line in data['cross'] + [a for a in data['alleys'] if len(a) > 1]:
    line = LineString(line)
    if line.distance(strip) > 60 or line.length < 8:
        continue
    for t in np.arange(3, line.length - 3, 6.2):
        if rng.random() > .5:
            continue
        a, b = (np.array(line.interpolate(v).coords[0]) for v in (t - .5, t + .5))
        d = (b - a) / max(np.linalg.norm(b - a), 1e-6)
        for lane in (-1, 1):
            q = (a + b) / 2 + np.array([d[1], -d[0]]) * lane * 1.75
            if not (9 < strip.distance(shapely.Point(q)) < 60) or not shapely.contains_xy(drive, *q) or not drive.contains(shapely.Point(q).buffer(1.3)):
                continue
            if any(np.linalg.norm(q - v) < 5.6 for v in used) or rng.random() < .45 or in_building(q, 1)[0]:
                continue
            used.append(q)
            # 왼쪽 통행: 진행 방향의 왼쪽 차로에 있다.
            prop('taxi', q[0], float(terrain(q[None])[0]), q[1], yaw_of(d * lane))

# ── 뒷골목의 전신주와 전선 ─────────────────────────────────────────
for line in data['alleys']:
    line = LineString(line)
    if line.length < 20 or line.distance(strip) > 45:
        continue
    previous = None
    for t in np.arange(4, line.length, 23):
        a, b = (np.array(line.interpolate(v).coords[0]) for v in (t - .5, min(t + .5, line.length)))
        d = (b - a) / max(np.linalg.norm(b - a), 1e-6)
        n = np.array([d[1], -d[0]])
        q = next((a + n * o for o in (1.9, -1.9, 2.6, -2.6, 1.3, -1.3) if not in_building(a + n * o, .25)[0] and not shapely.contains_xy(keep_out, *(a + n * o))), None)
        if q is None or strip.distance(shapely.Point(q)) > 85 or strip.distance(shapely.Point(q)) < 3:
            previous = None
            continue
        y = ground(*q)
        prop('utility_pole', q[0], y, q[1], yaw_of(d))
        if previous is not None:
            o, oy, on = previous
            for h, e in ((10.65, -.85), (10.65, -.45), (10.65, .45), (10.65, .85), (9.95, -.85), (9.95, .85), (7.6, .1), (7.2, .1), (6.65, .2)):
                wires.append([o[0] + on[0] * e, oy + h, o[1] + on[1] * e, q[0] + n[0] * e, y + h, q[1] + n[1] * e])
        previous = (q, y, n)

# ── 보행자. 노면에는 두지 않는다 ─────────────────────────────────
people, walkers = [], []


def stand(q, yaw, behind=False):
    # 막아 놓은 길의 바리케이드 뒤만 차도에 서도 된다.
    if shapely.contains_xy(keep_out, *q) or shapely.contains_xy(drive, *q) and not behind or in_building(q, .35)[0]:
        return
    if any((q[0] - p[0]) ** 2 + (q[1] - p[2]) ** 2 < .42 for p in people[-400:]):
        return
    umbrella = rng.random() < .55
    people.append([q[0], ground(*q), q[1], yaw, int(rng.integers(6)) * 2 + (0 if umbrella else 1), rng.random()])


for c, w in data['crossings']:
    line, scramble = LineString(c), w > 5
    for end, direction in ((np.array(c[0]), np.array(c[0]) - c[1]), (np.array(c[-1]), np.array(c[-1]) - c[-2])):
        direction = direction / np.linalg.norm(direction)
        across = np.array([direction[1], -direction[0]])
        for _ in range(150 if scramble else 26):
            q = end + direction * rng.gamma(2, 1.5 if scramble else 1.0) + across * rng.normal(0, w * .55)
            stand(q, yaw_of(-direction) + rng.normal(0, .5))
# 막은 길의 바리케이드 뒤에서 구경하는 사람들
for p, out in closed:
    for _ in range(5 if np.linalg.norm(p - [-10, 0]) < 60 else 2):
        q = p + out * (1.9 + rng.gamma(1.4, 1.0)) + np.array([out[1], -out[0]]) * rng.uniform(-1, 1)
        stand(q, yaw_of(-out) + rng.normal(0, .4), behind=True)
for s in np.arange(0, course.length, 1.0):
    busy = 380 < s < 980
    for sgn in (-1, 1):
        if rng.random() < (.34 if busy else .13):
            q, d = at(s, sgn * (half(s, sgn) + rng.uniform(1.3, 4.5)))
            stand(q, rng.uniform(-3.14, 3.14))
# 역 앞 광장
for _ in range(260):
    stand(np.array([rng.uniform(2, 44), rng.uniform(16, 62)]), rng.uniform(-3.14, 3.14))
for sgn in (-1, 1):
    for offset in (1.9, 2.6, 3.3, 4.2):
        grid = np.arange(0, course.length, 1.0)
        spots = np.array([at(s, sgn * (half(s, sgn) + offset))[0] for s in grid])
        wide = np.array([half(s, sgn) - half(s) for s in grid])
        ok = (wide < .1) & ~shapely.contains_xy(drive, spots[:, 0], spots[:, 1]) & ~in_building(spots, .4)
        start = None
        for i, good in enumerate([*ok, False]):
            if good and start is None:
                start = i
            if not good and start is not None:
                length = i - start
                if length > 14:
                    for _ in range(int(length / (9 if 380 < start < 980 else 20) * rng.uniform(.7, 1.3))):
                        a = start + rng.uniform(0, max(length - 40, 0))
                        walkers.append([a, min(a + 40, i - 1), sgn * offset, rng.uniform(1.05, 1.55), rng.random(), int(rng.integers(4))])
                start = None

# 노면 안에 선 것이 없는지 모든 기둥과 간판을 검사한다.
for name in ('lamp', 'signal_go', 'gantry', 'post', 'utility_pole', 'bollard', 'guardpipe', 'barricade', 'water_barrier', 'beacon', 'hoarding'):
    inside = [p for p in props.get(name, []) if strip.distance(shapely.Point(p[0], p[2])) < .3]
    if inside:
        raise SystemExit(f'노면에서 0.3m 안에 선 {name}: {np.round(inside, 2).tolist()}')

rounded = lambda rows, digits=2: [round(float(v), digits) for row in rows for v in row]
out = {
    'version': 1,
    'atlas': {'size': atlas['size'], 'sprites': [[s['x'], s['y'], s['w'], s['h'], *s['light']] for s in SPRITES], 'screens': atlas['screens'], 'rooms': atlas['rooms']},
    'signs': rounded(signs), 'shops': rounded(shops), 'screens': rounded(screens), 'paint': rounded(paint),
    'props': {k: rounded(v) for k, v in sorted(props.items())}, 'wires': rounded(wires), 'people': rounded(people), 'walkers': rounded(walkers),
}
(PUBLIC / 'dress.json').write_text(json.dumps(out, separators=(',', ':')))
print('간판', len(signs), '매장', len(shops), '전광판', len(screens), '도색', len(paint), '전선', len(wires), '서 있는 사람', len(people), '걷는 사람', len(walkers))
print({k: len(v) for k, v in props.items()}, f"{(PUBLIC / 'dress.json').stat().st_size / 1e6:.2f}MB")
