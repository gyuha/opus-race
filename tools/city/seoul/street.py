"""거리에 놓는 것을 public/data/gwanghwamun/dress.json에 쓴다. mass.py와 signs.py 다음에 실행한다.

가로등, 신호등, 도로 표지, 도로명판, 노면 표시, 차단 시설, 지하철 출입구, 나무, 간판, 보행자. 줄의 형식은 src/world/dress.ts의 Dress다.
"""
import json
import math
import re

import numpy as np
import shapely
import shapely.affinity
from shapely import LineString, Point

import place  # noqa: F401
import city
import plaza
from city import CURB, Course, Terrain
from common import CACHE, PUBLIC, WORK, lonlat_to_xz
from landmarks import STOPS, STOP_OUT
from mass import BUILT, COURT, OLD_HALLS, PLAZA, STATUES, WIDTH, number, place_of, polygon_of, set_back
from paint import CENTER_BUS
from stream import RIVER

city.BLEND = 60.0
GAP = 1.05   # 연석에서 가로등 기둥까지
STEP = 28.0
DETAIL_ROAD = (290, 830)  # 자세히 꾸미는 세종대로 구간의 s
ARM = (1400, 2760)  # 팔이 곧은 가로등이 선 우정국로·남대문로·을지로의 s
MARKET = (1375, 2760)  # 상가가 이어지는 우정국로·종각·남대문로·을지로의 s
# 유리 너머의 방은 모두 src/world/interior.ts가 난수로 다르게 그린다: 20 돌벽 로비, 21 카페, 22 은행, 23 편의점, 24 빈 점포, 25 나무벽 로비, 26 라운지, 27 커튼, 28 흰 등의 유리 로비, 29 식당, 30 옷 가게, 31 잡화점
INSIDE = {'food': (29,), 'cafe': (21,), 'clothes': (30,), 'shoes': (31,), 'bag': (31,), 'beauty': (31,), 'pharmacy': (31,), 'mart': (23,), 'clinic': (26, 22), 'office': (26, 22), 'bank': (22,), 'lobby': (20, 26, 25, 21), 'hall': (25, 24)}
STONE = (20, 20, 20, 20, 20, 21, 21, 22, 26, 26, 23, 24, 27)          # 사옥의 로비 옆 칸. 커튼은 열에 하나가 안 된다
TRADES = {'s_cafe': 'cafe', 's_bakery': 'cafe', 's_bag': 'bag', 's_pharmacy': 'pharmacy', 's_mart': 'mart', 's_print': 'office'}
TRADE = lambda name: TRADES.get(name) or name.split('_')[1]
SPRITE = {name: i for i, name in enumerate(json.loads((WORK / 'signs.json').read_text()))}


QUIET = (358297321, 196079106, 223158436, 223158439, 543729862, 223418692, 141779172, 223166193)   # 1층을 그대로 두는 건물: 대사관, 세종문화회관, 시의회, 일민미술관, 동아미디어센터
OFFICIAL = (196076051, 196076050, 141957171, 1215689839, 141957176, 141957172, 446597148, 446597149, 233593620, 233593621, 431428104, 431428105, 431428106, 223165015, 233593617, 332565592, 518561379,
            142096704, 223158459, 560045906, 142096705, 142096702, 355644303, 609732052, 256815224, 233593622, 377289798, 141957167, 233593619, 840120858, 840120859, 233593640, 117914845, 525629947, 358297322, 772209894, 355849661, 1279049505, 555212631, 233593627, 555212633, 1215689859, 400821755)                 # 사진에서 1층이 점포가 아니라 로비인 관청, 박물관, 사옥


def facades():
    """src/world/seoulFacade.ts의 표를 읽어, buildings.json의 줄에서 (저층부 높이, 칸 폭, 층고, 창의 가로·세로 비율, 창의 배열, 이름 있는 건물의 벽 색)을 구하는 함수. 창에 글자를 붙이는 데 쓴다."""
    text = (place.common.ROOT / 'src/world/seoulFacade.ts').read_text()
    numbers = lambda key, line: [float(v) for v in re.search(key + r': \[([^\]]+)\]', line)[1].split(',')]
    table = {m[1]: (m[2], numbers('grid', m[0]), numbers('base', m[0])) for m in re.finditer(r"^  (\w+): \{ mode: '(\w+)'.*$", text, re.M)}
    named = dict(re.findall(r"(osm_way_\d+): '(\w+)'", text))
    walls = {m[1]: numbers('wall', m[0]) for m in re.finditer(r"^  (\w+): \{ mode: '(\w+)'.*$", text, re.M)}
    groups = [re.findall(r"'(\w+)'", g) for g in re.findall(r'pick\(([^)]*)\)', text)][:3]

    def look(row):
        seed = abs(math.sin(row[4] * 12.9898 + row[5] * 78.233) * 43758.5453) % 1 * 13 % 1
        group = groups[0 if row[2] > 58 else 1 if row[2] > 24 else 2]
        mode, (bay, storey, across, up), (*_, first) = table[named.get(row[0]) or group[int(seed * len(group)) % len(group)]]
        if row[0] not in named:                              # 셰이더와 같은 식으로 건물마다 칸을 바꾼다
            seed = abs(math.sin(row[4] * 12.9898 + row[5] * 78.233) * 43758.5453) % 1
            if row[2] < 14:                                  # 낮은 건물은 1층을 낮추고 남은 높이를 층수로 고르게 나눈다
                first = min(first, 4.2)
            bay, storey, across = bay * (.84 + .42 * (seed * 7 % 1)), storey * (.94 + .16 * (seed * 11 % 1)), min(across * (.82 + .36 * (seed * 17 % 1)), .95)
            if row[2] < 24 and row[2] - first > 2.4:
                storey = (row[2] - first - .62) / max(1, math.floor((row[2] - first - .5) / storey + .35))
        return first, bay, storey, across if mode != 'ribbon' else .92, up, mode, walls[named.get(row[0])] if row[0] in named else None
    return look


