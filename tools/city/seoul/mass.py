"""노면, 보도, 한국식 차선, 건물 덩어리, 산을 구역별 메시로 나눠 .cache/seoul/work/pack에 쓴다. route.py 다음에 실행하고 pack.mjs로 묶는다.

광화문처럼 따로 만드는 것(landmarks.py)의 자리는 비워 둔다.
"""
import json
import shutil

import numpy as np
import shapely
import shapely.affinity
import shapely.ops
from scipy.ndimage import gaussian_filter
from shapely import LineString, Polygon, STRtree

import place  # noqa: F401
import city

city.CELL = 320.0  # 넓은 구간이라 시부야(200m)보다 크게 나눠 드로우콜을 줄인다
from city import CELL, CURB, DETAIL, FAR_CELL, GRID, GROUND, MARK, Course, Mesh, Terrain, add_buildings, describe_walls, gridded, lift, ribbon, road_mesh, triangulate  # noqa: E402
from common import CACHE, FAR_BOX, PUBLIC, WORK, lonlat_to_xz  # noqa: E402
import paint  # noqa: E402
import plaza  # noqa: E402
import stream  # noqa: E402
from course import unit  # noqa: E402
from masses import G1, G1_SITE, MASSES  # noqa: E402

city.BLEND = 60.0
PACK = WORK / 'pack'
LANE = 3.2
# 도로 등급별 (차로 수가 없을 때의 폭, 옆 보도의 폭)
WIDTH = {'primary': (9.6, 6), 'secondary': (9.6, 5), 'tertiary': (7, 3.5), 'primary_link': (4, 3), 'secondary_link': (4, 3), 'tertiary_link': (4, 3),
         'residential': (5.5, 1.5), 'unclassified': (5.5, 1.5), 'living_street': (5, 0), 'service': (4, 0)}
SIDEWALK = 3.2  # 코스와 건물 사이에 남기는 보도의 최소 폭
PALACES = ('경복궁', '덕수궁')
# landmarks.py가 만드는 것
BUILT = (358297321, 170199440, 236942291, 223158436, 543729862, 1203377868, 236942292, 279963627, 370282518,  # 광화문, 동십자각, 세종문화회관 대극장과 남쪽 채, 기념비전, 궁궐 남쪽 담
         708772637, 377289797, 26658458, 381941854, 381941848, 446665401,  # 보신각, 대한문, 덕수궁 돌담, 일주문
         10757525, 18722760, 1203368740, 1203368741, 10757526, 18722759, 1415361891, 1415361892, 198561926, 768398467,  # 옛 시청과 신청사
         1206228046, 142096703, 1203371172, 21361312, 1203368744, 1203368745, 1203371173)  # 종로타워
DOUBLED = (18722758,)  # 한 건물이 way와 관계로 두 번 있다: 서울특별시의회
CLOSE = (233593643, 141957173, 233593626, 18709268, 358295173, 233592423, G1)  # 코스에서 멀어도 길을 따라 보여 상세하게 세우는 건물: 르메이에르, SK서린, 타워8, 그랑서울, 센터원, 에비뉴엘, G1 서울
PLAZA = 370019676  # 서울광장의 타원 잔디
OLD_HALLS = (471352768,)  # 우정총국: 궁 밖의 기와 전각
GREENS = (PLAZA, 424080008, 26268329, 223157536)  # 태그는 다르지만 잔디로 덮인 곳: 서울광장, 열린송현, 의정부 터, 세종로공원
GATE_YARD = shapely.box(-32, -668, 0, -610)  # 월대
PAVED = (shapely.box(-64, -606, 12, -60), shapely.box(-79, -440, 12, -235), shapely.box(30, 405, 160, 560), shapely.box(38, 48, 112, 86),
         shapely.box(-90, -668, 70, -606), shapely.box(570, -25, 620, 40), shapely.box(100, 354, 182, 412))  # OSM에 면이 없는 돌바닥: 2022년에 서쪽으로 넓어진 광화문광장, 서울광장, 청계광장, 월대와 해태 둘레, 보신각 둘레, 신청사 앞
SOGONG = ((52.6, 538.2), (52.6, 557.0))  # 소공로의 횡단보도. OSM에는 점만 있다(11199667170)
PARK = shapely.box(-79, -575, 12, -60)  # 광화문광장
COURT = 380883708  # 해치마당. 바닥을 파고 plaza.py가 내려가는 마당을 넣는다
TOWER = 236942291  # 동십자각
STATUES = ((-4, -124), (-8, -339))  # 이순신상, 세종대왕상


