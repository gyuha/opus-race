"""노면의 칠과 보도의 점자 블록. mass.py가 불러 marking 메시 하나로 묶는다(칠의 종류는 uv의 가로에 적고 src/world/wetGround.ts가 색을 고른다).

옆길의 차로 수와 방향, 횡단보도의 자리는 OSM이다. OSM에 없는 버스전용차로의 푸른 선, 분홍·하늘색 유도선, 황색 빗금의 자리는 사진을 보고 정했다.
"""
import math

import numpy as np
import shapely
from shapely import LineString, Point, Polygon
from shapely.ops import substring

from city import ribbon

WHITE, YELLOW, BLUE, PINK, TACTILE, GUTTER, RED, MANHOLE, LID, GRATE, DOTS = range(11)
ON_WALK = (TACTILE, DOTS)
TURN = math.radians(3)                                      # 길을 따라 놓는 무늬의 방향은 3도 단위의 번호로 적는다
LANE = 3.2
STEP = 8.0                                                  # 흰 점선은 3m를 긋고 5m를 띈다
CURBSIDE_BUS = ((2010, 2375),)                              # 남대문로의 가로변 버스전용차로
CENTER_BUS = ('종로', '새문안로')                            # 중앙 버스전용차로
GUIDES = ((742, 1010, (-.50, PINK), (-.82, BLUE)),)          # 사직로·율곡로 네거리: 오는 쪽 차로의 유도선. 가운데에서 잰 폭의 비율
CROSSING = shapely.box(-22, -62, 46, 2)                      # 세종대로사거리
MEDIAN = (60, 212)                                          # 세종대로 남쪽: 벌어진 황색 겹선 사이의 빗금. 솟은 섬은 만들지 않는다
ZIGZAG = (1465, 1640, 2185)                                 # 신호가 없는 횡단보도 앞의 지그재그선


def arrow(at, ahead, turn=0, both=False, length=5.0):
    """노면 화살표. turn -1 왼쪽, 1 오른쪽, 0 직진. both이면 직진을 겸한다."""
    f = np.array(ahead) / np.linalg.norm(ahead)
    r = np.array([-f[1], f[0]])                              # z가 남쪽이라 오른쪽이다
    put = lambda points: Polygon([np.array(at) + r * a + f * b for a, b in points])
    shapes = []
    if not turn or both:
        shapes += [put([(-.09, 0), (.09, 0), (.09, length - 1.9), (-.09, length - 1.9)]), put([(-.36, length - 1.9), (.36, length - 1.9), (0, length)])]
    if turn:
        t, y = turn, length * (.45 if both else .62)
        shapes += [put([(-.09, 0), (.09, 0), (.09, y), (-.09, y)]), put([(-.09 * t, y - .28), (.52 * t, y + .12), (.52 * t, y + .5), (-.09 * t, y + .1)]), put([(.5 * t, y - .45), (1.08 * t, y + .42), (.5 * t, y + 1.1)])]
    return shapely.union_all(shapes)


def stripes(line, width, bar=.5, gap=.5):
    """횡단보도: line은 건너는 길, width는 띠의 길이."""
    bars = []
    for d in np.arange(.5, line.length - bar, bar + gap):
        p, q = (np.array(line.interpolate(v).coords[0]) for v in (d, d + bar))
        v = (q - p) / max(np.linalg.norm(q - p), 1e-6)
        n = np.array([-v[1], v[0]]) * width / 2
        bars.append(Polygon([p - n, q - n, q + n, p + n]))
    return bars


