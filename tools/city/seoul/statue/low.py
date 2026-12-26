"""고해상도 모델을 하나로 감싸 저해상도 모델(LOD 둘)과 UV를 만든다. blender -b --factory-startup --python low.py -- admiral"""
import math
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

sys.path.insert(0, str(Path(__file__).parent))
from figure import WORK, apply, shots, verts

NEAR, FAR = 38000, 8000
SMOOTHED = .004                                             # UV 섬을 나눌 때만 형상을 펴는 최대 거리(m)
HIGH_ONLY = ('fur', 'badge', 'book_title', 'brow', 'belt_boss', 'whisker', 'hat_cord')       # 노멀맵에만 남는 부품. 'low_'로 시작하는 부품은 거꾸로다.
CLUMP = ('beard', 'moustache', 'plume', 'tassel', 'mask', 'buckle')     # 가닥은 한 덩어리로 뭉쳐 감싼다
FACE_BOX = {'admiral': ((0, -.10, 1.58), .17), 'king': ((0, -.12, 1.62), .20)}


def faces(o):
    n = len(o.data.polygons)
    c, a = np.empty(n * 3, np.float32), np.empty(n, np.float32)
    o.data.polygons.foreach_get('center', c)
    o.data.polygons.foreach_get('area', a)
    return c.reshape(-1, 3), a


def join(objects, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.hide_set(False)
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    objects[0].name = name
    return objects[0]


def reduce(o, count):
    apply(o, 'DECIMATE', ratio=min(1, count / len(o.data.polygons)))


def wrap(o, size):
    o.data.remesh_voxel_size = size
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.voxel_remesh()


def near_clump(v, hair, r):
    tree = KDTree(len(hair))
    for i, p in enumerate(hair):
        tree.insert(p, i)
    tree.balance()
    lo, hi = hair.min(0) - r, hair.max(0) + r
    near = ((v > lo) & (v < hi)).all(1)
    near[near] = [tree.find(p)[2] < r for p in v[near]]
    return near


def unseen(o, face):
    """밖으로 나가는 광선이 하나도 없는 면(옷 속, 어좌 속). 수염 골이 뚫리지 않게 얼굴 둘레는 남긴다."""
    v = verts(o)
    tree = BVHTree.FromPolygons([tuple(p) for p in v], [tuple(p.vertices) for p in o.data.polygons])
    k = np.arange(40) + .5
    h, a = 1 - 2 * k / 40, k * math.pi * (1 + 5 ** .5)
    dirs = [Vector((math.sqrt(1 - y * y) * math.cos(t), math.sqrt(1 - y * y) * math.sin(t), y)) for y, t in zip(h, a) if y > -.55]
    out, floor = [], v[:, 2].min() + .012
    for p in o.data.polygons:
        n = p.normal
        if (p.center - Vector(face[0])).length < face[1]:
            continue
        if p.center.z < floor and n.z < -.8:                # 받침에 닿는 바닥
            out.append(p.index)
            continue
        points = [p.center] + [p.center.lerp(o.data.vertices[i].co, .85) for i in p.vertices]
        if not any(d @ n > .05 and tree.ray_cast(at + n * .002, d)[0] is None for at in points for d in dirs):
            out.append(p.index)
    return out


def overlap(q):
    """UV가 다른 삼각형과 겹친 넓이의 비율(안쪽 점을 뿌려 잰다)."""
    rng = np.random.default_rng(0)
    e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]
    area = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    t = rng.choice(len(q), 3000000, p=area / area.sum())
    b = rng.dirichlet((1, 1, 1), len(t))
    b = b * .7 + .1
    p = (q[t] * b[..., None]).sum(1)
    cell = (p * 4096).astype(np.int64) @ [1, 4096]
    order = np.lexsort((t, cell))
    c, t = cell[order], t[order]
    clash = np.unique(c[1:][(c[1:] == c[:-1]) & (t[1:] != t[:-1])])
    return len(clash) / len(np.unique(c))


def drop(o, index):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in index], context='FACES')
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()


