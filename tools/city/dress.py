"""간판·매장·소품·보행자를 놓을 자리를 정해 public/data/dress.json에 쓴다. city.py와 look/textures.py 다음에 실행한다.

방향(yaw)은 물건의 앞(+Z)이 (sin, cos) = (x, z)를 향하는 각도다. 형식은 src/world/dress.ts의 Dress에 있다.
"""
import json
import math
import pickle

import numpy as np
import shapely
from shapely import LineString, STRtree

from city import CURB, LANE, PACK, Course, Terrain, load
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

signs, shops, screens, props, paint, wires, blocks = [], [], [], {}, [], [], []
right = course.side


def ground(x, z):
    q = np.array([[x, z]])
    return float(terrain(q)[0]) + (CURB if shapely.contains_xy(walk, x, z) else 0)


def walk_mesh():
    """실제로 그려지는 보도·지면의 삼각형. 비탈에서는 격자로 편 면이 지형보다 10cm 넘게 높은 곳이 있다."""
    out = []
    for file in PACK.glob('detail_*.json'):
        doc, raw = json.loads(file.read_text()), file.with_suffix('.bin').read_bytes()
        for m in doc['meshes']:
            if m['name'] in ('sidewalk', 'curb', 'ground', 'carriageway'):
                p = np.frombuffer(raw, np.float32, m['vertices'] * 8, m['offset']).reshape(-1, 8)[:, :3] + doc['origin']
                i = m['offset'] + m['vertices'] * 34
                t = p[np.frombuffer(raw, np.uint32, m['indices'], i + -i % 4).reshape(-1, 3)]
                out.append(t[np.abs(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])[:, 1]) > 1e-4])
    return np.concatenate(out)


surface = walk_mesh()
surface_tree = STRtree(shapely.polygons(surface[:, :, [0, 2]]))


def standing(q):
    """점 q에서 발이 닿는 높이."""
    heights = []
    for k in surface_tree.query(shapely.Point(q), 'intersects'):
        a, b, c = surface[k]
        n = np.cross(b - a, c - a)
        heights.append(a[1] - ((q[0] - a[0]) * n[0] + (q[1] - a[2]) * n[2]) / n[1])
    return max(heights, default=ground(*q))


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


def zone(q):
    """점이 속한 거리의 성격. 번화가(미야마스자카~진구도리), 메이지도리, 오모테산도, 아오야마도리."""
    s = course.s[course.tree.nearest(shapely.Point(q))]
    return 'aoyama' if s < 130 or s > 2502 else 'busy' if s < 1200 else 'meiji' if s < 1764 else 'omote'


def sign(sprite, x, y, z, yaw, w, h, depth=.18, glow=1.0, both=False):
    # 달리면서 한눈에 들어오는 거리에 같은 상호를 두 번 걸지 않는다. 코스에서 먼 뒷길은 따로 본다.
    if SPRITES[sprite]['kind'] in Deck.SHOPS:
        if course.tree.query_nearest(shapely.Point(x, z), max_distance=40).size:
            if any(c == sprite and math.hypot(a - x, b - z) < 70 for c, a, b in Deck.seen):
                return
            Deck.seen.append((sprite, x, z))
        Deck.names.append((sprite, x, z))
    signs.append([sprite, x, y, z, yaw, w, h, depth, glow, int(both)])


def prop(name, x, y, z, yaw=0.0, scale=1.0):
    props.setdefault(name, []).append([x, y, z, yaw, scale])


def bargain(q, g, n, yaw):
    """할인 수레와 그 위의 표지."""
    prop('wagon', q[0], g, q[1], yaw)
    e = q - n * .26
    sign(ID[f"sale{len(props['wagon']) % 3}"], e[0], g + 1.46, e[1], yaw, 1.1, .354, .02, .35, True)


def block(q, out, w, h, d, style, y=0.0):
    """앞면의 가운데가 q이고 out 쪽으로 d만큼 들어간 상자."""
    c = q + out * d / 2
    blocks.append([c[0], ground(*q) + y, c[1], yaw_of(-out), w, h, d, style])


STONE, METAL, BRICK, CONCRETE, HEDGE = range(5)


def brackets(q, y, h, yaw):
    """세로 간판을 벽에 매단 받침 두 개."""
    for t in (.12, .88):
        blocks.append([q[0], y + h * t, q[1], yaw, .1, .1, .5, CONCRETE])


hung = []  # 벽을 따라 옮길 수 있는 간판 묶음: (벽, 벽에서의 자리, 간판들, 받침들)


def hang(k, t, signs_from, blocks_from):
    if len(signs) > signs_from:
        hung.append((k, t, signs[signs_from:], blocks[blocks_from:]))


class Deck:
    """섞은 카드처럼 뽑아, 같은 그림이 가까이서 되풀이되지 않게 한다."""

    SHOPS = {'fascia', 'select', 'office', 'maison'}  # 상호가 적힌 간판
    names, seen = [], []  # 상호 간판을 건 곳(묶음이 달라도 함께 센다)과 그 가운데 코스에서 보이는 곳

    def __init__(self, cards, random=rng):
        self.cards, self.random, self.pile = list(cards), random, []
        self.used = Deck.names if SPRITES[self.cards[0]]['kind'] in Deck.SHOPS else []

    def draw(self, x, z, gap, room=None):
        """room을 주면 그 실내에 어울리는 그림 가운데서만 뽑는다."""
        if self.used is Deck.names:
            gap = max(gap, 150)
        fits = [c for c in self.cards if room in (None, SPRITES[c].get('room'))]
        near = dict.fromkeys(fits, 1e9)  # 그림마다 이미 건 자리까지의 가장 짧은 거리
        for c, a, b in self.used:
            if c in near:
                near[c] = min(near[c], math.hypot(a - x, b - z))
        if not any(near.get(c, 0) >= gap for c in self.pile):
            self.pile = list(self.random.permutation(self.cards))
        # 남은 것이 없으면 같은 것이 가장 멀리 있는 그림을 쓴다.
        c = next((c for c in self.pile if near.get(c, 0) >= gap), None)
        if c is None:
            c = max(fits, key=near.get)
        if c in self.pile:
            self.pile.remove(c)
        if self.used is not Deck.names:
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


def nudge_walls():
    """city.py는 한 평면으로 반올림되는 벽을 묶으므로, 기준선이 실제 벽보다 안쪽인 것이 있다. 눈높이의 실제 벽까지 내민다."""
    solid = load('bldg')[0]
    solid[:, :, 1] -= terrain.base
    solid = solid[shapely.intersects_xy(strip.buffer(100), solid[:, 0, 0], solid[:, 0, 2])]
    level = terrain(solid[:, 0][:, [0, 2]]) + 1.6
    solid = solid[(solid[:, :, 1].min(1) < level) & (solid[:, :, 1].max(1) > level)]
    n = np.cross(solid[:, 1] - solid[:, 0], solid[:, 2] - solid[:, 0])[:, [0, 2]]
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    faces = shapely.convex_hull(shapely.multipoints(solid[:, :, [0, 2]]))
    tree, moved = STRtree(faces), 0
    for k in np.where((walls['width'] > 2) & (walls['clear'] > 3))[0]:
        o, a, out = walls['origin'][k], walls['along'][k], walls['normal'][k]
        gaps = []
        for t in (.2, .35, .5, .65, .8):
            q = o + a * walls['width'][k] * t
            hit = tree.query(LineString([q + out * .12, q + out * 3]), 'intersects')
            hit = hit[n[hit] @ out > .9]
            gaps.append(max(((shapely.get_coordinates(faces[j])[0] - q) @ n[j] / (out @ n[j]) for j in hit), default=0))
        if np.median(gaps) > .12:
            walls['origin'][k] = o + out * np.median(gaps)
            moved += 1
    print('앞으로 내민 벽', moved)


