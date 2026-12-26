"""거리에 놓는 것을 public/data/gwanghwamun/dress.json에 쓴다. mass.py와 signs.py 다음에 실행한다.

가로등, 신호등, 도로 표지, 도로명판, 노면 표시, 차단 시설, 지하철 출입구, 나무, 간판, 보행자. 줄의 형식은 src/world/dress.ts의 Dress다.
"""
import json
import math

import numpy as np
import shapely
from shapely import LineString, Point

import place  # noqa: F401
import city
from city import CURB, Course, Terrain
from common import CACHE, PUBLIC, WORK, lonlat_to_xz
from landmarks import STOPS
from mass import BUILT, OLD_HALLS, PLAZA, STATUES, WIDTH, number, place_of, polygon_of, set_back

city.BLEND = 60.0
GAP = 1.05   # 연석에서 가로등 기둥까지
STEP = 28.0
DETAIL_ROAD = (290, 830)  # 자세히 꾸미는 세종대로 구간의 s
MARKET = (1375, 2760)  # 상가가 이어지는 우정국로·종각·남대문로·을지로의 s
INSIDE = {'food': (2, 3, 11, 22, 23), 'cafe': (6, 22, 6), 'store': (4, 7, 12, 5, 4, 7, 12, 10), 'health': (1, 24), 'office': (13, 24, 15), 'mart': (0, 10)}  # 가게 갈래별 방 그림
# 사람이 그려진 방은 사람이 뒷벽에 맺혀 실제보다 커 보인다. 비슷한 빈 방으로 바꾼다(앞의 것부터, 옆 점포와 다른 것).
EMPTY = {5: (4, 12), 10: (0, 7), 11: (3, 2), 13: (12, 4), 15: (12, 28), 19: (28, 26), 22: (6, 2), 23: (2, 3), 24: (4, 12), 29: (26, 28)}
SPRITE = {name: i for i, name in enumerate(json.loads((WORK / 'signs.json').read_text()))}


class Street:
    def __init__(self):
        self.course = Course()
        self.terrain = Terrain(self.course)
        self.elements = json.loads((CACHE / 'osm.json').read_text())['elements']
        self.props, self.signs, self.paint, self.shops, self.floods = {}, [], [], [], []
        self.painted = []  # 노면에 쓴 것이 덮은 자리

    def road(self, s, side=0.0, out=0.0):
        """s의 노면에서 side(1 오른쪽 끝, -1 왼쪽 끝)만큼 옆, 바깥으로 out(m) 나간 자리와 진행 방향."""
        c = self.course
        t, k = s % c.length, np.append(c.s, c.length)
        at = lambda v: np.interp(t, k, np.append(v, v[0]))
        n = np.array([at(c.side[:, 0]), at(c.side[:, 1])])
        n /= np.linalg.norm(n)
        p = np.array([at(c.p[:, 0]), at(c.p[:, 1])]) + n * (side * at(c.half) + np.sign(side) * out)
        return p, np.array([n[1], -n[0]])

    def height(self, p):
        return float(self.terrain(np.asarray(p, float)[None])[0])

    def prop(self, name, p, yaw, up=CURB, scale=1):
        self.props.setdefault(name, []).extend([p[0], self.height(p) + up, p[1], yaw, scale])

    def sign(self, name, p, y, yaw, w, h, depth=.08, glow=.35, both=0):
        """y는 가운데 높이(길에서 m)."""
        self.signs.extend([SPRITE[name], p[0], self.height(p) + CURB + y, p[1], yaw, w, h, depth, glow, both])

    def write_on_road(self, name, s, across, w, h):
        """across는 중심선에서 오른쪽으로 잰 거리. 글자의 위쪽이 진행 방향을 향한다. 먼저 쓴 것과 겹치면 쓰지 않고 False."""
        p, d = self.road(s)
        r = np.array([-d[1], d[0]])
        q = p + r * across
        cover = shapely.Polygon([q + d * h / 2 * a + r * w / 2 * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]).buffer(.6)
        if any(cover.intersects(other) for other in self.painted):
            return False
        self.painted.append(cover)
        self.paint.extend([SPRITE[name], q[0], self.height(q), q[1], math.atan2(-d[0], -d[1]), w, h])
        return True


