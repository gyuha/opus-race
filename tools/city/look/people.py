"""보행자 메시: Blender 사람 기본 메시(CC0)에 옷·머리·가방을 입히고 자세를 잡는다.

blender -b <human_base_meshes_bundle.blend> --python tools/city/look/people.py -- <출력 폴더>
people.glb(선 자세), walkers.glb + walkers.bin(걷기 12프레임의 위치·법선 int16)과 people.blend(실내 렌더용)를 쓴다.
정점 색은 옷 구분 가중치다: R 상의, G 하의, B 피부, 모두 0이면 A에 따라 머리카락 0, 신발 .5, 가방 1.
UV 두 벌은 자세를 잡기 전의 위치 (x, 높이), (앞뒤, 목에서 잰 높이)다. 얼굴과 옷의 무늬는 게임의 셰이더가 이 위치로 그린다.
"""
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree

OUT = Path(sys.argv[sys.argv.index('--') + 1])
OUT.mkdir(parents=True, exist_ok=True)
FRAMES = 12
JOINTS = {
    'male': dict(hip=(.09, .01, .88), knee=(.135, .02, .48), ankle=(.17, .05, .085), toe=(.2, -.1, .02),
                 shoulder=(.165, .02, 1.36), elbow=(.275, .03, 1.09), wrist=(.375, -.02, .84), tip=(.42, -.06, .70), neck=1.42),
    'female': dict(hip=(.085, .01, .87), knee=(.107, .02, .47), ankle=(.125, .045, .08), toe=(.15, -.1, .02),
                   shoulder=(.14, .01, 1.31), elbow=(.235, .02, 1.05), wrist=(.32, -.02, .82), tip=(.36, -.06, .68), neck=1.37),
}
# 이름: 성별, 상의 기장(z), 하의(pants/skirt), 하의 기장, 머리, 소품
PEOPLE = {
    'man_jacket': ('male', .80, 'pants', .10, 'short', None),
    'man_coat': ('male', .52, 'pants', .10, 'short', 'briefcase'),
    'man_hood': ('male', .76, 'pants', .10, 'hood', 'backpack'),
    'woman_coat': ('female', .45, 'pants', .10, 'long', 'tote'),
    'woman_skirt': ('female', .82, 'skirt', .42, 'bob', 'tote'),
    'woman_jacket': ('female', .78, 'pants', .10, 'long', 'backpack'),
}
WALKERS = ['man_jacket', 'man_coat', 'woman_coat', 'woman_skirt']
# 우산을 쓰고 걷는 사람. 나머지는 두 팔을 흔든다.
SHELTERED = {'man_coat', 'woman_coat'}
IDLE = {'man_jacket': 'wait', 'man_coat': 'pocket', 'man_hood': 'strap', 'woman_coat': 'talk', 'woman_skirt': 'phone', 'woman_jacket': 'film'}
HOLDING = {'man_coat': 'umbrella_phone', 'woman_jacket': 'umbrella_phone', 'man_hood': 'umbrella_pocket', 'woman_coat': 'umbrella_pocket'}  # 나머지는 'umbrella'


def body(kind):
    o = bpy.data.objects[f'GEO-body_{kind}_realistic']
    v = np.array([o.matrix_world @ p.co for p in o.data.vertices])
    v -= [(v[:, 0].min() + v[:, 0].max()) / 2, 0, v[:, 2].min()]
    return v, [tuple(p.vertices) for p in o.data.polygons]


