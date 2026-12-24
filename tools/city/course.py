"""OSM 중심선, PLATEAU 도로 면, DEM5A로 코스를 만들어 public/data/course.json에 쓴다."""
import json

import numpy as np
import shapely
from scipy.ndimage import gaussian_filter1d, median_filter
from shapely import LineString, Point, Polygon

from common import CACHE, ORIGIN_LAT, ORIGIN_LON, M_PER_LAT, M_PER_LON, PUBLIC, WORK, Dem, geoid_height, lonlat_to_xz
from roads import road_areas, triangles_union

STEP = 2.0
# 위를 지나는 구조물 아래에 확보할 높이(m).
CLEARANCE = 5.1
# 진행 방향 순서의 도로. waypoints는 상하행 way 가운데 어느 쪽을 따라갈지 정하는 대략의 경유점이다.
# width: 차도 폭(m). None이면 도로 LOD3의 차도 윤곽에서 잰다. LOD3가 없는 구간은 부지(LOD1) 가운데에 두고,
# 폭은 OSM 차로 수 × 3.25m에 갓길을 더해 정한다(明治通り 2+2차로, 表参道 3+3차로, 青山通り는 LOD2 실측 약 27m에서 보도교 계단을 피할 만큼 줄임).
# radius: 다음 도로로 이어지는 모퉁이의 중심선 반지름(m).
STREETS = [
    dict(name='青山通り', nameKo='아오야마도리', osm=['青山通り'], width=25.6, radius=48,
         waypoints=[(1070, -608), (900, -405), (803, -320), (688, -232), (609, -158), (505, -78)]),
    dict(name='宮益坂', nameKo='미야마스자카', osm=['宮益坂'], width=None, radius=60,
         waypoints=[(455, -68), (357, -46), (300, -34), (226, -19), (180, -10)]),
    dict(name='旧大山街道', nameKo='구 오야마 가도', osm=['旧大山街道'], width=None, radius=17,
         waypoints=[(150, -4), (130, -2), (78, 3), (20, 2)]),
    dict(name='神宮通り', nameKo='진구도리', osm=['神宮通り'], width=None, radius=24,
         waypoints=[(8, -26), (14, -60), (22, -93), (23, -182), (23, -310), (24, -345), (31, -385), (61, -427), (130, -448)]),
    dict(name='明治通り', nameKo='메이지도리', osm=['明治通り'], width=15.5, radius=22,
         waypoints=[(148, -470), (158, -525), (180, -575), (300, -770), (430, -990)]),
    dict(name='表参道', nameKo='오모테산도', osm=['表参道'], width=20.0, radius=24,
         waypoints=[(445, -990), (902, -734), (1070, -638)]),
]
# 출발선: 青山通り의 곧고 넓은 구간. 여기서 약 600m를 달리면 스크램블 교차로다.
START = (606, -156)


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def right_of(d):
    return np.stack([-d[..., 1], d[..., 0]], -1)


def sample(line, distances):
    return np.array([line.interpolate(d).coords[0] for d in distances])


def reach(area, p, n):
    """p에서 n 방향으로 area 안에 머무는 거리(최대 45m)."""
    for part in shapely.get_parts(LineString([p, p + n * 45]).intersection(area)):
        if part.distance(Point(p)) < 0.05:
            return part.length
    return 0.0


def osm_ways():
    ways = {}
    for e in json.loads((CACHE / 'osm.json').read_text())['elements']:
        tags = e.get('tags', {})
        if e['type'] == 'way' and tags.get('highway') in ('trunk', 'primary', 'secondary', 'tertiary') and 'name' in tags:
            x, z = lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']])
            ways.setdefault(tags['name'], []).append(LineString(np.stack([x, z], -1)))
    return ways


def osm_center(street, ways):
    """경유점을 따라가며 좌우 30m 안의 같은 이름 way(상하행)의 가운데를 잇는다."""
    guide = LineString(street['waypoints'])
    lines = [w for name in street['osm'] for w in ways[name]]
    out = []
    for d in np.arange(0, guide.length, 4.0):
        p, q = sample(guide, [d, d + 0.5])
        n = right_of(unit(q - p))
        cut = LineString([p - n * 30, p + n * 30])
        hits = [np.dot(np.array(c.coords[0]) - p, n) for w in lines for c in shapely.get_parts(w.intersection(cut))
                if c.geom_type == 'Point']
        if hits:
            out.append(p + n * (min(hits) + max(hits)) / 2)
    return smooth(np.array(out), 3)