nudge_walls()
mid = walls['origin'] + walls['along'] * walls['width'][:, None] / 2
taken = {}
for (x, z), n, w, h, y, first in SCREENS:
    score = np.linalg.norm(mid - [x, z], axis=1) + 14 * (1 - walls['normal'] @ (np.array(n) / np.linalg.norm(n))) + 40 * (walls['width'] < w * .75) + 40 * (walls['high'] - walls['low'] < 12) + 60 * ((walls['flag'] & 1) == 0)
    k = int(np.argmin(score))
    w = min(w, walls['width'][k] * .94)
    g = walls['base'][k] + walls['ground'][k]
    h = min(h, walls['base'][k] + walls['high'][k] - g - y - 1)
    # 그림과 같은 비율(16:9 또는 2:3)로 맞춰, 광고의 글자가 잘리지 않게 한다.
    shape = 16 / 9 if w / h > 1.15 else 2 / 3
    w, h = min(w, h * shape), min(h, w / shape)
    c = mid[k] + walls['normal'][k] * .35
    screens.append([c[0], g + y + h / 2, c[1], yaw_of(walls['normal'][k]), w, h, first])
    taken[k] = (y - .6, y + h + .6)

# ── 길에 면한 벽: 매장, 간판, 자판기 ────────────────────────────────────
# 메이지도리에 어울리는 세로 간판(signs.ts의 BLADES 번호)
YOUTH_BLADES = (7, 25, 30, 31, 42, 47, 50, 52, 53, 57, 60, 63)
COMMERCIAL = {'商業施設', '店舗等併用住宅', '業務施設', '不明', '宿泊施設', '作業所併用住宅'}
floor_height = lambda u, h: 3.0 if u in ('住宅', '共同住宅') else 3.9 if u == '業務施設' or h > 45 else 3.4
near_course = shapely.distance(strip, shapely.points(mid))
nearest = course.p[course.tree.nearest(shapely.points(mid))] - mid
facing = (nearest * walls['normal']).sum(1) / np.linalg.norm(nearest, axis=1)
# 길에서 조금 물러나 있지만 코스에서 정면으로 보이는 벽
setback = ((walls['flag'] & 1) == 0) & (walls['clear'] > 3.4) & (near_course < 33) & (facing > .35) & (walls['width'] > 5) & (walls['high'] - walls['low'] > 4)
flags = walls['flag'] | setback * 3
order = np.argsort(near_course)
arches = np.array([[-31, -27.0]])
boarded = set()


def busy_front(k):
    """번화가의 벽 한 면: 매장, 간판, 자판기."""
    flag, w, n, a, f = walls['flag'][k], walls['width'][k], walls['normal'][k], walls['along'][k], walls['feature'][k]
    if not flag & 1 or w < 2.4 or near_course[k] > 95 or walls['low'][k] > walls['ground'][k] + 1.5:
        return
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
                    bargain(s, g, n, yaw)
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
        return
    g = walls['base'][k] + walls['ground'][k] + CURB
    free = lambda lo, hi: k not in taken or hi < taken[k][0] + g or lo > taken[k][1] + g
    # 모서리에 층층이 달린 세로 돌출 간판
    ends = [.55] if w < 9 else [.55, w - .55]
    for t in ends:
        if w < 3.4 or rng.random() > (.9 if main else .55):
            continue
        y, limit = g + rng.uniform(4.5, 5.2), min(top - .6, g + 32)
        marks = len(signs), len(blocks)
        size = rng.uniform(.95, 1.35) if main else rng.uniform(.75, 1.05)
        if rng.random() < .3:
            card = directories.draw(*p(t), 60)
            h = size * SPRITES[card]['h'] / SPRITES[card]['w']
            if y + h < limit:
                s = p(t, size / 2 + .2)
                sign(card, s[0], y + h / 2, s[1], yaw_of(a), size, h, .2, .85, True)
                brackets(p(t, .22), y, h, yaw)
                y += h + .25
        while rng.random() < .87:
            card = blades.draw(*p(t), 85)
            h = size * SPRITES[card]['h'] / SPRITES[card]['w']
            if y + h > limit:
                break
            s = p(t, size / 2 + .2)
            sign(card, s[0], y + h / 2, s[1], yaw_of(a), size, h, .24, rng.choice([1, 1, 1, 1.15, .8, .06], p=[.3, .2, .2, .12, .13, .05]), True)
            brackets(p(t, .22), y, h, yaw)
            y += h + rng.choice([.12, .3, 1.2])
        hang(k, t, *marks)
    # 층 사이의 가로 간판과 벽면 광고
    step = floor_height(u, tall)
    if near_course[k] < 60 and tall < 45:
        level = 2
        while g + step * level + 1.2 < min(top, g + 26):
            y = g + step * level + .25
            if w > 4 and rng.random() < (.2 if main else .16) and free(y - 1, y + 1.5):
                card = fascias.draw(*p(w / 2), 60)
                sw = min(rng.uniform(3.2, 6.0), w * .75)
                sh = sw * SPRITES[card]['h'] / SPRITES[card]['w']
                t = rng.uniform(sw / 2 + .4, w - sw / 2 - .4) if w > sw + 1 else w / 2
                s, marks = p(t, .14), (len(signs), len(blocks))
                sign(card, s[0], y, s[1], yaw, sw, sh, .2, rng.uniform(.6, 1.0) * (.4 if max(SPRITES[card]['light']) > .5 else 1))
                hang(k, t, *marks)
            level += 1
    if w > 9 and top - g > 15 and k not in taken and rng.random() < (.5 if main else .2):
        card = boards.draw(*p(w / 2), 130)
        bw = min(w * .7, rng.uniform(6, 11), (top - g - 9) * 1.5)
        t = w / 2 + rng.uniform(-.5, .5) * (w - bw) * .8
        s, marks = p(t, .2), (len(signs), len(blocks))
        boarded.add(k)
        sign(card, s[0], rng.uniform(g + 6.5 + bw / 3, top - 1 - bw / 3), s[1], yaw, bw, bw / 1.5, .3, .8)
        hang(k, t, *marks)


# ── 간판이 드문 거리 ─────────────────────────────────────────────
calm = np.random.default_rng(1964)
maisons, offices, selects = (Deck(KIND[kind], calm) for kind in ('maison', 'office', 'select'))
youth = Deck(KIND['select'] * 2 + KIND['fascia'], calm)
youth_blades = Deck([ID[f'blade{i}'] for i in YOUTH_BLADES], calm)
quiet_boards = Deck([ID[f'board{i}'] for i in (1, 6, 7, 9, 13)], calm)
more_fascias, more_boards = Deck(KIND['fascia'], calm), Deck(KIND['board'], calm)