def place_of(e):
    return np.stack(lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']]), -1)


def polygon_of(e):
    """닫힌 way나 multipolygon 관계의 도형. 없으면 None."""
    if e['type'] == 'way':
        p = place_of(e) if 'geometry' in e else []
        shape = Polygon(p) if len(p) > 3 else None
    else:
        rings = {'outer': [], 'inner': []}
        for m in e.get('members', []):
            if m['type'] == 'way' and 'geometry' in m:
                rings['inner' if m['role'] == 'inner' else 'outer'].append(LineString(place_of(m)))
        outer, inner = (shapely.union_all(shapely.polygonize([shapely.union_all(v)]).geoms) if v else Polygon() for v in rings.values())
        shape = outer.difference(inner)
    if shape is None or shape.is_empty:
        return None
    shape = shapely.make_valid(shape)
    parts = [q for q in shapely.get_parts(shape) if q.geom_type == 'Polygon']
    return shapely.union_all(parts) if parts else None


def number(text):
    try:
        return float(str(text).replace('m', '').strip())
    except ValueError:
        return None


def block(shape, low, high):
    """도형을 low에서 high까지 세운 삼각형. 바닥면은 없다."""
    out = []
    for part in shapely.get_parts(shape):
        part = shapely.geometry.polygon.orient(part, 1)
        for ring in (part.exterior, *part.interiors):
            c = np.array(ring.coords)
            a, b = (np.column_stack([c[:, 0], np.full(len(c), h), c[:, 1]]) for h in (low, high))
            out += [np.stack([a[:-1], b[1:], a[1:]], 1), np.stack([a[:-1], b[:-1], b[1:]], 1)]
        v, f = triangulate(part)
        out.append(np.stack([v[f][:, :, 0], np.full((len(f), 3), high), v[f][:, :, 1]], -1))
    return np.concatenate(out)


def solid_of(shape):
    """도형을 자르고 남은 선과 부스러기를 버린다."""
    return shapely.union_all([p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area > .02])


def under(shape, y):
    """떠 있는 덩어리의 밑면."""
    v, f = triangulate(shape)
    return np.stack([v[f][:, ::-1, 0], np.full((len(f), 3), y), v[f][:, ::-1, 1]], -1)


def set_back(shape, strip):
    """OSM의 건물과 차로 폭이 맞지 않아 차도에 닿는 앞면을 깎아 보도를 남긴다."""
    kept = shape.difference(strip.buffer(SIDEWALK)) if shape.distance(strip) < SIDEWALK else shape
    return shapely.union_all([p for p in shapely.get_parts(kept) if p.geom_type == 'Polygon' and p.area > 8]).simplify(0.3)


def hip(center, along, w, d, low, high, ridge):
    """네 면이 기운 지붕. w, d는 처마의 폭과 깊이, ridge는 용마루의 길이."""
    n = np.array([-along[1], along[0]])
    at = lambda a, b, y: np.array([*(center + along * a + n * b)[[0]], y, (center + along * a + n * b)[1]])
    a, b, c, e = at(-w / 2, -d / 2, low), at(w / 2, -d / 2, low), at(w / 2, d / 2, low), at(-w / 2, d / 2, low)
    p, q = at(-ridge / 2, 0, high), at(ridge / 2, 0, high)
    tri = np.array([[a, b, q], [a, q, p], [b, c, q], [c, e, p], [c, p, q], [e, a, p], [a, c, b], [a, e, c]])
    normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    middle = np.array([center[0], (low * 2 + high) / 3, center[1]])
    inward = ((tri.mean(1) - middle) * normal).sum(1) < 0
    tri[inward] = tri[inward][:, ::-1]
    return tri


def hall(shape, base, high):
    """궁궐의 전각: 벽 위에 처마가 나온 기와지붕."""
    r = np.array(shapely.minimum_rotated_rectangle(shape).exterior.coords)
    short, long = sorted((r[i + 1] - r[i] for i in range(2)), key=np.linalg.norm)
    w, d, c = np.linalg.norm(long), np.linalg.norm(short), np.array(shape.centroid.coords[0])
    eave = high * .55
    return np.concatenate([block(shape, base, base + eave), hip(c, unit(long), w + 2.4, d + 2.4, base + eave - .3, base + high + .1 * d, max(w - d, .5))])


def heights(buildings):
    """건물마다 (높이, 출처). 순서: heights.json의 공개 자료 → OSM height → OSM 층수 × 층고 → 넓이로 추정.

    높이만 바꾸려면 heights.json에 건물 번호와 값을 넣고 다시 만든다. GLO-30은 높이를 아는 451채와 상관이 없어(r=0.01) 쓰지 않는다.
    """
    fixed = json.loads((place.Path(__file__).parent / 'heights.json').read_text())
    told = np.array([number(b['tags'].get('height')) or np.nan for b in buildings])
    levels = np.array([number(b['tags'].get('building:levels')) or np.nan for b in buildings])
    office = np.array([b['usage'] != 'residential' for b in buildings])
    storey = [float(np.nanmedian((told / levels)[office & g])) for g in (levels < 8, levels >= 8)]
    print(f'층고(8층 미만, 이상) {storey[0]:.2f} {storey[1]:.2f}m')
    out = []
    for b, h, n in zip(buildings, told, levels):
        area = b['shape'].area
        if b['id'] in fixed:
            out.append((float(fixed[b['id']]['height']), 'public'))
        elif h > 0:
            out.append((h, 'height'))
        elif n > 0:
            out.append((n * storey[int(n >= 8)], 'levels'))
        else:
            out.append((6.0 if b['old'] else 4.5 if area < 60 else 8.0 if area < 150 else 13.0 if area < 400 else 20.0 if area < 1000 else 28.0, 'guess'))
    return out


def usage_of(tags, old):
    kind = tags.get('building')
    if old:
        return 'palace'
    if kind in ('apartments', 'residential', 'house', 'hotel', 'dormitory', 'detached', 'terrace'):
        return 'residential'
    if kind in ('retail', 'commercial') or 'shop' in tags or 'amenity' in tags:
        return 'commercial'
    return 'office'


def straight(ways, road):
    """횡단보도의 선을 곧게 편다. 가운데 섬에서 끊기거나 꺾인 것은 하나로 잇고, 차도 가장자리가 가까우면 거기까지 늘인다."""
    lines = [np.array([w[0], w[-1]]) for w in ways if len(w) > 1 and np.linalg.norm(w[0] - w[-1]) > 1]
    merged = True
    while merged:
        merged = False
        for i, a in enumerate(lines):
            for j in range(i + 1, len(lines)):
                b = lines[j]
                k = np.linalg.norm(a[:, None] - b[None], axis=2)
                m, n = np.unravel_index(k.argmin(), k.shape)
                if k[m, n] < 1.5 and unit(a[m] - a[1 - m]) @ unit(b[1 - n] - b[n]) > .82:
                    lines[i], merged = np.array([a[1 - m], b[1 - n]]), True
                    del lines[j]
                    break
            if merged:
                break
    out = []
    for a, b in lines:
        v, ends = unit(b - a), []
        for q, d in ((a, -v), (b, v)):
            t = np.arange(0, 15, .25)
            on = shapely.contains_xy(road, *(q + d * t[:, None]).T)
            stop = np.argmin(on) if not on.all() else 0
            ends.append(q + d * t[stop])
        out.append(LineString(ends))
    return out


def beds(shape):
    """광화문광장의 화단: OSM의 네모를 굽은 판석 길로 나누고 모서리를 둥글린다. 길의 자리는 사진에서 어림했다."""
    z = np.arange(-580, -55, 2.0)
    paths = [LineString(np.column_stack([-52 + 8 * np.sin(z / 17) + 3 * np.sin(z / 7.3), z])).buffer(1.7)]
    paths += [LineString([(x, k + 5 * np.sin(x / 9 + k)) for x in np.arange(-82, 14, 2.0)]).buffer(1.4) for k in range(-560, -60, 34)]
    paths += [shapely.box(-55.5, -459, -36.5, -427), shapely.box(-32.5, -557, -29.5, -343)]   # plaza.py의 사헌부 문 터와 역사물길
    return shape.difference(shapely.union_all(paths)).buffer(-1.6).buffer(1.6)


def front_beds(named, strip, drive, river):
    """이름 있는 건물의 앞뜰 화단: 벽에서 3.4m 떨어진 폭 1.8m의 띠를 9m마다 끊어 드나드는 길을 낸다. 자리는 어림이다."""
    solid = shapely.union_all([b['shape'] for b in named])
    clear = shapely.union_all([strip.buffer(11), drive.buffer(3.2), river.buffer(34), PARK, GATE_YARD, *PAVED, solid.buffer(3)])
    out = []
    for b in named:
        ring = b['shape'].simplify(.8).buffer(4.3, join_style='mitre').exterior
        for d in np.arange(3, ring.length - 9, 14):
            bed = shapely.ops.substring(ring, d, d + 9).buffer(.9, cap_style='flat')
            if not bed.intersects(clear):
                out.append(bed)
    # 신청사와 서울도서관의 앞: 드나드는 길 양쪽의 화단. 사진을 보고 어림했다
    out += [shapely.box(x, z, x + 9, z + 1.9) for x, z in ((122, 382), (122, 388), (155, 378), (155, 384), (166, 390), (155, 396), (122, 396), (134, 402), (46, 409.6), (57, 409.6), (90, 409.6), (101, 409.6))]
    return shapely.union_all(out)


def markings(course, crossings, junctions):
    """한국식 차선. {색: 도형들}. 우측통행이라 가는 길은 중앙선의 오른쪽이다."""
    lanes = np.load(WORK / 'lanes.npz')
    s = np.append(course.s, course.length)
    value = lambda v: lambda t: np.interp(t, s, np.append(v, v[0]))
    half, divide = value(course.half), value(lanes['divide'])
    zebra = [LineString(c).buffer(w / 2 + 2, cap_style='flat') for c, w in crossings]
    clear = shapely.union_all([junctions, *zebra])
    zebras = shapely.union_all(zebra)
    shapes = {'marking': [], 'marking_yellow': []}
    cut = lambda parts: [p for p in shapely.difference(parts, clear) if not p.is_empty]
    step = 8.0  # 흰 점선은 3m를 긋고 5m를 띈다
    count = int(np.ceil(course.length / step))  # 마지막 토막은 출발선에서 끝난다
    for i in range(count):
        a = i * step
        ahead, back = (int(round(float(value(lanes[k])(a + 1.5)))) for k in ('right', 'left'))
        for k in range(1, ahead):
            shapes['marking'].append(ribbon(course, a, a + 3, lambda t, k=k, n=ahead: divide(t) + (half(t) - 0.4 - divide(t)) * k / n, 0.15))
        for k in range(1, back):
            shapes['marking'].append(ribbon(course, a, a + 3, lambda t, k=k, n=back: divide(t) - (half(t) - 0.4 + divide(t)) * k / n, 0.15))
        end = min(a + step, course.length)
        apart = 0.55 if paint.MEDIAN[0] <= a < paint.MEDIAN[1] else 0.15
        for offset, width in ((lambda t: divide(t) - apart, 0.15), (lambda t: divide(t) + apart, 0.15), (lambda t: half(t) - 0.35, 0.13), (lambda t: 0.35 - half(t), 0.13)):
            shapes['marking_yellow'].append(ribbon(course, a, end, offset, width))
    shapes = {k: cut(v) for k, v in shapes.items()}
    # 횡단보도 앞의 정지선: 가는 쪽은 횡단보도에 들어가기 전, 오는 쪽은 지난 뒤
    t = np.arange(0, course.length, 0.25)
    center = np.stack([np.interp(t, s, np.append(course.p[:, i], course.p[0, i])) for i in (0, 1)], -1)
    painted = shapely.dwithin(zebras, shapely.points(center), 0.3)
    edge, stops = np.where(np.diff(painted.astype(int)))[0], []
    for i in edge:
        entering = painted[i + 1]
        a = t[i] - 0.7 if entering else t[i] + 0.4
        if not 0 < a < course.length - 1:
            continue
        mid, wide = float(divide(a)), float(half(a)) - 0.5
        low, high = (mid + 0.3, wide) if entering else (-wide, mid - 0.3)
        stops.append(ribbon(course, a, a + 0.45, (low + high) / 2, high - low))
    near = shapely.union_all(stops).buffer(1.2)
    shapes['marking'] = [p for p in shapely.difference(shapes['marking'], near) if p.area > .2] + stops
    bars = []
    for c, w in crossings:
        line = LineString(c)
        for d in np.arange(0.5, line.length - 0.5, 1.0):
            p, q = (np.array(line.interpolate(v).coords[0]) for v in (d, d + 0.5))
            v = (q - p) / max(np.linalg.norm(q - p), 1e-6)
            n = np.array([-v[1], v[0]]) * w / 2
            bars.append(Polygon([p - n, q - n, q + n, p + n]))
    return shapes, shapely.union_all(bars)


def main():
    course = Course()
    terrain = Terrain(course)
    strip = course.strip
    ring = LineString(np.vstack([course.p, course.p[:1]]))
    elements = json.loads((CACHE / 'osm.json').read_text())['elements']
    river = LineString(place_of(next(e for e in elements if e['id'] == stream.RIVER)))
    zone = shapely.union_all([ring.buffer(GROUND), stream.reach(river).buffer(48)]).buffer(60).buffer(-60)

    # ── 지면 구분 ─────────────────────────────────────────────
    drives, walks, crosses, ways = [], [strip.buffer(40), *PAVED], [], []
    for e in elements:
        tags = e.get('tags', {})
        kind = tags.get('highway')
        if e['type'] != 'way' or tags.get('tunnel') in ('yes', 'building_passage') or tags.get('layer', '0').startswith('-') or tags.get('indoor'):
            continue
        if kind in WIDTH and tags.get('area') != 'yes':
            line = LineString(place_of(e))
            if not line.intersects(zone) or course.follows(line):
                continue
            wide, side = WIDTH[kind]
            lanes = number(tags.get('lanes'))
            wide = min(lanes, 4 if tags.get('oneway') == 'yes' else 8) * LANE + 0.8 if lanes else wide
            one = tags.get('oneway') == 'yes'
            ways.append((tags.get('name'), kind, line, max(1 if one or wide < 5.6 else 2, round((wide - .8) / LANE)), one, wide))
            drives.append(line.buffer(wide / 2, cap_style='flat' if kind == 'service' else 'round'))
            walks.append(line.buffer(wide / 2 + side, cap_style='flat'))
            if kind.split('_')[0] in ('primary', 'secondary', 'tertiary'):
                crosses.append(line.buffer(wide / 2 + 0.5, cap_style='flat'))
        elif kind == 'pedestrian' and place_of(e)[0].tolist() == place_of(e)[-1].tolist():
            walks.append(polygon_of(e))
    # 상하행이 나뉜 길의 가운데 틈을 메운다.
    drive = shapely.union_all(drives, grid_size=0.01).buffer(2.5).buffer(-2.5).intersection(zone).difference(strip)
    drive = shapely.union_all([p for p in shapely.get_parts(drive) if p.area > 6])
    court = next(polygon_of(e) for e in elements if e['id'] == COURT)
    walk = shapely.union_all([w for w in walks if w], grid_size=0.01).intersection(zone).difference(shapely.union_all([strip, drive, court], grid_size=0.001))
    # 청계천: 걸어서 건너는 다리(OSM의 bridge)는 stream.py가 따로 놓는다
    decks = [LineString(place_of(e)) for e in elements if e.get('tags', {}).get('bridge') == 'yes' and e['tags'].get('highway') == 'footway' and 'geometry' in e]
    decks = [d for d in decks if d.crosses(river) and d.distance(strip) > 8]
    beside = [d for d in decks if d.distance(drive) < 7]      # 차도에 붙은 다리는 그 다리의 보도다
    decks = [d for d in decks if d.distance(drive) >= 7]
    apron = shapely.union_all([d.buffer(2.4) for d in beside]).intersection(river.buffer(16)).difference(shapely.union_all([strip, drive], grid_size=.001))
    water = stream.cut(river, drive, strip, decks, apron)
    walk = shapely.union_all([walk, apron], grid_size=.01)
    walk = walk.difference(water)
    walk = shapely.union_all([p for p in shapely.get_parts(walk) if p.geom_type == 'Polygon' and p.area > 3])
    # 옆길 어귀의 모난 귀퉁이를 둥글린다. 좁은 보도와 코스에서 먼 곳은 그대로 둔다
    beside_ = strip.buffer(45)
    tips = walk.difference(walk.buffer(-1.6, quad_segs=3).buffer(1.61, quad_segs=3))
    walk = walk.difference(shapely.union_all([p for p in shapely.get_parts(tips) if p.area < 3 and p.within(beside_)]))
    walk = shapely.union_all([p for p in shapely.get_parts(walk) if p.geom_type == 'Polygon' and p.area > 3]).simplify(.02)
    edge = shapely.union_all([strip, drive.intersection(beside_)], grid_size=.01).buffer(.2, quad_segs=2).simplify(.02)     # 갓돌은 찻길을 따라 어귀 안쪽까지 돌아간다
    curb = walk.intersection(edge)
    paved = walk.difference(edge)
    ground = zone.difference(shapely.union_all([strip, drive, walk, court, water], grid_size=0.001))

    # ── 건물 ─────────────────────────────────────────────────
    raw = json.loads((CACHE / 'osm_buildings.json').read_text())['elements']
    palaces = shapely.union_all([p for e in elements if e.get('tags', {}).get('name') in PALACES and (p := polygon_of(e)) is not None])
    buildings, parts = [], []
    for e in raw:
        tags = e.get('tags', {})
        shape = polygon_of(e)
        if shape is None or shape.area < 12 or e['id'] in BUILT or e['id'] in DOUBLED or tags.get('public_transport') == 'platform' or tags.get('building') in ('roof', 'construction', 'transportation') or tags.get('location') == 'underground':
            continue
        if shape.dwithin(shapely.MultiPoint(STATUES), 3):
            continue  # 동상 밑의 지하 전시관
        shape = set_back(shape.simplify(0.3), strip)
        if shape.is_empty or shape.centroid.within(G1_SITE):
            continue
        row = {'id': f"osm_{e['type']}_{e['id']}", 'tags': tags, 'shape': shape, 'old': bool(shape.centroid.within(palaces)) or tags.get('building') == 'gatehouse' or e['id'] in OLD_HALLS}
        (parts if 'building:part' in tags and 'building' not in tags else buildings).append(row)
    buildings.append({'id': f'osm_way_{G1}', 'tags': {'building': 'office', 'height': '108'}, 'shape': G1_SITE, 'old': False})
    for b in buildings:
        b.update(usage=usage_of(b['tags'], b['old']), away=b['shape'].distance(ring), parts=[])
    for b, (h, source) in zip(buildings, heights(buildings)):
        b.update(height=h, source=source, near=b['away'] < DETAIL or int(b['id'].rsplit('_', 1)[1]) in CLOSE)
    # 부분별 높이가 있는 건물은 부분으로 세운다.
    tree = STRtree([b['shape'] for b in buildings])
    for part in parts:
        for k in tree.query(part['shape'].representative_point(), 'intersects'):
            h = number(part['tags'].get('height')) or (number(part['tags'].get('building:levels')) or 0) * 4
            if h:
                buildings[k]['parts'].append((part['shape'], number(part['tags'].get('min_height')) or 0, h))
    # 이름 있는 건물은 외벽이 다른 덩어리로 나눈다. 덩어리마다 '건물 번호#외벽'의 기록이 하나씩 생긴다.
    raised, split = {int(p['id'].rsplit('_', 1)[1]): (p['shape'], number(p['tags'].get('min_height')) or 0, number(p['tags'].get('height')) or 0) for p in parts}, []
    for b in buildings:
        shape = MASSES.get(int(b['id'].rsplit('_', 1)[1]))
        if shape:
            looks = {look: [(p if isinstance(p, np.ndarray) else solid_of(p), low, high) for p, low, high in blocks] for look, blocks in shape(b['shape'], b['height'], raised).items()}
            split += [{**b, 'id': b['id'] + ('#' + look if look else ''), 'blocks': blocks} for look, blocks in looks.items() if look]
            b['blocks'] = looks['']
    buildings += split

    near_walk = walk.buffer(7).simplify(1.5)
    skirts = shapely.union_all([b['shape'].buffer(6.5 if 'blocks' in b else 2.2, join_style='mitre') for b in buildings if b['near'] and not b['old']], grid_size=.01).simplify(1.2)
    mesh = Mesh()
    road_mesh(mesh, course)
    flat = lambda t: t[:, :, [0, 2]]

    def along(tri):
        """보도의 판석이 따라 놓이는 길의 방향(paint.py의 bearing). 광장은 동서남북으로 놓는다."""
        at = flat(tri).mean(1)
        turn = np.where(shapely.contains_xy(shapely.union_all(PAVED), *at.T), 0, paint.bearing(course, at))
        return np.repeat(np.stack([turn, 0 * turn], -1)[:, None], 3, 1)

    beside = strip.buffer(9)
    shapely.prepare(beside)

    def aside(tri):
        """연석의 uv 가로: 코스에서 떨어진 옆길과 광장 안쪽이면 1(wetGround.ts가 어둡게 눌러 준다)."""
        return np.repeat(np.stack([~shapely.contains_xy(beside, *flat(tri).mean(1).T), np.zeros(len(tri))], -1).astype(float)[:, None], 3, 1)

    for name, shape, up in (('carriageway', drive, 0.0), ('sidewalk', paved, CURB), ('curb', curb, CURB), ('ground', ground, 0.0)):
        # 지면은 uv의 가로가 포장을 고른다(wetGround.ts): 0 이면 골목과 주차 마당, 1 보도에서 이어진 판석, 2 건물을 두른 화강석
        for kind, part in enumerate((shape.difference(shapely.union_all([near_walk, skirts])), near_walk.intersection(shape).difference(skirts), skirts.intersection(shape)) if name == 'ground' else (shape,)):
            tri = lift(gridded(part, GRID), lambda q, r=up: terrain(q) + r)
            mesh.add(name, tri, np.full((len(tri), 3, 2), [kind, 0.]) if name == 'ground' else along(tri) if name == 'sidewalk' else aside(tri) if name == 'curb' else flat(tri))
    for part in shapely.get_parts(walk):
        for line in (part.exterior, *part.interiors):
            c = np.array(shapely.segmentize(line, GRID).coords)
            top = terrain(c) + CURB
            a = np.column_stack([c[:, 0], top, c[:, 1]])
            b = a - [0, CURB + 0.05, 0]
            side = np.concatenate([np.stack([a[:-1], b[:-1], a[1:]], 1), np.stack([a[1:], b[:-1], b[1:]], 1)])
            m = np.cross(side[:, 1] - side[:, 0], side[:, 2] - side[:, 0])
            probe = side.mean(1)[:, [0, 2]] + m[:, [0, 2]] / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9) * 0.02
            inward = shapely.contains_xy(part, probe[:, 0], probe[:, 1])
            side[inward] = side[inward][:, ::-1]
            mesh.add('curb', side, aside(side))

    # ── 잔디와 화단 ───────────────────────────────────────────
    tower = next(polygon_of(e) for e in json.loads((CACHE / 'osm_buildings.json').read_text())['elements'] if e['id'] == TOWER)
    lawns = [polygon_of(e) for e in elements if e['type'] != 'node' and (e['id'] in GREENS or e.get('tags', {}).get('landuse') in ('grass', 'flowerbed') or e.get('tags', {}).get('leisure') == 'garden' or e.get('tags', {}).get('natural') in ('wood', 'scrub'))]
    lawn = shapely.union_all([tower.buffer(4.6), *(p for p in lawns if p is not None)], grid_size=0.01).intersection(zone).difference(shapely.union_all([strip.buffer(1.5), drive.buffer(0.3), GATE_YARD], grid_size=0.001))
    oval = shapely.affinity.scale(next(polygon_of(e) for e in elements if e['id'] == PLAZA), 1.2, 1.2).difference(shapely.union_all([strip.buffer(4), drive.buffer(4)]))  # 광장을 거의 채운다
    meadow = plaza.MEADOW.intersection(walk.buffer(-5)).buffer(-1).buffer(1)
    planters = front_beds([b for b in buildings if b['near'] and 'blocks' in b], strip, drive, river)
    lawn = shapely.union_all([lawn.difference(PARK), beds(lawn.intersection(PARK)), oval, meadow, planters], grid_size=.01)
    lawn = shapely.union_all([p for p in shapely.get_parts(lawn) if p.geom_type == 'Polygon' and p.area > 8])
    tri = lift(gridded(lawn, GRID / 2), lambda q: terrain(q) + CURB + 0.07)
    mesh.add('lawn', tri, flat(tri))
    (WORK / 'lawn.wkb').write_bytes(shapely.to_wkb(lawn))

    # ── 차선 ─────────────────────────────────────────────────
    roadway = shapely.union_all([strip, drive], grid_size=.01).buffer(.3)
    shapely.prepare(roadway)
    walkers = [e for e in elements if e.get('tags', {}).get('footway') == 'crossing' and 'geometry' in e]
    zebras = straight([place_of(e) for e in walkers], roadway) + [LineString(SOGONG)]
    crossings = [(np.array(c.coords), 6.0) for c in zebras if c.intersects(strip.buffer(-3))]
    junctions = shapely.union_all([a for a in shapely.get_parts(shapely.union_all(crosses).intersection(strip)) if a.area > 20]).buffer(1.0)
    lines, zebra = markings(course, crossings, junctions)
    painted = {paint.WHITE: lines['marking'] + [zebra.intersection(shapely.union_all([strip, drive]))], paint.YELLOW: lines['marking_yellow']}
    # 옆길의 횡단보도: 선으로 그린 것과, 점만 있는 것은 길에 직각으로 놓는다
    narrow = shapely.union_all([LineString(place_of(e)) for e in walkers if e['tags'].get('crossing') == 'uncontrolled'])
    across = [(c, 6.0 if c.intersects(strip.buffer(-3)) else 4.0 if c.distance(narrow) < .5 else 5.0) for c in zebras]
    across = [(c, w) for c, w in across if c.intersects(zone)]
    known = shapely.union_all([c.buffer(7) for c, _ in across])
    for e in elements:
        if e['type'] == 'node' and e.get('tags', {}).get('highway') == 'crossing':
            q = np.stack(lonlat_to_xz(e['lon'], e['lat'])).astype(float)
            if zone.contains(shapely.Point(q)) and not known.contains(shapely.Point(q)) and strip.distance(shapely.Point(q)) > 1:
                road = min((w for w in ways if w[1] != 'service'), key=lambda w: w[2].distance(shapely.Point(q)))
                d = road[2].project(shapely.Point(q))
                if road[2].distance(shapely.Point(q)) < 1:
                    v = unit(np.subtract(*(road[2].interpolate(np.clip(d + o, 0, road[2].length)).coords[0] for o in (1, -1))))
                    n = np.array([-v[1], v[0]]) * road[5] / 2
                    across.append((LineString([q - n, q + n]), 4.0))
    outside = drive.difference(strip.buffer(.3))
    painted[paint.WHITE].append(shapely.union_all([b for c, w in across for b in paint.stripes(c, w)]).intersection(outside))
    for color, shapes in paint.side_roads(ways, across, strip).items():
        painted.setdefault(color, []).extend(v for v in shapely.intersection(shapes, outside if color != paint.BLUE else shapely.union_all([outside, strip])) if not v.is_empty)
    lanes = np.load(WORK / 'lanes.npz')
    s = np.append(course.s, course.length)
    value = lambda v: lambda t: np.interp(t, s, np.append(v, v[0]))
    hatch = [p for p in shapely.get_parts(tower.buffer(11).difference(tower.buffer(5.5)).intersection(outside)) if p.area > 12]
    for color, shapes in paint.on_course(course, value(course.half), value(lanes['divide']), lambda a, side: value(lanes['right' if side > 0 else 'left'])(a), junctions, crossings, paved, hatch, lawn).items():
        painted.setdefault(color, []).extend(shapes)
    # 청계천로의 붉은 자전거도로: 물길 쪽 가장자리
    cycle, others = [], [strip.buffer(1), *(c.buffer(w / 2 + 1, cap_style='flat') for c, w in across)]
    for name, kind, line, _, _, wide in ways:
        if name == '청계천로' and line.distance(river) < 40:
            sides = [line.offset_curve(k * (wide / 2 - 1.25)) for k in (1, -1)]
            cycle.append(min(sides, key=lambda c: c.interpolate(.5, normalized=True).distance(river)).buffer(.85, cap_style='flat'))
        elif kind != 'service':
            others.append(line.buffer(wide / 2 + 1, cap_style='flat'))
    cycle = shapely.union_all(cycle, grid_size=.01).intersection(outside).difference(shapely.union_all(others))
    painted[paint.WHITE] = [v for v in shapely.difference(painted[paint.WHITE], cycle) if not v.is_empty] + [cycle.difference(cycle.buffer(-.1))]
    painted[paint.RED] = [cycle.buffer(-.1)]
    on_walk, on_road = paint.covers(course, value(course.half), paved, junctions, crossings, lawn)
    for color, shapes, raised_ in [(k, v, k in paint.ON_WALK) for k, v in painted.items()] + [(k, v, True) for k, v in on_walk.items()] + [(k, v, False) for k, v in on_road.items()]:
        polygons = shapely.multipolygons([q for part in shapes for q in shapely.get_parts(part) if q.geom_type == 'Polygon'])
        up = CURB if raised_ else 0
        tri = lift(gridded(polygons, GRID / 2), lambda q: terrain(q) + up + MARK - .004 * (color == paint.GUTTER))
        turn = paint.bearing(course, flat(tri).mean(1)) if color >= paint.TACTILE else np.zeros(len(tri))
        mesh.add('marking', tri, np.repeat(np.stack([np.full(len(tri), color), turn], -1)[:, None], 3, 1).astype(float))

    x, z = lonlat_to_xz([FAR_BOX[0], FAR_BOX[2]], [FAR_BOX[3], FAR_BOX[1]])
    near = [b for b in buildings if b['near']]
    # 멀리 있는 낮은 건물은 앞 건물에 가려 보이지 않는다.
    framed = lambda c: x[0] < c.x < x[1] and z[0] < c.y < z[1]
    away = [b for b in buildings if not b['near'] and b['height'] > np.clip((b['away'] - 250) / 500 * 16, 0, 22) and framed(b['shape'].centroid)]
    street = shapely.union_all([strip, drive, walk], grid_size=0.01)
    shapely.prepare(street)

    # 산 밑의 땅은 mountains.json의 면이 위로 보이도록 내린다. 그 위에 선 원경 건물은 벽을 그만큼 아래로 잇는다.
    sink = lambda h: 14 * np.clip((h - 45) / 25, 0, 1)

    def solid(group, floor, foot=lambda base: 0):
        tri, feature = [], []
        for i, b in enumerate(group):
            c = np.array(shapely.union_all([b['shape']]).envelope.exterior.coords)
            base = float(floor(np.vstack([c, np.array(b['shape'].centroid.coords)])).min()) - 0.3
            if 'blocks' in b:
                t = np.concatenate([piece for p, low, high in b['blocks'] for piece in ([p + [0, base + .3, 0]] if isinstance(p, np.ndarray) else [block(p, base + low, base + .3 + high)] + ([under(p, base + low + .32)] if low else []))])
            elif b['old']:
                t = hall(b['shape'], base, b['height'] + 0.3)
            else:
                covered = shapely.union_all([p for p, _, _ in b['parts']]).area > 0.7 * b['shape'].area if b['parts'] else False
                t = np.concatenate([block(p, base + low - foot(base) * (low == 0), base + 0.3 + high) for p, low, high in (b['parts'] if covered else [(b['shape'], 0, b['height'])])])
            tri.append(t)
            feature.append(np.full(len(t), i))
        return np.concatenate(tri), np.concatenate(feature)

    old, named = np.array([b['old'] for b in near]), np.array(['blocks' in b for b in near])

    def describe(tri, normal, uv, group, feature, base):
        extra, walls = describe_walls(tri, normal, uv, group, feature, base, terrain, street, strip)
        extra[old[walls['feature']], 3] = 4  # 창이 없는 벽
        # 나눠 세운 건물은 덩어리끼리 붙어 있어도 창을 남기고, 땅에서 떨어진 벽(8)은 높이를 그 벽의 바닥부터 잰다.
        mine = named[walls['feature']]
        middle = shapely.points(walls['origin'] + walls['along'] * (walls['width'] / 2)[:, None])
        front = mine & (shapely.distance(street, middle) < 5) & (walls['width'] > 1.5)
        extra[mine, 3] = (front + 2 * (front & (shapely.distance(strip, middle) < 14)))[mine]
        lifted = mine & (walls['low'] - walls['ground'] > 3)
        extra[lifted, 1], extra[lifted, 3] = np.clip(walls['low'][lifted] + 16, 0, 400), extra[lifted, 3] + 8
        return extra, walls

    tri, feature = solid(near, terrain)
    tri = apart(tri, feature)
    low, high, cell, local, _ = add_buildings(mesh, tri, feature, len(near), CELL, 'building', describe)

    # ── 담 ──────────────────────────────────────────
    solids = []
    for e in elements:
        tags = e.get('tags', {})
        if e['type'] == 'way' and e['id'] not in BUILT and tags.get('barrier') in ('wall', 'city_wall') and 'geometry' in e:
            line = LineString(place_of(e))
            if line.intersects(zone):
                h = number(tags.get('height')) or (4 if tags.get('historic') else 2.5)
                for a, b in zip(line.coords, line.coords[1:]):
                    piece = LineString([a, b]).buffer(0.45, cap_style='square')
                    g = terrain(np.array([a, b]))
                    solids.append(block(piece, g.min() - 0.2, g.mean() + h))
    solids = np.concatenate(solids)
    mesh.add('furniture', solids, np.stack([solids[:, :, 0] + solids[:, :, 2], solids[:, :, 1]], -1))

    # ── 원경 ─────────────────────────────────────────────────
    far = Mesh()
    tri, feature = solid(away, lambda q: terrain.natural(q) - 0.8, lambda base: float(sink(base)) + 3)
    _, _, far_cell, _, _ = add_buildings(far, tri, feature, len(away), FAR_CELL, 'far')
    sheet = shapely.box(x[0], z[0], x[1], z[1]).difference(zone.buffer(-12))
    tri = lift(gridded(sheet, 60.0), lambda q: (h := terrain.natural(q)) - 0.8 - sink(h))
    far.add('far_ground', tri, flat(tri), cell=np.floor(flat(tri).mean(1) / FAR_CELL).astype(int))

    write(mesh, far, near, low, high, cell, away, far_cell)
    skyline = [b for b in buildings if b['height'] > 95 and not framed(b['shape'].centroid)]
    rows = []
    for b in skyline:
        c = np.array(shapely.geometry.polygon.orient(max(shapely.get_parts(b['shape']), key=lambda q: q.area), -1).exterior.coords)[:-1]
        g = float(terrain.natural(c).min())
        rows.append([round(float(v), 1) for v in (g, g + b['height'], *c.ravel())])
    dump('skyline.json', rows)
    mountains(terrain)
    counts = lambda m: {k: sum(len(p[0]) for p in v) for k, v in m.parts.items()}
    print('삼각형(상세)', counts(mesh))
    print('삼각형(원경)', counts(far))
    sources = {k: sum(b['source'] == k and '#' not in b['id'] for b in near) for k in ('public', 'height', 'levels', 'guess')}
    print(f'상세 건물 {len(near)}(부분별 {sum(bool(b["parts"]) for b in near)}), 원경 {len(away)}, 먼 고층 {len(rows)}, 상세 건물 높이의 출처 {sources}')