def smooth(points, sigma):
    """양 끝의 방향을 지키며 부드럽게 한다."""
    t = np.arange(len(points))
    fit = np.stack([np.polyval(np.polyfit(t, points[:, k], 1), t) for k in (0, 1)], -1)
    return fit + gaussian_filter1d(points - fit, sigma, axis=0, mode='nearest')


# 스크램블 교차로에서 달릴 수 있는 바깥쪽 범위. 도겐자카·센터가이·역 앞 길의 입구를 바깥 횡단보도 뒤에서 막는다.
OPEN = Polygon([(16, 8), (7, 11), (4.5, 14), (3, 25), (-29, 18), (-39, 16.5), (-39, -13.5), (-31, -14.3), (-14, -15.3), (-5, -17.5), (-2, -26), (8, -24), (20, 0)])


def recenter(points, area):
    """점들을 area의 좌우 가운데로 옮기고 전체 폭을 돌려준다. 옆길 입구처럼 폭이 튀는 곳은 앞뒤에서 보간한다."""
    d = unit(np.gradient(points, axis=0))
    n = right_of(d)
    left = np.array([reach(area, p, -v) for p, v in zip(points, n)])
    right = np.array([reach(area, p, v) for p, v in zip(points, n)])
    width = left + right
    good = (left > 0) & (right > 0) & (np.abs(width - np.median(width)) < 0.12 * np.median(width))
    assert good.sum() > 5
    i = np.arange(len(points))
    shift = np.interp(i, i[good], ((right - left) / 2)[good])
    shift = gaussian_filter1d(median_filter(shift, 9, mode='nearest'), 3, mode='nearest')
    width = np.interp(i, i[good], width[good])
    width = gaussian_filter1d(median_filter(width, 9, mode='nearest'), 3, mode='nearest')
    return points + n * shift[:, None], width


def fillet(a, b, radius):
    """폴리라인 a의 끝과 b의 시작을 반지름 radius의 호로 잇는다. 잘린 a, 호, 잘린 b를 돌려준다."""
    # 모퉁이 가까이의 방향은 끝에서 약 24m 구간으로 정한다.
    pa, da = a[-1], unit(a[-1] - a[-7])
    pb, db = b[0], unit(b[6] - b[0])
    t = np.linalg.solve(np.stack([da, -db], -1), pb - pa)
    corner = pa + da * t[0]
    turn = np.arctan2(da[0] * db[1] - da[1] * db[0], da @ db)
    cut = radius * np.tan(abs(turn) / 2)
    start, end = corner - da * cut, corner + db * cut
    center = start + right_of(da) * radius * np.sign(turn)
    count = max(3, int(abs(turn) * radius / STEP))
    angles = np.linspace(0, turn, count)
    r = start - center
    arc = center + np.stack([r[0] * np.cos(angles) - r[1] * np.sin(angles),
                             r[0] * np.sin(angles) + r[1] * np.cos(angles)], -1)
    return a[(a - start) @ da < -1], arc, b[(b - end) @ db > 1]


def closed_resample(points, values, step):
    ring = np.vstack([points, points[:1]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(ring, axis=0), axis=1))])
    count = round(s[-1] / step)
    t = np.arange(count) * s[-1] / count
    out = np.stack([np.interp(t, s, ring[:, k]) for k in (0, 1)], -1)
    return out, [np.interp(t, s, np.append(v, v[0])) for v in values], s[-1]


def curvature(points):
    """각 점의 부호 있는 곡률(양수 = 오른쪽으로 굽음)."""
    a, b, c = np.roll(points, 1, 0), points, np.roll(points, -1, 0)
    u, v = b - a, c - b
    cross = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
    return 2 * cross / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1) * np.linalg.norm(c - a, axis=1))