def side_roads(ways, crossings, strip):
    """옆길. ways는 (이름, 등급, 중심선, 차로 수, 일방통행인가, 폭), crossings는 (건너는 길, 폭)."""
    out, lead = {WHITE: [], YELLOW: [], BLUE: [], PINK: []}, []
    area = [w[2].buffer(w[5] / 2, cap_style='flat') for w in ways]
    tree = shapely.STRtree(area)
    head = [np.subtract(w[2].interpolate(.75, normalized=True).coords[0], w[2].interpolate(.25, normalized=True).coords[0]) for w in ways]
    head = [h / max(np.linalg.norm(h), 1e-6) for h in head]
    order = lambda i: (ways[i][3], ways[i][2].length)
    bands = [c.buffer(w / 2 + 1.6, cap_style='flat') for c, w in crossings]
    zebra = shapely.union_all(bands)
    for i, (name, kind, line, lanes, oneway, wide) in enumerate(ways):
        if kind in ('service', 'living_street') or line.length < 5:
            continue
        near = [j for j in tree.query(area[i], 'intersects') if j != i and ways[j][1] != 'service']
        crossing = shapely.union_all([area[j].buffer(.8) for j in near if abs(head[i] @ head[j]) < .86 and (ways[j][3] > 1 or ways[j][1] != 'residential')])
        over = shapely.union_all([area[j] for j in near if abs(head[i] @ head[j]) >= .86 and (order(j), j) > (order(i), i)])
        clear = shapely.union_all([strip.buffer(.4), crossing, over, zebra])
        rows = {WHITE: [], YELLOW: [], BLUE: [], PINK: []}

        def draw(color, offset, width=.15, dash=False, start=0.0):
            path = line.offset_curve(offset) if abs(offset) > .01 else line
            if path.is_empty or path.geom_type != 'LineString':
                return
            for a in np.arange(start, path.length, STEP) if dash else (0,):
                piece = substring(path, a, min(a + 3, path.length)) if dash else path
                if piece.length > .3:
                    rows[color].append(piece.buffer(width / 2, cap_style='flat'))

        if not main_road(kind):                              # 골목: 양옆의 흰 길가장자리선만 있다
            for o in (.3 - wide / 2, wide / 2 - .3):
                draw(WHITE, o, .12)
        edge = lanes * wide_of(lanes, wide) / 2
        step = 2 * edge / lanes
        main = main_road(kind)
        if main:
            draw(YELLOW, wide / 2 - .32)
        if name in ('사직로', '율곡로') and oneway and lanes >= 3 and line.distance(Point(-16, -640)) < 60:   # 월대 앞으로 휘는 찻길의 유도선
            draw(PINK, -edge + step * 1.5, .42, True)
            draw(BLUE, edge - step * 1.5, .42, True)
        if oneway:
            for k in range(1 + (name in CENTER_BUS and lanes >= 3), lanes):
                draw(WHITE, -edge + step * k, dash=True)
            # 나란히 오는 길이 왼쪽에 붙어 있으면 그 사이가 중앙선이다
            middle = np.array(line.interpolate(.5, normalized=True).coords[0])
            left = middle - np.array([-head[i][1], head[i][0]]) * (wide / 2 + 2.5)
            if main and any(head[i] @ head[j] < -.86 and area[j].distance(Point(left)) < 3 for j in tree.query(Point(left).buffer(6))):
                draw(YELLOW, -wide / 2 + .10)
                draw(YELLOW, -wide / 2 + .40)
            elif main:
                draw(YELLOW, -wide / 2 + .32)
            if name in CENTER_BUS and lanes >= 3:
                for o in (-.28, .28):
                    draw(BLUE, -edge + step + o, .12)
                    path = line.offset_curve(-edge + step + o)
                    lead += [p for p in (path.coords[0], path.coords[-1]) if CROSSING.contains(Point(p)) and strip.distance(Point(p)) < 14]
        elif lanes >= 2:
            half = lanes // 2
            for o in ((-.15, .15) if main else (0,)):
                draw(YELLOW, o)
            for k in range(1, half):
                draw(WHITE, step * k, dash=True)
                draw(WHITE, -step * k, dash=True)
            if main:
                draw(YELLOW, .32 - wide / 2)
        # 횡단보도 앞의 정지선과 화살표
        if lanes >= 2 or oneway:
            for (c, w), band in zip(crossings, bands):
                if not c.intersects(area[i]) or not c.intersects(line):
                    continue
                spot = c.intersection(line)
                d = line.project(spot.centroid)
                if c.length and abs(head[i] @ (np.subtract(c.coords[-1], c.coords[0]) / max(c.length, 1e-6))) > .7:
                    continue
                for way in ((1,) if oneway else (1, -1)):
                    stop = d - way * (w / 2 + 2.4)
                    if not 1 < stop < line.length - 1:
                        continue
                    p, q = (np.array(line.interpolate(np.clip(v, 0, line.length)).coords[0]) for v in (stop - way * .5, stop + way * .5))
                    f = (q - p) / max(np.linalg.norm(q - p), 1e-6)
                    r, m = np.array([-f[1], f[0]]), (p + q) / 2
                    low, high = (-edge + .1, edge - .3) if oneway else (.3, edge - .3)
                    if shapely.contains_xy(clear, *(m + r * (low + high) / 2)):
                        continue
                    a, b = m + r * low, m + r * high
                    rows[WHITE].append(LineString([a, b]).buffer(.22, cap_style='flat'))
                    count = lanes if oneway else lanes // 2
                    if not main:
                        continue
                    for back in (13, 38):
                        s = stop - way * back
                        if not 2 < s < line.length - 2:
                            break
                        g = np.array(line.interpolate(s).coords[0])
                        h = np.array(line.interpolate(s + way * 1.0).coords[0]) - g
                        side = np.array([-h[1], h[0]]) / max(np.linalg.norm(h), 1e-6)
                        for k in range(count):
                            turn = -1 if k == 0 and count > 2 else 1 if k == count - 1 and count > 1 else 0
                            rows[WHITE].append(arrow(g + side * (low + (high - low) * (k + .5) / count), h, turn, turn == 1))
        for color, shapes in rows.items():
            cut = clear if color != WHITE else shapely.union_all([strip.buffer(.4), crossing, over])
            dashes = [shapely.difference(v, clear if v.area < 1 and color == WHITE else cut) for v in shapes]
            out[color] += [v for v in dashes if v.area > .04]
    # 세종대로사거리를 가로질러 새문안로와 종로의 버스전용차로를 잇는 푸른 점선
    west, east = (sorted((p for p in lead if (p[0] < CROSSING.centroid.x) == left), key=lambda p: p[1]) for left in (True, False))
    for p, q in zip(west, east):
        line = LineString([p, q])
        out[BLUE] += [substring(line, a, a + 1.5).buffer(.07, cap_style='flat') for a in np.arange(0, line.length, 3.0)]
    print('사거리의 유도선', len(west), len(east))
    return out