def segments(j):
    """뼈: 이름 → (시작, 끝, 부모)."""
    s = {'pelvis': ((0, 0, .9), (0, 0, 1.05), None), 'chest': ((0, 0, 1.05), (0, 0, j['neck']), 'pelvis'),
         'head': ((0, -.01, j['neck']), (0, -.05, j['neck'] + .25), 'chest')}
    for side, x in (('L', 1), ('R', -1)):
        m = lambda p: (p[0] * x, p[1], p[2])
        s[f'thigh{side}'] = (m(j['hip']), m(j['knee']), 'pelvis')
        s[f'shin{side}'] = (m(j['knee']), m(j['ankle']), f'thigh{side}')
        s[f'foot{side}'] = (m(j['ankle']), m(j['toe']), f'shin{side}')
        s[f'arm{side}'] = (m(j['shoulder']), m(j['elbow']), 'chest')
        s[f'fore{side}'] = (m(j['elbow']), m(j['wrist']), f'arm{side}')
        s[f'hand{side}'] = (m(j['wrist']), m(j['tip']), f'fore{side}')
    return {k: (np.array(a, float), np.array(b, float), p) for k, (a, b, p) in s.items()}


def weights(v, bones):
    names = list(bones)
    d = np.empty((len(v), len(names)))
    for i, n in enumerate(names):
        a, b, _ = bones[n]
        t = np.clip(((v - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        d[:, i] = np.linalg.norm(v - a - t[:, None] * (b - a), axis=1)
        side = 1 if n.endswith('L') else -1 if n.endswith('R') else 0
        if side:
            d[:, i] += np.maximum(-v[:, 0] * side, 0) * 2.5          # 반대쪽 팔다리가 따라오지 않게
        if n.startswith(('arm', 'fore', 'hand')):
            d[:, i] += np.where(np.abs(v[:, 0]) < abs(a[0]) - .01, .12, 0)
        if n in ('pelvis', 'chest'):
            d[:, i] = np.maximum(d[:, i] - .10, 0)
    w = np.exp(-(d - d.min(1, keepdims=True)) / .022)
    w[w < .02] = 0
    return w / w.sum(1, keepdims=True), names


def arm_line(j):
    """높이 z에서 팔과 몸통을 가르는 x."""
    s, e, w, t = (np.array(j[k]) for k in ('shoulder', 'elbow', 'wrist', 'tip'))
    return lambda z: np.interp(z, [t[2], w[2], e[2], s[2]], [t[0] - .085, w[0] - .075, e[0] - .07, s[0] + .02])


def rotation(a, b):
    return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())


def pose(v, w, names, bones, directions, lean=0.0, lift=0.0):
    """directions: 뼈 이름 → 전역에서 향할 방향. 지정하지 않은 뼈는 부모와 함께 돈다."""
    world = {}
    for n in names:
        a, b, parent = bones[n]
        r0, p0 = world[parent] if parent else (np.array(Matrix.Rotation(lean, 3, 'X')), np.array([0, 0, lift]) + bones['pelvis'][0])
        position = p0 + r0 @ (a - (bones[parent][0] if parent else bones['pelvis'][0]))
        r = r0
        if n in directions:
            r = rotation(b - a, directions[n])
        world[n] = (r, position)
    out = np.zeros_like(v)
    for i, n in enumerate(names):
        r, p = world[n]
        out += w[:, i:i + 1] * ((v - bones[n][0]) @ r.T + p)
    return out


def make(name, vertices, faces):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(p) for p in vertices], [], faces)
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def apply(o, **kinds):
    bpy.context.view_layer.objects.active = o
    for kind, values in kinds.items():
        m = o.modifiers.new(kind, kind.split('__')[0])
        for k, x in values.items():
            setattr(m, k, x)
        bpy.ops.object.modifier_apply(modifier=m.name)


def ring_solid(levels, segments_=20):
    """높이별 타원 단면 (z, rx, ry, cy)을 이은 닫힌 입체."""
    v, f = [], []
    for z, rx, ry, cy in levels:
        for k in range(segments_):
            t = 2 * math.pi * k / segments_
            v.append((rx * math.cos(t), cy + ry * math.sin(t), z))
    for i in range(len(levels) - 1):
        for k in range(segments_):
            a, b = i * segments_ + k, i * segments_ + (k + 1) % segments_
            f.append((a, b, b + segments_, a + segments_))
    f.append(tuple(range(segments_))[::-1])
    f.append(tuple((len(levels) - 1) * segments_ + k for k in range(segments_)))
    return v, f