def overhead(points, half, ground):
    """중심선 각 점에서 차도 위를 지나는 교량의 가장 낮은 표고(없으면 inf).

    渋谷川 암거의 다리처럼 도로 밑에 묻힌 것은 뺀다.
    """
    data = np.load(WORK / 'brid.npz')
    corners = data['p'][data['tri']].astype(float)
    corners = corners[shapely.intersects(LineString(points).buffer(60), shapely.points(corners[:, 0, [0, 2]]))]
    k = np.arange(41) / 40
    u, v = (g[g_sum <= 1 + 1e-9] for g_sum in [np.add.outer(k, k)] for g in np.meshgrid(k, k, indexing='ij'))
    weights = np.stack([1 - u - v, u, v], -1)
    probes = np.einsum('kj,tjc->tkc', weights, corners).reshape(-1, 3)
    nearest = shapely.STRtree(shapely.points(points)).nearest(shapely.points(probes[:, [0, 2]]))
    inside = np.linalg.norm(probes[:, [0, 2]] - points[nearest], axis=1) < half[nearest]
    inside &= probes[:, 1] > ground[nearest] + 2
    out = np.full(len(points), np.inf)
    np.minimum.at(out, nearest[inside], probes[inside, 1])
    return out


def main():
    ways = osm_ways()
    carriageway = triangles_union('tran', lambda r: r['tran:function'] != '歩道部').buffer(0.05)
    ground = [a for _, p, a in road_areas('lod1') if p.get('tran_function') != '都市高速道路']
    site = shapely.union_all(ground, grid_size=0.01).buffer(0.05)

    lines, widths = [], []
    for street in STREETS:
        points = osm_center(street, ways)
        area = carriageway if street['width'] is None else site
        points, width = recenter(points, area)
        points, width = recenter(smooth(points, 3), area)
        if street['width'] is not None:
            assert (width - street['width'] > 4).all(), street['name']
            width = np.full(len(width), street['width'])
        lines.append(smooth(points, 3))
        widths.append(width)

    # 모퉁이를 호로 잇는다. 각 도로는 앞뒤 모퉁이에서 한 번씩 잘린다.
    arcs = [None] * len(lines)
    whole = [line.copy() for line in lines]
    for i, street in enumerate(STREETS):
        j = (i + 1) % len(lines)
        a, arcs[i], b = fillet(lines[i], lines[j], street['radius'])
        lines[i], lines[j] = a, b
    points, half, names = [], [], []
    for i in range(len(lines)):
        kept = np.array([np.where((whole[i] == p).all(1))[0][0] for p in lines[i]])
        w = widths[i][kept] / 2
        following = widths[(i + 1) % len(lines)][0] / 2
        points += [lines[i], arcs[i]]
        half += [w, np.linspace(w[-1], following, len(arcs[i]))]
        names += [np.full(len(w), i), np.where(np.arange(len(arcs[i])) < len(arcs[i]) / 2, i, (i + 1) % len(lines))]
    points, half, names = np.vstack(points), np.concatenate(half), np.concatenate(names)

    # 출발선을 첫 점으로 돌리고 고르게 다시 나눈다.
    first = np.argmin(np.linalg.norm(points - START, axis=1))
    points, half, names = (np.roll(v, -first, 0) for v in (points, half, names))
    rough = points
    fine, (half,), _ = closed_resample(points, [half], 0.5)
    fine = gaussian_filter1d(fine, 3.0 / 0.5, axis=0, mode='wrap')
    half = gaussian_filter1d(half, 14.0 / 0.5, mode='wrap')
    points, (half,), length = closed_resample(fine, [half], STEP)
    count = len(points)
    s = np.arange(count) * STEP
    # 다시 나눈 점 사이의 실제 길이로 s를 정한다.
    chord = np.linalg.norm(np.roll(points, -1, 0) - points, axis=1)
    s, length = np.concatenate([[0], np.cumsum(chord)[:-1]]), chord.sum()

    # 고도: 중심선과 좌우의 DEM 중앙값을 부드럽게 하고, 위를 지나는 구조물 아래로 CLEARANCE를 확보한다.
    dem = Dem()
    d = unit(np.roll(points, -1, 0) - np.roll(points, 1, 0))
    n = right_of(d)
    across = np.stack([dem.elevation(*(points + n * (half * k)[:, None]).T) for k in (-0.6, -0.3, 0, 0.3, 0.6)])
    raw = np.nanmedian(across, 0)
    assert not np.isnan(raw).any()
    height = gaussian_filter1d(median_filter(raw, 15, mode='wrap'), 14 / STEP, mode='wrap')
    limit = overhead(points, half, height) - CLEARANCE
    for _ in range(40):
        excess = height - limit
        if excess.max() <= 0:
            break
        i = int(np.argmax(excess))
        away = np.minimum(np.abs(np.arange(count) - i), count - np.abs(np.arange(count) - i)) * STEP
        height = height - (excess[i] + 0.02) * np.exp(-(away / 35.0) ** 2)
    assert (height <= limit).all()

    scramble = np.argmin(np.linalg.norm(points, axis=1))
    base = float(np.median(across[:, scramble]))
    y = height - base

    # 왼쪽은 교차로에서만 넓어진다. 중심선에서 왼쪽으로 쏜 선이 열린 범위를 벗어나는 곳까지다.
    left = half.copy()
    for i in np.where(shapely.contains_xy(OPEN, points[:, 0], points[:, 1]))[0]:
        ray = shapely.get_parts(LineString([points[i], points[i] - n[i] * 90]).intersection(OPEN))
        left[i] = max(half[i], max(r.length for r in ray if r.distance(shapely.Point(points[i])) < .01))

    offset = lambda sign: points + n * (half if sign > 0 else -left)[:, None]
    r3 = lambda v: round(float(v), 3)
    vec = lambda p, h: {'x': r3(p[0]), 'y': r3(h), 'z': r3(p[1])}

    def at(distance):
        w = distance % length
        ring = lambda v: np.append(v, v[0])
        ss = np.append(s, length)
        return np.array([np.interp(w, ss, ring(points[:, 0])), np.interp(w, ss, ring(points[:, 1]))]), np.interp(w, ss, ring(y))

    grid = []
    for slot in range(8):
        back = 8.0 + 8.0 * slot
        p, h = at(-back)
        ahead, _ = at(-back + 1)
        t = unit(ahead - p)
        side = 4.0 if slot % 2 else -4.0
        grid.append({'position': vec(p + right_of(t) * side, h), 'yaw': r3(np.arctan2(-t[0], -t[1]))})
    street_of = names[shapely.STRtree(shapely.points(rough)).nearest(shapely.points(points))]
    sections = [{'s': r3(s[i]), 'name': STREETS[k]['name'], 'nameKo': STREETS[k]['nameKo']}
                for i, k in enumerate(street_of) if i == 0 or street_of[i - 1] != k]
    gates = 16
    course = {
        'version': 1,
        'length': r3(length),
        'centerline': [{**vec(p, h), 's': r3(q), 'widthLeft': r3(a), 'widthRight': r3(w)}
                       for p, h, q, a, w in zip(points, y, s, left, half)],
        'boundary': {side: [{**vec(p, h), 's': r3(q)} for p, h, q in zip(offset(sign), y, s)]
                     for side, sign in (('left', -1), ('right', 1))},
        'checkpoints': [{'s': r3(length * k / gates)} for k in range(gates)],
        'startGrid': grid,
        'streets': sections,
    }
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / 'course.json').write_text(json.dumps(course, ensure_ascii=False, separators=(',', ':')))
    (PUBLIC / 'projection.json').write_text(json.dumps({
        'originLon': ORIGIN_LON, 'originLat': ORIGIN_LAT, 'metersPerLon': M_PER_LON, 'metersPerLat': M_PER_LAT,
        'geoidHeight': geoid_height(), 'originElevation': round(base, 3),
        'note': 'x = (경도 - originLon) * metersPerLon, z = -(위도 - originLat) * metersPerLat, '
                'y = 타원체고 - geoidHeight - originElevation = 표고 - originElevation',
    }, ensure_ascii=False, indent=1))

    bend = curvature(points)
    grade = np.gradient(np.append(y, y[0]))[:-1] / STEP
    print(f'스크램블 왼쪽 폭 최대 {left.max():.1f}m')
    print(f'길이 {length:.1f}m, 폭 {2 * half.min():.1f}~{2 * half.max():.1f}m, 고저차 {np.ptp(y):.1f}m, '
          f'최대 경사 {100 * np.abs(grade).max():.1f}%, 최소 반지름 {1 / np.abs(bend).max():.1f}m, '
          f'최소 (반지름/안쪽 폭) {(1 / np.maximum(np.abs(bend), 1e-9) / half).min():.2f}, '
          f'DEM과의 차이 최대 {np.abs(height - raw).max():.2f}m')
    np.savez(WORK / 'course_debug.npz', s=s, y=y, raw=raw - base, limit=limit - base, points=points, half=half)
    print([(q['name'], q['s']) for q in sections], '원점 표고', round(base, 2))


if __name__ == '__main__':
    main()
