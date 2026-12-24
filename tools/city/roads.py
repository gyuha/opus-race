"""도로 면을 게임 좌표 (x, z)의 shapely 도형으로 읽는다."""
import json
import math

import mapbox_vector_tile
import numpy as np
import shapely

from common import CACHE, WORK, lonlat_to_xz


def road_areas(level):
    """벡터 타일의 도로 면: [(gml_id, 속성, 도형)]. level은 'lod1' 또는 'lod2'."""
    parts = {}
    for folder in sorted((CACHE / 'road').glob(f'*_{level}')):
        for path in sorted(folder.glob('*.mvt')):
            data = path.read_bytes()
            if not data:
                continue
            tx, ty = map(int, path.stem.split('_'))
            for layer in mapbox_vector_tile.decode(data, default_options={'y_coord_down': True}).values():
                extent = layer['extent']

                def place(c):
                    lon = (tx + c[:, 0] / extent) / 2 ** 16 * 360 - 180
                    lat = np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * (ty + c[:, 1] / extent) / 2 ** 16))))
                    return np.stack(lonlat_to_xz(lon, lat), -1)

                for feature in layer['features']:
                    shape = shapely.make_valid(shapely.transform(shapely.geometry.shape(feature['geometry']), place))
                    key = feature['properties']['gml_id']
                    parts.setdefault(key, (feature['properties'], []))[1].append(shape)
    return [(key, properties, shapely.unary_union(shapes))
            for key, (properties, shapes) in parts.items()]


def triangles_union(kind, accept):
    """work/<kind>.npz에서 accept(속성)가 참인 지물의 평면 합집합."""
    data = np.load(WORK / f'{kind}.npz')
    records = json.loads(str(data['records']))
    chosen = np.array([accept(r) for r in records])
    corners = data['p'][data['tri'][chosen[data['feature']]]][:, :, [0, 2]].astype(float)
    a, b = corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]
    corners = corners[np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]) > 1e-3]
    return shapely.union_all(shapely.polygons(corners), grid_size=0.01)
