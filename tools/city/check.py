"""public/data의 도시 결과를 원본(3D Tiles, DEM5A, OSM)과 비교해 검사한다. 하나라도 어긋나면 종료 코드 1."""
import json
import subprocess
import sys

import numpy as np
import shapely
from shapely import LinearRing, LineString, Polygon, STRtree

from common import CACHE, PUBLIC, ROOT, TILES, WORK, Dem, geodetic_to_ecef
from extract import decode
from roads import road_areas

failed = 0


def check(name, ok, detail):
    global failed
    failed += not ok
    print(f"{'통과' if ok else '실패'}  {name}: {detail}")


def published():
    subprocess.run(['node', str(ROOT / 'tools/city/unpack.mjs')], check=True)
    folder = WORK / 'published'
    out = {}
    for e in json.loads((folder / 'index.json').read_text()):
        raw = (folder / f"{e['id']}.bin").read_bytes()
        n = e['triangles']
        out.setdefault(e['name'], []).append((e['tile'], np.frombuffer(raw, np.float64, n * 9).reshape(n, 3, 3),
                                              np.frombuffer(raw, np.int32, n, n * 72)))
    return out


def plane_height(tri, xz):
    """각 삼각형 평면의 xz에서의 y."""
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]
    n = np.cross(b - a, c - a)
    return a[:, 1] - ((xz - a[:, [0, 2]]) * n[:, [0, 2]]).sum(1) / n[:, 1]