def apart(tri, feature):
    """서로 다른 덩어리의 벽이나 지붕, 밑면이 같은 평면에 겹쳐 깜박이지 않게, 높이가 낮은 덩어리의 그 면을 4cm 바깥으로 옮긴다."""
    tri, n = tri.copy(), np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]).astype(float)
    size = np.linalg.norm(n, axis=1)
    n /= np.maximum(size, 1e-9)[:, None]
    away, high = (n * tri[:, 0]).sum(1), np.full(feature.max() + 1, -1e9)
    low = -high
    np.maximum.at(high, feature, tri[:, :, 1].max(1))
    np.minimum.at(low, feature, tri[:, :, 1].min(1))
    rank, good = high - low + np.arange(len(high)) * 1e-6, np.flatnonzero(size > .2)
    _, plane = np.unique(np.concatenate([np.round(n[good] * 50), np.round(away[good] * 50)[:, None]], 1).astype(int), axis=0, return_inverse=True)
    plane, moved = plane.ravel(), 0
    order = np.argsort(plane, kind='stable')
    for ids in np.split(good[order], np.flatnonzero(np.diff(plane[order])) + 1):
        if len(np.unique(feature[ids])) < 2:
            continue
        m = n[ids[0]]
        u = unit(np.cross(m, [0, 1, 0] if abs(m[1]) < .9 else [1, 0, 0]))
        flat_ = shapely.polygons(np.stack([tri[ids] @ u, tri[ids] @ np.cross(m, u)], -1))
        i, j = STRtree(flat_).query(flat_, 'intersects')
        a, b = feature[ids[i]], feature[ids[j]]
        i, j = i[rank[a] < rank[b]], j[rank[a] < rank[b]]
        over = shapely.area(shapely.intersection(flat_[i], flat_[j], grid_size=1e-4)) > .1
        pairs = np.unique(np.stack([feature[ids[i[over]]], feature[ids[j[over]]]]), axis=1)
        for f, count in zip(*np.unique(pairs[0], return_counts=True)):    # 여러 겹이면 겹친 수만큼 더 띄운다
            tri[ids[feature[ids] == f]] += m * .04 * count
            moved += 1
    print('겹친 면을 띄운 덩어리', moved)
    return tri