def person(name, triangles):
    kind, hem, lower, cuff, hair, prop = PEOPLE[name]
    j = JOINTS[kind]
    bones = segments(j)
    v, faces = body(kind)
    base = make(name, v, faces)
    normals = np.array([p.normal for p in base.data.vertices])
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
    side = arm_line(j)
    arm = (x > side(z)) & (z > .6)
    wrist = arm & (z < j['wrist'][2] + .035)
    torso = (z > hem) & (z < j['neck'] - .01) & ~wrist
    leg = (z <= .95) & ~arm & (z > cuff)
    grow = np.zeros(len(v))
    grow[torso] = .024 if kind == 'male' else .02
    grow[torso & arm] = .026
    if lower == 'pants':
        grow[leg & ~torso] = .024
        grow[leg & (z < .5)] = .036
    head_top = (z > j['neck'] + .175) | ((y > -.045) & (z > j['neck'] + .06))
    grow[head_top] = .018
    grow[z < .09] = np.maximum(grow[z < .09], .008)
    for i, p in enumerate(base.data.vertices):
        p.co = Vector(v[i] + normals[i] * grow[i])
    shells = [base]
    if hem >= .75:  # 겉옷은 몸에 달라붙지 않고 어깨에서 밑단까지 곧게 떨어진다
        k = 1 if kind == 'male' else .9
        shells.append(make('jacket', *ring_solid([(hem, .185 * k, .145 * k, .0), (hem + .1, .19 * k, .15 * k, .0), (1.05, .185 * k, .148 * k, -.005), (1.2, .18 * k, .142 * k, -.005), (j['neck'] - .1, .15 * k, .105 * k, .015)])))
    if hem < .75:
        shells.append(make('skirt', *ring_solid([(hem, .235, .175, .0), (.7, .205, .16, .0), (.95, .165, .13, .0), (1.12, .15, .115, -.02)])))
    if lower == 'skirt':
        shells.append(make('skirt', *ring_solid([(cuff, .23, .19, .0), (.7, .19, .165, .0), (.98, .13, .11, -.02)])))
    neck = j['neck']
    if hair == 'long':
        shells.append(make('hair', *ring_solid([(neck - .12, .085, .035, .065), (neck, .1, .055, .05), (neck + .1, .1, .075, .02), (neck + .22, .08, .08, -.03), (neck + .27, .03, .04, -.04)])))
    if hair == 'bob':
        shells.append(make('hair', *ring_solid([(neck + .015, .1, .075, .01), (neck + .1, .108, .09, -.01), (neck + .22, .085, .088, -.035), (neck + .275, .03, .04, -.04)])))
    if hair == 'hood':
        shells.append(make('hood', *ring_solid([(neck - .06, .13, .07, .075), (neck, .14, .08, .07), (neck + .06, .1, .05, .08)])))
    if prop == 'backpack':
        shells.append(make('bag', *ring_solid([(.98, .13, .05, .17), (1.0, .15, .07, .175), (1.25, .15, .075, .17), (1.38, .12, .05, .15), (1.4, .07, .03, .14)])))
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in shells:
        o.select_set(True)
    bpy.context.view_layer.objects.active = base
    if len(shells) > 1:
        bpy.ops.object.join()
    apply(base, REMESH=dict(mode='VOXEL', voxel_size=.0095))
    apply(base, SMOOTH=dict(factor=.5, iterations=5))
    apply(base, TRIANGULATE={})
    apply(base, DECIMATE=dict(ratio=triangles / len(base.data.polygons), use_collapse_triangulate=True))
    p = np.array([q.co for q in base.data.vertices])
    f = [tuple(q.vertices) for q in base.data.polygons]
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    soft = lambda t: np.clip(t / .012 + .5, 0, 1)
    arm = (x > side(z)) & (z > .6)
    hand = arm * soft(j['wrist'][2] + .02 - z)
    is_head = soft(z - neck + .005)
    face = is_head * (1 - np.maximum(soft(z - neck - .185), soft(y + .05) * soft(z - neck - .02)))
    if hair in ('long', 'bob'):
        face = is_head * soft(-.075 - y) * soft(neck + .19 - z)
    back = np.zeros(len(p))
    if hair == 'long':
        back = soft(y - .055) * soft(z - neck + .13) * (x < .1)
    if prop == 'backpack':
        back = np.maximum(back, soft(y - .118) * soft(z - .96) * (x < .17))
    in_skirt = np.zeros(len(p))
    top = np.where(arm, 1 - hand, soft(z - hem) * (1 - is_head)) * (1 - back)
    bottom = np.where(arm, 0, soft(hem - z) * soft(z - cuff))
    skin = np.maximum(hand, face)
    if cuff > .15:
        skin = np.maximum(skin, np.where(arm, 0, soft(cuff - z) * soft(z - .1)) * (.2 if lower == 'skirt' else 1))
    kind_ = np.where((z < .13) & ~arm, .5, 0)
    if prop == 'backpack':
        kind_ = np.where((y > .1) & (z > .94) & (z < neck + .02) & (x < .18), 1, kind_)
    color = np.stack([top, bottom, skin, kind_], -1)
    w, names = weights(p, bones)
    # 치마·긴 외투 자락은 두 다리 사이에 걸쳐 부드럽게 따라온다.
    if hem < .75 or lower == 'skirt':
        low = (z < .92) & (z > min(hem, cuff if lower == 'skirt' else hem) - .02) & ~arm
        t = np.clip((.92 - z[low]) / .5, 0, 1)[:, None] * .75
        blend = np.zeros((low.sum(), len(names)))
        side = 1 / (1 + np.exp(-p[low, 0] / .05))
        blend[:, names.index('thighL')], blend[:, names.index('thighR')] = side, 1 - side
        blend *= t
        blend[:, names.index('pelvis')] = 1 - t[:, 0]
        w[low] = blend
    return base, p, f, color, w, names, bones, prop


