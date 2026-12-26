"""OSM 도로와 GLO-30으로 닫힌 코스를 만들어 public/data/gwanghwamun/course.json에 쓴다. source.py 다음에 실행한다."""
import json

import numpy as np
from scipy.ndimage import gaussian_filter1d, median_filter
from shapely import LineString

import place  # noqa: F401
from common import CACHE, ORIGIN_LAT, ORIGIN_LON, M_PER_LAT, M_PER_LON, PUBLIC, WORK, Dem, lonlat_to_xz
from course import STEP, closed_resample, curvature, fillet, right_of, sample, smooth, unit

LANE = 3.2     # 서울 도심 간선도로의 차로 폭
GUTTER = 0.4   # 바깥 차로와 연석 사이
# 진행 방향 순서의 도로. waypoints는 대략의 경유점이고, 폭과 가운데는 OSM의 상하행 way와 차로 수로 정한다.
# lanes: OSM에 차로 수가 없거나 상하행이 합쳐 적힌 곳의 (가는 쪽, 오는 쪽) 차로 수. radius: 다음 도로로 이어지는 모퉁이의 중심선 반지름(m).
STREETS = [
    dict(name='Sejong-daero', nameKo='세종대로', osm=['세종대로'], lanes=(4, 4), radius=30, waypoints=[(15, 515), (15, 300), (14, 60), (13, 0), (14, -60), (21, -180), (15, -570)]),
    dict(name='Yulgok-ro', nameKo='율곡로', osm=['사직로', '율곡로'], lanes=(3, 3), radius=22, waypoints=[(48, -622), (72, -643), (110, -656), (200, -668), (270, -670), (400, -655), (500, -636)]),
    # 종각 사거리에서 이름만 바뀌고 거의 곧게 이어지므로 한 도로로 만들고 이름은 z로 나눈다.
    dict(name='Ujeongguk-ro', nameKo='우정국로', osm=['우정국로', '남대문로'], lanes=(3, 3), radius=22, then=(-40, 'Namdaemun-ro', '남대문로'),
         waypoints=[(521, -600), (528, -400), (535, -241), (530, -87), (522, 0), (511, 88), (507, 160), (503, 400)]),
    dict(name='Eulji-ro', nameKo='을지로', osm=['을지로'], lanes=(3, 3), radius=26, waypoints=[(475, 424), (300, 426), (196, 426)]),
    dict(name='Eulji-ro', nameKo='을지로', osm=['을지로'], lanes=(3, 3), radius=20, waypoints=[(166, 445), (138, 517)]),
    dict(name='Sogong-ro', nameKo='소공로', osm=['소공로'], lanes=(3, 3), radius=22, waypoints=[(104, 547), (38, 547)]),
]
# 출발선: 시청과 세종대로사거리 사이. 북쪽으로 약 200m를 달리면 사거리다.
START = (15, 230)