def main_road(kind):
    return kind.split('_')[0] in ('primary', 'secondary', 'tertiary')


def wide_of(lanes, wide):
    return (wide - .8) / lanes


def on_course(course, half, divide, lanes, junctions, crossings, walk, hatch, green):
    """코스의 노면에 더하는 칠. half, divide, lanes는 s의 함수다."""
    out = {k: [] for k in (WHITE, YELLOW, BLUE, PINK, TACTILE, GUTTER, DOTS)}
    zebra = shapely.union_all([LineString(c).buffer(w / 2 + 2, cap_style='flat') for c, w in crossings])
    clear = shapely.union_all([junctions, zebra])
    for a0, a1 in CURBSIDE_BUS:                             # 가장 바깥 차로의 푸른 겹선
        for a in np.arange(a0, a1, STEP):
            for side, d in ((1, 1), (-1, -1)):
                for o in (-.42, 0, .42):
                    edge = lambda t, side=side, o=o: side * (half(t) - .4 - (half(t) - .4 - side * divide(t)) / max(round(float(lanes(a, side))), 1)) + o
                    out[BLUE].append(ribbon(course, a, a + 5, edge, .14))
    out[BLUE] = [shapely.difference(v, clear) for v in out[BLUE]]
    for a0, a1, *rows in GUIDES:                            # 차로 가운데를 따라 네거리를 지나는 색 유도선
        for share, color in rows:
            for a in np.arange(a0, a1, 5.0):
                out[color].append(ribbon(course, a, a + 3.2, lambda t, share=share: half(t) * share, .45))
    for a in np.arange(*MEDIAN, 2.0):                       # 벌어진 중앙선 사이의 빗금
        out[YELLOW].append(shapely.difference(LineString([ribbon_point(course, a, float(divide(a)) - .5), ribbon_point(course, a + 1.1, float(divide(a)) + .5)]).buffer(.09, cap_style='flat'), clear))
    t = np.arange(0, course.length, .6)
    inside = shapely.contains_xy(junctions, np.array([ribbon_point(course, a, 0) for a in t]))
    cuts = np.flatnonzero(np.diff(np.concatenate([[0], inside.astype(int), [0]])))
    for i, j in zip(cuts[::2], cuts[1::2]):                 # 큰 네거리 안에서 차로를 잇는 짧은 흰 점선
        if j - i < 45:
            continue
        for side in (-1, 1):
            n = round(min(float(lanes(t[i] - 4, side)), float(lanes(t[j - 1] + 4, side))))
            for k in range(1, n):
                edge = lambda v, k=k, n=n, side=side: divide(v) + (side * (half(v) - .4) - divide(v)) * k / n
                out[WHITE] += [shapely.difference(ribbon(course, a, a + .6, edge, .13), zebra) for a in np.arange(t[i], t[j - 1], 2.4)]
    near = zebra.buffer(-1.2)
    out[PINK], out[BLUE] = ([shapely.difference(v, near) for v in out[c]] for c in (PINK, BLUE))
    for s in ZIGZAG:
        for lane in (-1, 1):
            t = np.arange(s - 26, s - 4, .5)
            wave = np.abs((t / 4) % 1 * 2 - 1) - .5
            for o in (half(t) - .75, 1.0 + 0 * t):
                c = [ribbon_point(course, v, lane * (x + w * .5)) for v, x, w in zip(t, o, wave)]
                out[WHITE].append(shapely.difference(LineString(c).buffer(.07, cap_style='flat'), clear))
    # 연석을 따라가는 물받이 콘크리트와, 보도의 노란 점자 블록 줄
    for a in np.arange(0, course.length, 8.0):
        b = min(a + 8.0, course.length)
        for side in (-1, 1):
            out[GUTTER].append(ribbon(course, a, b, lambda t, side=side: side * (half(t) - .13), .26))
            out[TACTILE].append(ribbon(course, a, b, lambda t, side=side: side * (half(t) + 2.75), .6))
    for c, w in crossings:                                  # 횡단보도 앞을 가로막는 점자 블록
        line = LineString(c)
        for p, q in ((c[0], c[1]), (c[-1], c[-2])):
            v = np.subtract(p, q) / max(math.dist(p, q), 1e-6)
            n = np.array([-v[1], v[0]]) * w / 2
            for d in np.arange(-3, 8, .5):                  # 연석 바로 뒤까지 옮긴다
                at = np.array(p) + v * d
                if shapely.contains_xy(walk, *(at - v * .1)) and shapely.contains_xy(walk, *(at + v * 1.0)):
                    out[DOTS].append(LineString([at + v * .5 - n, at + v * .5 + n]).buffer(.45, cap_style='flat'))
                    break
    kerb = walk.buffer(.6)                                  # 옆길이 들어오는 자리에는 물받이가 없다
    out[GUTTER] = [v for v in shapely.intersection(out[GUTTER], kerb) if not v.is_empty]
    for k in (DOTS, TACTILE):
        out[k] = [shapely.union_all(shapely.intersection([v for v in out[k] if not v.is_empty], walk.buffer(-.05)), grid_size=.001).difference(green)]
    out[TACTILE] = [out[TACTILE][0].difference(out[DOTS][0])]
    # 황색 빗금: 테두리와 비스듬한 줄
    for zone in hatch:
        x0, z0, x1, z1 = zone.bounds
        lines = [LineString([(x0 + d, z0 - 1), (x0 + d - (z1 - z0) - 2, z1 + 1)]).buffer(.2, cap_style='flat') for d in np.arange(0, x1 - x0 + z1 - z0 + 4, 2.2)]
        out[YELLOW] += [shapely.union_all(lines).intersection(zone.buffer(-.3)), zone.difference(zone.buffer(-.18))]
    return out