def d(x, y, z):
    v = np.array([x, y, z], float)
    return v / np.linalg.norm(v)


# 손을 어깨 앞에 두어 우산대가 거의 곧게 서고 갓이 머리 위에 온다.
UMBRELLA = {'armR': d(-.3, -.05, -1), 'foreR': d(.02, -.6, .8), 'handR': d(.02, -.35, .94)}
STANDS = {
    'umbrella': {**UMBRELLA, 'armL': d(.12, .05, -1), 'foreL': d(.05, -.18, -1), 'thighL': d(.02, .02, -1), 'shinL': d(.01, .03, -1), 'thighR': d(-.15, -.18, -1), 'shinR': d(-.02, .16, -1), 'head': d(.06, -.1, 1)},
    # 우산을 쓴 채 왼손의 전화기를 내려다보는 사람, 왼손을 주머니에 넣고 옆을 보는 사람. 오른팔은 'umbrella'와 같아야 우산대가 손에 맞는다
    'umbrella_phone': {**UMBRELLA, 'armL': d(.14, -.10, -1), 'foreL': d(-.22, -.88, .38), 'handL': d(-.28, -.7, .5), 'thighR': d(-.03, .02, -1), 'shinR': d(-.02, .04, -1), 'thighL': d(.17, -.20, -1), 'shinL': d(.03, .17, -1), 'head': d(.04, -.40, 1)},
    'umbrella_pocket': {**UMBRELLA, 'armL': d(.33, .2, -1), 'foreL': d(-.28, -.5, -1), 'handL': d(-.33, -.35, -1), 'thighL': d(.0, .03, -1), 'shinL': d(.0, .03, -1), 'thighR': d(-.20, -.10, -1), 'shinR': d(-.06, .14, -1), 'head': d(-.20, -.12, 1)},
    'phone': {'pelvis': d(-.05, 0, 1), 'chest': d(.05, -.05, 1), 'armL': d(.16, -.12, -1), 'foreL': d(-.25, -.85, .35), 'handL': d(-.3, -.7, .5), 'armR': d(-.12, .02, -1), 'foreR': d(-.02, -.2, -1),
              'thighL': d(.15, -.15, -1), 'shinL': d(.03, .16, -1), 'thighR': d(-.02, .02, -1), 'shinR': d(-.02, .04, -1), 'head': d(0, -.42, 1)},
    'pocket': {'pelvis': d(-.06, 0, 1), 'chest': d(.07, .05, 1), 'armL': d(.34, .2, -1), 'foreL': d(-.3, -.5, -1), 'handL': d(-.35, -.35, -1), 'armR': d(-.1, .04, -1), 'foreR': d(-.02, -.16, -1),
               'thighL': d(.17, -.2, -1), 'shinL': d(.04, .15, -1), 'thighR': d(-.03, .02, -1), 'shinR': d(-.01, .03, -1), 'head': d(.12, -.1, 1)},
    'talk': {'pelvis': d(.06, 0, 1), 'chest': d(-.07, .02, 1), 'armL': d(.22, -.05, -1), 'foreL': d(.12, -.95, .1), 'handL': d(.25, -.9, .3), 'armR': d(-.12, .06, -1), 'foreR': d(.02, -.28, -1),
             'thighL': d(.04, .02, -1), 'shinL': d(.02, .05, -1), 'thighR': d(-.17, -.17, -1), 'shinR': d(-.03, .16, -1), 'head': d(-.1, -.12, 1)},
    # 한쪽 다리에 체중을 싣고 두 손을 주머니에 넣은 사람, 가방끈을 쥔 사람, 두 손으로 전화기를 들어 찍는 사람
    'wait': {'pelvis': d(.07, 0, 1), 'chest': d(-.09, .05, 1), 'armL': d(.30, .24, -1), 'foreL': d(-.24, -.5, -1), 'handL': d(-.3, -.35, -1), 'armR': d(-.34, .14, -1), 'foreR': d(.30, -.42, -1), 'handR': d(.35, -.3, -1),
             'thighL': d(.0, .03, -1), 'shinL': d(.0, .02, -1), 'thighR': d(-.18, -.22, -1), 'shinR': d(-.03, .17, -1), 'head': d(.10, -.2, 1)},
    'strap': {'pelvis': d(-.05, 0, 1), 'chest': d(.06, .04, 1), 'armR': d(-.24, -.02, -1), 'foreR': d(.42, -.62, .72), 'handR': d(.35, -.1, .9), 'armL': d(.14, .06, -1), 'foreL': d(.03, -.24, -1),
              'thighR': d(.0, .02, -1), 'shinR': d(-.01, .03, -1), 'thighL': d(.16, -.16, -1), 'shinL': d(.03, .14, -1), 'head': d(-.12, -.05, 1)},
    'film': {'pelvis': d(.05, 0, 1), 'chest': d(-.03, .08, 1), 'armL': d(.16, -.72, -.62), 'foreL': d(-.58, -.62, .85), 'handL': d(-.2, -.35, .9), 'armR': d(-.16, -.72, -.62), 'foreR': d(.58, -.62, .85), 'handR': d(.2, -.35, .9),
             'thighL': d(.08, -.05, -1), 'shinL': d(.04, .08, -1), 'thighR': d(-.06, .02, -1), 'shinR': d(-.02, .05, -1), 'head': d(0, -.06, 1)},
}


