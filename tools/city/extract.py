"""PLATEAU 3D Tiles를 게임 좌표의 삼각형과 속성으로 풀어 .cache/city/work/<종류>.npz에 저장한다.

높이는 타원체고에서 지오이드고를 뺀 표고(m)다. 게임 좌표의 y는 여기서 원점 노면 표고를 더 뺀 값이다.
텍스처는 쓰지 않는다. 항공사진 벽면에는 실제 상표가 찍혀 있고 야간 장면에도 맞지 않는다.
"""
import json
import struct
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import DracoPy

from common import CACHE, TILES, WORK, ecef_to_geodetic, geoid_height, lonlat_to_xz

COMPONENT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read_glb(data):
    length = struct.unpack('<I', data[12:16])[0]
    doc = json.loads(data[20:20 + length])
    return doc, data[28 + length:]


def view(doc, binary, index):
    v = doc['bufferViews'][index]
    start = v.get('byteOffset', 0)
    return binary[start:start + v['byteLength']], v.get('byteStride')


def accessor(doc, binary, index):
    a = doc['accessors'][index]
    raw, stride = view(doc, binary, a['bufferView'])
    kind, width = np.dtype(COMPONENT[a['componentType']]), WIDTH[a['type']]
    raw = np.frombuffer(raw, np.uint8)[a.get('byteOffset', 0):]
    stride = stride or kind.itemsize * width
    rows = np.lib.stride_tricks.as_strided(raw, (a['count'], kind.itemsize * width), (stride, 1))
    return np.ascontiguousarray(rows).view(kind).reshape(a['count'], width)


def structural_properties(doc, binary):
    """3D Tiles 1.1의 EXT_structural_metadata 문자열 속성을 표로 돌려준다."""
    table = doc['extensions']['EXT_structural_metadata']['propertyTables'][0]
    schema = doc['extensions']['EXT_structural_metadata']['schema']['classes'][table['class']]['properties']
    out = {}
    for name, prop in table['properties'].items():
        if schema[name]['type'] != 'STRING' or schema[name].get('array'):
            continue
        values, _ = view(doc, binary, prop['values'])
        offsets = np.frombuffer(view(doc, binary, prop['stringOffsets'])[0],
                                {'UINT8': np.uint8, 'UINT16': np.uint16, 'UINT64': np.uint64}.get(
                                    prop.get('stringOffsetType', 'UINT32'), np.uint32))
        out[name] = [values[offsets[i]:offsets[i + 1]].decode() for i in range(table['count'])]
    return [dict(zip(out, row)) for row in zip(*out.values())]


def decode(path):
    """(정점 ECEF, 삼각형, 정점별 지물 번호, 속성 목록)."""
    data = path.read_bytes()
    rtc = np.zeros(3)
    records = None
    if data[:4] == b'b3dm':
        fj, fb, bj, bb = struct.unpack('<4I', data[12:28])
        feature = json.loads(data[28:28 + fj])
        rtc += feature.get('RTC_CENTER', [0, 0, 0])
        batch = json.loads(data[28 + fj + fb:28 + fj + fb + bj])
        records = batch['attributes']
        for record, gml_id in zip(records, batch['gml_id']):
            assert record['gml:id'] == gml_id
        data = data[28 + fj + fb + bj + bb:]
    doc, binary = read_glb(data)
    rtc += doc.get('extensions', {}).get('CESIUM_RTC', {}).get('center', [0, 0, 0])
    if records is None:
        records = structural_properties(doc, binary)
    positions, triangles, features, base = [], [], [], 0
    for node in doc['nodes']:
        assert not {'matrix', 'rotation', 'scale'} & node.keys()
        shift = np.array(node.get('translation', [0, 0, 0]), float)
        for primitive in doc['meshes'][node['mesh']]['primitives'] if 'mesh' in node else []:
            assert primitive.get('mode', 4) == 4
            draco = primitive.get('extensions', {}).get('KHR_draco_mesh_compression')
            if draco:
                mesh = DracoPy.decode(view(doc, binary, draco['bufferView'])[0])
                p = np.asarray(mesh.points, float).reshape(-1, 3)
                f = np.asarray(mesh.faces).reshape(-1, 3)
                b = np.asarray(mesh.get_attribute_by_unique_id(draco['attributes']['_BATCHID'])['data']).reshape(-1)
            else:
                at = primitive['attributes']
                p = accessor(doc, binary, at['POSITION']).astype(float)
                f = accessor(doc, binary, primitive['indices']).reshape(-1, 3)
                b = accessor(doc, binary, at['_FEATURE_ID_0']).reshape(-1)
            positions.append(p + shift)
            triangles.append(f.astype(np.int64) + base)
            features.append(np.rint(b).astype(np.int64))
            base += len(p)
    p = np.concatenate(positions)
    # glTF의 +Y 위를 3D Tiles의 +Z 위로 되돌린 뒤 중심을 더한다.
    p = np.stack([p[:, 0], -p[:, 2], p[:, 1]], -1) + rtc
    return p, np.concatenate(triangles), np.concatenate(features), records


def load(job):
    kind, name = job
    p, tri, feature, records = decode(TILES / name)
    lon, lat, h = ecef_to_geodetic(p)
    x, z = lonlat_to_xz(lon, lat)
    return kind, np.stack([x, h - geoid_height(), z], -1), tri, feature, records


def flat(record):
    """뒤 단계에서 쓰는 속성만 남긴다."""
    keep = ('gml:id', 'feature_type', 'gml:name', 'bldg:measuredHeight', 'bldg:usage', 'bldg:storeysAboveGround',
            'tran:function', 'frn:function', 'brid:function', 'veg:species')
    out = {k: record[k] for k in keep if record.get(k) not in (None, '')}
    if 'gml:id' not in out:
        out['gml:id'] = record['gml_id']
    return out


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((CACHE / 'manifest.json').read_text())
    jobs = [(entry['kind'], name) for entry in manifest.values() for name in entry['files']]
    merged = {}
    with ProcessPoolExecutor(4) as pool:
        for kind, p, tri, feature, records in pool.map(load, jobs, chunksize=4):
            group = merged.setdefault(kind, {'p': [], 'tri': [], 'f': [], 'records': [], 'seen': set(), 'n': 0})
            # 같은 지물이 두 타일에 들어 있으면 처음 것만 쓴다.
            number = np.full(len(records), -1)
            for i, record in enumerate(map(flat, records)):
                if record['gml:id'] not in group['seen']:
                    group['seen'].add(record['gml:id'])
                    number[i] = len(group['records'])
                    group['records'].append(record)
            tri = tri[number[feature[tri[:, 0]]] >= 0]
            group['p'].append(p.astype(np.float32))
            group['tri'].append(tri + group['n'])
            group['f'].append(number[feature])
            group['n'] += len(p)
    for kind, g in merged.items():
        tri = np.concatenate(g['tri'])
        feature = np.concatenate(g['f'])
        np.savez(WORK / f'{kind}.npz', p=np.concatenate(g['p']), tri=tri.astype(np.int32),
                 feature=feature[tri[:, 0]].astype(np.int32),
                 records=np.array(json.dumps(g['records'], ensure_ascii=False)))
        print(f"{kind}: 지물 {len(g['records'])}, 삼각형 {len(tri)}")


if __name__ == '__main__':
    main()