class Surface:
    """실제로 그리는 지면이나 지붕(mass.py가 쓴 메시)의 높이. 지면은 지형을 격자로 잘라 만들어 지형 함수와 조금 다르고, 지붕은 부분마다 높이가 다른 건물이 있다."""

    def __init__(self, names=('sidewalk', 'curb', 'ground', 'carriageway', 'lawn', 'road')):
        tri = []
        for file in sorted((WORK / 'pack').glob('detail_*.json')):
            doc, blob = json.loads(file.read_text()), file.with_suffix('.bin').read_bytes()
            for m in doc['meshes']:
                if m['name'] in names:
                    v = np.frombuffer(blob, np.float32, m['vertices'] * 8, m['offset']).reshape(-1, 8)[:, :3] + doc['origin']
                    tri.append(v[np.frombuffer(blob, np.uint32, m['indices'], m['offset'] + m['vertices'] * 32 + (m['vertices'] * 2 + 3) // 4 * 4)].reshape(-1, 3, 3))
        self.tri = np.concatenate(tri)
        a, b = (self.tri[:, k][:, [0, 2]] - self.tri[:, 0][:, [0, 2]] for k in (1, 2))
        self.tri = self.tri[np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]) > 1e-5]          # 연석의 선 면은 뺀다
        self.tree = shapely.STRtree(shapely.polygons(self.tri[:, :, [0, 2]]))

    def __call__(self, xz):
        i, j = self.tree.query(shapely.points(xz), 'intersects')
        a, b, c = self.tri[j].transpose(1, 0, 2)
        n = np.cross(b - a, c - a)
        out = np.full(len(xz), -np.inf)
        np.maximum.at(out, i, a[:, 1] - ((xz[i] - a[:, [0, 2]]) * n[:, [0, 2]]).sum(1) / n[:, 1])
        return out


def canopy(up, big, kind):
    """나무(src/world/trees.ts의 seoulTree)의 밑동에서 up(m) 높이에 있는 수관의 반지름."""
    h = up / big
    if kind == 'broad':
        return 4.1 * math.sqrt(max(1 - ((h - 6.5) / 3.3) ** 2, 0)) * big
    if kind == 'pine':
        return 3.4 * big if 4.4 < h < 9.6 else 0
    t = (h - 2.6) / 8.6
    return (2.05 * (1 - max(t, 0)) ** .75 + .75) * big if -.1 < t < 1 else 0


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

    def write_on_road(self, name, s, across, w, h, back=False):
        """across는 중심선에서 오른쪽으로 잰 거리. 글자의 위쪽이 진행 방향을 향한다(back이면 오는 쪽 차로라 거꾸로다). 먼저 쓴 것과 겹치면 쓰지 않고 False."""
        p, d = self.road(s)
        r = np.array([-d[1], d[0]])
        q = p + r * across
        cover = shapely.Polygon([q + d * h / 2 * a + r * w / 2 * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]).buffer(.6)
        if any(cover.intersects(other) for other in self.painted):
            return False
        self.painted.append(cover)
        self.paint.extend([SPRITE[name], q[0], self.height(q), q[1], math.atan2(-d[0], -d[1]) + math.pi * back, w, h])
        return True


def furnish(shops, trades):
    """점포마다 업종에 맞는 방과 밝기를 고르고 33 × 방 + 1024 × 밝기로 적는다. 60m 안의 같은 방끼리는 난수(색, 가구의 자리)를 멀리 떨어뜨린다."""
    placed, lights = [], []
    for i, trade in enumerate(trades):
        x, _, z, yaw, w, h, _, seed, kind = shops[i * 9:i * 9 + 9]
        if isinstance(trade, int):                            # 사옥은 방을 정해 두었다. 밝기는 건물 안에서 비슷하다
            shops[i * 9 + 6] = trade + 32 * trade + 1024 * int(3 + 3 * seed)
            continue
        near = [(r, s) for r, s, q in placed if np.linalg.norm(q - [x, z]) < 60]
        room = min(INSIDE[trade], key=lambda r: sum(r == o for o, _ in near) + .1 * INSIDE[trade].index(r))
        low, span = {'bag': (0, .5), 'shoes': (0, .5), 'beauty': (.5, .5), 'pharmacy': (.5, .5)}.get(trade, (0, 1))
        seed = max((low + span * ((seed + k * .618) % 1) * .998 for k in range(24)), key=lambda v: min([abs(v - s) for r, s in near if r == room] + [.2]))
        placed.append((room, seed, np.array([x, z])))
        beside = [l for l, q in lights if np.linalg.norm(q - [x, z]) < w + 2]
        level = max(range(8), key=lambda l: min([abs(l - b) for b in beside] + [3]) + (seed * 97 + l * .618) % 1)
        lights.append((level, np.array([x, z])))
        shops[i * 9 + 6], shops[i * 9 + 7] = room * 33 + 1024 * level, round(seed, 3)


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
    court = next(polygon_of(e) for e in elements if e['id'] == COURT)
    roads, drives = shapely.union_all(roads), shapely.union_all([*drives, court.buffer(.5)])
    crossings = [LineString(place_of(e)) for e in ways if e.get('tags', {}).get('footway') == 'crossing']
    ring = LineString(np.vstack([course.p, course.p[:1]]))
    crossings = [c for c in crossings if c.intersects(ring)]
    zebra = shapely.union_all([c.buffer(5) for c in crossings])
    s_of = lambda p: float(course.s[np.argmin(np.linalg.norm(course.p - np.asarray(p), axis=1))])
    across = sorted({round(s_of(c.intersection(ring).centroid.coords[0])) for c in crossings})
    shelters = [Point(st.road(s_of(q), side, STOP_OUT)[0]) for q, side in STOPS.items()]
    # 건물이 선 자리. 비각과 담은 keep에서 따로 다룬다.
    solid = shapely.union_all([p for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements'] if (p := polygon_of(e)) is not None and p.distance(course.strip) < 95 and not (p := set_back(p, course.strip)).is_empty and 'level' not in e.get('tags', {}) and e['id'] not in BUILT[4:]])
    keep = shapely.union_all([*(Point(q).buffer(10) for q in STATUES), Point(45.8, -70).buffer(8), shapely.box(-46, -690, 12, -606), *(p.buffer(7) for p in shelters), solid.buffer(1.5)])

    # ── 가로등: 연석을 따라 28m마다, 광장과 보도 안쪽은 OSM의 자리 ──
    spots = []
    for sign in (-1, 1):
        for s in np.arange(STEP / 2 * (sign > 0), course.length, STEP):
            q, _ = st.road(s, sign, GAP)
            if q[1] > STATUES[0][1] and math.dist(q, STATUES[0]) < 22:  # 다가오는 차에서 이순신상을 가리는 기둥은 상 옆으로 옮긴다
                q, _ = st.road(s + STEP / 2, sign, GAP)
            if math.dist(q, (2.5, -77.6)) < 3:                         # 세종대로 270m에서 등불이 이순신상의 가슴에 겹치는 등 하나는 세우지 않는다
                continue
            if not shapely.contains_xy(roads, *q) and course.outside(q[None])[0] > GAP - .3 and not shapely.contains_xy(zebra, *q):
                spots.append(q)
    known = np.array([np.stack(lonlat_to_xz(e['lon'], e['lat'])) for e in elements if e['type'] == 'node' and e.get('tags', {}).get('highway') == 'street_lamp'])
    out = course.outside(known)
    for q in known[(out > 5) & (out < 70)]:
        if np.linalg.norm(np.array(spots) - q, axis=1).min() > 9 and not shapely.contains_xy(keep, *q):
            spots.append(q)
    # 승차대 지붕을 뚫는 가로등은 지붕의 끝 밖으로 옮긴다
    roofs_ = []
    for q, side in STOPS.items():
        c, d = st.road(s_of(q), side, STOP_OUT)
        n = np.array([-d[1], d[0]])
        roofs_.append(shapely.Polygon([c + d * 5.2 * a + n * 1.15 * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]))
        for i, p in enumerate(spots):
            if roofs_[-1].distance(Point(p)) < .5:
                spots[i] = p + d * (math.copysign(6.1, (p - c) @ d) - (p - c) @ d)
    roofs_ = shapely.union_all(roofs_)
    for q in spots:
        st.prop('lamp_arm' if ARM[0] < s_of(q) < ARM[1] else 'lamp', q, facing(course.p[np.argmin(np.linalg.norm(course.p - q, axis=1))] - q))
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

    # 막아 둔 옆길의 신호등은 OSM의 자리에서 그 길의 오른쪽에 서고 늘 빨강이다
    sides = [(LineString(place_of(e)), e['tags']) for e in ways if e.get('tags', {}).get('highway', '').split('_')[0] in ('primary', 'secondary', 'tertiary') and not course.follows(LineString(place_of(e)))]
    stops_ = []
    for e in elements:
        if e['type'] != 'node' or e.get('tags', {}).get('highway') != 'traffic_signals':
            continue
        q = np.stack(lonlat_to_xz(e['lon'], e['lat'])).astype(float)
        line, t = min(sides, key=lambda v: v[0].distance(Point(q)))
        if not 3 < course.outside(q[None])[0] < 60 or line.distance(Point(q)) > 2:
            continue
        at = line.project(Point(q))
        a, b = (np.array(line.interpolate(np.clip(at + o, 0, line.length)).coords[0]) for o in (-2, 2))
        d = (b - a) / max(np.linalg.norm(b - a), 1e-6)
        wide = (number(t.get('lanes')) or 2) * 3.2 + .8
        for way in ((1,) if t.get('oneway') == 'yes' else (1, -1)):
            f = d * way
            p = q + np.array([-f[1], f[0]]) * (wide / 2 + .9)
            if course.outside(p[None])[0] > 1.5 and not shapely.contains_xy(drives, *p) and not shapely.contains_xy(solid, *p) and all(np.linalg.norm(p - o) > 9 for o in stops_):
                st.prop('signal_stop', p, facing(-f))
                stops_.append(p)
    print('옆길 신호등', len(stops_))

    # ── 도로 표지, 도로명판 ──
    for s, name in ((150, 'g_sejong'), (690, 'g_gate'), (1210, 'g_anguk'), (1800, 'g_jonggak'), (2290, 'g_euljiro'), (2482, 'g_eulji1'), (2880, 'g_cityhall')):
        q, d = st.road(s, 1, .9)
        st.prop('mast', q, facing(-d))
        st.sign(name, q + np.array([d[1], -d[0]]) * 4.9 - d * .16, 6.55, facing(-d), 5.0, 2.5, .07, .42)
    for s, name in ((40, 'n_sejong'), (330, 'n_sejong'), (560, 'n_sejong'), (900, 'n_yulgok'), (1130, 'n_yulgok'), (1420, 'n_ujeong'), (1700, 'n_ujeong'), (2090, 'n_namdaemun'), (2470, 'n_eulji'), (2620, 'n_eulji'), (2900, 'n_sogong')):
        q, d = st.road(s, 1, 1.0)
        st.prop('nameplate', q, facing(-d))
        st.sign(name, q - d * .06, 2.75, facing(-d), *((2.0, .52) if name == 'n_eulji' else (1.35, .35)), .03, .25)

    # ── 노면 표시: 가는 쪽 차로마다 화살표, 제한 속도, 횡단보도 예고 마름모 ──
    lanes = np.load(WORK / 'lanes.npz')
    k = np.append(course.s, course.length)
    value = lambda v, s: float(np.interp(s % course.length, k, np.append(v, v[0])))
    turns = {248: 'p_right', 812: 'p_right', 1362: 'p_right', 1935: 'p_right', 2415: 'p_right', 2830: 'p_right', 2940: 'p_right'}
    middles = lambda s: [(lambda d, h, n: d + (h - d) * (i + .5) / n)(value(lanes['divide'], s), value(course.half, s) - .4, round(value(lanes['right'], s))) for i in range(round(value(lanes['right'], s)))]
    # 오는 쪽 차로의 가운데. 중앙선 쪽부터 센다
    oncoming = lambda s: [(lambda d, h, n: d - (h + d) * (i + .5) / n)(value(lanes['divide'], s), value(course.half, s) - .4, round(value(lanes['left'], s))) for i in range(round(value(lanes['left'], s)))]
    st.painted = [c.buffer(4) for c in crossings]
    for s, name in turns.items():
        for a in (s - 34, s - 70):
            row = middles(a)
            for i, x in enumerate(row):
                st.write_on_road(name if i == len(row) - 1 else 'p_ahead', a, x, 1.25 if i == len(row) - 1 else .85, 4.4)
    for s in (300, 905, 1420, 2010, 2470, 2745, 2905):       # 네거리로 다가오는 쪽: 가운데 차로는 좌회전, 바깥 차로는 우회전
        for a in (s + 34, s + 70):
            row = oncoming(a)
            for i, x in enumerate(row):
                name = 'p_left' if i == 0 and len(row) > 2 else 'p_right' if i == len(row) - 1 else 'p_ahead'
                st.write_on_road(name, a, x, .85 if name == 'p_ahead' else 1.25, 4.4, True)
    for s in (112, 150, 2664, 2700, 3060, 3112):             # 거리 사진에 양쪽 차로마다 화살표가 보이는 곳
        for row, back in ((middles(s), False), (oncoming(s), True)):
            for i, x in enumerate(row):
                name = 'p_left' if i == 0 and len(row) > 2 else 'p_ahead'
                st.write_on_road(name, s, x, .85 if name == 'p_ahead' else 1.25, 4.4, back)
    for s in across:
        for a in (s - 60, s - 48):
            if a > 0 and not any(abs(a - b) < 14 or -3 < b - a < 50 and b != s for b in across):
                for x in middles(a):
                    st.write_on_road('p_diamond', a, x, 1.3, 4.6)
    for s in (120, 470, 1000, 1160, 1500, 1660, 1860, 2230, 2340, 2560, 3080):
        for s in (s, s + 14, s - 14, s + 28, s - 28):  # 다른 표시가 있으면 비켜 쓴다
            if all([st.write_on_road('p_50', s, x, 1.7, 3.8) for x in middles(s)]):
                [st.write_on_road('p_50', s, x, 1.7, 3.8, True) for x in oncoming(s)]
                break
    for e in ways:                                           # 제한 속도가 30인 옆길(OSM의 maxspeed): 코스에서 들어가는 자리에 쓴다
        t = e.get('tags', {})
        if t.get('maxspeed') != '30' or t.get('highway') not in WIDTH or 'geometry' not in e:
            continue
        line = LineString(place_of(e))
        if line.length < 24 or not 0 < line.distance(course.strip) < 14 and not line.intersects(course.strip):
            continue
        for a in np.arange(4, line.length - 4, 2.0):
            q, r = (np.array(line.interpolate(v).coords[0]) for v in (a, a + 1))
            if 13 < Point(q).distance(course.strip) < 17 and not zebra.dwithin(Point(q), 3):
                d = (r - q) if t.get('oneway') == 'yes' or Point(r).distance(course.strip) > Point(q).distance(course.strip) else q - r
                q = q + np.array([-d[1], d[0]]) * (0 if t.get('oneway') == 'yes' else 1.6)
                st.paint.extend([SPRITE['p_30'], q[0], st.height(q), q[1], math.atan2(-d[0], -d[1]), 1.6, 3.4])
                break
    for s in range(2035, 2370, 66):                          # 남대문로의 가로변 버스전용차로(paint.py의 CURBSIDE_BUS)
        st.write_on_road('p_bus', s, middles(s)[-1], 2.5, 7.5)
    for s in (60, 160, 400, 560, 700):                       # 세종대로 바깥 차로의 버스 표시(0300_2024_011)
        st.write_on_road('p_bus', s, middles(s)[-1], 2.5, 6.5)
        st.write_on_road('p_bus', s, oncoming(s)[-1], 2.5, 6.5, True)
    for e in ways:                                           # 종로와 새문안로의 중앙 버스전용차로
        t = e.get('tags', {})
        many = number(t.get('lanes')) or 0
        if t.get('name') not in CENTER_BUS or t.get('oneway') != 'yes' or many < 3 or not t.get('highway', '').startswith(('primary', 'secondary')):
            continue
        line = LineString(place_of(e))
        for a in np.arange(6, line.length - 6, 45.0):
            q, f = (np.array(line.interpolate(v).coords[0]) for v in (a, a + 1))
            d = (f - q) / np.linalg.norm(f - q)
            q = q + np.array([-d[1], d[0]]) * -(many - 1) * 1.6
            if 9 < course.outside(q[None])[0] < 200:
                st.paint.extend([SPRITE['p_bus'], q[0], st.height(q), q[1], math.atan2(-d[0], -d[1]), 2.4, 6.5])
    for x in middles(2682)[:-1]:                             # 시청 앞 네거리의 행선지(2850_2024_111)
        st.write_on_road('p_to0', 2682, x, 2.3, 4.6)
    for x in oncoming(2682)[1:]:
        st.write_on_road('p_to1', 2682, x, 2.4, 4.6, True)
    for s in (440, 640, 1560, 2200):
        st.write_on_road('p_slow', s, middles(s)[-1], 2.6, 5.0)

    # ── 통제선에 막혀 옆길에 늘어선 차. 전조등이 코스 쪽을 본다 ──
    chance, parked, kerb = np.random.default_rng(21), [], drives.buffer(-.4)
    for e in ways:
        t = e.get('tags', {})
        many = number(t.get('lanes')) or (2 if t.get('highway') in ('tertiary', 'residential', 'unclassified') else 0)
        if not many or t.get('highway') not in WIDTH or t.get('tunnel') in ('yes', 'building_passage') or 'geometry' not in e:
            continue
        line = LineString(place_of(e))
        oneway = t.get('oneway') == 'yes'
        for a in np.arange(3, line.length - 3, 1.0):
            q, f = (np.array(line.interpolate(v).coords[0]) for v in (a - 1, a + 1))
            d, away = (f - q) / np.linalg.norm(f - q), course.outside(np.stack([q, f]))
            if not 6 < away[0] < 62 or abs(away[1] - away[0]) < 1.1:      # 코스와 나란한 길에는 세우지 않는다
                continue
            q = (q + f) / 2
            ahead = away[1] < away[0]                          # 선의 방향이 코스 쪽인가
            for lane in range(int(many)):
                shift = (lane - (many - 1) / 2) * 3.2
                forward = oneway or shift > 0                  # 우측통행: 선의 오른쪽 차로가 선의 방향으로 간다
                toward = forward == ahead
                h = d if forward else -d
                spot = q + np.array([-d[1], d[0]]) * shift
                kind = str(chance.choice(['car_light', 'car_dark', 'cab', 'bus'], p=[.42, .34, .10, .14])) if many > 2 else str(chance.choice(['car_light', 'car_dark', 'cab'], p=[.48, .40, .12]))
                size = 5.6 if kind == 'bus' else 2.4
                body = lambda grow: LineString([spot - h * (size + grow), spot + h * (size + grow)]).buffer(1.05, cap_style='flat')
                if not toward and chance.random() < .75 or not kerb.contains(body(0)) or body(0).distance(course.strip) < 3.2 or body(.8).intersects(zebra) or any(body(.9).intersects(o) for o in parked):
                    continue
                if chance.random() < .06:                      # 줄 사이가 조금씩 빈다
                    continue
                first = not any(LineString([spot, spot + h * 16]).intersects(o) for o in parked)
                parked.append(body(0))
                st.prop(kind, spot, facing(h), 0)
                if toward and first:
                    st.floods.extend([spot[0] + h[0] * (size + 2.5), st.height(spot) + .9, spot[1] + h[1] * (size + 2.5), 0, 0, 0, 30, 27, 23, 1])
    print('옆길에 선 차', {k: len(st.props.get(k, [])) // 5 for k in ('car_light', 'car_dark', 'cab', 'bus')})

    # ── 차단 시설: 코스 밖으로 난 찻길마다 연석 자리(물리 벽)에 방호벽을 세운다 ──
    count, mouths = 0, drives.buffer(-.75)            # 양 끝의 방호벽이 어귀의 연석에 박히지 않게 반 칸 물린다
    for side in (-1, 1):
        run = []
        for s in np.arange(0, course.length, 1.25):
            q, d = st.road(s, side, .3)
            wall, _ = st.road(s, side, 1.6)
            if shapely.contains_xy(mouths, *wall) and course.outside(q[None])[0] > .1:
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
    river = shapely.from_wkb((WORK / 'stream.wkb').read_bytes())
    blocked = [keep, lamps, river.buffer(.5)]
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
                # 계단은 바닥에 놓인 면에 그린다. 땅이 기운 곳에서는 가장 높은 구석에 맞춰 올려야 보도가 덮지 않는다
                rise = max(st.height(q - d * a + np.array([d[1], -d[0]]) * b) for a in (0, 2, 4, 6) for b in (-1.5, 0, 1.5)) - st.height(q)
                st.prop('subway_glass', q, facing(d), CURB + max(0, float(rise)))
                blocked.append(body.buffer(2))
                st.floods.extend([q[0], st.height(q) + 2.6, q[1], 0, 0, 0, 60, 52, 40, 1])
                name = 'sub_anguk' if q[0] > 400 and q[1] < -500 else 'sub_jonggak' if q[0] > 400 and q[1] < 150 else 'sub_euljiro' if q[0] > 250 else 'sub_cityhall' if q[1] > 250 else 'subway' if abs(q[0]) < 90 and q[1] < 80 else None
                across_ = np.array([d[1], -d[0]])
                ref = e['tags'].get('ref', '')
                if ref.isdigit() and int(ref) <= 12:
                    st.sign(f'exit_{ref}', q + d * .13 - across_ * 1.28, 2.55, facing(d), .44, .44, .03, .5)
                if name:
                    st.sign(name, q + d * .13 + across_ * .3, 2.55, facing(d), 1.68, .45, .03, .5)
                    for turn_ in (1, -1):
                        st.sign(f'pole_{name}', q + d * (.55 + .09 * turn_) + across_ * 2.25, 3.32, facing(d * turn_), .74, 2.48, .02, .4)
    bell = LineString([(590, 7), (532, -40)]).buffer(15)  # 네거리에서 보신각이 보이게 나무를 비운다
    corner = shapely.union_all([LineString([st.road(s)[0], (214, -695)]).buffer(8.5) for s in (960, 990, 1025, 1060)])  # 율곡로에서 동십자각이 보이게 비운다
    still = [LineString([(70, 70), (14, 112)]).buffer(9), *(Point(q).buffer(3) for q in plaza.POTS), LineString([(-59.5, -332), (-59.5, -288)]).buffer(3), LineString([(-26.5, -302), (-26.5, -243)]).buffer(1.5), *(Point(-33.8, z).buffer(1.2) for z in np.arange(-560, -90, 28)), shapely.box(-49, -382, -40, -356), shapely.box(-55, -458, -37, -428), LineString([(-31, -557), (-31, -343)]).buffer(1.6)]   # plaza.py의 분수, 물길, 돌기둥, 유구
    free = shapely.union_all([bell, corner, *still, *blocked, drives.buffer(1), course.strip.buffer(1.2), zebra])

    # ── 나무: OSM의 나무 자리와 수종, 길마다 다른 가로수, 광장과 녹지의 숲. 가로수의 종류는 거리 사진에서 읽었다 ──
    planted = []                                             # (x, z, 크기, 종류)

    def plant(q, big, kind, room=5.0):
        if not shapely.contains_xy(free, *q) and all((q[0] - a) ** 2 + (q[1] - b) ** 2 > room ** 2 for a, b, *_ in planted):
            planted.append((float(q[0]), float(q[1]), big, kind))

    # (구간의 끝 s, 종류, 간격, 크기의 범위): 세종대로, 사직로와 율곡로, 우정국로, 남대문로, 을지로, 시청 앞, 세종대로 남쪽
    ROWS = ((830, 'ginkgo', 8.5, 1.12, 1.42), (1375, 'broad', 11, 1.0, 1.25), (1960, 'ginkgo', 13, .72, .95), (2400, 'pine', 27, .72, .95), (2760, 'pine', 15, .66, .88), (3020, 'pine', 9, .95, 1.2), (9999, 'ginkgo', 9, 1.1, 1.4))
    row_at = lambda s: next(r for r in ROWS if s < r[0])
    for e in elements:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('natural') == 'tree':
            q = np.stack(lonlat_to_xz(e['lon'], e['lat'])).astype(float)
            if 1.4 < course.outside(q[None])[0] < 90:
                kind = 'pine' if t.get('leaf_type') == 'needleleaved' or 'Pinus' in (t.get('species') or t.get('genus') or '') else 'broad' if (t.get('genus') == 'Platanus' or rng.random() < .75) else 'ginkgo'
                plant(q, rng.uniform(.9, 1.25), kind, 3)
    s = 4.0
    while s < course.length:
        _, kind, step, small, large = row_at(s)
        for side in (-1, 1):
            if side < 0 and DETAIL_ROAD[0] < s < DETAIL_ROAD[1]:
                continue                                     # 광장 쪽은 트여 있다
            plant(st.road(s + rng.uniform(-.8, .8), side, 1.7)[0], rng.uniform(small, large), 'broad' if kind != 'broad' and rng.random() < .12 else kind, 6)
            if s < 215 or s > 3080:                          # 세종대로 남쪽은 넓은 보도 안쪽에도 한 줄이 더 있다
                plant(st.road(s + 4 + rng.uniform(-1, 1), side, 9.0)[0], rng.uniform(.8, 1.1), 'broad', 6)
        s += step
    oval = shapely.affinity.scale(next(polygon_of(e) for e in elements if e['id'] == PLAZA), 1.2, 1.2)
    lawn = shapely.from_wkb((WORK / 'lawn.wkb').read_bytes())
    for part in shapely.get_parts(lawn):
        if part.area < 22 or part.distance(course.strip) > 80 or part.intersects(oval) or part.intersects(shapely.box(-13, -80, -3, -64)) or part.contains(Point(214, -695)) or part.contains(plaza.MEADOW.centroid):   # 이순신상 앞과 동십자각 둘레의 잔디에는 나무가 없다
            continue
        x0, z0, x1, z1 = part.bounds
        square = shapely.box(-62, -606, 12, -20).contains(part.centroid)          # 2022년에 넓어진 광장의 숲은 촘촘하다
        for gx in np.arange(x0 + 1.5, x1, 5.2 if square else 7.5):
            for gz in np.arange(z0 + 1.5, z1, 5.2 if square else 7.5):
                q = np.array([gx, gz]) + rng.uniform(-1.6, 1.6, 2)
                if part.contains(Point(q)) and not shapely.box(-62, -668, 70, -606).contains(Point(q)):
                    plant(q, float(rng.choice([.5, .72, .95, 1.2], p=[.3, .3, .25, .15]) * rng.uniform(.9, 1.1)) if square else rng.uniform(.8, 1.15), str(rng.choice(['broad', 'ginkgo', 'pine'], p=[.66, .12, .22] if gz > -520 or not square else [.2, .1, .7])), 3.6 if square else 6)
    water_line = LineString(place_of(next(e for e in elements if e['id'] == RIVER)))
    for part in shapely.get_parts(river):                     # 청계천의 난간 바깥에 줄지은 작은 가로수
        ring_ = part.buffer(1.1).exterior
        for d in np.arange(4, ring_.length, 7.5):
            q = np.array(ring_.interpolate(d).coords[0])
            if not drives.dwithin(Point(q), .7) and course.strip.distance(Point(q)) > 7 and q[0] > 152 and water_line.distance(Point(q)) > 8.5:
                planted.append((float(q[0]), float(q[1]), rng.uniform(.5, .72), 'broad'))
    for part in shapely.get_parts(oval.buffer(5).exterior):   # 서울광장의 잔디를 두른 나무
        for d in np.arange(0, part.length, 8.5):
            q = np.array(part.interpolate(d).coords[0])
            if q[0] < oval.centroid.x + 8:
                plant(q, rng.uniform(.75, 1.0), 'broad', 6)
    for row, shift in ((3.5, 0), (8.5, 4)):                   # 동쪽 가장자리의 소나무 열
        for v in np.arange(424 + shift, 536, 5):
            edge = min((s for s in np.arange(2700, 2960, 2.0)), key=lambda s: abs(st.road(s, 1)[0][1] - v))
            for side in (-1, 1):
                q = st.road(edge, side, row)[0]
                if oval.buffer(30).contains(Point(q)) and q[0] > oval.centroid.x:
                    plant(q, rng.uniform(.95, 1.25), 'pine', 3.4)

    # ── 1층과 간판: 세종대로·율곡로·소공로는 사옥과 관청의 로비 위주로 차분하게, 우정국로~을지로는 점포를 이어 붙이고 간판을 층층이 단다 ──
    rows = [r for group in json.loads((PUBLIC / 'buildings.json').read_text())['tiles'].values() for r in group]
    surface = Surface()
    tall_of, looks = {r[0]: r for r in rows}, facades()
    fronts = []
    for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements']:
        shape = polygon_of(e)
        t = e.get('tags', {})
        shape = shape and set_back(shape, course.strip)
        row = tall_of.get(f"osm_{e['type']}_{e['id']}")
        if shape is None or row is None or shape.area < 25 or shape.distance(course.strip) > 45 or e['id'] in OLD_HALLS or e['id'] in QUIET or t.get('amenity') == 'place_of_worship' or t.get('building') in ('church', 'temple', 'gatehouse'):
            continue
        for part in shapely.get_parts(shape.simplify(.3)):
            c = np.array(shapely.geometry.polygon.orient(part, 1).exterior.coords)
            for a, b in zip(c, c[1:]):
                length = np.linalg.norm(b - a)
                if length < 3:
                    continue
                m, v = (a + b) / 2, (b - a) / length
                n = np.array([v[1], -v[0]])
                near = course.p[np.argmin(np.linalg.norm(course.p - m, axis=1))]
                probe = LineString([m + n * .4, m + n * 5])
                ahead = st.road(s_of(m))[1]                  # 다가오는 차에서 보이는 옆벽도 앞이 트였으면 넣는다
                if (n @ (near - m) / np.linalg.norm(near - m) > .7 or n @ ahead < -.7 and np.linalg.norm(near - m) < 60 and not LineString([m + n * .4, m + n * 14]).intersects(solid)) and not probe.intersects(solid.buffer(-.1)):
                    fronts.append((s_of(m), m, n, v, length, row, shape.area, e['id']))
    facade = len(st.signs) // 10
    boards, talls, panes = ([n for n in SPRITE if n.startswith(k)] for k in ('h_', 'v_', 'w_'))
    # 갈래가 고루 섞이도록 순서를 섞어 두고 차례로 쓴다.
    boards, talls, panes = ([list_[i] for i in rng.permutation(len(list_))] for list_ in (boards, talls, panes))
    calm = ['s_cafe', 's_bakery', 's_bag', 's_pharmacy', 's_mart', *(n for n in boards if n.split('_')[1] in ('cafe', 'bank')), 's_print']
    turn, k = {'h': 0, 'v': 0, 'c': 0, 'w': 0}, 0
    placed, units, roofs, trades, walls = {}, [], {}, [], []

    def hang(kind, names, p, *args, **more):
        name = names[turn[kind] % len(names)]
        turn[kind] += 1
        if kind in 'hv':
            placed.setdefault(name, []).append(p)
        st.sign(name, p, *args, **more)
        return name

    def unit(kind, p, n, wide, y, drop, tone, market):
        """frontage.py가 문, 기둥, 차양, 처마를 세울 자리."""
        v = np.array([n[1], -n[0]]) * wide / 2
        front = shapely.Polygon([p + v, p - v, p - v + n * (2.2 if kind == 'entry' else 1.1), p + v + n * (2.2 if kind == 'entry' else 1.1)])
        units.append({'drop': round(float(drop), 3), 'bare': bool(front.distance(roofs_) < .1), 'kind': kind, 'at': [float(p[0]), y, float(p[1])], 'yaw': facing(n), 'wide': float(wide), 'tone': round(float(tone), 3), 'market': bool(market), 's': float(s_of(p))})

    for s, m, n, v, length, row, area, number_ in sorted(fronts, key=lambda f: f[0]):
        high, look = row[2], looks(row)
        market = MARKET[0] < s < MARKET[1]
        roofs.setdefault(row[0], {'at': m.tolist(), 'n': n.tolist(), 'v': v.tolist(), 'wide': 0, 's': s, 'top': row[3] + high, 'high': high, 'area': area, 'market': market})
        if length > roofs[row[0]]['wide']:
            roofs[row[0]].update(at=m.tolist(), n=n.tolist(), v=v.tolist(), wide=length)
        if number_ in (233593620, 772209894):                             # masses.py가 1층의 필로티와 기둥까지 세웠다
            continue
        big = high > 45 or area > 2200 or number_ in OFFICIAL                       # 사옥, 호텔, 관청
        count = max(1, round((length - .6) / (rng.uniform(5.6, 7.6) if market or not big else rng.uniform(8, 10))))
        wide = (length - .5) / count
        middle = count // 2
        for i in range(count):
            p = m + v * (i - (count - 1) / 2) * wide
            # 바닥은 칸 앞에서 가장 높은 땅에 맞춘다. 비탈의 낮은 쪽은 frontage.py가 기단으로 메운다
            land = surface(np.array([p + v * wide * a + n * b for a in np.linspace(-.5, .5, 7) for b in (.1, .5, 1.0)]))
            y = float(land.max()) + .02
            up = y - st.height(p + n * .24) - CURB
            if big:
                lobby = i == middle or rng.random() < (.45 if market else .62) or wide < 4 or number_ in OFFICIAL
                kind = 4 if lobby else int(rng.choice([3, 0], p=[.75, .25]))
            else:
                kind = int(rng.choice([0, 3, 1, 2, 4], p=[.47, .37, .04, .06, .06] if market else [.35, .45, 0, .05, .15]))
            trade = {4: 28 if number_ in (446597148, 446597149) else 'office' if number_ in OFFICIAL else 'lobby', 2: 'hall'}.get(kind)
            if kind in (0, 3, 1):
                w = min(wide * .86, 5.2) if market else min(wide * .5, 3.6)
                glow = .05 if kind == 1 else float(rng.uniform(.38, .62)) if market else float(rng.uniform(.22, .32))
                # 옆 가게와 갈래가 다른 상호를 앞으로 당겨 쓴다
                names, j = (boards, turn['h']) if market else (calm, turn['c'])
                swap = next((o for o in range(len(names)) if not any(set(INSIDE[TRADE(names[(j + o) % len(names)])][:2]) & set(INSIDE[t][:2]) for t in trades[-2:] if isinstance(t, str)) and all(np.linalg.norm(q - p) > 80 for q in placed.get(names[(j + o) % len(names)], []))), 0)
                names[j % len(names)], names[(j + swap) % len(names)] = names[(j + swap) % len(names)], names[j % len(names)]
                name = hang('h', boards, p + n * .24, 3.86 + up, facing(n), w, min(w * .219, 1.0), .18, glow) if market else hang('c', calm, p + n * .2, 3.80 + up, facing(n), w, w * .219, .1, glow)
                trade = TRADE(name)
            tall = 3.3 if market or kind != 4 else 3.9
            stately = number_ in OFFICIAL                    # 사옥의 로비는 저층부 높이를 다 쓰는 통유리다
            if stately:
                tall = float(np.clip((look[0] or 6.5) - .5, 4.8, 8.4))
            st.shops.extend([*(p + n * .1)[[0]], y, (p + n * .1)[1], facing(n), wide - .45, tall, 0, round(float(rng.random()), 3), kind])
            if kind == 4 and trade != 28:
                main = 25 if number_ % 3 == 0 else 20
                trade = main if i == middle else int(rng.choice(STONE))
                trade = main if trade == 20 else trade
            trades.append(trade)
            if stately:
                unit('grand', p, n, wide, y, y - land.min(), rng.random(), False)
                units[-1].update(high=tall, wall=look[6], door=i == middle, square=number_ % 2 == 0, glass=trade == 28)
                continue
            unit('entry' if kind == 4 and i == middle else {4: 'lobby', 0: 'shop', 3: 'shop', 1: 'shut', 2: 'hall'}[kind], p, n, wide, y, y - land.min(), rng.random(), market)
            if not market or high < 7.5:
                continue
            if rng.random() < (.25 if big else .85) and number_ not in OFFICIAL:         # 점포 사이의 세로 돌출 간판. 높은 건물은 위로 잇는다.
                edge = p + v * wide / 2 + n * .62
                for level in range(min(int((high - 5) / 3.1), 1 + int(rng.integers(0, 4)))):
                    hang('v', talls, edge, 6.35 + up + level * 3.1, facing(v), .82, 2.93, .2, float(rng.uniform(.34, .55)), both=1)
        k += count
        # 이름 없는 낮은 건물의 벽에 붙는 난간벽, 띠, 창턱, 홈통, 실외기: frontage.py가 외벽 셰이더의 칸과 층에 맞춰 세운다
        if high < 30 and look[6] is None and length > 4 and row[1] != 'palace':
            bays = max(1, math.floor(length / look[1] + .5))
            foot = min(st.height(m + v * o + n * .8) for o in (-length * .4, 0, length * .4))
            walls.append({'s': float(s), 'at': [float(m[0]), float(foot), float(m[1])], 'yaw': facing(n), 'wide': float(length), 'top': float(row[3] + high - foot), 'first': look[0], 'bay': length / bays, 'bays': bays, 'storey': look[2],
                          'across': look[3], 'up': look[4], 'punched': look[5] == 'punched', 'market': bool(market), 'tone': float(abs(math.sin(m[0] * 7.1 + m[1] * 3.3)) % 1)})
        # 창에 붙인 글자: 외벽 셰이더의 칸과 층에 맞춘다(src/world/seoulFacade.ts).
        if market and look[5] not in ('blank', 'louver', 'hive') and high < 60 and length > 4 and number_ not in OFFICIAL:
            first, bay_, storey, across_, up_ = look[:5]
            bays = max(1, math.floor(length / bay_ + .5))
            bay = length / bays
            ground_ = min(st.height(m + v * o + n * .8) for o in (-length * .4, 0, length * .4))
            for level in range(0, 4):
                if first + (level + 1) * storey > high - .6:
                    break
                shop_ = rng.random() < (.30 if big else .72)
                for j in range(bays):
                    if shop_ and rng.random() < .62:
                        q = m + v * ((j + .5) * bay - length / 2) + n * .06
                        w = min(bay * across_ * .9, 2.9)
                        sill = storey * (1 - up_) * .55
                        y = ground_ + first + level * storey + sill + storey * up_ * .42 - st.height(q) - CURB
                        hang('w', panes, q, y, facing(n), w, w * 75 / 256, .012, float(rng.uniform(.55, .9)))
    # 삼성빌딩 남쪽 필로티 안쪽의 로비 유리(masses.py의 samsung_fire)
    for i in range(-1, 5):
        q = np.array([242.0 + i * 8.0, 409.0])
        st.shops.extend([q[0], float(surface(np.array([q + [0, 3]])).max()) + .05, q[1], 0.0, 7.9, 8.6, 0, .2 + i * .07, 4])
        trades.append((20, 26, 20, 21, 20, 25)[i])
    furnish(st.shops, trades)
    # 을지한국빌딩(코스에서 한 블록 안쪽): 저층 유리 위에 이어진 점포 간판(masses.py의 hankook)
    for i, along in enumerate((-9.6, -3.2, 3.2, 9.6)):
        n = np.array([-.658, -.753])
        st.sign(calm[i], np.array([557, 464.3]) + np.array([.753, -.658]) * along + n * 5.95, 5.9, facing(n), 6.0, 1.1, .15, .35)
    # 옥상의 높이는 자료가 아니라 그려진 지붕에서 읽는다. 부분별로 세운 건물은 길가 쪽이 건물 전체의 높이보다 낮을 수 있다
    tops = Surface(('building_roof',))
    # 광교 은행의 옥상 간판 상자(masses.py의 gwanggyo)에 붙인 빛 판
    u, n = np.array([.980, .197]), np.array([-.197, .980])
    top_ = float(tops((np.array([533, 142.4]) + u * 31 + n * 5.35)[None])[0]) - 2.75
    for a, b, face, wide in ((31, 3.2, -n, 20.8), (31, 7.5, n, 20.8), (20, 5.35, -u, 3.7), (42, 5.35, u, 3.7)):
        q = np.array([533, 142.4]) + u * a + n * b
        st.sign('roofbox', q + face * .06, top_ - st.height(q) - CURB, facing(face), wide, 4.6, .08, .12)
    for r in roofs.values():
        at, n, v = np.array(r['at']), np.array(r['n']), np.array(r['v'])
        seen = tops(np.array([at + v * a * r['wide'] - n * b for a in np.linspace(-.45, .45, 13) for b in (.8, 2.0, 3.5)]))
        real = float(np.median(seen[np.isfinite(seen)]))
        r['high'] += real - r['top']
        r['top'] = real
    # 옥상 광고판: 상가 거리에서 길 쪽 폭이 넓은 중간 높이 건물에만
    adverts, last = [], -99
    for name, r in sorted(roofs.items(), key=lambda item: item[1]['s']):
        if int(name.rsplit('_', 1)[1]) in OFFICIAL:
            continue
        if r['market'] and 9 < r['high'] < 48 and r['wide'] > 9 and r['s'] - last > 42:
            m, n, v = np.array(r['at']), np.array(r['n']), np.array(r['v'])
            w = min(r['wide'] * .8, 11.0)
            feet = tops(np.array([m + v * a * w - n * b for a in np.linspace(-.5, .5, 9) for b in (1.0, 2.2, 3.5)]))
            if np.abs(feet - r['top']).max() > .1:            # 틀의 발이 모두 지붕에 닿는 건물에만
                continue
            last = r['s']
            q = m - n * 1.2
            r['ad'] = {'w': w, 'h': w / 2}
            st.sign(f'ad_{len(adverts) % 10}', q, r['top'] + 1.2 + w / 4 - st.height(q) - CURB, facing(n), w, w / 2, .3, .42)
            adverts.append(q)
    # 수관이 건물의 간판을 삼키는 나무는 가까운 빈자리로 옮기고, 자리가 없으면 뺀다
    boards_ = np.array(st.signs[facade * 10:]).reshape(-1, 10)
    along = np.stack([np.cos(boards_[:, 4]), -np.sin(boards_[:, 4])], -1)

    def swallows(x, z, big, kind):
        q, foot = np.array([x, z]), st.height((x, z)) + CURB
        for b, v in zip(boards_, along):
            if abs(b[1] - x) + abs(b[3] - z) < 14:
                o = np.clip((q - b[[1, 3]]) @ v, -b[5] / 2, b[5] / 2)
                if any(np.linalg.norm(q - b[[1, 3]] - v * o) < canopy(b[2] + b[6] * e - foot, big, kind) for e in (-.5, -.25, 0, .25, .5)):
                    return True
        return False

    moves = [(r * math.cos(a), r * math.sin(a)) for r in np.arange(1, 9) for a in np.arange(16) * math.pi / 8]
    moved = dropped = 0
    for i, (x, z, big, kind) in enumerate(planted):
        if not swallows(x, z, big, kind):
            continue
        spot = next(((x + a, z + b, big, kind) for a, b in moves if not shapely.contains_xy(free, x + a, z + b) and all((x + a - o[0]) ** 2 + (z + b - o[1]) ** 2 > 20 for j, o in enumerate(planted) if j != i and o) and not swallows(x + a, z + b, big, kind)), None)
        planted[i] = spot
        moved, dropped = moved + (spot is not None), dropped + (spot is None)
    planted = [p for p in planted if p]
    print(f'간판과 겹친 나무: 옮김 {moved}, 뺌 {dropped}')
    ground = st.terrain(np.array([p[:2] for p in planted])) + CURB
    trees = {k: [round(float(v), 2) for (x, z, big, kind), y in zip(planted, ground) if kind == k for v in (x, y, z, big)] for k in ('broad', 'ginkgo', 'pine')}
    trees['broad'] += [round(float(v), 2) for q in plaza.POTS for v in (q[0], st.height(q) + .66, q[1], .40)]   # 화분에 심은 나무
    trees['broad'] += [round(float(v), 2) for q in ((566, 74.8), (572.5, 77), (578.8, 74), (581.5, 79.5), (567.5, 86.5)) for v in (q[0], st.height((572, 80)) + 52, q[1], .3)]   # 교원투어 옥상의 나무
    square = plaza.layout(st, course, lawn, shapely.union_all([solid, *(Point(q).buffer(9) for q in STATUES), drives, zebra, *blocked[1:]]), planted)
    slabs_ = square['years']
    for i, (z, y, *_) in enumerate(slabs_):                   # 연표 띠의 판돌마다 한 해씩, 북쪽을 보고 읽는다. 남쪽 끝이 광장을 넓힌 2022년이다
        for k, digit in enumerate(str(2023 - len(slabs_) + i)):
            st.paint.extend([SPRITE[f'y_{digit}'], plaza.YEARS[0] + .25 + k * .15, y, z + .35, 0, .17, .27])
    # ── 연석 안쪽의 시설물: 화분, 자전거 거치대, 쓰레기통, 배전함, 볼라드, 지하철 환기구. frontage.py가 만든다 ──
    dice, things = np.random.default_rng(404), []
    stand_ = shapely.union_all([Point(row[i], row[i + 2]).buffer(1.0 if name != 'subway' else 3.5) for name, row in st.props.items() if name not in ('jet', 'skybeam') for i in range(0, len(row), 5)])
    trunk = shapely.union_all([Point(x, z).buffer(1.1) for x, z, *_ in planted])
    busy_ = shapely.union_all([solid.buffer(.4), drives.buffer(1.2), course.strip.buffer(.35), lawn, stand_, trunk, river.buffer(1), *(p.buffer(6) for p in shelters)])

    def thing(kind, s, side, out, wide, deep, over=zebra):
        q, d = st.road(s, side, out)
        n = np.array([-d[1], d[0]]) * side                   # 건물 쪽
        body = shapely.Polygon([q + d * wide / 2 * a + n * deep / 2 * b for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
        if body.intersects(busy_) or over is not None and body.intersects(over) or any(body.distance(o['body']) < .8 for o in things if abs(o['s'] - s) < 30 and kind != 'bollard'):
            return False
        things.append({'kind': kind, 's': float(s), 'at': [float(q[0]), st.height(q) + CURB, float(q[1])], 'yaw': facing(-n), 'tone': float(dice.random()), 'body': body})
        return True

    for s in across:
        for side in (-1, 1):
            for o in (-2.4, -.8, .8, 2.4):
                thing('bollard', s + o, side, .75, .2, .2, None)
    stations = st.props.get('subway', [])
    for i in range(0, len(stations), 5):                      # 출입구 옆의 환기구
        q = np.array([stations[i], stations[i + 2]])
        s = s_of(q)
        side = 1 if (q - st.road(s)[0]) @ np.array([-st.road(s)[1][1], st.road(s)[1][0]]) > 0 else -1
        next((1 for a in (13, -13, 17, -17, 22, -22) for out in (6.2, 7.2, 5.4) if thing('vent', s + a, side, out, 4.2, 1.7)), None)
    for side in (-1, 1):
        for s in np.arange(8, course.length - 4, 8.0):
            market = MARKET[0] < s < MARKET[1]
            if dice.random() < (.62 if market else .5):
                kind = str(dice.choice(['planter', 'rack', 'bin', 'cabinet'], p=[.36, .22, .20, .22] if market else [.52, .16, .16, .16]))
                thing(kind, s + dice.uniform(-2, 2), side, 1.05, *{'planter': (1.9, .7), 'rack': (2.4, .8), 'bin': (1.0, .5), 'cabinet': (1.3, .6)}[kind])
    print('보도 시설물', {k: sum(o['kind'] == k for o in things) for k in ('bollard', 'vent', 'planter', 'rack', 'bin', 'cabinet')})
    things = [{k: v for k, v in o.items() if k != 'body'} for o in things]
    (WORK / 'frontage.json').write_text(json.dumps({'things': things, 'units': units, 'roofs': list(roofs.values()), 'walls': walls, 'plaza': square, 'planters': plaza.planters(st, course, lawn)}))
    repeat = min(np.linalg.norm(a - b) for ps in placed.values() for i, a in enumerate(ps) for b in ps[:i])
    print(f"점포 {k}, 가로 간판 {turn['h'] + turn['c']}, 세로 간판 {turn['v']}, 창 글자 {turn['w']}, 옥상 광고 {len(adverts)}, 같은 간판 사이의 최소 거리 {repeat:.0f}m")

    # ── 광화문 현판(위층 가운데)과 승차대의 노선도, 투광이 지면에 떨어지는 빛 ──
    top = st.height((-16, -660))
    c, s = math.cos(-.0226), math.sin(-.0226)
    q = np.array([-16.3 + s * 5.05, -674.6 + c * 5.05])
    st.signs.extend([SPRITE['hyeonpan'], q[0], top + 16.9, q[1], -.0226, 4.7, 1.55, .16, .28, 0])
    c, s, y = math.cos(1.378), math.sin(1.378), st.height((-39.8, 534.8))
    st.signs.extend([SPRITE['daehanmun'], -39.8 + s * 4.2, y + CURB + 4.53, 534.8 + c * 4.2, 1.378, 2.5, .92, .12, .28, 0])
    for name, x, z, turn_, out_, up_, w, h in (('council', -16.65, 277.2, 0, .62, 33, 1.7, 11), ('bijeon', 45.8, -70.0, 0, 4.9, 4.05, 2.3, .66), ('bosingak', 590.0, 6.9, -2.246, 7.3, 8.5, 2.9, 1.04)):
        st.signs.extend([SPRITE[name], x + math.sin(turn_) * out_, st.height((x, z)) + CURB + up_, z + math.cos(turn_) * out_, turn_, w, h, .12, .28, 0])
    for x in np.arange(-32, 1, 6.5):
        st.floods.extend([x, top + 2.2, -667.0, 0, 1, 0, 150, 138, 126, 0])
    for (x, z), side in STOPS.items():
        q, d = st.road(s_of((x, z)), side, STOP_OUT)
        st.floods.extend([q[0], st.height(q) + 2.6, q[1], 0, 0, 0, 90, 88, 80, 1])
        toward = np.array([-d[1], d[0]]) * -side
        a = q - toward * .85 + np.array([toward[1], -toward[0]]) * 3.35
        st.prop('shelter_glass', q, facing(toward))
        st.sign('routes', a, 1.3, facing(toward), 1.45, 1.8, .02, .3)
    for x, z in STATUES:
        st.floods.extend([x, st.height((x, z)) + 4, z, 0, 0, 0, 160, 140, 110, 1])

    # ── 보행자: 비가 내려 열에 여덟은 우산을 쓴다. 광장과 정류장, 횡단보도 앞에 모인다. ──
    people, walkers = [], []
    taken_ = shapely.union_all([solid, course.strip.buffer(.4), drives, stand_.buffer(-.5), trunk.buffer(-.5), *(Point(o['at'][0], o['at'][2]).buffer(1.0 if o['kind'] != 'vent' else 2.3) for o in things if o['kind'] != 'bollard')])

    def person(q, look, dry=False):
        # 우산이 겹치지 않게 .85m는 띄우고, 보도의 시설물과 나무 위에는 서지 않는다
        if not shapely.contains_xy(taken_, *q) and all((q[0] - a) ** 2 + (q[1] - b) ** 2 > (.45 if dry else .72) for a, b in zip(people[0::6], people[2::6])):
            people.extend([q[0], st.height(q) + CURB, q[1], look, int(rng.choice([1, 5, 11] if dry or rng.random() < .2 else [0, 2, 2, 6, 6, 8])), round(float(rng.random()), 4)])

    def group(q, count):
        """이야기하는 무리: 둘은 비스듬히 마주 보고, 셋부터는 둥글게 선다. 한 사람은 딴 데를 본다."""
        a, r = rng.uniform(0, 2 * math.pi), .55 if count == 2 else .52 / math.sin(math.pi / count)
        for i in range(count):
            t = a + i * 2 * math.pi / count + rng.normal(0, .16)
            out = np.array([math.sin(t), math.cos(t)])
            turn = rng.uniform(.25, .6) * (1 if i else -1) if count == 2 else rng.normal(0, .2)
            person(q + out * (r + rng.uniform(0, .14)), facing(-out) + turn + (rng.uniform(.9, 1.6) if count > 2 and i == count - 1 and rng.random() < .4 else 0))

    # 광장: 산책로와 두 동상 둘레, 분수 앞에 둘에서 넷씩
    for x, z in ((-10, -92), (3, -100), (-12, -118), (-22, -140), (-9, -176), (-24, -205), (-31, -262), (-4, -300), (-17, -322), (4, -330), (-20, -352), (-30, -400), (-12, -418), (-6, -480), (-24, -512), (-10, -545), (-34, -330), (-26, -585), (72, 60), (80, 78), (60, 455), (96, 440), (120, 425), (70, 500)):
        for _ in range(2):
            group(np.array([x, z]) + rng.uniform(-5, 5, 2), int(rng.choice([2, 2, 3, 4])))
    for (x, z), n, r0, r1 in [((-4, -124), 16, 8, 16), ((-8, -339), 22, 9, 18), ((-28, -607), 7, 2, 7), ((-3, -606), 7, 2, 7), ((-15, -240), 10, 2, 14), ((-20, -460), 10, 2, 14)]:
        for _ in range(n):
            a, r = rng.uniform(0, 2 * math.pi), rng.uniform(r0, r1)
            q = np.array([x + math.sin(a) * r, z + math.cos(a) * r])
            person(q, facing(np.array([x, z]) - q) + rng.normal(0, .5))
    for (x, z), side in STOPS.items():
        for o in rng.uniform(-4.5, 4.5, 6):
            q, d = st.road(s_of((x, z)) + o, side, rng.uniform(1.0, 2.7))
            # 지붕 밑에서는 우산을 접고, 버스가 오는 쪽을 보거나 딴 데를 본다
            person(q, facing(np.array([-d[1], d[0]]) * -side) + rng.choice([-1.1, -.6, 0, .5, 2.6]) + rng.normal(0, .25), abs(o) < 3.4)
    for s in across:
        for side in (-1, 1):
            for o in rng.uniform(-3, 3, 4):
                q, d = st.road(s + o, side, rng.uniform(1.0, 2.6))
                person(q, facing(np.array([-d[1], d[0]]) * -side) + rng.normal(0, .35))
    # 구경꾼: 통제된 길가에 대여섯씩 모여 경주를 본다. 앞줄은 응원하거나 찍고 뒷줄은 우산을 쓴다
    for s in (345, 415, 560, 600, 735, 880, 935, 985, 1035, 1085, 1190, 1225, 1300, 1385, 1470, 1865, 1905, 1940, 2085, 2240, 2425, 2600, 2740, 2790, 2815, 2850, 2885, 2915, 3040, 3150):
        for side in (-1, 1):
            if rng.random() < .72:
                for i in range(int(rng.integers(4, 8))):
                    q, d = st.road(s + rng.uniform(-3.2, 3.2), side, 1.5 + .95 * (i % 2) + rng.uniform(0, .4))
                    person(q, facing(np.array([-d[1], d[0]]) * -side) + rng.normal(0, .3), i % 2 == 0 and rng.random() < .6)
    # 상가: 가게 앞에 둘셋씩 서서 이야기하거나 진열창을 본다.
    for s in np.arange(*MARKET, 7.5):
        for side in (-1, 1):
            if rng.random() < .78:
                q, d = st.road(s + rng.uniform(-4, 4), side, rng.uniform(3.4, 5.2) if rng.random() < .6 else rng.uniform(1.6, 2.4))
                n = np.array([-d[1], d[0]]) * side
                count = int(rng.choice([1, 2, 2, 3]))
                if rng.random() < .35:                       # 진열창을 나란히 들여다본다
                    for i in range(min(count, 2)):
                        person(q + d * (i * .72 - .3) + n * rng.uniform(0, .15), facing(n) + rng.normal(0, .2))
                elif count > 1:
                    group(q, count)
                else:
                    person(q, facing(d * rng.choice([-1, 1])) + rng.normal(0, .5))
    # 걷는 모형은 우산을 쓰지 않은 0과 3만 적고, dress.ts가 열에 여덟을 우산 쓴 1과 2로 바꾼다.
    crossing_roads = shapely.union_all([roads.buffer(-2), *blocked])
    for s in [*np.arange(0, course.length - 42, 40), *np.arange(*MARKET, 20)]:
        for side in (-1, 1):
            busy = 6 if MARKET[0] < s < MARKET[1] else 3 if DETAIL_ROAD[0] - 80 < s < DETAIL_ROAD[1] else 2
            for _ in range(busy):
                off = rng.uniform(2.6, 4.6) if rng.random() < .8 or side > 0 else rng.uniform(6, 14)
                path = LineString([st.road(v, side, off)[0] for v in np.linspace(s, s + 40, 9)])
                if not path.intersects(crossing_roads) and not path.intersects(drives):
                    walkers.extend([round(float(s), 1), round(float(s) + 40, 1), round(float(side * off), 2), round(float(rng.uniform(1.0, 1.55)), 2), round(float(rng.random()), 3), int(rng.choice([0, 3, 0, 3, 0, 3]))])
    print(f'서 있는 사람 {len(people) // 6}, 걷는 사람 {len(walkers) // 6}, 나무 {[(k, len(v) // 4) for k, v in trees.items()]}, 가로등 {len(spots)}, 표지·간판 {len(st.signs) // 10}')

    tidy = lambda row: [round(float(v), 3) for v in row]
    sprites = list(json.loads((WORK / 'signs.json').read_text()).values())
    dress = {'atlas': {'size': 4096, 'sprites': sprites, 'screens': [], 'rooms': json.loads((place.common.ROOT / 'public/data/dress.json').read_text())['atlas']['rooms']},
             'signs': tidy(st.signs), 'shops': tidy(st.shops), 'screens': [], 'paint': tidy(st.paint), 'props': {name: tidy(row) for name, row in st.props.items()},
             'wires': [], 'people': tidy(people), 'walkers': walkers, 'blocks': [], 'trees': trees['broad'], 'zelkovas': [], 'ginkgos': trees['ginkgo'], 'pines': trees['pine'], 'floods': tidy(st.floods)}
    (PUBLIC / 'dress.json').write_text(json.dumps(dress, separators=(',', ':')))


if __name__ == '__main__':
    main()