def walk(t, sheltered):
    out = {**UMBRELLA} if sheltered else {}
    for side, x, phase in (('L', 1, 0), ('R', -1, math.pi)):
        a = t + phase
        swing = .42 * math.sin(a)
        knee = .12 + .75 * max(0, math.sin(a + 1.15)) ** 2 * (1 if math.cos(a) > -.3 else .35)
        out[f'thigh{side}'] = d(.035 * x, -math.sin(swing), -math.cos(swing))
        out[f'shin{side}'] = d(.02 * x, -math.sin(swing - knee), -math.cos(swing - knee))
        toe = .28 * max(0, -math.sin(a)) + swing * .25
        out[f'foot{side}'] = d(.12 * x, -math.cos(toe), -.32 - math.sin(toe) * .7)
    for side, x in (('L', 1), ('R', -1))[:1 if sheltered else 2]:
        s = -.38 * x * math.sin(t)
        out[f'arm{side}'] = d(.12 * x, -math.sin(s), -math.cos(s))
        out[f'fore{side}'] = d(.05 * x, -math.sin(s + .28), -math.cos(s + .28))
    return out


def add_prop(o, prop, wrist):
    if prop == 'film':
        bm = bmesh.new()
        bm.from_mesh(o.data)
        layer = bm.loops.layers.float_color.get('Color')
        made = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(wrist + np.array([0, -.03, .05])) @ Matrix.Diagonal((.155, .010, .078, 1)))
        for q in {q for v in made['verts'] for q in v.link_faces}:
            for loop in q.loops:
                loop[layer] = (0, 0, 0, .5)
        bm.to_mesh(o.data)
        bm.free()
    if prop not in ('briefcase', 'tote'):
        return
    sx, sy, sz = (.04, .17, .12) if prop == 'briefcase' else (.045, .14, .15)
    c = wrist + np.array([.0, -.02, -.16 - sz])
    bm = bmesh.new()
    bm.from_mesh(o.data)
    layer = bm.loops.layers.float_color.get('Color')
    first, second = (bm.loops.layers.uv[k] for k in ('rest', 'more'))
    handle = c + np.array([0, 0, sz + .07])
    for at, size in ((c, (sx * 2, sy * 2, sz * 2)), (handle + [0, .06, 0], (.014, .014, .16)), (handle - [0, .06, 0], (.014, .014, .16))):
        made = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(at) @ Matrix.Diagonal((*size, 1)))
        for q in {q for v in made['verts'] for q in v.link_faces}:
            for loop in q.loops:
                loop[layer] = (0, 0, 0, 1)
                p = np.array(loop.vert.co) - c
                loop[first].uv, loop[second].uv = (p[1], 1 - (p[2] + 1)), (p[0], 1)
    bm.to_mesh(o.data)
    bm.free()


