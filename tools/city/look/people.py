"""보행자 메시: Blender 사람 기본 메시(CC0)에 옷·머리·가방을 입히고 자세를 잡는다.

blender -b <human_base_meshes_bundle.blend> --python tools/city/look/people.py -- <출력 폴더>
people.glb(선 자세), walkers.glb + walkers.bin(걷기 12프레임의 위치·법선 int16)과 people.blend(실내 렌더용)를 쓴다.
정점 색은 옷 구분 가중치다: R 상의, G 하의, B 피부, 모두 0이면 머리카락·신발·가방.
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
    'woman_coat': ('female', .45, 'pants', .30, 'long', 'tote'),
    'woman_skirt': ('female', .82, 'skirt', .42, 'bob', 'tote'),
    'woman_jacket': ('female', .78, 'pants', .10, 'long', 'backpack'),
}
WALKERS = ['man_jacket', 'man_coat', 'woman_coat', 'woman_skirt']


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


def person(name, triangles=2400):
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
    grow[torso & arm] = .02
    if lower == 'pants':
        grow[leg & ~torso] = .017
        grow[leg & (z < .5)] = .024
    head_top = (z > j['neck'] + .175) | ((y > -.045) & (z > j['neck'] + .06))
    grow[head_top] = .018
    grow[z < .09] = np.maximum(grow[z < .09], .008)
    for i, p in enumerate(base.data.vertices):
        p.co = Vector(v[i] + normals[i] * grow[i])
    shells = [base]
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
        skin = np.maximum(skin, np.where(arm, 0, soft(cuff - z) * soft(z - .1)) * (.55 if lower == 'skirt' else 1))
    color = np.stack([top, bottom, skin], -1)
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


UMBRELLA = {'armR': d(-.25, -.1, -1), 'foreR': d(.12, -.85, .35), 'handR': d(.1, -.7, .6)}
STANDS = {
    'umbrella': {**UMBRELLA, 'armL': d(.12, .05, -1), 'foreL': d(.05, -.18, -1), 'thighL': d(.05, 0, -1), 'shinL': d(.03, .05, -1), 'thighR': d(-.08, -.05, -1), 'shinR': d(-.03, .08, -1)},
    'phone': {'armL': d(.16, -.12, -1), 'foreL': d(-.25, -.85, .35), 'handL': d(-.3, -.7, .5), 'armR': d(-.12, .02, -1), 'foreR': d(-.02, -.2, -1),
              'thighL': d(.07, -.06, -1), 'shinL': d(.03, .1, -1), 'thighR': d(-.04, .0, -1), 'shinR': d(-.02, .04, -1), 'head': d(0, -.42, 1)},
}


def walk(t):
    out = {**UMBRELLA}
    for side, x, phase in (('L', 1, 0), ('R', -1, math.pi)):
        a = t + phase
        swing = .42 * math.sin(a)
        knee = .12 + .75 * max(0, math.sin(a + 1.15)) ** 2 * (1 if math.cos(a) > -.3 else .35)
        out[f'thigh{side}'] = d(.035 * x, -math.sin(swing), -math.cos(swing))
        out[f'shin{side}'] = d(.02 * x, -math.sin(swing - knee), -math.cos(swing - knee))
        toe = .28 * max(0, -math.sin(a)) + swing * .25
        out[f'foot{side}'] = d(.12 * x, -math.cos(toe), -.32 - math.sin(toe) * .7)
    s = -.38 * math.sin(t)
    out['armL'] = d(.12, -math.sin(s), -math.cos(s))
    out['foreL'] = d(.05, -math.sin(s + .28), -math.cos(s + .28))
    return out


def add_prop(o, prop, wrist):
    if prop not in ('briefcase', 'tote'):
        return
    sx, sy, sz = (.04, .17, .12) if prop == 'briefcase' else (.045, .14, .15)
    c = wrist + np.array([.0, -.02, -.16 - sz])
    bm = bmesh.new()
    bm.from_mesh(o.data)
    layer = bm.loops.layers.float_color.get('Color')
    made = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((sx * 2, sy * 2, sz * 2, 1)))
    for q in {q for v in made['verts'] for q in v.link_faces}:
        for loop in q.loops:
            loop[layer] = (0, 0, 0, 1)
    bm.to_mesh(o.data)
    bm.free()


def finish(name, p, f, color):
    o = make(name, p, f)
    layer = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    corner = np.array([v for q in f for v in q])
    layer.data.foreach_set('color', np.c_[color[corner], np.ones(len(corner))].astype(np.float32).ravel())
    o.data.shade_smooth()
    return o


made, walkers, clips = [], [], {}
for name, triangles in [(n, t) for n in PEOPLE for t in (2400, 520)]:
    base, p, f, color, w, names, bones, prop = person(name, triangles)
    detailed = triangles > 1000
    for stand, directions in STANDS.items():
        q = pose(p, w, names, bones, directions)
        q[:, 2] -= q[:, 2].min()
        o = finish(f'{name}_{stand}' + ('' if detailed else '_lod'), q, f, color)
        side = names.index('handL' if stand == 'umbrella' else 'handR')
        add_prop(o, prop, q[w[:, side] > .8].mean(0))
        made.append(o)
    if name in WALKERS and detailed:
        o = finish(f'walk_{name}', p, f, color)
        walkers.append(o)
        frames = []
        for k in range(FRAMES):
            q = pose(p, w, names, bones, walk(2 * math.pi * k / FRAMES), lean=.05)
            q[:, 2] -= q[:, 2].min()
            o.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
            o.data.update()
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
                              export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_texcoords=False, export_apply=False)


export(made, OUT / 'people.glb')
# 걷기는 정점 순서를 직접 정해 우리 형식으로 쓴다: 색(u8×4), 삼각형, 프레임별 위치(mm, int16)·법선(int8×3+0). 축은 glTF와 같다(+Y 위, 얼굴은 +Z).
index, blob = {}, b''
for o in walkers:
    faces = np.array([q.vertices for q in o.data.polygons]).astype(np.uint16)
    corner = np.array([c.color for c in o.data.color_attributes['Color'].data])[:, :3]
    color = np.zeros((len(o.data.vertices), 3))
    color[faces.ravel()] = corner
    index[o.name] = {'vertices': len(color), 'indices': faces.size, 'frames': FRAMES, 'offset': len(blob)}
    swap = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], -1)
    blob += np.c_[np.round(color * 255), np.full(len(color), 255)].astype(np.uint8).tobytes()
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
