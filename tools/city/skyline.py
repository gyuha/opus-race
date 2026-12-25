"""코스에서 멀리 보이는 고층 건물(신주쿠, 아카사카, 롯폰기, 도라노몬)의 윤곽을 public/data/skyline.json에 쓴다. download.py 다음에 실행한다.

PLATEAU LOD1의 바닥 윤곽과 높이만 쓴다. 원경 타일(FAR_BOX)이 덮는 곳은 뺀다.
형식: 건물마다 [바닥 y, 꼭대기 y, x0, z0, x1, z1, …](m, 바깥에서 볼 때 벽의 앞이 보이는 순서).
"""
import json
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from urllib.parse import urlparse

import numpy as np
import shapely

from common import CACHE, FAR_BOX, PUBLIC, TILES, WORK, xz_to_lonlat
from download import fetch, leaves
from extract import load

BOXES = {'13104_bldg_lod1': (139.6840, 35.6820, 139.7110, 35.6980), '13113_bldg_lod1': (139.6840, 35.6820, 139.7110, 35.6980),
         '13103_bldg_lod1': (139.7245, 35.6480, 139.7560, 35.6840)}
MIN_HEIGHT = 95.0  # 이보다 낮은 건물은 코스에서 앞 건물에 가린다.


def outline(job):
    _, p, tri, feature, records = load(('far', job))
    out = []
    for k, record in enumerate(records):
        t = p[tri[feature[tri[:, 0]] == k]]
        if not len(t) or np.ptp(t[:, :, 1]) < MIN_HEIGHT:
            continue
        flat = shapely.polygons(t[:, :, [0, 2]])
        shape = shapely.union_all(flat[shapely.area(flat) > .01], grid_size=.01).buffer(.05).simplify(1.5)
        if shape.is_empty:
            continue
        shape = max(shapely.get_parts(shape), key=lambda s: s.area)
        out.append((record.get('gml:id') or record['gml_id'], float(t[:, :, 1].min()), float(t[:, :, 1].max()), np.array(shapely.orient_polygons(shape, exterior_cw=True).exterior.coords)[:-1]))
    return out


def main():
    catalog = {d['id']: d['url'] for d in json.loads((CACHE / 'catalog.json').read_text())['datasets']}
    jobs = []
    for name, box in BOXES.items():
        found = []
        leaves(json.loads(fetch(catalog[name], TILES / name / 'tileset.json').read_text())['root'], catalog[name], box, found)
        jobs += [(url, f"{name}/{'_'.join(urlparse(url).path.split('/')[-3:])}") for url in found]
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda j: fetch(j[0], TILES / j[1]), jobs))
    base = json.loads((PUBLIC / 'projection.json').read_text())['originElevation']
    seen = {r['gml:id'] for r in json.loads(str(np.load(WORK / 'far.npz')['records']))}
    out = []
    with ProcessPoolExecutor(4) as pool:
        for id_, low, high, ring in (b for part in pool.map(outline, [n for _, n in jobs]) for b in part):
            lon, lat = xz_to_lonlat(*ring.mean(0))
            if id_ in seen or FAR_BOX[0] < lon < FAR_BOX[2] and FAR_BOX[1] < lat < FAR_BOX[3]:
                continue
            seen.add(id_)
            out.append([round(low - base), round(high - base), *(round(float(v)) for v in ring.ravel())])
    out.sort()
    (PUBLIC / 'skyline.json').write_text(json.dumps(out, separators=(',', ':')))
    print(f"타일 {len(jobs)}, 건물 {len(out)}, 가장 높은 것 {max(b[1] - b[0] for b in out)}m, {(PUBLIC / 'skyline.json').stat().st_size / 1e3:.0f}kB")


if __name__ == '__main__':
    main()