def finish(name, p, f, color, rest, neck):
    o = make(name, p, f)
    layer = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    corner = np.array([v for q in f for v in q])
    layer.data.foreach_set('color', color[corner].astype(np.float32).ravel())
    # glTF로 쓸 때 v가 1 − v로 뒤집힌다.
    for label, uv in (('rest', np.c_[rest[:, 0], 1 - rest[:, 2]]), ('more', np.c_[rest[:, 1], 1 - (rest[:, 2] - neck)])):
        o.data.uv_layers.new(name=label).data.foreach_set('uv', uv[corner].astype(np.float32).ravel())
    o.data.shade_smooth()
    return o


made, walkers, clips, rests = [], [], {}, {}
for name, triangles in [(n, t) for n in PEOPLE for t in (3600, 900)]:
    base, p, f, color, w, names, bones, prop = person(name, triangles)
    detailed = triangles > 1000
    neck = JOINTS[PEOPLE[name][0]]['neck']
    for stand, directions in (('umbrella', STANDS[HOLDING.get(name, 'umbrella')]), ('idle', STANDS[IDLE[name]])):
        q = pose(p, w, names, bones, directions)
        q[:, 2] -= q[:, 2].min()
        o = finish(f'{name}_{stand}' + ('' if detailed else '_lod'), q, f, color, p, neck)
        side = names.index('handL' if stand == 'umbrella' else 'handR')
        add_prop(o, prop, q[w[:, side] > .8].mean(0))
        if stand == 'idle' and IDLE[name] == 'film':
            add_prop(o, 'film', q[(w[:, names.index('handL')] > .8) | (w[:, names.index('handR')] > .8)].mean(0))
        if stand == 'umbrella' and detailed:
            print('손', name, np.round(q[w[:, names.index('handR')] > .8].mean(0), 3))
        made.append(o)
    if name in WALKERS and detailed:
        o = finish(f'walk_{name}', p, f, color, p, neck)
        rests[o.name] = np.c_[p[:, 0], p[:, 2], p[:, 1], p[:, 2] - neck]
        walkers.append(o)
        frames = []
        for k in range(FRAMES):
            q = pose(p, w, names, bones, walk(2 * math.pi * k / FRAMES, name in SHELTERED), lean=.05)
            q[:, 2] -= q[:, 2].min()
            o.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
            o.data.update()
            if name in SHELTERED:
                print('걷는 손', name, k, np.round(q[w[:, names.index('handR')] > .8].mean(0), 3))
            frames.append((q, np.array([v.normal for v in o.data.vertices])))
        clips[o.name] = frames
    bpy.data.objects.remove(base)

