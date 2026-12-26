"""서울 광화문 코스의 원본(OSM, Copernicus DEM GLO-30)을 .cache/seoul에 받는다. 이미 받은 파일은 건너뛴다."""
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

import place  # noqa: F401
from common import CACHE
from download import fetch

# (남, 서, 북, 동). 코스 주변은 길, 건물, 나무까지 모두, 바깥 상자는 멀리 보이는 건물만 받는다.
NEAR = '37.5600,126.9660,37.5850,126.9930'
FAR = '37.5450,126.9500,37.6000,127.0100'
OVERPASS = {
    'osm.json': f'[out:json][timeout:180];(way["highway"]({NEAR});way["area:highway"]({NEAR});'
                f'way["barrier"]({NEAR});way["leisure"]({NEAR});way["landuse"]({NEAR});way["natural"]({NEAR});way["waterway"]({NEAR});way["place"="square"]({NEAR});'
                f'relation["leisure"]({NEAR});relation["place"="square"]({NEAR});'
                f'node["highway"]({NEAR});node["natural"="tree"]({NEAR});node["historic"]({NEAR});node["tourism"="artwork"]({NEAR});'
                f'way["historic"]({NEAR});way["tourism"="artwork"]({NEAR});relation["historic"]({NEAR}););out body geom;',
    'osm_buildings.json': f'[out:json][timeout:180];(way["building"]({FAR});relation["building"]({FAR});'
                          f'way["building:part"]({NEAR});relation["building:part"]({NEAR}););out body geom;',
    'osm_subway.json': f'[out:json][timeout:60];node["railway"="subway_entrance"]({NEAR});out body;',
}
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'
DEM_TILES = ['Copernicus_DSM_COG_10_N37_00_E126_00_DEM', 'Copernicus_DSM_COG_10_N37_00_E127_00_DEM']


def main():
    jobs = [('https://overpass-api.de/api/interpreter', CACHE / name, urllib.parse.urlencode({'data': query}).encode())
            for name, query in OVERPASS.items()]
    jobs += [(DEM.format(t), CACHE / f'dem/{t}.tif') for t in DEM_TILES]
    with ThreadPoolExecutor(3) as pool:
        for path in pool.map(lambda job: fetch(*job), jobs):
            print(path.name, f'{path.stat().st_size / 1e6:.1f}MB')


if __name__ == '__main__':
    main()