def osm_ways():
    ways = {}
    for e in json.loads((CACHE / 'osm.json').read_text())['elements']:
        tags = e.get('tags', {})
        if e['type'] == 'way' and tags.get('highway') in ('primary', 'secondary') and 'name' in tags:
            x, z = lonlat_to_xz([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']])
            ways.setdefault(tags['name'], []).append((LineString(np.stack([x, z], -1)), tags))
    return ways


def cross_section(street, ways):
    """경유점을 4m마다 가로로 잘라 (차도 가운데, 폭, 중앙선의 위치, 가는 쪽 차로 수, 오는 쪽 차로 수)를 구한다."""
    guide = LineString(street['waypoints'])
    rows = []
    for d in np.arange(0, guide.length, 4.0):
        p, q = sample(guide, [d, d + 0.5])
        t = unit(q - p)
        n = right_of(t)
        cut = LineString([p - n * 16, p + n * 16])
        ahead, back = [], []
        for line, tags in (w for name in street['osm'] for w in ways[name]):
            hit = line.intersection(cut)
            if hit.geom_type != 'Point':
                continue
            at = float(np.dot(np.array(hit.coords[0]) - p, n))
            near = line.project(hit)
            a, b = sample(line, [max(near - 1, 0), min(near + 1, line.length)])
            along = float(unit(b - a) @ t)
            if abs(along) < 0.8:
                continue
            count = int(tags.get('lanes', 0))
            if tags.get('oneway') == 'yes':
                (ahead if along > 0 else back).append((at, count))
            else:
                ahead.append((at + LANE * 1.5, 3))
                back.append((at - LANE * 1.5, 3))
        if not ahead or not back:
            continue
        (r, right), (l, left) = min(ahead), max(back)
        if max(right, left) > 6 or not right or not left:
            right, left = street['lanes']
        inner_r, inner_l = r - right * LANE / 2, l + left * LANE / 2
        middle = (inner_r + inner_l) / 2
        gap = max((inner_r - inner_l) / 2, 0)  # 겹치면 차로 수로 정한 폭을 가운데에 맞춘다
        low, high = middle - gap - left * LANE - GUTTER, middle + gap + right * LANE + GUTTER
        rows.append([*(p + n * (low + high) / 2), high - low, middle - (low + high) / 2, right, left])
    rows = np.array(rows)
    for k in (2, 3, 4, 5):
        rows[:, k] = median_filter(rows[:, k], 9, mode='nearest')
    return smooth(rows[:, :2], 3), rows[:, 2:]


def main():
    ways = osm_ways()
    lines, values = map(list, zip(*(cross_section(street, ways) for street in STREETS)))
    for street, line, v in zip(STREETS, lines, values):
        print(street['nameKo'], f'폭 {v[:, 0].min():.1f}~{v[:, 0].max():.1f}m, 차로 {v[:, 2].min():.0f}~{v[:, 2].max():.0f}+{v[:, 3].min():.0f}~{v[:, 3].max():.0f}, 중앙선 {v[:, 1].min():.1f}~{v[:, 1].max():.1f}')

    arcs, whole = [None] * len(lines), [line.copy() for line in lines]
    for i, street in enumerate(STREETS):
        j = (i + 1) % len(lines)
        lines[i], arcs[i], lines[j] = fillet(lines[i], lines[j], street['radius'])
    points, rows, names = [], [], []
    for i in range(len(lines)):
        j = (i + 1) % len(lines)
        kept = np.array([np.where((whole[i] == p).all(1))[0][0] for p in lines[i]])
        t = np.linspace(0, 1, len(arcs[i]))[:, None]
        points += [lines[i], arcs[i]]
        rows += [values[i][kept], values[i][kept][-1] * (1 - t) + values[j][0] * t]
        names += [np.full(len(kept), i), np.where(t[:, 0] < 0.5, i, j)]
    points, rows, names = np.vstack(points), np.vstack(rows), np.concatenate(names)
    first = np.argmin(np.linalg.norm(points - START, axis=1))
    points, rows, names = (np.roll(v, -first, 0) for v in (points, rows, names))
    rough = points
    fine, columns, _ = closed_resample(points, list(rows.T), 0.5)
    fine = gaussian_filter1d(fine, 3.0 / 0.5, axis=0, mode='wrap')
    columns = [gaussian_filter1d(c, 14.0 / 0.5, mode='wrap') for c in columns]
    points, (width, divide, right, left), _ = closed_resample(fine, columns, STEP)
    half = width / 2
    count = len(points)
    chord = np.linalg.norm(np.roll(points, -1, 0) - points, axis=1)
    s, length = np.concatenate([[0], np.cumsum(chord)[:-1]]), chord.sum()

    dem = Dem()
    raw = dem.elevation(points[:, 0], points[:, 1])
    height = gaussian_filter1d(raw, 90 / STEP, mode='wrap')
    base = float(height[np.argmin(np.linalg.norm(points, axis=1))])
    y = height - base
    n = right_of(unit(np.roll(points, -1, 0) - np.roll(points, 1, 0)))

    r3 = lambda v: round(float(v), 3)
    vec = lambda p, h: {'x': r3(p[0]), 'y': r3(h), 'z': r3(p[1])}
    ring = lambda v: np.append(v, v[0])
    at = lambda v, w: np.interp(w % length, np.append(s, length), ring(v))
    grid = []
    for slot in range(8):
        back = -8.0 - 8.0 * slot
        p, ahead = (np.array([at(points[:, 0], w), at(points[:, 1], w)]) for w in (back, back + 1))
        t = unit(ahead - p)
        grid.append({'position': vec(p + right_of(t) * (4.0 if slot % 2 else -4.0), at(y, back)), 'yaw': r3(np.arctan2(-t[0], -t[1]))})
    street_of = names[np.argmin(np.linalg.norm(points[:, None] - rough[None], axis=2), axis=1)]
    title = lambda street, z: street['then'][1:] if 'then' in street and z > street['then'][0] else (street['name'], street['nameKo'])
    label = [title(STREETS[k], z) for k, z in zip(street_of, points[:, 1])]
    sections = [{'s': r3(s[i]), 'name': label[i][0], 'nameKo': label[i][1]} for i in range(count) if i == 0 or label[i - 1] != label[i]]
    course = {
        'version': 1, 'length': r3(length),
        'centerline': [{**vec(p, h), 's': r3(q), 'widthLeft': r3(w), 'widthRight': r3(w)} for p, h, q, w in zip(points, y, s, half)],
        'boundary': {side: [{**vec(p, h), 's': r3(q)} for p, h, q in zip(points + n * (half * sign)[:, None], y, s)] for side, sign in (('left', -1), ('right', 1))},
        'checkpoints': [{'s': r3(length * k / 16)} for k in range(16)],
        'startGrid': grid, 'streets': sections,
    }
    PUBLIC.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    (PUBLIC / 'course.json').write_text(json.dumps(course, ensure_ascii=False, separators=(',', ':')))
    (PUBLIC / 'projection.json').write_text(json.dumps({
        'originLon': ORIGIN_LON, 'originLat': ORIGIN_LAT, 'metersPerLon': M_PER_LON, 'metersPerLat': M_PER_LAT, 'geoidHeight': 0, 'originElevation': round(base, 3),
        'note': 'x = (경도 - originLon) * metersPerLon, z = -(위도 - originLat) * metersPerLat, y = EGM2008 표고 - originElevation',
    }, ensure_ascii=False, indent=1))
    np.savez(WORK / 'lanes.npz', s=s, divide=divide, right=right, left=left)

    bend = curvature(points)
    grade = np.gradient(np.append(y, y[0]))[:-1] / STEP
    print(f'길이 {length:.0f}m, 폭 {width.min():.1f}~{width.max():.1f}m, 표고 {height.min():.1f}~{height.max():.1f}m, 최대 경사 {100 * np.abs(grade).max():.1f}%, '
          f'최소 반지름 {1 / np.abs(bend).max():.1f}m, 최소 (반지름/반폭) {(1 / np.maximum(np.abs(bend), 1e-9) / half).min():.2f}, '
          f'추정 맨땅과의 차이 최대 {np.abs(height - raw).max():.1f}m')
    print([(q['nameKo'], round(q['s'])) for q in sections])


if __name__ == '__main__':
    main()