def windowless(f):
    """창이 드문 매장 건물인가. src/world/facade.ts의 buildingType과 같은 식이다."""
    x, z = (round((data['low'][f][i] + data['high'][f][i]) / 2, 1) for i in (0, 2))
    seed = abs(math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1
    return usage[f] == '商業施設' and data['high'][f][1] - data['low'][f][1] > 26 and seed * 13 % 1 < .35


# 구역마다 (칸의 폭, 매장 높이, 이름판의 폭)
STYLE = {'omote': ((6.5, 10.5), (4.0, 5.2), 2.6), 'aoyama': ((5.5, 9.5), (3.7, 4.6), 2.8), 'meiji': ((4.6, 7.8), (3.1, 3.7), 5.2), 'busy': ((4.6, 7.5), (2.9, 3.2), 5.4)}


# 구역마다 쓰는 실내. 앞의 것일수록 자주 고른다.
INTERIORS = {'omote': (12, 4, 6, 7), 'aoyama': (15, 4, 6, 12, 7)}
interiors = []
smalls = Deck(KIND['small'], calm)


def interior(c, choices):
    """가까운 점포와 겹치지 않는 실내. 같은 그림이 20m 안에 없는 것 가운데 앞의 것을, 없으면 가장 멀리 있는 것을 고른다."""
    far = {r: min((math.hypot(x - c[0], z - c[1]) for x, z, q in interiors if q == r), default=99) for r in choices}
    free = [r for r in choices if far[r] > 20]
    room = free[int(len(free) * calm.random() ** 1.5)] if free else max(choices, key=far.get)
    interiors.append((c[0], c[1], room))
    return room


def front(c, g, yaw, n, width, h, where, main, room_above):
    """1층 한 칸과 그 이름판. c는 벽 위의 가운데, n은 바깥 방향."""
    roll, kind = calm.random(), 3
    if where in INTERIORS:
        room = interior(c, INTERIORS[where])
        card = (maisons if where == 'omote' else offices).draw(*c, 90, room)
        kind = 4 if room == 15 else 3
        # 처마 밑의 작은 돌출 간판. 달려오는 차에서 읽힌다.
        if main and width > 3.5 and room != 15 and calm.random() < (.55 if where == 'aoyama' else .3):
            a = np.array([-n[1], n[0]])
            q = c + a * (width / 2 + .05) * calm.choice([-1, 1]) + n * .55
            sign(smalls.draw(*c, 30, room), q[0], g + min(h, 3.6) - .2, q[1], yaw_of(a), .8, 1.27, .1, .3, True)
    else:
        card = (youth if where == 'meiji' else more_fascias).draw(*c, 70)
        room, kind = SPRITES[card]['room'], 0 if where == 'busy' or roll < .5 else 3
    shops.append([c[0], g, c[1], yaw, width, h, room, calm.random(), kind])
    if room_above < .5:
        return
    w = min(STYLE[where][2], width * .8)
    sh = min(w * SPRITES[card]['h'] / SPRITES[card]['w'], room_above - .1)
    w = sh * SPRITES[card]['w'] / SPRITES[card]['h']
    q = c + n * .12
    sign(card, q[0], g + h + (.32 if where == 'omote' else .12) + sh / 2, q[1], yaw, w, sh, .02 if where == 'omote' else .12, {'omote': 1.25, 'aoyama': .3}.get(where, .85 if max(SPRITES[card]['light']) < .5 else .3))


def calm_front(k, where):
    """메이지도리, 오모테산도, 아오야마도리의 벽과, 어느 거리든 길에서 물러난 벽 한 면."""
    flag, w, n, a, f = flags[k], walls['width'][k], walls['normal'][k], walls['along'][k], walls['feature'][k]
    if not flag & 1 or w < 2.4 or near_course[k] > 95 or walls['low'][k] > walls['ground'][k] + 1.5:
        return
    main, yaw = bool(flag & 2), yaw_of(n)
    top = walls['base'][k] + walls['high'][k]
    tall = data['high'][f][1] - data['low'][f][1]
    p = lambda t, out=0.0: walls['origin'][k] + a * t + n * out
    bays, heights, _ = STYLE[where]
    count = max(1, round(w / calm.uniform(*bays)))
    if main and windowless(f):
        billboard(k)
    bay, tallest = w / count, calm.uniform(*heights)
    home = usage[f] in ('住宅', '共同住宅') and not main
    for i in range(count):
        c = p((i + .5) * bay, .07)
        g = ground(*p((i + .5) * bay, 1.0))
        if top - g < 3.0:
            continue
        h = min(tallest if main else 3.0, top - g - .3)
        if home or calm.random() < (.04 if main else .3):
            shops.append([c[0], g, c[1], yaw, min(bay - .3, 3.0), min(h, 2.7), 15, calm.random(), 2])
            continue
        front(c, g, yaw, n, bay - (.3 if where == 'meiji' else .8), h, where, main, top - g - h)
        if where == 'meiji' and main and calm.random() < .12:
            s = p((i + .5) * bay + 1.2, .8)
            bargain(s, ground(*s), n, yaw)
    g = walls['base'][k] + walls['ground'][k] + CURB
    if where != 'meiji' or tall < 9 or not main:
        return
    # 메이지도리: 모서리에 하나씩 달린 세로 간판과 이층 가게의 간판
    if w > 3.4 and calm.random() < .5:
        card, size = youth_blades.draw(*p(.55), 120), calm.uniform(.75, .95)
        h = size * SPRITES[card]['h'] / SPRITES[card]['w']
        if g + 5 + h < top:
            s, marks = p(.55, size / 2 + .2), (len(signs), len(blocks))
            sign(card, s[0], g + 5 + h / 2, s[1], yaw_of(a), size, h, .2, .9, True)
            brackets(p(.55, .22), g + 5, h, yaw)
            hang(k, .55, *marks)
    if w > 5 and calm.random() < .15:
        card = selects.draw(*p(w / 2), 80)
        sw = min(4.2, w * .7)
        s, marks = p(w / 2, .14), (len(signs), len(blocks))
        if g + 8.6 < top:
            sign(card, s[0], g + 7.8, s[1], yaw, sw, sw * SPRITES[card]['h'] / SPRITES[card]['w'], .15, .8 if max(SPRITES[card]['light']) < .5 else .3)
            hang(k, w / 2, *marks)


def billboard(k):
    """창이 없는 큰 벽을 광고 한두 장으로 채운다."""
    w, a, n = walls['width'][k], walls['along'][k], walls['normal'][k]
    top, g = walls['base'][k] + walls['high'][k], walls['base'][k] + walls['ground'][k]
    if w < 7 or top - g < 15 or k in taken or k in boarded:
        return
    count = 2 if w > 24 else 1
    for i in range(count):
        bw = min(w / count * .72, 13.0, (top - g - 9) * 1.4)
        s = walls['origin'][k] + a * w * (i + .5) / count + n * .2
        marks = len(signs), len(blocks)
        deck = more_boards if zone(mid[k]) == 'busy' else quiet_boards
        sign(deck.draw(*s, 160), s[0], min(g + 9.5 + bw / 3, top - .8 - bw / 3), s[1], yaw_of(n), bw, bw / 1.5, .3, .8)
        hang(k, w * (i + .5) / count, *marks)


def curved_fronts():
    """2m 안팎의 벽 조각이 이어진 곡면 벽: 조각을 묶어 매장을 놓고, 창이 없는 건물이면 위에 세로 광고를 단다."""
    piece = np.where((walls['width'] < 3.6) & (walls['width'] > .4) & (near_course < 33) & (facing > .1) & (walls['low'] < walls['ground'] + 1.5)
                     & (walls['clear'] > 3) & (walls['high'] - walls['low'] > 6))[0]
    ends = walls['origin'] + walls['along'] * walls['width'][:, None]
    starts = STRtree(shapely.points(walls['origin'][piece]))
    follow = {}
    for k in piece:
        for j in piece[starts.query(shapely.Point(ends[k]), 'dwithin', distance=.12)]:
            if j != k and walls['feature'][j] == walls['feature'][k] and .3 < walls['normal'][j] @ walls['normal'][k]:
                follow[k] = j
    heads = [k for k in piece if k not in set(follow.values())]
    for k in heads:
        group, index = [], 0
        while k is not None:
            group.append(k)
            k = follow.pop(k, None)
            a, b = walls['origin'][group[0]], ends[group[-1]]
            w = np.linalg.norm(b - a)
            if w < 5.6 and k is not None:
                continue
            f, where = walls['feature'][group[0]], zone((a + b) / 2)
            if w > 3 and len(group) > 1:
                d = (b - a) / w
                n = np.array([-d[1], d[0]])
                n *= np.sign(n @ walls['normal'][group[0]])
                # 활꼴의 가장 튀어나온 곳까지 내민다.
                out = max(float((q - a) @ n) for j in group for q in (walls['origin'][j], ends[j])) + .1
                c, top = (a + b) / 2 + n * out, walls['base'][group[0]] + walls['high'][group[0]]
                g = ground(*(c + n * .8))
                h = min(calm.uniform(*STYLE[where][1]), top - g - .3)
                front(c, g, yaw_of(n), n, w - .5, h, where, True, top - g - h)
                if windowless(f) and top - g > 18 and index % 3 == 1:
                    card = ID[f'poster{int(calm.choice([1, 2, 6, 9, 13]))}']
                    sign(card, c[0], g + 14.5, c[1], yaw_of(n), 5.4, 7.6, .25, .8)
                index += 1
            group = []


for k in order:
    where = zone(mid[k])
    if where == 'busy' and not setback[k]:
        busy_front(k)
        if walls['flag'][k] & 2 and windowless(walls['feature'][k]):
            billboard(k)
    else:
        calm_front(k, where)
curved_fronts()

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
    if 11 < height < 48 and away < 22 and rng.random() < .42 and zone(c) == 'busy':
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

# 교차로 이름판: (코스 거리의 범위, 이름)
PLACES = [((600, 660), 'placeScramble'), ((430, 500), 'placeMiyamasu'), ((1730, 1790), 'placeJingumae'), ((2030, 2320), 'placeHills'), ((2470, 2520), 'placeOmotesando'),
          ((2730, 2800), 'placeAoyama5'), ((3070, 3090), 'placeGakuin'), ((20, 170), 'placeMiyamasuUe')]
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
        for (first, final), name in PLACES:
            if first <= s <= final:
                e = q + arm * 1.7
                sign(ID[name], e[0], y + 5.8, e[1], yaw, 2.3, .575, .05, .07)
GUIDES = [('guideMiyamasu', 428), ('guideScramble', 520), ('guideJingu', 694), ('guideJingu', 1010), ('guideMeiji', 1215), ('guideMeiji', 1560), ('guideOmotesando', 1830), ('guideOmotesando', 1990), ('guideOmotesando', 2150), ('guideAkasaka', 2285), ('guideAkasaka', 2440),
          ('guideAoyama', 2585), ('guideAoyamaWest', 2735), ('guideAoyama', 2890), ('guideAoyamaWest', 3045), ('guideMiyamasuUe', 25), ('guideMiyamasuUe', 100)]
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

# ── 오모테산도와 아오야마도리의 거리 시설 ─────────────────────────────────
solid = []  # 보행자와 나무가 피할 자리


def reserve(q, d, out, length, width):
    solid.append(shapely.Polygon([q + d * a + out * b for a, b in ((-length / 2, 0), (length / 2, 0), (length / 2, width), (-length / 2, width))]))


def kerb(s, sgn, offset, length=1.0, width=1.0, read=0):
    """보도 위의 시설 자리. (점, 진행 방향, 바깥 방향) 또는 자리가 없으면 None. offset은 노면 경계에서 시설 앞면까지의 거리다.
    read(m)를 주면 달려오는 차에서 글자를 가르지 않도록 그 거리 앞까지 기둥이 없는 자리만 고른다."""
    for shift in (0, 5, -5, 10, -10, 16, -16):
        q, d = at(s + shift, sgn * (half(s + shift, sgn) + offset))
        out = np.array([-d[1], d[0]]) * sgn
        lot = shapely.Polygon([q + d * a + out * b for a, b in ((-length / 2, 0), (length / 2, 0), (length / 2, width), (-length / 2, width))])
        poles = [p for name in ('lamp', 'gantry', 'signal_go', 'post') for p in props[name]]
        if any(0 < (q - [p[0], p[2]]) @ d < read and np.hypot(*(q - [p[0], p[2]])) < read + 3 for p in poles):
            continue
        if shapely.contains(walk, lot) and not lot.intersects(bands) and len(footprint_tree.query(lot, 'intersects')) == 0 \
                and not any(lot.distance(shapely.Point(p[0], p[2])) < .4 for p in poles) and not any(lot.distance(v) < 2 for v in solid):
            reserve(q, d, out, length, width)
            return q, d, out
    return None


# 가로등의 상점가 깃발: 보도 쪽으로 내밀고 앞뒤에서 읽힌다.
for i, (x, y, z, yaw, _) in enumerate(props['lamp']):
    where, q = zone((x, z)), np.array([x, z])
    if where in INTERIORS and i % 2 == 0:
        e = q - np.array([math.sin(yaw), math.cos(yaw)]) * .62
        sign(ID['flagOmotesando' if where == 'omote' else 'flagAoyama'], e[0], y + 6.1, e[1], yaw + math.pi / 2, .95, 2.7, .02, .16, True)

# 버스 정류장: 지붕과 유리 광고판, 이름이 적힌 기둥
for i, s in enumerate((1955, 2395, 2655, 2925, 3135)):
    spot = kerb(s, -1, 1.35, 6.4, 1.6)
    if spot is None:
        raise SystemExit(f'버스 정류장 자리가 없다: {s}')
    q, d, out = spot
    block(q, out, 5.0, .12, 1.5, METAL, 2.55)
    block(q + out * 1.4, out, 4.8, .12, .08, METAL, .35)
    for e in (-2.35, 2.35):
        block(q + d * e + out * 1.3, out, .1, 2.55, .1, METAL)
    block(q + out * .85 - d * .6, out, 2.4, .45, .4, METAL)
    e, g = q + d * 2.3 + out * .75, ground(*q)
    sign(ID[f'poster{(2, 9, 6, 13, 1)[i]}'], e[0], g + 1.4, e[1], yaw_of(-d), 1.2, 1.69, .12, .5, True)
    e = q - d * 3.0 + out * .5
    block(e, out, .09, 3.05, .09, METAL)
    sign(ID[f'busstop{i}'], e[0] - d[0] * .08, g + 2.05, e[1] - d[1] * .08, yaw_of(-d), .84, 2.4, .06, .16, True)

# 지하철역 출입구: 진행 방향을 향해 열린 계단 지붕
sgn_of = lambda d, s: 1 if d @ at(s, 0)[1] > 0 else -1
for name, s, sgn in (('metroMeiji', 1812, -1), ('metroOmotesando', 2432, -1), ('metroOmotesando', 2552, 1)):
    spot = kerb(s, sgn, 1.3, 5.2, 2.5)
    if spot is None:
        raise SystemExit(f'역 출입구 자리가 없다: {name} {s}')
    q, d, out = spot
    g, c = ground(*q), q + out * 1.25
    mouth, yaw = c - d * 2.5, yaw_of(-d)
    for e in (-1.17, 1.17):
        block(mouth + out * e, d, .16, 2.6, 5.0, STONE)
    block(mouth + d * 4.85, d, 2.4, 2.6, .15, STONE)
    block(mouth - d * .2, d, 2.8, .7, 5.4, METAL, 2.6)
    shops.append([*(lambda v: (v[0], g, v[1]))(mouth + d * .5), yaw, 2.18, 2.6, 15, calm.random(), 4])
    e = mouth - d * .25
    # 달려오는 차에서 볼 때 역 표지에 반쯤 가리는 뒤쪽 점포의 간판은 뺀다.
    hidden = set()
    for back in range(8, 41, 4):
        eye = at(s - sgn_of(d, s) * back, 0)[0]
        near, far = eye - e, np.array([[v[1] - e[0], v[3] - e[1]] for v in signs])
        reach = np.linalg.norm(near)
        u = -near / reach
        depth, aside = far @ u, far @ np.array([-u[1], u[0]])
        for k in np.where((depth > .5) & (depth < 24))[0]:
            v, scale = signs[k], reach / (reach + depth[k])
            if abs(aside[k]) * scale < 1.6 + v[5] * .3 and v[6] < 1.6 and g + 1.5 < v[2] < g + 7.5:
                hidden.add(int(k))
    signs[:] = [v for k, v in enumerate(signs) if k not in hidden]
    sign(ID[name], e[0], g + 2.95, e[1], yaw, 2.8, .45, .06, .45)

# 자판기 두 대, 번지 표시판, 빌딩의 입주사 안내판
for i, s in enumerate(np.arange(1830, course.length + 120, 74)):
    sgn = (-1, 1)[i % 2]
    spot = kerb(s, sgn, 3.5, 2.3, .8)
    if spot:
        q, d, out = spot
        for e in (-.55, .55):
            v = q + d * e + out * .4
            sign(vending.draw(*v, 3), v[0], ground(*v) + .93, v[1], yaw_of(-out), 1.02, 1.82, .72, .6)
TOWNS = [((1764, 2502), -1, 'address0'), ((1764, 2502), 1, 'address1'), ((2502, 2860), -1, 'address2'), ((2502, 2640), 1, 'address3'), ((2640, 2860), 1, 'address1'), ((2860, 3173), 0, 'address4'), ((0, 130), 0, 'address4')]
for (first, final), only, name in TOWNS:
    for sgn in (-1, 1) if only == 0 else (only,):
        for s in np.arange(first + 20 + 18 * (sgn > 0), final - 8, 45):
            spot = kerb(s, sgn, .7, .3, .3)
            if spot:
                q, d, out = spot
                block(q, out, .07, 3.0, .07, METAL)
                sign(ID[name], q[0] - d[0] * .06, ground(*q) + 2.2, q[1] - d[1] * .06, yaw_of(-d), .5, 1.75, .04, .2, True)
totems = Deck(KIND['totem'], calm)
for s in np.arange(2520, course.length + 125, 33):
    for sgn in (-1, 1):
        spot = kerb(s + 16 * (sgn > 0), sgn, 3.3, .5, 1.1, read=10.5)
        if spot:
            q, d, out = spot
            c = q + out * .55
            # 다리를 달아 글자가 보도 난간 위로 올라오게 한다.
            for e in (-.45, .45):
                block(c + out * e, d, .09, 1.2, .09, METAL)
            sign(totems.draw(*c, 90), c[0], ground(*c) + 2.3, c[1], yaw_of(-d), 1.15, 2.3, .18, .22, True)

# ── 노면 도색: 추격 카메라에서 읽히도록 글자를 폭의 네 배쯤으로 늘인다. 횡단보도와 정지선을 피한다 ─────────
clear = shapely.union_all([LineString(c).buffer(w / 2, cap_style='flat') for c, w in data['crossings']]).buffer(3.0)
for i, s in enumerate(np.arange(90, course.length - 30, 58)):
    name = ['paint40', 'paintSlow', 'paintSchool', 'paintCaution'][i % 4]
    if name == 'paintSchool' and zone(at(s, 0)[0]) == 'omote':
        name = 'paint40'
    w, h = 2.4, 7.0
    for shift in (0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20):
        # 차로 가운데. 차로는 city.py의 markings와 같이 10m마다 나눈다.
        spans = [min(half(v), half(v + 10)) for v in {(s + shift + e) // 10 * 10 for e in (-h / 2, h / 2)}]
        counts = {max(1, int((v - .6) // LANE)) for v in spans}
        if len(counts) > 1 or max(spans) - min(spans) > .5:
            continue
        lanes = counts.pop()
        q, d = at(s + shift, -(lanes // 2 + .5) * (min(spans) - .5) / lanes if lanes > 1 else -spans[0] * .5)
        box = LineString([q - d * h / 2, q + d * h / 2]).buffer(w / 2, cap_style='flat')
        if not box.intersects(clear) and strip.contains(box):
            paint.append([ID[name], q[0], ground(*q), q[1], yaw_of(-d), w, h])
            break

# ── 특수: 센터가이 아치, 탑의 글자, 역 간판 ─────────────────────────────────
x, z = arches[0]
sign(ID['centerGai'], x, ground(x, z) + 6.4, z, yaw_of((.72, .7)), 13.5, 2.25, .5, 1.1, True)
for e in (-6.6, 6.6):
    prop('utility_pole', x + e * .7, ground(x, z) - 3.4, z - e * .72)
k = int(np.argmin(np.linalg.norm(mid - [48, 18], axis=1) + 60 * (walls['width'] < 8) + 30 * (1 - walls['normal'] @ [0, -1])))
s = mid[k] + walls['normal'][k] * .3
sign(ID['station'], s[0], walls['base'][k] + walls['ground'][k] + 5.2, s[1], yaw_of(walls['normal'][k]), 10.0, 1.4, .3, 1.0)
# 원통 탑(중심과 반지름은 모델에서 잰 값) 위쪽에 가상의 이름을 한 글자씩 둥글게 붙인다. 네 글자가 스크램블로 오는 길에서 모두 보이는 간격이다.
cx, cz, r, roof = -142.0, -9.5, 5.95, 49.9
for i, letter in enumerate('NEON'):
    a = math.radians(88 + (i - 1.5) * 25)
    sign(ID[f'tower{letter}'], cx + math.sin(a) * r, roof - 4.2, cz + math.cos(a) * r, a, 2.625, 3.75, .02, 1.3)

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

# ── 건물이 물러난 곳: 작은 점포, 로비, 화단, 주차장 입구. 공사장 가림막은 짧게 몇 곳만 둔다 ──────────────
walls_near = STRtree(shapely.linestrings(np.stack([walls['origin'], walls['origin'] + walls['along'] * walls['width'][:, None]], 1)))
SETBACK = 5.6
planted, hoardings = [], 0


def vacant(p, out):
    s = float(course.s[course.tree.nearest(shapely.Point(p))])
    q, ray = p + out * SETBACK, LineString([p + out * 1.5, p + out * 17])
    return not (556 < s < 660 or len(walls_near.query(ray, 'intersects')) or in_building(q, 1.5)[0] or shapely.contains_xy(keep_out, *q)
                or any(shapely.contains_xy(drive, *(p + out * t)) for t in (1.5, 3.5, 5.6, 7.5)))


def climb(p, out):
    """보도 끝에서 땅이 솟는 곳이면 (보도가 끝나는 거리, 3m 안쪽까지 솟은 높이), 아니면 None."""
    t = next((t for t in np.arange(1.6, SETBACK, .2) if not shapely.contains_xy(walk, *(p + out * t))), SETBACK)
    rise = ground(*(p + out * (t + 2.6))) - ground(*(p + out * (t - .2)))
    return (t, rise) if rise > .7 else None


def terrace(p, d, out, t, rise):
    """비탈을 막는 옹벽과 그 위의 산울타리."""
    q, h = p + out * t, min(rise, 3.2) + .15
    low = ground(*(p + out * (t - .2))) - ground(*q)
    block(q, out, 3.2, h + .4, 3.0, CONCRETE, low - .4)
    block(q - out * .06, out, 3.24, .16, .5, STONE, low + h)
    block(q + out * .6, out, 3.2, calm.uniform(.8, 1.1), 1.6, HEDGE, low + h)
    reserve(q, d, out, 3.2, 3.0)


def garden(cells):
    p, d, out = cells[len(cells) // 2]
    w = len(cells) * 3.0
    q = p + out * SETBACK
    block(q, out, w - .5, .45, 1.5, STONE)
    block(q + out * .15, out, w - .8, calm.uniform(.6, .95), 1.2, HEDGE, .45)
    for i, (p, d, out) in enumerate(cells):
        q = p + out * (SETBACK + 3.6)
        if i % 2 == 0 and not in_building(q, 1)[0] and not shapely.contains_xy(drive, *q):
            planted.append([q[0], ground(*q), q[1], calm.uniform(.8, 1.05)])


def pavilion(cells, where, gap=SETBACK):
    """한두 층짜리 점포나 로비, 지하 주차장 입구. 자리가 모자라면 False."""
    p, d, out = cells[len(cells) // 2]
    w, depth = len(cells) * 3.0 - .4, 6.0
    q = p + out * gap
    lot = LineString([q + out * .1, q + out * depth]).buffer(w / 2, cap_style='flat')
    if lot.intersects(drive) or lot.intersects(keep_out) or len(footprint_tree.query(lot, 'intersects')):
        return False
    g, yaw, n = ground(*q), yaw_of(-out), -out
    if where in ('busy', 'aoyama') and calm.random() < .22:
        block(q, out, w, 3.9, depth, CONCRETE)
        c = q - out * .07
        shops.append([c[0], g, c[1], yaw, min(w - 2.4, 7.0), 3.0, 31, calm.random(), 5])
        s = q + d * (w / 2 - .7) - out * .2
        sign(ID['parking'], s[0], g + 2.3, s[1], yaw, .85, 2.55, .15, .9)
        return True
    two = calm.random() < .55
    ground_floor = {'omote': 5.0, 'aoyama': 4.4, 'meiji': 3.8, 'busy': 3.5}[where]
    h = ground_floor + (4.0 if two else .9)
    style = calm.choice({'omote': [STONE, STONE, METAL], 'aoyama': [METAL, CONCRETE, STONE], 'meiji': [BRICK, CONCRETE, METAL], 'busy': [CONCRETE, BRICK, METAL]}[where])
    block(q, out, w, h, depth, style)
    block(q - out * .15, out, w + .3, .22, depth + .3, METAL, h)
    reserve(q, d, out, w, depth)
    count = 1 if where in ('omote', 'aoyama') else 2
    for i in range(count):
        c = q + d * ((i + .5) / count - .5) * w - out * .07
        width = w / count - (1.0 if count == 1 else .4)
        if where == 'busy':
            card = fascias.draw(*c, 70)
            shops.append([c[0], g, c[1], yaw, width, 2.8, SPRITES[card]['room'], calm.random(), 0])
            sh = min(width * SPRITES[card]['h'] / SPRITES[card]['w'], .75)
            e = c - out * .1
            sign(card, e[0], g + 2.9 + sh / 2, e[1], yaw, sh * SPRITES[card]['w'] / SPRITES[card]['h'], sh, .2, 1.0)
        else:
            front(c, g, yaw, n, width, ground_floor - .9, where, True, .8)
        if two:
            room = interior(c, INTERIORS[where]) if where in INTERIORS else int(calm.choice([6, 4, 16, 19, 26]))
            shops.append([c[0], g + ground_floor + .5, c[1], yaw, min(width, 5.6), 2.7, room, calm.random(), 4])
    return True


for sgn in (-1, 1):
    run, runs = [], []
    for cell in edge(sgn, 3.0):
        if vacant(cell[0], cell[2]):
            run.append(cell)
            continue
        p, d, out = cell
        v = climb(p, out)
        if v and not (556 < course.s[course.tree.nearest(shapely.Point(p))] < 660) and not in_building(p + out * v[0], .3)[0] and not shapely.contains_xy(drive, *(p + out * v[0])):
            terrace(p, d, out, *v)
        if run:
            runs.append(run)
            run = []
    for run in runs + ([run] if run else []):
        while run:
            where, size = zone(run[0][0]), int(calm.integers(3, 5))
            cells, run = run[:size], run[size:]
            slope = [climb(p, out) for p, d, out in cells]
            if any(slope):
                # 비탈 앞에서는 점포를 보도에 붙여 뒤쪽을 땅에 묻고, 나머지는 옹벽으로 막는다.
                gap = min(v[0] for v in slope if v)
                if len(cells) == 4 and calm.random() < .6 and pavilion(cells, where, gap):
                    continue
                for (p, d, out), v in zip(cells, slope):
                    if v:
                        terrace(p, d, out, *v)
                continue
            if len(cells) == 3 and where in ('busy', 'aoyama') and hoardings < 3 and calm.random() < .2:
                hoardings += 1
                for p, d, out in cells:
                    q = p + out * SETBACK
                    prop('hoarding', q[0], ground(*q), q[1], yaw_of(-out))
            elif len(cells) < 3 or calm.random() < .3 or not pavilion(cells, where):
                garden(cells)

# ── 옆길의 택시 ──────────────────────────────────────────────────
used = []
for line in data['cross'] + [a for a in data['alleys'] if len(a) > 1]:
    line = LineString(line)
    if line.distance(strip) > 60 or line.length < 8:
        continue
    for t in np.arange(3, line.length - 3, 6.2):
        if rng.random() > .5 and not (zone(np.array(line.interpolate(t).coords[0])) in INTERIORS and strip.distance(line.interpolate(t)) < 16):
            continue
        a, b = (np.array(line.interpolate(v).coords[0]) for v in (t - .5, t + .5))
        d = (b - a) / max(np.linalg.norm(b - a), 1e-6)
        for lane in (-1, 1):
            q = (a + b) / 2 + np.array([d[1], -d[0]]) * lane * 1.75
            nearest_kerb = 4.6 if zone(q) in INTERIORS else 9
            if not (nearest_kerb < strip.distance(shapely.Point(q)) < 60) or not shapely.contains_xy(drive, *q) or not drive.contains(shapely.Point(q).buffer(1.3)):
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
# 걷는 길. 줄마다 한 구간에 한 사람만 오가게 해 서로 뚫고 지나지 않는다. 우산을 쓴 사람(짝수가 아닌 모습)은 셋째 줄로만 다닌다.
paths = {True: [], False: []}
crowded = bands.buffer(3)
shapely.prepare(crowded)
barred = shapely.union_all(solid)
wagons = STRtree(shapely.points([[p[0], p[2]] for p in props['wagon']]))
machines = STRtree(shapely.points([[v[1], v[3]] for v in signs if SPRITES[v[0]]['kind'] == 'vending']))
for sgn in (-1, 1):
    for offset, sheltered in ((2.0, False), (3.0, True), (4.0, False), (5.0, False)):
        grid = np.arange(0, course.length, 1.0)
        spots = np.array([at(s, sgn * (half(s, sgn) + offset))[0] for s in grid])
        wide = np.array([half(s, sgn) - half(s) for s in grid])
        # 걷는 사람의 발은 중심선 높이 + 연석이다(src/world/dress.ts의 sidewalkAt). 땅이 그보다 솟거나 꺼진 곳은 걷지 않는다.
        level = np.array([abs(standing(q) - terrain(at(s, 0)[0][None])[0] - CURB) for s, q in zip(grid, spots)])
        points = shapely.points(spots)
        blocked = np.zeros(len(grid), bool)
        blocked[wagons.query(points, 'dwithin', distance=1.0)[0]] = True
        # 우산을 쓴 사람이 자판기 뒤로 지나가면 갓만 떠 보인다.
        if sheltered:
            blocked[machines.query(points, 'dwithin', distance=2.6)[0]] = True
        ok = (wide < .1) & (level < .1) & ~shapely.contains_xy(drive, spots[:, 0], spots[:, 1]) & ~in_building(spots, .5) & ~shapely.contains(crowded, points) \
            & (shapely.distance(barred, points) > .35) & ~blocked
        start = None
        for i, good in enumerate([*ok, False]):
            if good and start is None:
                start = i
            if not good and start is not None:
                a = start
                while i - 1 - a > 9:
                    span = min(int(rng.integers(16, 27) if 380 < a < 980 else rng.integers(24, 41)), i - 1 - a)
                    if rng.random() < .85:
                        walkers.append([a, a + span, sgn * offset, rng.uniform(1.05, 1.55), rng.random(), int(rng.choice([1, 2] if sheltered else [0, 3]))])
                        paths[sheltered].append(LineString(spots[a:a + span + 1]))
                    a += span + 2
                start = None
paths = {k: STRtree(v) for k, v in paths.items()}


def stand(q, yaw, behind=False, sheltered=.5):
    # 막아 놓은 길의 바리케이드 뒤만 차도에 서도 된다.
    if shapely.contains_xy(keep_out, *q) or shapely.contains_xy(drive, *q) and not behind or in_building(q, .35)[0]:
        return
    if any(v.distance(shapely.Point(q)) < .35 for v in solid) or any(np.abs(q - v).max() < 3 for v in used):
        return
    spot = shapely.Point(q)
    if any(len(tree.query(spot, 'dwithin', distance=.55)) for tree in paths.values()) or len(wagons.query(spot, 'dwithin', distance=.95)):
        return
    around = [(math.hypot(q[0] - p[0], q[1] - p[2]), p[4] % 2 == 0) for p in people]
    if any(d < .68 for d, _ in around):
        return
    # 갓의 반지름은 0.53m다. 이웃한 갓이나 지나가는 갓과 겹치는 자리에서는 우산을 접는다.
    umbrella = rng.random() < sheltered and not len(machines.query(spot, 'dwithin', distance=2.6)) and not any(d < 1.2 for d, covered in around if covered) and not len(paths[True].query(spot, 'dwithin', distance=1.15))
    people.append([q[0], standing(q), q[1], yaw, int(rng.integers(6)) * 2 + (0 if umbrella else 1), rng.random()])


for c, w in data['crossings']:
    line, scramble = LineString(c), w > 5
    for end, direction in ((np.array(c[0]), np.array(c[0]) - c[1]), (np.array(c[-1]), np.array(c[-1]) - c[-2])):
        direction = direction / np.linalg.norm(direction)
        across = np.array([direction[1], -direction[0]])
        for _ in range(150 if scramble else 26):
            q = end + direction * rng.gamma(2, 1.5 if scramble else 1.0) + across * rng.normal(0, w * .55)
            stand(q, yaw_of(-direction) + rng.normal(0, .5), sheltered=.22 if scramble else .4)
# 막은 길의 바리케이드 뒤에서 구경하는 사람들
for p, out in closed:
    for _ in range(5 if np.linalg.norm(p - [-10, 0]) < 60 else 2):
        q = p + out * (1.9 + rng.gamma(1.4, 1.0)) + np.array([out[1], -out[0]]) * rng.uniform(-1, 1)
        stand(q, yaw_of(-out) + rng.normal(0, .4), behind=True)
for s in np.arange(0, course.length, 1.0):
    busy = 380 < s < 980
    for sgn in (-1, 1):
        if rng.random() < (.5 if busy else .2):
            q, d = at(s, sgn * (half(s, sgn) + rng.uniform(1.75, 6.5)))
            stand(q, rng.uniform(-3.14, 3.14))
# 역 앞 광장
for _ in range(260):
    stand(np.array([rng.uniform(2, 44), rng.uniform(16, 62)]), rng.uniform(-3.14, 3.14))
# ── 달리는 차에서 볼 때 기둥이 글자를 세로로 가르는 간판을 옮긴다 ─────────────────────────
# 코스 중심선의 1m마다 놓은 눈에서 50m 안의 간판을 본다. 앞에 선 기둥이 간판 폭의 가운데 84%에 들고, 그 폭의 7%보다 굵게 보이면 가른 것이다.
POLES = {'lamp': (8.6, .09), 'signal_go': (6.6, .1), 'gantry': (7.6, .13), 'utility_pole': (11.0, .15)}
poles = np.array([[p[0], p[1], p[2], *POLES[name]] for name in POLES for p in props[name]])
sight = [at(s, 0) for s in np.arange(0, course.length, 1.0)]
sight, ways = np.array([q for q, _ in sight]), np.array([d for _, d in sight])
road = terrain(sight) + 2.6


def split(v):
    """기둥이 간판 v를 가르는 눈의 수."""
    c, half_w = np.array([v[1], v[3]]), np.array([math.cos(v[4]), -math.sin(v[4])]) * v[5] / 2
    front = np.array([math.sin(v[4]), math.cos(v[4])])
    away = c - sight
    far = np.linalg.norm(away, axis=1)
    e = np.where((far < 50) & (far > 5) & ((away * ways).sum(1) > far * .7) & ((away @ front < -.15 * far) | (v[9] > 0)))[0]
    near = poles[np.hypot(*(poles[:, [0, 2]] - c).T) < 50]
    if not len(e) or not len(near):
        return 0
    eye, to = sight[e][:, None], near[None][:, :, [0, 2]] - sight[e][:, None]
    turn = lambda q: np.arctan2(q[..., 0] * away[e][:, None, 1] - q[..., 1] * away[e][:, None, 0], (q * away[e][:, None]).sum(-1))
    a, b = turn((c - half_w)[None, None] - eye), turn((c + half_w)[None, None] - eye)
    low, high, pole = np.minimum(a, b), np.maximum(a, b), turn(to)
    reach = np.linalg.norm(to, axis=-1)
    rise = road[e][:, None] + (near[None, :, 1] + near[None, :, 3] - road[e][:, None]) * far[e][:, None] / reach
    wide = high - low
    return int(((reach < far[e][:, None] - .5) & (pole > low + wide * .08) & (pole < high - wide * .08) & (near[None, :, 4] * 2 / reach > wide * .07) & (rise > v[2] - v[6] * .4)).any(1).sum())


def cuts(group):
    return sum(split(v) for v in group)


tally = {'처음': 0, '옆으로': 0, '위로': 0, '뺌': 0}
places = [[k, t, group] for k, t, group, _ in hung]


def bumps(k, t, group):
    """옮긴 자리가 같은 벽의 다른 간판과 겹치는가. 돌출 간판은 돌출 간판끼리, 벽에 붙은 간판은 붙은 것끼리 본다."""
    for j, u, other in places:
        if j != k or other is group or other[0][9] != group[0][9]:
            continue
        gap = 1.6 if group[0][9] else (group[0][5] + other[0][5]) / 2 + .2
        if abs(t - u) < gap and any(abs(v[2] - q[2]) < (v[6] + q[6]) / 2 + .1 for v in group for q in other):
            return True
    return False


for k, t, group, holds in hung:
    if not cuts(group):
        continue
    tally['처음'] += 1
    a, w, edge_ = walls['along'][k], walls['width'][k], .55 if group[0][9] else group[0][5] / 2 + .3
    was = [(v[1], v[2], v[3]) for v in group]
    top = max(v[2] + v[6] / 2 for v in group)
    roof = walls['base'][k] + walls['high'][k] - .4
    moves = sorted(np.arange(-t + edge_, w - edge_ - t + .01, .5), key=abs)
    for m, up in [*((m, 0) for m in moves), *((m, up) for up in np.arange(1, 12) if top + up < roof for m in (0, *moves[1::4]))]:
        for v, (x, y, z) in zip(group, was):
            v[1], v[2], v[3] = x + a[0] * m, y + up, z + a[1] * m
        if not bumps(k, t + m, group) and not cuts(group):
            for h in holds:
                h[0], h[1], h[2] = h[0] + a[0] * m, h[1] + up, h[2] + a[1] * m
            next(e for e in places if e[2] is group)[1] = t + m
            tally['위로' if up else '옆으로'] += 1
            break
    else:
        # 옮길 자리가 없으면 갈라지는 것만 뗀다.
        for v, q in zip(group, was):
            v[1], v[2], v[3] = q
        gone = [v for v in group if split(v)]
        signs[:] = [v for v in signs if not any(v is u for u in gone)]
        blocks[:] = [b for b in blocks if not any(b is h and any(abs(h[1] - u[2]) < u[6] / 2 for u in gone) for h in holds)]
        tally['뺌'] += len(gone)
print('기둥이 가른 간판 묶음', tally, '남은 돌출·대형 간판', sum(split(v) > 0 for v in signs if SPRITES[v[0]]['kind'] in ('blade', 'directory', 'board', 'totem')))

# 노면 안에 선 것이 없는지 모든 기둥과 간판을 검사한다.
for name in ('lamp', 'signal_go', 'gantry', 'post', 'utility_pole', 'bollard', 'guardpipe', 'barricade', 'water_barrier', 'beacon', 'hoarding'):
    inside = [p for p in props.get(name, []) if strip.distance(shapely.Point(p[0], p[2])) < .3]
    if inside:
        raise SystemExit(f'노면에서 0.3m 안에 선 {name}: {np.round(inside, 2).tolist()}')

# 고가의 교대에 몸이 박히는 사람은 뺀다.
bridge, _, _ = load('brid')
bridge[:, :, 1] -= terrain.base
low = bridge[(np.abs(bridge[:, :, 0] - 64) < 40).all(1) & (np.abs(bridge[:, :, 2]) < 40).all(1) & (bridge[:, :, 1].min(1) < 1.5)]
abutments = STRtree(shapely.polygons(low[:, :, [0, 2]]))
people = [p for p in people if not len(abutments.query(shapely.Point(p[0], p[2]), 'dwithin', distance=.5))]

# ── 가로수: 오모테산도의 느티나무는 크고 촘촘하게 다시 심는다 ──────────────────────
trees = [[*q, .85 + rng.random() * .35] for q in json.loads((PUBLIC / 'city.json').read_text())['trees']
         if zone((q[0], q[2])) != 'omote' or strip.distance(shapely.Point(q[0], q[2])) > 14] + planted
lamps = np.array(props['lamp'])[:, [0, 2]]
zelkovas = []
for sgn in (-1, 1):
    for s in np.arange(1772 + 4 * (sgn > 0), 2496, 8.5):
        q, d = at(s, sgn * (half(s, sgn) + 1.5))
        if shapely.contains_xy(bands, *q) or not shapely.contains_xy(walk, *q) or in_building(q, 1.2)[0] or strip.distance(shapely.Point(q)) < 1.0 or any(v.distance(shapely.Point(q)) < 1.0 for v in solid):
            continue
        if np.linalg.norm(lamps - q, axis=1).min() < 2:
            q = q + d * 2.4
        zelkovas.append([q[0], ground(*q), q[1], calm.uniform(1.5, 1.8) if not in_building(q, 4.5)[0] else 1.35])

rounded = lambda rows, digits=2: [round(float(v), digits) for row in rows for v in row]
out = {
    'version': 1,
    'atlas': {'size': atlas['size'], 'sprites': [[s['x'], s['y'], s['w'], s['h'], *s['light']] for s in SPRITES], 'screens': atlas['screens'], 'rooms': atlas['rooms']},
    'signs': rounded(signs), 'shops': rounded(shops), 'screens': rounded(screens), 'paint': rounded(paint),
    'props': {k: rounded(v) for k, v in sorted(props.items())}, 'wires': rounded(wires), 'blocks': rounded(blocks), 'trees': rounded(trees), 'zelkovas': rounded(zelkovas), 'people': rounded(people), 'walkers': rounded(walkers),
}
(PUBLIC / 'dress.json').write_text(json.dumps(out, separators=(',', ':')))
print('저층부', len(blocks), '가로수', len(trees), '느티나무', len(zelkovas), '간판', len(signs), '매장', len(shops), '전광판', len(screens), '도색', len(paint), '전선', len(wires), '서 있는 사람', len(people), '걷는 사람', len(walkers))
print({k: len(v) for k, v in props.items()}, f"{(PUBLIC / 'dress.json').stat().st_size / 1e6:.2f}MB")
