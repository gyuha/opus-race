"""몸에 옷을 입히고 자세를 바꾸며 천 시뮬레이션으로 주름을 만든다."""
import math
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector

from figure import apply, modify, solid, verts


def rings(levels, n=48):
    """(가운데 xyz, 축에 수직인 두 반지름 벡터)를 이은 닫힌 통."""
    v, f = [], []
    a = np.arange(n) / n * 2 * math.pi
    for c, u, w in levels:
        v += (np.array(c) + np.outer(np.cos(a), u) + np.outer(np.sin(a), w)).tolist()
    for i in range(len(levels) - 1):
        for k in range(n):
            p, q = i * n + k, i * n + (k + 1) % n
            f.append((p, q, q + n, p + n))
    f += [tuple(range(n))[::-1], tuple((len(levels) - 1) * n + k for k in range(n))]
    return v, f


def fuse(objects, voxel, smooth=0, name=None):
    """겹친 닫힌 입체들을 하나의 고른 사각 격자로 합친다."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        bpy.ops.object.join()
    o = objects[0]
    apply(o, 'REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True)
    if smooth:
        apply(o, 'SMOOTH', factor=.5, iterations=smooth)
    if name:
        o.name = name
    return o


def cut(o, remove):
    """remove(v) → bool 배열인 정점을 지운다."""
    bad = remove(verts(o))
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(bad)[0]], context='VERTS')
    # 떨어져 나간 조각은 가장 큰 것만 남긴다.
    left, parts = set(bm.verts), []
    while left:
        stack, part = [left.pop()], []
        while stack:
            p = stack.pop()
            part.append(p)
            for e in p.link_edges:
                q = e.other_vert(p)
                if q in left:
                    left.discard(q)
                    stack.append(q)
        parts.append(part)
    parts.sort(key=len)
    bmesh.ops.delete(bm, geom=[v for p in parts[:-1] for v in p], context='VERTS')
    bm.to_mesh(o.data)
    bm.free()
    return o


def trim(o, at, normal, only=None):
    """평면 너머를 곧게 잘라 낸다. only(v)를 주면 그 정점들이 이루는 곳만 자른다."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    inside = only(verts(o)) if only else np.ones(len(bm.verts), bool)
    bm.verts.ensure_lookup_table()
    faces = [f for f in bm.faces if all(inside[v.index] for v in f.verts)]
    geom = list({v for f in faces for v in f.verts}) + list({e for f in faces for e in f.edges}) + faces
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=Vector(at), plane_no=Vector(normal), clear_outer=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bmesh.ops.remove_doubles(bm, verts=[v for v in bm.verts if v.is_boundary], dist=.006)
    bm.to_mesh(o.data)
    bm.free()


def bound(figure, o):
    """몸의 뼈 가중치를 옷에 옮겨 고정한 곳이 몸을 따라오게 한다."""
    m = modify(o, 'DATA_TRANSFER', object=figure.body, use_vert_data=True, data_types_verts={'VGROUP_WEIGHTS'}, vert_mapping='POLYINTERP_NEAREST')
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.datalayout_transfer(modifier=m.name)
    bpy.ops.object.modifier_apply(modifier=m.name)
    return modify(o, 'ARMATURE', object=figure.arm)


def drape(figure, cloth, pin, goal, colliders=(), move=40, settle=50, thick=.008, stiff=40, bend=6, mass=.5, quality=7, squash=None, model='ANGULAR', air=2):
    """pin(v) → 0~1의 고정 세기. 자세를 goal까지 옮긴 뒤 가라앉힌 옷을 새 메시로 돌려준다."""
    s = bpy.context.scene
    s.frame_start, s.frame_end = 1, move + settle
    multires = figure.body.modifiers[-1]
    levels, multires.levels = multires.levels, 0
    bound(figure, cloth)
    g = cloth.vertex_groups.new(name='pin')
    for i, w in enumerate(pin(verts(cloth))):
        if w > 0:
            g.add([i], float(w), 'REPLACE')
    for o in (figure.body, *colliders):
        if not any(m.type == 'COLLISION' for m in o.modifiers):
            modify(o, 'COLLISION')
        o.collision.thickness_outer, o.collision.cloth_friction = thick, 8
    m = modify(cloth, 'CLOTH')
    c = m.settings
    c.quality, c.mass, c.air_damping, c.bending_model = quality, mass, air, model
    c.tension_stiffness, c.compression_stiffness = stiff, stiff if squash is None else squash
    c.shear_stiffness, c.bending_stiffness = stiff * .5, bend
    c.tension_damping = c.compression_damping = c.shear_damping = 15
    c.vertex_group_mass, c.pin_stiffness = 'pin', 1
    k = m.collision_settings
    k.collision_quality, k.distance_min, k.use_self_collision, k.self_distance_min = 4, thick * .7, True, thick * .7
    m.point_cache.frame_start, m.point_cache.frame_end = 1, s.frame_end
    for i in range(move + 1):
        t = i / move
        figure.pose(goal, t * t * (3 - 2 * t))
        figure.key(1 + i)
    t0 = time.time()
    for f in range(1, s.frame_end + 1):
        s.frame_set(f)
        bpy.context.view_layer.update()
    out = solid(cloth, cloth.name + '_draped')
    print('OBJ 천', cloth.name, len(out.data.vertices), round(time.time() - t0, 1), 's')
    cloth.modifiers.remove(m)
    multires.levels = levels
    return out
