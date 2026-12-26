"""동상(LOD 둘), 부조판과 글자, 돌 받침을 게임 좌표(+Y 위, +Z 앞, 발밑 땅이 0)로 내보낸다. blender -b --factory-startup --python export.py

청동은 정점마다 lamps.json의 투광등 넷이 보이는 정도를 함께 담는다. 게임에는 실시간 그림자가 없어 이것이 그늘을 만든다.
"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
from figure import WORK, clear
from review import SPEC, append

LAMPS = json.loads((Path(__file__).parent / 'lamps.json').read_text())
RAYS, WIDTH = 6, .5                                         # 그늘 가장자리를 푸는 광선 수와 등의 반지름(m)


def corners(o):
    """삼각형마다 위치, 법선, UV. 게임 축으로 돌린다."""
    m = o.data
    m.calc_loop_triangles()
    n = len(m.loop_triangles)
    get = lambda items, name, size, kind=np.float32: (items.foreach_get(name, a := np.empty(size, kind)), a)[1]
    loops, vertices = get(m.loop_triangles, 'loops', n * 3, np.int32), get(m.loop_triangles, 'vertices', n * 3, np.int32)
    v = get(m.vertices, 'co', len(m.vertices) * 3).reshape(-1, 3) @ np.array(o.matrix_world)[:3, :3].T + np.array(o.matrix_world)[:3, 3]
    normal = get(m.corner_normals, 'vector', len(m.loops) * 3).reshape(-1, 3)
    uv = get(m.uv_layers[0].data, 'uv', len(m.loops) * 2).reshape(-1, 2)[loops] if m.uv_layers else np.zeros((n * 3, 2))
    turn = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], -1)
    return turn(v[vertices]), turn(normal[loops]), uv, vertices


def seen(p, n, tree, lamps):
    """정점마다 등 넷이 보이는 비율."""
    out = np.zeros((len(p), len(lamps)))
    for k, lamp in enumerate(lamps):
        at, to = np.array(lamp['at'], float), np.array(lamp['to'], float)
        d = (to - at) / np.linalg.norm(to - at)
        x = np.cross(d, [0, 1, 0])
        x /= np.linalg.norm(x)
        y = np.cross(d, x)
        disc = [Vector(at + (x * math.cos(a) + y * math.sin(a)) * WIDTH * r) for a, r in ((i * 2.4, math.sqrt((i + .5) / RAYS)) for i in range(RAYS))]
        # 등을 등진 정점도 노멀맵이 조금 돌려세우므로 여유를 둔다
        faces = ((at - p) * n).sum(1) / np.linalg.norm(at - p, axis=1) > -.35
        for i in np.nonzero(faces)[0]:
            q = Vector(p[i] + n[i] * .05)
            for l in disc:
                ray = l - q
                out[i, k] += tree.ray_cast(q, ray.normalized(), ray.length)[0] is None
    return out / RAYS


def write(name, o, tree, lamps):
    p, n, uv, _ = corners(o)
    rows, index = np.unique(np.concatenate([np.round(p, 5), np.round(n, 3), np.round(uv, 6)], 1), axis=0, return_inverse=True)
    vis = seen(rows[:, :3], rows[:, 3:6], tree, lamps)
    np.savez(WORK / f'{name}.npz', rows=np.concatenate([rows, vis], 1).astype(np.float32), index=index.astype(np.uint32))
    print('OBJ', name, '삼각형', len(index) // 3, '정점', len(rows), '보이는 정도', vis.mean(0).round(2))


if __name__ == '__main__':
    for name in ('admiral', 'king'):
        clear()
        scale, base, floor = SPEC[name][:3]
        near, far = (append(WORK / f'{name}_low.blend', [k])[0] for k in ('near', 'far'))
        for o in (near, far):
            o.matrix_world = Matrix.Translation((0, 0, base - floor * scale)) @ Matrix.Scale(scale, 4)
        stone, plates = sorted(append(WORK / 'pedestal.blend', [f'{name}_stone', f'{name}_plates']), key=lambda o: 'plates' in o.name)
        stone.data.shade_flat()
        plates.data.set_sharp_from_angle(angle=.6)
        bpy.context.view_layer.update()
        solid = [corners(o)[0] for o in (near, stone, plates)]
        v = np.concatenate(solid)
        tree = BVHTree.FromPolygons(v.tolist(), np.arange(len(v)).reshape(-1, 3).tolist())
        for key, o, lamps in (('near', near, name), ('far', far, name), ('plates', plates, f'{name}_plates')):
            write(f'{name}_{key}', o, tree, LAMPS[lamps])
        p, _, _, vertices = corners(stone)
        tone = np.empty(len(stone.data.vertices), np.float32)
        stone.data.attributes['tone'].data.foreach_get('value', tone)
        np.savez(WORK / f'{name}_stone.npz', tri=p.reshape(-1, 3, 3), tone=tone[vertices].reshape(-1, 3))
        print('OBJ', f'{name}_stone', '삼각형', len(p) // 3)
