"""원본 자료를 .cache/city에 받는다. 이미 받은 파일은 건너뛴다."""
import json
import math
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from common import CACHE, DETAIL_BOX, FAR_BOX, ORIGIN_LAT, ORIGIN_LON, TILES

CATALOG = 'https://api.plateauview.mlit.go.jp/datacatalog/plateau-datasets'
DATASETS = {
    'bldg': (DETAIL_BOX, ['13113_bldg_lod2', '13103_bldg_lod2']),
    'far': (FAR_BOX, ['13113_bldg_lod1', '13103_bldg_lod1']),
    'brid': (DETAIL_BOX, ['13113_brid_lod2', '13103_brid_lod2']),
    'tran': (DETAIL_BOX, ['13113_tran_lod3', '13103_tran_lod3']),
    'frn': (DETAIL_BOX, ['13113_frn_lod3', '13103_frn_lod3']),
    'veg': (DETAIL_BOX, ['13113_veg_SolitaryVegetationObject_lod1', '13103_veg_SolitaryVegetationObject_lod1',
                         '13113_veg_PlantCover_lod1', '13103_veg_PlantCover_lod1']),
}
# 도로 LOD3는 시부야역 주변에만 있다. 전 구간을 덮는 LOD1(보도를 포함한 도로 부지)과 LOD2(차도·보도 구분)는
# 벡터 타일로만 공개된다. z16이 가장 자세하다(약 12cm 격자).
ROAD_AREAS = ['13113_tran_lod1', '13103_tran_lod1', '13113_tran_lod2', '13103_tran_lod2']
OVERPASS_BOX = '35.6545,139.6965,35.6745,139.7150'
OVERPASS_QUERY = (f'[out:json][timeout:120];(way["highway"]({OVERPASS_BOX});way["building"]["name"]({OVERPASS_BOX});'
                  f'way["railway"="rail"]({OVERPASS_BOX}););out body geom;')
TREE_QUERY = (f'[out:json][timeout:60];(node["natural"="tree"]({OVERPASS_BOX});way["natural"="tree_row"]({OVERPASS_BOX}););'
              'out body geom;')


def fetch(url, path, data=None):
    if path.exists():
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, data=data, headers={'User-Agent': 'curl'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                body = response.read()
            break
        except urllib.error.HTTPError as error:
            # 벡터 타일은 지물이 없는 칸의 파일이 없다.
            if error.code in (429, 502, 503, 504) and attempt < 2:
                time.sleep(10)
                continue
            if error.code != 404 or path.suffix != '.mvt':
                raise
            body = b''
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(10)
    partial = path.with_name(path.name + '.part')
    partial.write_bytes(body)
    os.replace(partial, path)
    return path


def leaves(tile, base, box, out):
    region = tile.get('boundingVolume', {}).get('region')
    if region:
        west, south, east, north = map(math.degrees, region[:4])
        if east < box[0] or west > box[2] or north < box[1] or south > box[3]:
            return
    children = tile.get('children', [])
    content = tile.get('content') or {}
    uri = content.get('uri') or content.get('url')
    if uri and not children:
        out.append(urllib.parse.urljoin(base, uri))
    for child in children:
        leaves(child, base, box, out)


def xyz_tiles(box, zoom):
    n = 2 ** zoom
    row = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    column = lambda lon: int((lon + 180) / 360 * n)
    return [(x, y) for x in range(column(box[0]), column(box[2]) + 1)
            for y in range(row(box[3]), row(box[1]) + 1)]


def main():
    catalog = json.loads(fetch(CATALOG, CACHE / 'catalog.json').read_text())
    catalog = {d['id']: d['url'] for d in catalog['datasets']}
    jobs, manifest = [], {}
    for kind, (box, ids) in DATASETS.items():
        for id_ in ids:
            if id_ not in catalog:
                print('카탈로그에 없음:', id_)
                continue
            tileset = json.loads(fetch(catalog[id_], TILES / id_ / 'tileset.json').read_text())
            found = []
            leaves(tileset['root'], catalog[id_], box, found)
            files = []
            for url in found:
                name = '_'.join(urllib.parse.urlparse(url).path.split('/')[-3:])
                files.append(f'{id_}/{name}')
                jobs.append((url, TILES / id_ / name))
            manifest[id_] = {'kind': kind, 'tileset': catalog[id_], 'files': files}
    for x, y in xyz_tiles(DETAIL_BOX, 16):
        for id_ in ROAD_AREAS:
            jobs.append((catalog[id_].format(z=16, x=x, y=y), CACHE / f'road/{id_}/{x}_{y}.mvt'))
    for x, y in xyz_tiles(FAR_BOX, 15):
        jobs.append((f'https://cyberjapandata.gsi.go.jp/xyz/dem5a_png/15/{x}/{y}.png', CACHE / f'dem/{x}_{y}.png'))
    jobs.append(('https://vldb.gsi.go.jp/sokuchi/surveycalc/geoid/calcgh/cgi/geoidcalc.pl?outputType=json'
                 f'&latitude={ORIGIN_LAT}&longitude={ORIGIN_LON}', CACHE / 'geoid.json'))
    for query, name in ((OVERPASS_QUERY, 'osm.json'), (TREE_QUERY, 'osm_trees.json')):
        fetch('https://overpass-api.de/api/interpreter', CACHE / name, urllib.parse.urlencode({'data': query}).encode())
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda job: fetch(*job), jobs))
    (CACHE / 'manifest.json').write_text(json.dumps(manifest, indent=1))
    for id_, entry in manifest.items():
        size = sum((TILES / f).stat().st_size for f in entry['files'])
        print(f"{id_}: {len(entry['files'])}개 {size / 1e6:.1f}MB")


if __name__ == '__main__':
    main()