def facing(d):
    """d를 바라보는 yaw."""
    return math.atan2(d[0], d[1])


def main():
    st = Street()
    course, elements = st.course, st.elements
    rng = np.random.default_rng(20260)
    ways = [e for e in elements if e['type'] == 'way' and 'geometry' in e]
    roads, drives = [], []
    for e in ways:
        t = e.get('tags', {})
        if t.get('highway') not in WIDTH or t.get('area') == 'yes' or t.get('tunnel') in ('yes', 'building_passage') or t.get('layer', '0').startswith('-'):
            continue
        line = LineString(place_of(e))
        if course.follows(line) or line.distance(course.strip) > 60:
            continue
        lanes = number(t.get('lanes'))
        wide = min(lanes, 8) * 3.2 + .8 if lanes else WIDTH[t['highway']][0]
        drives.append(line.buffer(wide / 2 + .3))
        if t['highway'] != 'service':
            roads.append(line.buffer(8))
    roads, drives = shapely.union_all(roads), shapely.union_all(drives)
    crossings = [LineString(place_of(e)) for e in ways if e.get('tags', {}).get('footway') == 'crossing']
    ring = LineString(np.vstack([course.p, course.p[:1]]))
    crossings = [c for c in crossings if c.intersects(ring)]
    zebra = shapely.union_all([c.buffer(5) for c in crossings])
    s_of = lambda p: float(course.s[np.argmin(np.linalg.norm(course.p - np.asarray(p), axis=1))])
    across = sorted({round(s_of(c.intersection(ring).centroid.coords[0])) for c in crossings})
    shelters = [Point(st.road(s_of(q), side, 2.0)[0]) for q, side in STOPS.items()]
    # 건물이 선 자리. 비각과 담은 keep에서 따로 다룬다.
    solid = shapely.union_all([p for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements'] if (p := polygon_of(e)) is not None and p.distance(course.strip) < 95 and not (p := set_back(p, course.strip)).is_empty and 'level' not in e.get('tags', {}) and e['id'] not in BUILT[3:]])
    keep = shapely.union_all([*(Point(q).buffer(10) for q in STATUES), Point(45.8, -70).buffer(8), shapely.box(-46, -690, 12, -606), *(p.buffer(7) for p in shelters), solid.buffer(1.5)])

    # ── 가로등: 연석을 따라 28m마다, 광장과 보도 안쪽은 OSM의 자리 ──
    spots = []
    for sign in (-1, 1):
        for s in np.arange(STEP / 2 * (sign > 0), course.length, STEP):
            q, _ = st.road(s, sign, GAP)
            if not shapely.contains_xy(roads, *q) and course.outside(q[None])[0] > GAP - .3 and not shapely.contains_xy(zebra, *q):
                spots.append(q)
    known = np.array([np.stack(lonlat_to_xz(e['lon'], e['lat'])) for e in elements if e['type'] == 'node' and e.get('tags', {}).get('highway') == 'street_lamp'])
    out = course.outside(known)
    for q in known[(out > 5) & (out < 70)]:
        if np.linalg.norm(np.array(spots) - q, axis=1).min() > 9 and not shapely.contains_xy(keep, *q):
            spots.append(q)
    for q in spots:
        st.prop('lamp', q, facing(course.p[np.argmin(np.linalg.norm(course.p - q, axis=1))] - q))
    lamps = shapely.union_all([Point(q).buffer(2.2) for q in spots])

    # ── 신호등: 횡단보도를 지난 오른쪽. 코스를 막은 행사라 가는 길은 늘 초록이다. ──
    names = [(200, 300, 'x_sejong'), (780, 850, 'x_gate'), (1330, 1400, 'x_anguk'), (1900, 1980, 'x_jonggak'), (2380, 2440, 'x_euljiro')]
    last = -99
    for s in across:
        if s - last < 25:
            continue
        last = s
        q, d = st.road(s + 5, 1, .7)
        st.prop('signal_go', q, facing(-d))
        arm = np.array([d[1], -d[0]])  # 오른쪽의 반대
        name = next((n for a, b, n in names if a <= s <= b), None)
        if name:
            st.sign(name, q + arm * 4.75 - d * .02, 7.0, facing(-d), 2.5, .6)
        q, d = st.road(s - 5, -1, .7)
        st.prop('signal_go', q, facing(d))

    # ── 도로 표지, 도로명판 ──
    for s, name in ((150, 'g_sejong'), (690, 'g_gate'), (1210, 'g_anguk'), (1800, 'g_jonggak'), (2290, 'g_euljiro'), (2880, 'g_cityhall')):
        q, d = st.road(s, 1, .9)
        st.prop('mast', q, facing(-d))
        st.sign(name, q + np.array([d[1], -d[0]]) * 4.9 - d * .16, 6.55, facing(-d), 5.0, 2.5, .07, .42)
    for s, name in ((40, 'n_sejong'), (330, 'n_sejong'), (560, 'n_sejong'), (900, 'n_yulgok'), (1130, 'n_yulgok'), (1420, 'n_ujeong'), (1700, 'n_ujeong'), (2090, 'n_namdaemun'), (2470, 'n_eulji'), (2620, 'n_eulji'), (2900, 'n_sogong')):
        q, d = st.road(s, 1, 1.0)
        st.prop('nameplate', q, facing(-d))
        st.sign(name, q - d * .06, 2.75, facing(-d), 1.35, .35, .03, .25)

    # ── 노면 표시: 가는 쪽 차로마다 화살표, 제한 속도, 횡단보도 예고 마름모 ──
    lanes = np.load(WORK / 'lanes.npz')
    k = np.append(course.s, course.length)
    value = lambda v, s: float(np.interp(s % course.length, k, np.append(v, v[0])))
    turns = {248: 'p_right', 812: 'p_right', 1362: 'p_right', 1935: 'p_right', 2415: 'p_right', 2830: 'p_right', 2940: 'p_right'}
    middles = lambda s: [(lambda d, h, n: d + (h - d) * (i + .5) / n)(value(lanes['divide'], s), value(course.half, s) - .4, round(value(lanes['right'], s))) for i in range(round(value(lanes['right'], s)))]
    st.painted = [c.buffer(4) for c in crossings]
    for s, name in turns.items():
        for a in (s - 34, s - 70):
            row = middles(a)
            for i, x in enumerate(row):
                st.write_on_road(name if i == len(row) - 1 else 'p_ahead', a, x, 1.25 if i == len(row) - 1 else .85, 4.4)
    for s in across:
        for a in (s - 60, s - 48):
            if a > 0 and not any(abs(a - b) < 14 or -3 < b - a < 50 and b != s for b in across):
                for x in middles(a):
                    st.write_on_road('p_diamond', a, x, 1.3, 4.6)
    for s in (120, 470, 1000, 1160, 1500, 1660, 1860, 2230, 2340, 2560, 3080):
        for s in (s, s + 14, s - 14, s + 28, s - 28):  # 다른 표시가 있으면 비켜 쓴다
            if all([st.write_on_road('p_50', s, x, 1.9, 4.6) for x in middles(s)[::2]]):
                break
    for s in (440, 640, 1560, 2200):
        st.write_on_road('p_slow', s, middles(s)[-1], 2.6, 5.0)

    # ── 차단 시설: 코스 밖으로 난 찻길마다 연석 자리(물리 벽)에 방호벽을 세운다 ──
    count = 0
    for side in (-1, 1):
        run = []
        for s in np.arange(0, course.length, 1.25):
            q, d = st.road(s, side, .3)
            wall, _ = st.road(s, side, 1.6)
            if shapely.contains_xy(drives, *wall) and course.outside(q[None])[0] > .1:
                run.append((s, q, d))
                continue
            if len(run) >= 2:
                for i, (_, p, t) in enumerate(run):
                    st.prop('barrier_white' if i % 2 else 'barrier_orange', p, facing(np.array([-t[1], t[0]]) * -side), 0)
                    if i % 4 == 1:
                        st.prop('warning', p, facing(np.array([-t[1], t[0]]) * -side), 0)
                inward = lambda t: np.array([-t[1], t[0]]) * -side
                for i in ([len(run) // 2] if len(run) < 14 else [len(run) // 4, len(run) * 3 // 4]):
                    _, p, t = run[i]
                    back = p - inward(t) * .75
                    st.prop('stand', back, facing(inward(t)), 0)
                    st.sign('no_entry', back + inward(t) * .2, 1.35, facing(inward(t)), 1.0, 1.0, .03, .3)
                    if len(run) > 7:
                        q = p - inward(t) * .75 + t * 2.4
                        for o in (-.6, .6):
                            st.prop('stand', q + t * o, facing(inward(t)), 0)
                        st.sign('detour', q + inward(t) * .2, 1.4, facing(inward(t)), 2.4, .82, .03, .3)
                count += 1
            run = []
    print('막은 길', count, '방호벽', (len(st.props['barrier_white']) + len(st.props['barrier_orange'])) // 5)

    # ── 지하철 출입구: OSM의 자리. 계단이 길과 나란하도록 돌린다. ──
    blocked = [keep, lamps]
    for e in json.loads((CACHE / 'osm_subway.json').read_text())['elements']:
        if not e.get('tags', {}).get('level', '').startswith('-'):
            at = np.stack(lonlat_to_xz(e['lon'], e['lat'])).astype(float)
            s = s_of(at)
            _, d = st.road(s)
            out = np.array([-d[1], d[0]]) * np.sign((at - st.road(s)[0]) @ [-d[1], d[0]])
            # OSM의 점은 계단 끝이라 건물이나 연석에 걸린다. 가까운 빈 보도로 옮기고 필요하면 반대로 돌린다.
            for shift, slide, turn in sorted(((a, b, c) for a in np.arange(-5, 5.1, .5) for b in (-8, -4, 0, 4, 8) for c in (1, -1)), key=lambda v: abs(v[0]) + abs(v[1]) + (v[2] < 0)):
                q, d = at + out * shift + st.road(s)[1] * slide, st.road(s)[1] * turn
                body = LineString([q, q - d * 7]).buffer(1.9)
                if not any(body.intersects(b) for b in (solid, course.strip.buffer(.8), drives, zebra, *blocked)):
                    break
            else:
                continue
            if 1.5 < course.outside(q[None])[0] < 40:
                st.prop('subway', q, facing(d))
                blocked.append(body.buffer(2))
                st.floods.extend([q[0], st.height(q) + 2.6, q[1], 0, 0, 0, 60, 52, 40, 1])
                name = 'sub_anguk' if q[0] > 400 and q[1] < -500 else 'sub_jonggak' if q[0] > 400 and q[1] < 150 else 'sub_euljiro' if q[0] > 250 else 'sub_cityhall' if q[1] > 250 else 'subway' if abs(q[0]) < 90 and q[1] < 80 else None
                if name:
                    st.sign(name, q + d * .79, 3.26, facing(d), 2.3, .6, .03, .5)
    bell = LineString([(590, 7), (532, -40)]).buffer(15)  # 네거리에서 보신각이 보이게 나무를 비운다
    free = shapely.union_all([bell, *blocked, drives.buffer(1), course.strip.buffer(1.2), zebra])

    # ── 나무: OSM의 나무 자리, 큰길가의 은행나무 줄, 광장의 녹지 ──
    planted = []

    def plant(q, big, room=5.0):
        if not shapely.contains_xy(free, *q) and all((q[0] - a) ** 2 + (q[1] - b) ** 2 > room ** 2 for a, b, _ in planted):
            planted.append((float(q[0]), float(q[1]), big))

    for e in elements:
        if e['type'] == 'node' and e.get('tags', {}).get('natural') == 'tree':
            q = np.stack(lonlat_to_xz(e['lon'], e['lat'])).astype(float)
            if 1.4 < course.outside(q[None])[0] < 90:
                plant(q, rng.uniform(.95, 1.25), 3)
    for s in np.arange(4, course.length, 8.0):
        for side in (-1, 1):
            in_detail = DETAIL_ROAD[0] < s < DETAIL_ROAD[1]
            if side < 0 and in_detail:
                continue  # 광장 쪽은 트여 있다
            plant(st.road(s, side, 1.7)[0], rng.uniform(.95, 1.2), 6)
    plaza = next(polygon_of(e) for e in elements if e['id'] == PLAZA)
    lawn = shapely.from_wkb((WORK / 'lawn.wkb').read_bytes())
    for part in shapely.get_parts(lawn):
        if part.distance(course.strip) > 80 or part.intersects(plaza):
            continue
        x0, z0, x1, z1 = part.bounds
        for gx in np.arange(x0 + 2, x1, 7.5):
            for gz in np.arange(z0 + 2, z1, 7.5):
                q = np.array([gx, gz]) + rng.uniform(-1.6, 1.6, 2)
                if part.contains(Point(q)) and not shapely.box(-62, -668, 70, -606).contains(Point(q)):
                    plant(q, rng.uniform(.8, 1.15), 6)
    ground = st.terrain(np.array([(x, z) for x, z, _ in planted])) + CURB
    ginkgos = [round(float(v), 2) for (x, z, big), y in zip(planted, ground) for v in (x, y, z, big)]

    # ── 가상 상호 간판과 매장: 상가 거리는 점포를 이어 붙이고, 나머지 큰길가는 작은 건물에만 드문드문 ──
    tall_of = {r[0]: r[2] for rows in json.loads((PUBLIC / 'buildings.json').read_text())['tiles'].values() for r in rows}
    fronts = []
    for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements']:
        shape = polygon_of(e)
        t = e.get('tags', {})
        shape = shape and set_back(shape, course.strip)
        high = tall_of.get(f"osm_{e['type']}_{e['id']}")
        if shape is None or high is None or shape.area < 60 or shape.distance(course.strip) > 20 or e['id'] in OLD_HALLS or t.get('amenity') == 'place_of_worship' or t.get('building') in ('church', 'temple', 'gatehouse'):
            continue
        for part in shapely.get_parts(shape.simplify(.3)):
            c = np.array(shapely.geometry.polygon.orient(part, 1).exterior.coords)
            for a, b in zip(c, c[1:]):
                length = np.linalg.norm(b - a)
                if length < 5:
                    continue
                m, v = (a + b) / 2, (b - a) / length
                n = np.array([v[1], -v[0]])
                near = course.p[np.argmin(np.linalg.norm(course.p - m, axis=1))]
                probe = LineString([m + n * .4, m + n * 5])
                if n @ (near - m) / np.linalg.norm(near - m) > .8 and not probe.intersects(solid.buffer(-.1)):
                    fronts.append((s_of(m), m, n, v, length, high, shape.area))
    calm = ['s_cafe', 's_soup', 's_book', 's_pharmacy', 's_bakery', 's_mart', 's_noodle', 's_print']
    boards, talls = [n for n in SPRITE if n.startswith('h_')], [n for n in SPRITE if n.startswith('v_')]
    # 갈래가 고루 섞이도록 순서를 섞어 두고 차례로 쓴다.
    boards, talls = ([list_[i] for i in rng.permutation(len(list_))] for list_ in (boards, talls))
    turn, last, k = {'h': 0, 'v': 0}, {-1: -99, 1: -99}, 0
    placed = {}

    def hang(kind, names, p, *args, **more):
        name = names[turn[kind] % len(names)]
        turn[kind] += 1
        placed.setdefault(name, []).append(p)
        st.sign(name, p, *args, **more)
        return name

    for s, m, n, v, length, high, area in sorted(fronts, key=lambda f: f[0]):
        if not MARKET[0] < s < MARKET[1]:
            side = 1 if (m - st.road(s)[0]) @ np.array([-st.road(s)[1][1], st.road(s)[1][0]]) > 0 else -1
            if s - last[side] < 34 or area > 1600 or high > 60 or length < 6:
                continue
            last[side] = s
            q, y, w = m + n * .1, st.height(m + n) + CURB, min(length - .8, 9.0)
            st.shops.extend([q[0], y, q[1], facing(n), w, 3.3, (7, 4, 12, 1, 6, 7, 4, 0)[k % 8], round(float(rng.random()), 3), 0])
            st.sign(calm[k % 8], m + n * .2, 3.85, facing(n), min(w * .8, 4.2), min(w * .8, 4.2) * 140 / 640, .14, .55)
            k += 1
            continue
        big = high > 45 or area > 2200  # 사옥과 호텔: 로비 사이에 매장이 몇 칸 있다
        count = max(1, round((length - .6) / rng.uniform(5.6, 7.6)))
        wide, room, shown = (length - .6) / count, -1, -1
        for i in range(count):
            p = m + v * (i - (count - 1) / 2) * wide
            y = st.height(p + n) + CURB
            kind = int(rng.choice([4, 3, 2], p=[.33, .52, .15]) if big else rng.choice([0, 3, 1, 2, 4], p=[.45, .32, .09, .08, .06]))
            before, room = room, int(rng.choice([15, 19, 24, 29]))
            if kind in (0, 3, 1):
                w = min(wide * .86, 5.2)
                name = hang('h', boards, p + n * .2, 3.86, facing(n), w, min(w * .219, 1.0), .16, .05 if kind == 1 else float(rng.uniform(.38, .62)))
                rooms = [r for r in INSIDE[name.split('_')[1]] if r != before]
                if kind == 3:
                    rooms = [r for r in rooms if r in (0, 1, 2, 3, 4, 6, 7, 12)] or [6 if before != 6 else 12]
                room = int(rng.choice(rooms))
            shown = next(r for r in (*EMPTY.get(room, (room,)), room) if r != shown or room not in EMPTY)
            st.shops.extend([*(p + n * .1)[[0]], y, (p + n * .1)[1], facing(n), wide - .35, 3.3, shown, round(float(rng.random()), 3), kind])
            if big or high < 7.5:
                continue
            if rng.random() < .42:  # 이층 창의 간판
                w = min(wide * .7, 4.0)
                hang('h', boards, p + n * .16, 7.25, facing(n), w, w * .219, .1, float(rng.uniform(.3, .45)))
            if rng.random() < .62:  # 점포 사이의 세로 돌출 간판. 높은 건물은 두 개를 잇는다.
                edge = p + v * wide / 2 + n * .62
                for level in range(2 if high > 12.5 and rng.random() < .6 else 1):
                    hang('v', talls, edge, 6.35 + level * 3.1, facing(v), .82, 2.93, .2, float(rng.uniform(.34, .55)), both=1)
        k += count
    repeat = min(np.linalg.norm(a - b) for ps in placed.values() for i, a in enumerate(ps) for b in ps[:i])
    print(f"점포 {k}, 가로 간판 {turn['h']}, 세로 간판 {turn['v']}, 같은 간판 사이의 최소 거리 {repeat:.0f}m")

    # ── 광화문 현판(위층 가운데)과 승차대의 노선도, 투광이 지면에 떨어지는 빛 ──
    top = st.height((-16, -660))
    c, s = math.cos(-.0226), math.sin(-.0226)
    q = np.array([-16.3 + s * 3.95, -674.6 + c * 3.95])
    st.signs.extend([SPRITE['hyeonpan'], q[0], top + 15.95, q[1], -.0226, 4.0, 1.46, .16, .28, 0])
    c, s, y = math.cos(1.378), math.sin(1.378), st.height((-39.8, 534.8))
    st.signs.extend([SPRITE['daehanmun'], -39.8 + s * 4.2, y + CURB + 5.35, 534.8 + c * 4.2, 1.378, 2.5, .92, .12, .28, 0])
    for x in np.arange(-32, 1, 6.5):
        st.floods.extend([x, top + 2.2, -667.0, 0, 1, 0, 150, 128, 98, 0])
    for (x, z), side in STOPS.items():
        q, d = st.road(s_of((x, z)), side, 2.0)
        st.floods.extend([q[0], st.height(q) + 2.6, q[1], 0, 0, 0, 90, 88, 80, 1])
        toward = np.array([-d[1], d[0]]) * -side
        a = q - toward * .85 + np.array([toward[1], -toward[0]]) * 3.35
        st.sign('routes', a, 1.3, facing(toward), 1.45, 1.8, .02, .3)
    for x, z in STATUES:
        st.floods.extend([x, st.height((x, z)) + 4, z, 0, 0, 0, 160, 140, 110, 1])

    # ── 보행자: 우산은 거의 쓰지 않는다. 광장과 정류장, 횡단보도 앞에 모인다. ──
    people, walkers = [], []

    def person(q, look):
        if not shapely.contains_xy(shapely.union_all([solid, course.strip.buffer(.4), drives]), *q):
            people.extend([q[0], st.height(q) + CURB, q[1], look, int(rng.choice([1, 3, 5, 7, 11, 9, 1, 11, 7])), round(float(rng.random()), 4)])

    for (x, z), n, r0, r1 in [((-4, -124), 16, 8, 16), ((-8, -339), 22, 9, 18), ((-28, -607), 7, 2, 7), ((-3, -606), 7, 2, 7), ((-15, -240), 10, 2, 14), ((-20, -460), 10, 2, 14)]:
        for _ in range(n):
            a, r = rng.uniform(0, 2 * math.pi), rng.uniform(r0, r1)
            q = np.array([x + math.sin(a) * r, z + math.cos(a) * r])
            person(q, facing(np.array([x, z]) - q) + rng.normal(0, .5))
    for (x, z), side in STOPS.items():
        for o in rng.uniform(-4.5, 4.5, 6):
            q, d = st.road(s_of((x, z)) + o, side, rng.uniform(1.0, 2.0))
            person(q, facing(np.array([-d[1], d[0]]) * -side) + rng.normal(0, .5))
    for s in across:
        for side in (-1, 1):
            for o in rng.uniform(-3, 3, 4):
                q, d = st.road(s + o, side, rng.uniform(1.0, 2.6))
                person(q, facing(np.array([-d[1], d[0]]) * -side) + rng.normal(0, .35))
    # 상가: 가게 앞에 둘셋씩 서서 이야기하거나 진열창을 본다.
    for s in np.arange(*MARKET, 11.0):
        for side in (-1, 1):
            if rng.random() < .6:
                q, d = st.road(s + rng.uniform(-4, 4), side, rng.uniform(1.6, 3.4))
                a = rng.uniform(0, 2 * math.pi)
                for i in range(int(rng.integers(1, 4))):
                    out = np.array([math.sin(a + i * 2.2), math.cos(a + i * 2.2)])
                    person(q + out * .5, facing(-out) + rng.normal(0, .3))
    # 걷는 모형 1과 2는 우산을 쓰므로 비가 갠 이 코스에서는 쓰지 않는다.
    crossing_roads = shapely.union_all([roads.buffer(-2), *blocked])
    for s in [*np.arange(0, course.length - 42, 40), *np.arange(*MARKET, 20)]:
        for side in (-1, 1):
            busy = 6 if MARKET[0] < s < MARKET[1] else 3 if DETAIL_ROAD[0] - 80 < s < DETAIL_ROAD[1] else 2
            for _ in range(busy):
                off = rng.uniform(2.6, 4.6) if rng.random() < .8 or side > 0 else rng.uniform(6, 14)
                path = LineString([st.road(v, side, off)[0] for v in np.linspace(s, s + 40, 9)])
                if not path.intersects(crossing_roads) and not path.intersects(drives):
                    walkers.extend([round(float(s), 1), round(float(s) + 40, 1), round(float(side * off), 2), round(float(rng.uniform(1.0, 1.55)), 2), round(float(rng.random()), 3), int(rng.choice([0, 3, 0, 3, 0, 3]))])
    print(f'서 있는 사람 {len(people) // 6}, 걷는 사람 {len(walkers) // 6}, 은행나무 {len(planted)}, 가로등 {len(spots)}, 표지·간판 {len(st.signs) // 10}')

    tidy = lambda row: [round(float(v), 3) for v in row]
    sprites = list(json.loads((WORK / 'signs.json').read_text()).values())
    dress = {'atlas': {'size': 4096, 'sprites': sprites, 'screens': [], 'rooms': json.loads((place.common.ROOT / 'public/data/dress.json').read_text())['atlas']['rooms']},
             'signs': tidy(st.signs), 'shops': tidy(st.shops), 'screens': [], 'paint': tidy(st.paint), 'props': {name: tidy(row) for name, row in st.props.items()},
             'wires': [], 'people': tidy(people), 'walkers': walkers, 'blocks': [], 'trees': [], 'zelkovas': [], 'ginkgos': ginkgos, 'floods': tidy(st.floods)}
    (PUBLIC / 'dress.json').write_text(json.dumps(dress, separators=(',', ':')))


if __name__ == '__main__':
    main()