def bearing(course, xz):
    """자리마다 가까운 길의 방향 번호. 길에서 먼 자리는 0(동서)."""
    ahead = np.roll(course.p, -1, 0) - np.roll(course.p, 1, 0)
    away, near = shapely.STRtree(shapely.points(course.p)), shapely.points(xz)
    k = away.nearest(near)
    turn = np.round(np.arctan2(ahead[k, 1], ahead[k, 0]) / TURN) % 60
    return np.where(np.linalg.norm(course.p[k] - xz, axis=1) < 45, turn, 0)


def framed(course, s, offset, shape, snap=True):
    """길의 방향으로 놓은 도형. snap이면 돌린 좌표의 칸(1m) 가운데로 맞춰 셰이더가 가운데를 안다."""
    q = ribbon_point(course, s, offset)
    a = float(bearing(course, q[None])[0]) * TURN
    c, d = math.cos(a), math.sin(a)
    p = np.array([q[0] * c + q[1] * d, -q[0] * d + q[1] * c])
    p = np.floor(p) + .5 if snap else p
    return shapely.affinity.affine_transform(shape, [c, -d, d, c, p[0] * c - p[1] * d, p[0] * d + p[1] * c])


def covers(course, half, paved, junctions, crossings, green):
    """맨홀과 덮개. (보도 위의 것, 노면의 것)"""
    rng, walk, road = np.random.default_rng(77), {MANHOLE: [], LID: []}, {MANHOLE: [], GRATE: []}
    zebra = shapely.union_all([LineString(c).buffer(w / 2 + .5, cap_style='flat') for c, w in crossings])
    round_, square = Point(0, 0).buffer(.33, 6), shapely.box(-.42, -.42, .42, .42)
    firm = paved.buffer(-.1).difference(shapely.union_all([zebra, green.buffer(.6)]))
    for s in np.arange(9, course.length, 13.0):
        for side in (-1, 1):
            kind = MANHOLE if rng.random() < .45 else LID
            shape = framed(course, s + rng.uniform(-4, 4), side * (float(half(s)) + rng.choice([1.9, 4.2, 5.4, 7.0])), round_ if kind == MANHOLE else square)
            if firm.contains(shape):
                walk[kind].append(shape)
    for s in np.arange(20, course.length, 31.0):            # 차로의 하수 맨홀
        shape = framed(course, s, float(half(s)) * rng.uniform(-.8, .8), round_)
        if not zebra.intersects(shape):
            road[MANHOLE].append(shape)
    for s in np.arange(12, course.length, 24.0):            # 연석 밑의 빗물받이
        for side in (-1, 1):
            if not junctions.intersects(Point(ribbon_point(course, s, side * float(half(s))))):
                road[GRATE].append(framed(course, s, side * (float(half(s)) - .24), shapely.box(-.5, -.2, .5, .2), False))
    return walk, road


def ribbon_point(course, s, offset):
    s %= course.length
    k = np.append(course.s, course.length)
    at = lambda v: np.interp(s, k, np.append(v, v[0]))
    return np.array([at(course.p[:, 0]) + at(course.side[:, 0]) * offset, at(course.p[:, 1]) + at(course.side[:, 1]) * offset])