def main():
    course = json.loads((PUBLIC / 'course.json').read_text())
    projection = json.loads((PUBLIC / 'projection.json').read_text())
    city = json.loads((PUBLIC / 'city.json').read_text())
    to_lon = lambda x: projection['originLon'] + x / projection['metersPerLon']
    to_lat = lambda z: projection['originLat'] - z / projection['metersPerLat']
    from_lonlat = lambda lon, lat: np.stack([(np.asarray(lon) - projection['originLon']) * projection['metersPerLon'],
                                             -(np.asarray(lat) - projection['originLat']) * projection['metersPerLat']], -1)

    # ── 코스 형식 ─────────────────────────────────────────────
    c = course['centerline']
    p = np.array([(q['x'], q['z']) for q in c])
    y, s = np.array([q['y'] for q in c]), np.array([q['s'] for q in c])
    wl, wr = np.array([q['widthLeft'] for q in c]), np.array([q['widthRight'] for q in c])
    chord = np.linalg.norm(np.roll(p, -1, 0) - p, axis=1)
    gap = np.append(np.diff(s), course['length'] - s[-1])
    check('s 순증가와 길이', s[0] == 0 and (gap > 0).all() and np.abs(gap - chord).max() < 0.01 and 3000 <= course['length'] <= 4500,
          f"길이 {course['length']}m, 점 {len(p)}개, s와 실제 거리의 차이 최대 {np.abs(gap - chord).max():.4f}m")
    check('폭 10m 이상', (wl + wr).min() >= 10, f'{(wl + wr).min():.2f}~{(wl + wr).max():.2f}m')
    grade = (np.roll(y, -1) - y) / gap
    step = np.abs(grade - np.roll(grade, 1))
    check('경사 연속', np.abs(grade).max() < 0.1 and step.max() < 0.01,
          f'최대 경사 {100 * np.abs(grade).max():.2f}%, 이웃 구간의 경사 변화 최대 {100 * step.max():.2f}%p, 고저차 {np.ptp(y):.2f}m')
    sides = {k: np.array([(q['x'], q['z']) for q in course['boundary'][k]]) for k in ('left', 'right')}
    rings = {k: LinearRing(v) for k, v in sides.items()}
    check('경계 자기 교차 없음', all(r.is_simple for r in rings.values()) and LinearRing(p).is_simple and not rings['left'].intersects(rings['right']),
          '중심선, 좌우 경계가 각각 단순 폐곡선이고 서로 만나지 않음')
    closing = {k: np.linalg.norm(v[0] - v[-1]) for k, v in sides.items()}
    check('경계 닫힘', max(closing.values()) < 5 and all((np.diff([q['s'] for q in course['boundary'][k]]) >= 0).all() for k in sides),
          f"끝점과 첫 점의 간격 {closing['left']:.2f}/{closing['right']:.2f}m, s 감소 없음")
    d = (np.roll(p, -1, 0) - np.roll(p, 1, 0)) / np.linalg.norm(np.roll(p, -1, 0) - np.roll(p, 1, 0), axis=1)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], -1)
    near = lambda k: sides[k][STRtree(shapely.points(sides[k])).nearest(shapely.points(p))]
    left, right = ((near(k) - p) * n for k in ('left', 'right'))
    check('좌우 방향', (left.sum(1) < 0).all() and (right.sum(1) > 0).all(), '모든 지점에서 left는 왼쪽, right는 오른쪽')
    reach = {k: shapely.distance(rings[k], shapely.points(p)) for k in rings}
    plain = np.isclose(wl, wr)
    on_ring = max(shapely.distance(rings[k], shapely.points(p + n * (sign * w)[:, None])).max() for k, sign, w in (('left', -1, wl), ('right', 1, wr)))
    gap = max(np.abs(reach['left'] - wl)[plain].max(), np.abs(reach['right'] - wr).max(), on_ring)
    check('경계와 폭 일치', gap < 0.3, f'차이 최대 {gap:.3f}m, 왼쪽을 넓힌 곳은 스크램블 {(~plain).sum()}점')
    a, b, e = np.roll(p, 1, 0), p, np.roll(p, -1, 0)
    u, v = b - a, e - b
    bend = 2 * (u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]) / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1) * np.linalg.norm(e - a, axis=1))
    radius = 1 / np.maximum(np.abs(bend), 1e-9)
    ratio = radius / np.where(bend > 0, wr, wl)
    k = int(np.argmin(ratio))
    m = np.abs((s - 620 + course['length'] / 2) % course['length'] - course['length'] / 2) < 40
    check('곡률 반지름 > 안쪽 폭', ratio.min() > 1.2,
          f's={s[k]:.0f}에서 반지름 {radius[k]:.1f}m / 안쪽 폭 {np.where(bend > 0, wr, wl)[k]:.1f}m, 스크램블 우회전은 {radius[m].min():.1f}m / {wr[m][np.argmin(radius[m])]:.1f}m')
    marks = [q['s'] for q in course['checkpoints']]
    grid = np.array([(q['position']['x'], q['position']['z']) for q in course['startGrid']])
    nearest = STRtree(shapely.points(p)).nearest(shapely.points(grid))
    behind = course['length'] - s[nearest]
    straight = np.abs(np.degrees(bend[behind_mask(s, course['length'], behind.max() + 10)] * gap.mean())).sum()
    corridor = Polygon(sides['left']).symmetric_difference(Polygon(sides['right'])).buffer(0)
    check('체크포인트와 출발 그리드', marks[0] == 0 and (np.diff(marks) > 0).all() and len(grid) >= 6 and (np.diff(behind) > 0).all()
          and behind.min() > 3 and behind.max() < 100 and shapely.contains(corridor.buffer(-2.5), shapely.points(grid)).all() and straight < 5,
          f'체크포인트 {len(marks)}개, 그리드 {len(grid)}자리(출발선 뒤 {behind.min():.0f}~{behind.max():.0f}m, 구간의 방향 변화 {straight:.1f}°, 폭 {(wl + wr)[nearest].min():.1f}m)')

    # ── OSM ──────────────────────────────────────────────────
    names = {'宮益坂', '旧大山街道', '神宮通り', '明治通り', '表参道', '青山通り', '青山通り(金王坂)'}
    roads, wide = [], []
    for e in json.loads((CACHE / 'osm.json').read_text())['elements']:
        tags = e.get('tags', {})
        if e['type'] == 'way' and tags.get('name') in names and 'highway' in tags:
            line = LineString(from_lonlat([q['lon'] for q in e['geometry']], [q['lat'] for q in e['geometry']]))
            roads.append(line)
            wide.append(line.buffer(int(tags.get('lanes', 4)) * 3.25 / 2 + 0.5))
    lanes = shapely.union_all(wide)
    # 상하행이 따로 그려진 도로는 두 way 사이(중앙분리대, 8m 이하)도 도로다.
    whole = lanes.buffer(4).buffer(-4)
    strict, inside = (shapely.contains(area, shapely.points(p)).mean() for area in (lanes, whole))
    check('OSM 도로 폭 안의 중심선', inside >= 0.95,
          f'{100 * inside:.1f}% (차로 수 × 3.25m + 갓길 0.5m, 차로 수가 없는 way는 4차로, 상하행 사이 포함. 사이를 빼면 {100 * strict:.1f}%)')
    site = shapely.union_all([a for _, _, a in road_areas('lod1')], grid_size=0.01).buffer(0.1)
    on_site = shapely.contains(site, shapely.points(p)).mean()
    check('PLATEAU 도로 부지 안의 중심선', on_site >= 0.95, f'{100 * on_site:.1f}%')

    # ── 메시 ─────────────────────────────────────────────────
    meshes = published()
    join = lambda *kinds: np.concatenate([t for kind in kinds for _, t, _ in meshes.get(kind, [])])
    quads = np.stack([sides['left'], np.roll(sides['left'], -1, 0), np.roll(sides['right'], -1, 0), sides['right']], 1)
    strip = shapely.union_all(shapely.polygons(quads))
    segments = STRtree(shapely.linestrings(np.stack([p, np.roll(p, -1, 0)], 1)))

    def road_height(xz):
        i = segments.nearest(shapely.points(xz))
        q, w = p[i], np.roll(p, -1, 0)[i] - p[i]
        t = np.clip(((xz - q) * w).sum(1) / (w * w).sum(1), 0, 1)
        return y[i] + (np.roll(y, -1)[i] - y[i]) * t

    road = join('road')
    middle = road.mean(1)
    error = np.abs(middle[:, 1] - road_height(middle[:, [0, 2]]))
    covered = shapely.area(shapely.polygons(road[:, :, [0, 2]])).sum() / strip.area
    check('노면 메시와 중심선 고도', error.max() < 0.05 and abs(covered - 1) < 0.01, f'차이 최대 {100 * error.max():.1f}cm, 노면 넓이/코스 넓이 {covered:.4f}')
    inner = strip.buffer(-0.1)
    shapely.prepare(inner)
    shapely.prepare(strip)
    for kind in ('building_wall', 'building_roof', 'bridge', 'furniture', 'far_wall', 'far_roof', 'sidewalk', 'curb', 'barrier', 'ground', 'carriageway', 'far_ground'):
        t = join(kind)
        # 수직면은 평면에 비추면 선이 되므로 세 변의 선으로 겹침을 본다.
        flat = shapely.linestrings(t[:, [0, 1, 2, 0]][:, :, [0, 2]])
        solid = shapely.polygons(t[:, :, [0, 2]])
        hit = shapely.intersects(inner, flat) | shapely.intersects(inner, solid)
        t = t[hit]
        clearance = []
        for triangle in t:
            # 변을 따라 촘촘히 재고, 눕혀진 면은 노면과 겹치는 윤곽에서도 잰다.
            w = np.linspace(0, 1, 60)[:, None, None]
            q = (triangle * (1 - w) + np.roll(triangle, -1, 0) * w).reshape(-1, 3)
            q = q[shapely.contains_xy(strip, q[:, 0], q[:, 2])]
            gaps = [q[:, 1] - road_height(q[:, [0, 2]])] if len(q) else []
            normal = np.cross(triangle[1] - triangle[0], triangle[2] - triangle[0])
            if abs(normal[1]) > 0.05 * np.linalg.norm(normal):
                corner = shapely.get_coordinates(shapely.intersection(Polygon(triangle[:, [0, 2]]), strip))
                if len(corner):
                    gaps.append(plane_height(np.repeat(triangle[None], len(corner), 0), corner) - road_height(corner))
            if gaps:
                clearance.append(np.concatenate(gaps).min())
        clearance = np.array(clearance)
        if kind == 'far_ground':
            check('노면 침범: far_ground', len(clearance) == 0, f'{len(clearance)}개')
            continue
        bad = clearance < 5
        check(f'노면 침범: {kind}', not bad.any(), f'노면 위 5m 안의 삼각형 {bad.sum()}개' + (f', 위를 지나는 것의 최소 높이 {clearance.min():.2f}m' if len(clearance) else ''))

    # ── 원본 타일과 비교 ─────────────────────────────────────────
    listing = json.loads((PUBLIC / 'buildings.json').read_text())['tiles']
    far_listing = json.loads((PUBLIC / 'buildings_far.json').read_text())
    manifest = json.loads((CACHE / 'manifest.json').read_text())
    originals = {}
    for entry in manifest.values():
        if entry['kind'] == 'bldg':
            for name in entry['files']:
                points, tri, feature, records = decode(TILES / name)
                owner = feature[tri[:, 0]]
                order = np.argsort(owner, kind='stable')
                cuts = np.searchsorted(owner[order], np.arange(len(records) + 1))
                for i, r in enumerate(records):
                    originals.setdefault(r['gml:id'], points[tri[order[cuts[i]:cuts[i + 1]]]])
    ids = [row[0] for rows in listing.values() for row in rows]
    extra = [i for i in ids if i.startswith('osm_way_')]
    unknown = [i for i in ids if i not in originals and i not in extra]
    far_ids = {i for rows in far_listing.values() for i in rows}
    check('gml_id 원본 대조', not unknown and len(set(ids)) == len(ids) and not far_ids & set(ids),
          f'상세 {len(ids)}동 중 원본에 없는 것 {len(unknown)}, 중복 {len(ids) - len(set(ids))}, 원경과 겹침 {len(far_ids & set(ids))}, OSM으로 보충한 건물 {extra}')

    pieces = {}
    for kind in ('building_wall', 'building_roof'):
        for tile, t, owner in meshes[kind]:
            for i in np.unique(owner):
                pieces.setdefault(listing[tile][i][0], []).append(t[owner == i])
    check('모든 상세 건물에 메시가 있음', set(pieces) == set(ids), f'{len(pieces)}/{len(ids)}')
    rng = np.random.default_rng(20261224)
    sample = rng.choice(sorted(set(ids) - set(extra)), 200, replace=False)
    worst, dropped = 0, 0
    for g in sample:
        q = np.concatenate(pieces[g]).reshape(-1, 3)
        # 결과 좌표를 위경도와 타원체고로 되돌려 원본 ECEF 정점과 비교한다.
        h = q[:, 1] + projection['originElevation'] + projection['geoidHeight']
        world = geodetic_to_ecef(to_lon(q[:, 0]), to_lat(q[:, 2]), h)
        source = originals[g].reshape(-1, 3)
        gap_ = np.linalg.norm(world[:, None] - source[None], axis=2).min(1)
        upper = q[:, 1] > q[:, 1].min() + 0.06     # 바닥 정점은 지면까지 내렸을 수 있다
        worst = max(worst, gap_[upper].max())
    check('건물 위치 원본 대조', worst < 0.05, f'표본 {len(sample)}동의 정점과 원본 정점의 거리 최대 {100 * worst:.1f}cm')

    dem = Dem()
    differences = []
    for g in sorted(set(ids) - set(extra)):
        q = np.concatenate(pieces[g]).reshape(-1, 3)
        source = originals[g].reshape(-1, 3)
        # 원본 바닥: 지구 중심에서 가장 가까운 높이가 아니라 결과의 지붕과 짝지어 구한 변환 전 바닥 높이
        r = np.linalg.norm(source, axis=1)
        top = q[:, 1].max()
        base = top - (r.max() - r.min())
        edge = np.unique(q[q[:, 1] < q[:, 1].min() + 0.06][:, [0, 2]], axis=0)
        ground = dem.elevation(edge[:, 0], edge[:, 1]) - projection['originElevation']
        if not np.isnan(ground).all():
            differences.append((g, base - np.nanmin(ground)))
    values = np.array([v for _, v in differences])
    chosen = rng.choice(len(values), 20, replace=False)
    check('표본 20동 바닥과 DEM', np.abs(values[chosen]).max() < 1.5,
          f'차이 최대 {np.abs(values[chosen]).max():.2f}m, 중앙값 {np.median(values[chosen]):.2f}m (전체 {len(values)}동 중 1.5m 이내 {100 * (np.abs(values) < 1.5).mean():.1f}%)')

    surface = join('ground', 'sidewalk', 'carriageway', 'curb')
    surface = surface[np.abs(np.cross(surface[:, 1] - surface[:, 0], surface[:, 2] - surface[:, 0])[:, 1]) > 1e-3]
    tree = STRtree(shapely.polygons(surface[:, :, [0, 2]]))
    floating = []
    for g in ids:
        q = np.concatenate(pieces[g]).reshape(-1, 3)
        foot = np.unique(q[q[:, 1] < q[:, 1].min() + 0.06], axis=0)
        i, j = tree.query(shapely.points(foot[:, [0, 2]]), 'intersects')
        if len(i):
            floating.append((foot[i, 1] - plane_height(surface[j], foot[i][:, [0, 2]])).max())
    check('뜬 건물 없음', max(floating) < 0.05, f'{len(floating)}동, 바닥이 지면 메시보다 높은 정도 최대 {max(floating):.2f}m')

    for mark in city['landmarks']:
        rows = [listing[t][f][0] for t, f in zip(mark['tiles'], mark['features'])]
        check(f"랜드마크 {mark['nameKo']}", rows == mark['gmlIds'] and bool(rows), f"{mark['gmlIds'][0]}, ({mark['x']}, {mark['z']})")

    files = [f for f in PUBLIC.rglob('*') if f.is_file() and f.name != 'buildings_far.json']
    size = sum(f.stat().st_size for f in files)
    vehicles = sum(f.stat().st_size for f in (ROOT / 'public/models').glob('*.glb'))
    check('용량', size < 60e6, f'public/data {size / 1e6:.1f}MB({len(files)}개), 차량 {vehicles / 1e6:.1f}MB를 더하면 {(size + vehicles) / 1e6:.1f}MB')
    missing = [t['file'] for t in city['tiles'] if not (PUBLIC / 'city' / t['file']).exists()]
    check('타일 파일', not missing, f"{len(city['tiles'])}개")
    print('모두 통과' if not failed else f'{failed}개 실패')
    sys.exit(bool(failed))


def behind_mask(s, length, distance):
    return s > length - distance


if __name__ == '__main__':
    main()