keep = set(made + walkers)
for o in list(bpy.data.objects):
    if o not in keep:
        bpy.data.objects.remove(o)


def export(objects, path):
    for o in bpy.data.objects:
        o.select_set(o in objects)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_texcoords=True, export_apply=False)


export(made, OUT / 'people.glb')
# 걷기는 정점 순서를 직접 정해 우리 형식으로 쓴다: 색(u8×4), 자세 잡기 전의 위치(mm, int16×4: x, 높이, 앞뒤, 목에서 잰 높이), 삼각형, 프레임별 위치(mm, int16)·법선(int8×3+0). 축은 glTF와 같다(+Y 위, 얼굴은 +Z).
index, blob = {}, b''
for o in walkers:
    faces = np.array([q.vertices for q in o.data.polygons]).astype(np.uint16)
    corner = np.array([c.color for c in o.data.color_attributes['Color'].data])
    color = np.zeros((len(o.data.vertices), 4))
    color[faces.ravel()] = corner
    index[o.name] = {'vertices': len(color), 'indices': faces.size, 'frames': FRAMES, 'offset': len(blob)}
    swap = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], -1)
    blob += np.round(color * 255).astype(np.uint8).tobytes()
    blob += np.round(rests[o.name] * 1000).astype(np.int16).tobytes()
    blob += faces.tobytes() + bytes(-faces.nbytes % 4)
    for q, n in clips[o.name]:
        blob += np.c_[np.round(swap(q) * 1000), np.zeros(len(q))].astype(np.int16).tobytes()
        blob += np.c_[np.round(swap(n) * 127), np.zeros(len(n))].astype(np.int8).tobytes()
(OUT / 'walkers.json').write_text(json.dumps(index))
(OUT / 'walkers.bin').write_bytes(blob)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'people.blend'), copy=True)

# 확인용 렌더
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'VERTEX'
scene.render.resolution_x, scene.render.resolution_y = 1800, 900
row = made + walkers
for i, o in enumerate(row):
    o.location = ((i % 8) * .95, 0, -(i // 8) * 2.1 + 2.1)
    o.rotation_euler = (0, 0, .5)
camera = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
scene.collection.objects.link(camera)
camera.data.type, camera.data.ortho_scale = 'ORTHO', 8.6
camera.location, camera.rotation_euler = (3.4, -10, -.1), (math.pi / 2, 0, 0)
scene.camera = camera
scene.render.filepath = str(OUT / 'people.png')
bpy.ops.render.render(write_still=True)
print('DONE', [(o.name, len(o.data.polygons)) for o in row])