def dump(name, value):
    (PUBLIC / name).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))


def mountains(terrain):
    """북악산·인왕산과 그 뒤의 북한산, 남쪽의 남산. 표면 고도의 격자(m, 원점 기준)이고 0은 낮은 도심이라 그리지 않는 곳이다."""
    dem, grids = terrain.dem, []
    for west, south, east, north, step in ((126.944, 37.574, 126.990, 37.612, 1), (126.900, 37.540, 127.030, 37.690, 3)):
        lon, lat = np.arange(west, east, step / 3600), np.arange(north, south, -step / 3600)
        x, z = lonlat_to_xz(lon, lat)
        gx, gz = np.meshgrid(x, z)
        h = dem.surface(gx.ravel(), gz.ravel()).reshape(gx.shape)
        if step == 1:                                       # 정상 둘레를 둥글린다. 정상의 높이는 그대로다
            soft = gaussian_filter(h, 1.6)
            for px, pz in np.stack(lonlat_to_xz(np.array([126.9738, 126.9580]), np.array([37.5930, 37.5850])), -1):   # 북악산, 인왕산
                near = np.hypot(gx - px, gz - pz) < 150
                k = np.argmax(np.where(near, h, 0))
                weight = np.exp(-((gx - gx.flat[k]) ** 2 + (gz - gz.flat[k]) ** 2) / 130 ** 2)
                h = h + weight * (soft + h.flat[k] - soft.flat[k] - h)
        h = np.where(h > 78, np.round(h - terrain.base), 0)
        if step > 1:
            h[(gx > grids[0]['x'] + 200) & (gz < -600) & (gx < grids[0]['x'] + 3850) & (gz > grids[0]['z'] + 200)] = 0
        grids.append({'x': round(float(x[0]), 1), 'z': round(float(z[0]), 1), 'dx': round(float(x[1] - x[0]), 3), 'dz': round(float(z[1] - z[0]), 3), 'columns': len(x), 'heights': h.astype(int).ravel().tolist()})
    dump('mountains.json', grids)