if __name__ == '__main__':
    name = sys.argv[sys.argv.index('--') + 1]
    t = time.time()
    bpy.ops.wm.open_mainfile(filepath=str(WORK / f'{name}_high.blend'))
    parts = [o for o in bpy.data.objects if o.type == 'MESH']
    base = []
    for o in parts:
        if not o.name.startswith(HIGH_ONLY):
            c = o.copy()
            c.data = o.data.copy()
            bpy.context.scene.collection.objects.link(c)
            at = c.data.attributes.get('base')
            if at:
                p = np.empty(len(c.data.vertices) * 3, np.float32)
                at.data.foreach_get('vector', p)
                c.data.vertices.foreach_set('co', p)
            base.append(c)
    rest = [o for o in base if not o.name.startswith(CLUMP)]
    high = join([o for o in parts if not o.name.startswith('low_')], 'high')
    high.data.materials.clear()
    bpy.ops.object.mode_set(mode='EDIT')                     # 뒤집힌 판이 없게 모두 바깥을 보게 한다
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    hair = np.vstack([verts(o) for o in base if o.name.startswith(CLUMP[:3])])
    clump = join([o for o in base if o.name.startswith(CLUMP)], 'clump')
    wrap(clump, .008)
    apply(clump, 'SMOOTH', factor=.5, iterations=5)
    low = join([clump, *rest], 'near')
    low.data.materials.clear()
    wrap(low, .0045)
    # 수염과 술이 살과 만나는 골을 메워 들쭉날쭉한 모서리를 없앤다
    soft = low.vertex_groups.new(name='soft')
    soft.add(np.nonzero(near_clump(verts(low), hair, .012))[0].tolist(), 1, 'REPLACE')
    apply(low, 'SMOOTH', factor=.5, iterations=8, vertex_group='soft')
    print('OBJ', name, '감싼 면', len(low.data.polygons), round(time.time() - t, 1), 's')
    reduce(low, 90000)
    hidden = unseen(low, FACE_BOX[name])
    drop(low, hidden)
    print('OBJ', name, '안 보이는 면', len(hidden), round(time.time() - t, 1), 's')
    reduce(low, NEAR)
    low.data.shade_smooth()
    low.data.set_sharp_from_angle(angle=math.radians(48))
    v, sharp = verts(low), low.data.attributes['sharp_edge'].data
    ends = np.empty(len(low.data.edges) * 2, np.int32)
    low.data.edges.foreach_get('vertices', ends)
    beard = near_clump(v, hair, .012)[ends.reshape(-1, 2)].any(1)
    for i in np.nonzero(beard)[0]:
        sharp[i].value = False
    # 잔굴곡에 섬이 잘게 갈라지지 않게 매끈하게 편 모양에서 섬을 나눈다
    shape = verts(low)
    apply(low, 'SMOOTH', factor=.6, iterations=14)
    ends = np.empty(len(low.data.edges) * 2, np.int32)
    low.data.edges.foreach_get('vertices', ends)
    ends = ends.reshape(-1, 2)
    span = np.linalg.norm(shape[ends[:, 0]] - shape[ends[:, 1]], axis=1)
    longest = np.zeros(len(shape))
    np.maximum.at(longest, ends.ravel(), np.repeat(span, 2))
    keep = np.clip((longest - .035) / .03, 0, 1)[:, None]    # 어좌처럼 큰 면은 제자리에 둔다
    move = verts(low) - shape
    move *= np.minimum(1, SMOOTHED / np.maximum(np.linalg.norm(move, axis=1), 1e-9))[:, None]    # 얇은 띠의 앞뒤가 합쳐지지 않을 만큼만
    low.data.vertices.foreach_set('co', (shape + move * (1 - keep)).astype(np.float32).ravel())
    low.data.update()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.0, area_weight=.3)
    bpy.ops.object.mode_set(mode='OBJECT')
    low.data.vertices.foreach_set('co', shape.astype(np.float32).ravel())
    low.data.update()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    # 얼굴은 두 배 촘촘하게
    c, _ = faces(low)
    at, r = FACE_BOX[name]
    near = np.linalg.norm(c - np.array(at), axis=1) < r
    uv = np.empty(len(low.data.loops) * 2, np.float32)
    low.data.uv_layers[0].data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 3, 2)
    import collections
    # 섬 단위로 키운다: UV 꼭짓점이 같은 면끼리 묶는다
    key = {}
    parent = list(range(len(uv)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    vi = np.array([p.vertices[:] for p in low.data.polygons])
    for f in range(len(uv)):
        for j in range(3):
            k = (int(vi[f, j]), round(float(uv[f, j, 0]), 5), round(float(uv[f, j, 1]), 5))
            if k in key:
                parent[find(f)] = find(key[k])
            else:
                key[k] = f
    island = np.array([find(f) for f in range(len(uv))])
    count = collections.Counter(island.tolist())
    face_islands = {i for i in count if near[island == i].mean() > .5} if len(count) < 20000 else set()
    grow = np.isin(island, list(face_islands))
    uv[grow] *= 1.7
    low.data.uv_layers[0].data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0014, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')
    low.data.uv_layers[0].data.foreach_get('uv', q := np.empty(len(low.data.loops) * 2, np.float32))
    q = q.reshape(-1, 3, 2)
    e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]
    used = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum() / 2
    _, area = faces(low)
    print('OBJ', name, '삼각형', len(low.data.polygons), '섬', len(count), 'UV 채움', round(float(used), 3), '겹침', round(overlap(q), 4), '표면', round(float(area.sum()), 2), 'm2', round(time.time() - t, 1), 's')
    print('OBJ', name, '정점', len(low.data.vertices), 'UV 꼭짓점', len(np.unique(np.c_[vi.ravel(), np.round(q.reshape(-1, 2), 6)], axis=0)))
    far = low.copy()
    far.data = low.data.copy()
    far.name = 'far'
    bpy.context.scene.collection.objects.link(far)
    reduce(far, FAR)
    high.hide_render = far.hide_render = True
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / f'{name}_low.blend'), compress=False)
    m = (0, 0, .95)
    shots(f'/tmp/st/l_{name}', {'a': (m, .5, 2.3, 0), 'e': (FACE_BOX[name][0], .3, .75, 0)}, 1000)
    far.hide_render, low.hide_render = False, True
    shots(f'/tmp/st/l_{name}', {'f': (m, .5, 2.3, 0)}, 1000)