def write(mesh, far, near, low, high, cell, away, far_cell):
    shutil.rmtree(PACK, ignore_errors=True)
    PACK.mkdir(parents=True)
    tiles, buildings, far_buildings = [], {}, {}
    for group, size, step in ((mesh, CELL, 0.01), (far, FAR_CELL, 0.03)):
        kind = 'detail' if group is mesh else 'far'
        for key, meshes in sorted(group.cells().items()):
            name = f'{kind}_{key[0]}_{key[1]}'
            origin = [(key[0] + 0.5) * size, 0, (key[1] + 0.5) * size]
            doc, blob, offset = [], [], 0
            for label, (rows, index) in sorted(meshes.items()):
                rows = rows.astype(np.float64)
                rows[:, [0, 2]] -= [origin[0], origin[2]]
                data = [rows[:, :8].astype(np.float32).tobytes(), rows[:, 8].astype(np.uint16).tobytes(), index.tobytes()]
                if rows.shape[1] > 9:
                    data.append((rows[:, 9:] * [64, 64, 64, 1]).round().astype(np.uint16).tobytes())
                doc.append({'name': label, 'wall': rows.shape[1] > 9, 'vertices': len(rows), 'indices': len(index), 'offset': offset,
                            'feature': label.startswith('building') or label in ('far_wall', 'far_roof')})
                for part in data:
                    part += bytes(-len(part) % 4)
                    blob.append(part)
                    offset += len(part)
            (PACK / f'{name}.json').write_text(json.dumps({'origin': origin, 'step': step, 'meshes': doc}))
            (PACK / f'{name}.bin').write_bytes(b''.join(blob))
            tiles.append({'file': f'{name}.glb', 'kind': kind, 'center': [origin[0], origin[2]], 'size': size})
    for i, b in enumerate(near):
        buildings.setdefault(f'detail_{cell[i][0]}_{cell[i][1]}', []).append(
            [b['id'], b['usage'], round(high[i, 1] - low[i, 1], 1), round(low[i, 1], 2), round((low[i, 0] + high[i, 0]) / 2, 1), round((low[i, 2] + high[i, 2]) / 2, 1), b['source']])
    for i, b in enumerate(away):
        far_buildings.setdefault(f'far_{far_cell[i][0]}_{far_cell[i][1]}', []).append(b['id'])
    dump('city.json', {'version': 1, 'tiles': tiles, 'landmarks': [], 'trees': []})
    dump('buildings.json', {'fields': ['gmlId', 'usage', 'height', 'base', 'x', 'z', 'heightFrom'], 'tiles': buildings})
    dump('buildings_far.json', far_buildings)


if __name__ == '__main__':
    main()
