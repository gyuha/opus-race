"""동상의 몸: Blender 사람 기본 메시(CC0)에 손가락까지 뼈대를 넣고 자세를 잡는다. 단위는 사람 크기(m), 얼굴은 -Y, 위는 +Z."""
import heapq
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[4]
HUMAN = next((ROOT / '.cache/human').glob('*/human_base_meshes_bundle.blend'))
WORK = ROOT / '.cache/statue/work'
JOINTS = dict(hip=(.09, .01, .88), knee=(.135, .02, .48), ankle=(.17, .05, .085), toe=(.2, -.1, .02),
              shoulder=(.165, .02, 1.36), elbow=(.285, .006, 1.095), wrist=(.375, -.064, .872))
FINGERS = ('thumb', 'index', 'middle', 'ring', 'pinky')


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mesh(name, v, f, smooth=True):
    m = bpy.data.meshes.new(name)
    m.from_pydata(np.asarray(v, float).tolist(), [], [tuple(int(i) for i in q) for q in f])
    m.update()
    if smooth:
        m.shade_smooth()
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def verts(o):
    v = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', v)
    return v.reshape(-1, 3).astype(float)


def solid(o, name=None):
    """모디파이어를 다 적용한 사본."""
    dg = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    m.transform(o.matrix_world)
    m.shade_smooth()
    c = bpy.data.objects.new(name or o.name + '_solid', m)
    bpy.context.scene.collection.objects.link(c)
    return c


def modify(o, kind, **values):
    m = o.modifiers.new(kind, kind)
    for k, x in values.items():
        setattr(m, k, x)
    return m


def apply(o, kind, **values):
    m = modify(o, kind, **values)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)
    return o


def _finger_joints(v, edges):
    """왼손(+x)의 손끝에서 표면을 따라 잰 고리의 중심으로 마디를 찾는다. 이름 → 네 점(뿌리부터 끝)."""
    near = {}
    for a, b in edges:
        d = float(np.linalg.norm(v[a] - v[b]))
        near.setdefault(a, []).append((b, d))
        near.setdefault(b, []).append((a, d))
    hand = {i for i in np.nonzero((v[:, 0] > .3) & (v[:, 2] > .55) & (v[:, 2] < .9))[0]}

    def walk(start):
        dist, heap = {s: 0. for s in start}, [(0., s) for s in start]
        while heap:
            d, i = heapq.heappop(heap)
            if d > dist[i]:
                continue
            for j, e in near[i]:
                if j in hand and d + e < dist.get(j, 9):
                    dist[j] = d + e
                    heapq.heappush(heap, (d + e, j))
        return dist

    wrist = [i for i in hand if v[i, 2] > .875]
    far = walk(wrist)
    # 둘레 12mm 안에서 가장 먼 점들이 손끝이다.
    tips = []
    for i in sorted(far, key=far.get, reverse=True):
        if all(np.linalg.norm(v[i] - v[j]) > .018 for j in tips) and all(far[k] <= far[i] for k in far if np.linalg.norm(v[k] - v[i]) < .011):
            tips.append(i)
        if len(tips) == 5:
            break
    # 엄지는 가장 앞(-y)이고 나머지는 앞에서 뒤로 검지…소지
    tips.sort(key=lambda i: v[i, 1])
    out = {}
    for name, tip in zip(FINGERS, tips):
        d = walk([tip])
        ring = lambda r: np.mean([v[i] for i in d if abs(d[i] - r) < .006], 0)
        long = {'thumb': (.027, .052), 'index': (.024, .046), 'middle': (.026, .05), 'ring': (.025, .048), 'pinky': (.021, .038)}[name]
        a, b = ring(long[0] + .006), ring(long[1] + .006)
        root = b + (b - a) / np.linalg.norm(b - a) * {'thumb': .036, 'index': .041, 'middle': .045, 'ring': .042, 'pinky': .034}[name]
        out[name] = [root, b, a, v[tip]]
    return out


class Figure:
    def __init__(self, wide=1.0):
        """wide: 목 아래를 옆으로 넓히는 비율(앞뒤로는 그 절반)."""
        self.wide = wide
        with bpy.data.libraries.load(str(HUMAN), link=False) as (src, dst):
            dst.objects = ['GEO-body_male_realistic', 'GEO-body_male_realistic.eye.L', 'GEO-body_male_realistic.eye.R']
        self.body, *self.eyes = dst.objects
        for o in dst.objects:
            bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.update()
        v = verts(self.body)
        shift = Matrix.Translation((-(v[:, 0].min() + v[:, 0].max()) / 2, 0, -v[:, 2].min()))
        base = self.body.matrix_world.copy()
        for o in self.eyes:
            o.data.transform(shift @ base.inverted() @ o.matrix_world)
            o.parent, o.matrix_world = None, Matrix()
        self.body.data.transform(shift)
        self.body.parent, self.body.matrix_world = None, Matrix()
        v = verts(self.body)
        k = np.clip((1.47 - v[:, 2]) / .07, 0, 1) * (wide - 1)
        v[:, 0] *= 1 + k
        v[:, 1] = .02 + (v[:, 1] - .02) * (1 + k * .5)
        self.body.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
        self.body.data.update()
        self.rig()

    def rig(self):
        v = verts(self.body)
        self.fingers = _finger_joints(v, [tuple(e.vertices) for e in self.body.data.edges])
        arm = bpy.data.objects.new('rig', bpy.data.armatures.new('rig'))
        bpy.context.scene.collection.objects.link(arm)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        E = arm.data.edit_bones

        def bone(name, a, b, parent=None):
            e = E.new(name)
            e.head, e.tail = Vector(a), Vector(b)
            if parent:
                e.parent = E[parent]

        bone('pelvis', (0, .02, .9), (0, .015, 1.04))
        bone('spine', (0, .015, 1.04), (0, .02, 1.2), 'pelvis')
        bone('chest', (0, .02, 1.2), (0, .03, 1.42), 'spine')
        bone('neck', (0, .03, 1.42), (0, .01, 1.5), 'chest')
        bone('head', (0, .01, 1.5), (0, -.02, 1.68), 'neck')
        for s, x in (('L', 1), ('R', -1)):
            p = {k: (a * x * self.wide, .02 + (b - .02) * (1 + (self.wide - 1) * .5), c) for k, (a, b, c) in JOINTS.items()}
            bone('clavicle' + s, (.03 * x, 0, 1.38), p['shoulder'], 'chest')
            bone('arm' + s, p['shoulder'], p['elbow'], 'clavicle' + s)
            bone('fore' + s, p['elbow'], p['wrist'], 'arm' + s)
            m = self.fingers['middle'][0]
            bone('hand' + s, p['wrist'], (m[0] * x, m[1], m[2]), 'fore' + s)
            for name, joints in self.fingers.items():
                q = [(a * x, b, c) for a, b, c in joints]
                for k in range(3):
                    bone(f'{name}{k}{s}', q[k], q[k + 1], f'{name}{k - 1}{s}' if k else 'hand' + s)
            bone('thigh' + s, p['hip'], p['knee'], 'pelvis')
            bone('shin' + s, p['knee'], p['ankle'], 'thigh' + s)
            bone('foot' + s, p['ankle'], p['toe'], 'shin' + s)
        bpy.ops.object.mode_set(mode='OBJECT')
        self.arm, self.wrist = arm, np.array(arm.data.bones['handL'].head_local)
        multires = self.body.modifiers[0]
        levels, multires.levels = multires.levels, 0
        bpy.ops.object.select_all(action='DESELECT')
        self.body.select_set(True)
        arm.select_set(True)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        self.body.parent = None
        # 뼈대가 먼저 저해상도 몸을 움직이고 그 위에 멀티레스의 세부가 얹힌다.
        bpy.context.view_layer.objects.active = self.body
        bpy.ops.object.modifier_move_to_index(modifier=self.body.modifiers[-1].name, index=0)
        multires.levels = levels
        for o in self.eyes:
            g = o.vertex_groups.new(name='head')
            g.add(range(len(o.data.vertices)), 1, 'REPLACE')
            modify(o, 'ARMATURE', object=arm)

    def pose(self, goal, t=1.0):
        """goal: 뼈 → 향할 방향, 또는 (방향, 옆 방향) 또는 회전행렬. 세계 좌표다. 나머지는 부모와 함께 돈다. curl은 굽힘 각도(손가락)."""
        rest = {b.name: b.matrix_local.to_3x3() for b in self.arm.data.bones}
        world = {}
        for b in self.arm.data.bones:   # 부모가 먼저 온다
            r0 = world[b.parent.name] if b.parent else Matrix.Identity(3)
            g = goal.get(b.name)
            along = r0 @ (b.tail_local - b.head_local).normalized()
            if g is None:
                r = r0
            elif isinstance(g, Matrix):
                r = Matrix.Identity(3).to_quaternion().slerp(g.to_quaternion(), t).to_matrix() if b.parent is None else r0 @ Matrix.Identity(3).to_quaternion().slerp(g.to_quaternion(), t).to_matrix()
            else:
                want, twist = g if isinstance(g[0], (tuple, list, np.ndarray)) else (g, 0)
                q = along.rotation_difference(Vector(want).normalized())
                q = Matrix.Identity(3).to_quaternion().slerp(q, t)
                r = q.to_matrix() @ r0
                r = Matrix.Rotation(twist * t, 3, q @ along) @ r
            world[b.name] = r
            p = self.arm.pose.bones[b.name]
            p.rotation_mode = 'QUATERNION'
            # 전역 회전 r = 부모 r0 @ (rest q rest^-1)
            local = rest[b.name].inverted() @ (r0.inverted() @ r) @ rest[b.name]
            p.rotation_quaternion = local.to_quaternion()
        bpy.context.view_layer.update()

    def rest(self, goal):
        """이 자세를 새 기본 자세로 삼는다. 옷을 겹치지 않게 재단하려고 팔을 벌려 둔다."""
        self.pose(goal)
        multires = self.body.modifiers['Multires']
        levels, multires.levels = multires.levels, 0
        multires.show_viewport = False
        for o in (self.body, *self.eyes):
            done = solid(o)
            o.data.vertices.foreach_set('co', verts(done).astype(np.float32).ravel())
            o.data.update()
            bpy.data.objects.remove(done)
        multires.show_viewport, multires.levels = True, levels
        self.fingers = {k: [self.at(f'{k}{i}L') for i in range(3)] + [self.at(f'{k}2L', True)] for k in FINGERS}
        self.wrist = self.at('handL')
        bpy.ops.object.select_all(action='DESELECT')
        bpy.context.view_layer.objects.active = self.arm
        self.arm.select_set(True)
        bpy.ops.object.mode_set(mode='POSE')
        bpy.ops.pose.armature_apply()
        bpy.ops.object.mode_set(mode='OBJECT')

    def key(self, frame):
        for p in self.arm.pose.bones:
            p.keyframe_insert('rotation_quaternion', frame=frame)
            p.keyframe_insert('location', frame=frame)

    def at(self, bone, tail=False):
        p = self.arm.pose.bones[bone]
        return np.array(p.tail if tail else p.head)

    def curl(self, side, amounts, gather=0.0):
        """손가락을 손바닥 쪽으로 굽히는 회전. amounts: 이름 → 마디 셋의 각도, 또는 마디마다 향할 (손바닥, 손끝, 집게) 방향. gather는 벌어진 손가락을 가운뎃손가락 쪽으로 모으는 정도."""
        x = 1 if side == 'L' else -1
        f = {k: [Vector((p[0] * x, p[1], p[2])) for p in q] for k, q in self.fingers.items()}
        across = (f['index'][0] - f['pinky'][0]).normalized()
        down = (f['middle'][0] - Vector(self.wrist * [x, 1, 1])).normalized()
        palm = -across.cross(down).normalized() * x         # 손바닥이 보는 쪽
        out = {}
        for name, angles in amounts.items():
            so_far = Matrix.Identity(3)
            for k, a in enumerate(angles):
                d = (f[name][k + 1] - f[name][k]).normalized()
                if isinstance(a, tuple):
                    want = palm * a[0] + down * a[1] + across * a[2]
                    out[f'{name}{k}{side}'] = d.rotation_difference(so_far.inverted() @ want).to_matrix()
                    so_far = so_far @ out[f'{name}{k}{side}']
                    continue
                axis = d.cross(palm).normalized()
                out[f'{name}{k}{side}'] = Matrix.Rotation(a, 3, axis)
                if gather and k == 0 and name != 'thumb':
                    flat = lambda q: (q - palm * q.dot(palm)).normalized()
                    turn = flat(d).rotation_difference(flat(f['middle'][1] - f['middle'][0]))
                    out[f'{name}{k}{side}'] = Matrix.Identity(3).to_quaternion().slerp(turn, gather).to_matrix() @ out[f'{name}{k}{side}']
        return out


# ── 확인용 그림 ───────────────────────────────────────────────
def lettering(name, text, height, depth, font='gowun', upright=True, fine=4):
    """저장소가 쓰는 글꼴로 만든 도드라진 글자. 앞(-Y)을 보고 가운데가 원점이다."""
    c = bpy.data.curves.new(name, 'FONT')
    c.body, c.font = text, bpy.data.fonts.load(str(ROOT / f'.cache/seoul/fonts/{font}.ttf'), check_existing=True)
    c.size, c.extrude, c.bevel_depth, c.resolution_u = height, depth, depth * .25 * (fine > 2), fine
    c.align_x, c.align_y = 'CENTER', 'CENTER'
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    done = solid(o, name)
    bpy.data.objects.remove(o)
    if upright:
        done.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    return done


def shots(out, views, size=900, engine='BLENDER_WORKBENCH'):
    """views: 이름 → (겨눌 곳, 방위각, 폭, 올려보는 각)."""
    s = bpy.context.scene
    s.render.engine = engine
    d = s.display.shading
    d.light, d.show_cavity, d.cavity_type, d.color_type, d.single_color = 'STUDIO', True, 'BOTH', 'SINGLE', (.55, .45, .34)
    s.render.resolution_x = s.render.resolution_y = size
    camera = bpy.data.objects.get('eye') or bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
    if camera.name not in s.collection.objects:
        s.collection.objects.link(camera)
    s.camera, camera.data.type = camera, 'ORTHO'
    for name, (at, yaw, width, pitch) in views.items():
        d = Vector((math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), math.sin(pitch)))
        camera.location, camera.rotation_euler, camera.data.ortho_scale = Vector(at) + d * 5, (-d).to_track_quat('-Z', 'Y').to_euler(), width
        s.render.filepath = f'{out}_{name}.png'
        bpy.ops.render.render(write_still=True)


def bone_matrix(figure, name):
    """기본 자세에서 만든 부품을 자세 잡은 뼈로 옮기는 행렬."""
    return figure.arm.pose.bones[name].matrix @ figure.arm.data.bones[name].matrix_local.inverted()


def carry(objects, matrix):
    for o in objects:
        base = o.data.attributes.get('base')                # carve.based
        if base:
            p, m = np.empty(len(o.data.vertices) * 3, np.float32), np.array(matrix)
            base.data.foreach_get('vector', p)
            base.data.foreach_set('vector', (p.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]).astype(np.float32).ravel())
        o.data.transform(matrix)
        o.data.update()
    return objects


def sculpt(figure, moves):
    """기본 메시의 얼굴을 부드럽게 민다. moves: (가운데, 반지름, 옮김). x가 0이 아니면 좌우 대칭으로 함께 민다."""
    v = verts(figure.body)
    out = v.copy()
    for c, r, d in moves:
        for s in ((1, -1) if c[0] else (1,)):
            w = np.exp(-(((v - np.array(c) * [s, 1, 1]) / r) ** 2).sum(1))
            out += w[:, None] * np.array(d) * [s, 1, 1]
    figure.body.data.vertices.foreach_set('co', out.astype(np.float32).ravel())
    figure.body.data.update()


def reopen(path):
    """자세를 잡아 저장한 파일을 다시 연다."""
    bpy.ops.wm.open_mainfile(filepath=str(path))
    f = Figure.__new__(Figure)
    o = bpy.data.objects
    f.arm, f.body = o['rig'], o['GEO-body_male_realistic']
    f.arm.animation_data_clear()
    bones = f.arm.data.bones
    f.fingers = {k: [np.array(bones[f'{k}{i}L'].head_local) for i in range(3)] + [np.array(bones[f'{k}2L'].tail_local)] for k in FINGERS}
    f.wrist = np.array(bones['handL'].head_local)
    f.fingers_root = np.array(f.arm.data.bones['handL'].tail_local)
    f.eyes = [o['GEO-body_male_realistic.eye.L'], o['GEO-body_male_realistic.eye.R']]
    return f


def flesh(figure, level=3, hands=True, below=1.40, head=True):
    """머리와 손만 남긴 고해상도 살. 기본 자세의 좌표에서 어디인지로 고른다."""
    multires = figure.body.modifiers['Multires']
    multires.show_viewport = False
    rest = verts(figure.body)
    multires.show_viewport = True
    multires.levels = level
    o = solid(figure.body, 'flesh')
    o.hide_render = False
    n = len(rest)
    keep = np.zeros(n, bool)
    if head:
        keep |= rest[:, 2] > below
        keep &= np.abs(rest[:, 0]) < .13
    if hands:
        w = figure.wrist
        d = (figure.fingers_root - w) / np.linalg.norm(figure.fingers_root - w)
        for s in (1, -1):
            keep |= ((rest * [s, 1, 1] - w) @ d > -.09) & (rest[:, 0] * s > .3) & (rest[:, 2] > .4)
    # 멀티레스는 원래 정점을 앞에 그대로 두고 새 정점을 뒤에 붙인다. 면으로 퍼뜨린다.
    sub = 4 ** (level - 1) if level else 1
    face_keep = np.array([keep[list(p.vertices)].all() for p in figure.body.data.polygons])
    corners = np.array([len(p.vertices) for p in figure.body.data.polygons])
    per = np.repeat(face_keep, corners * sub) if level else face_keep
    bad = np.ones(len(o.data.vertices), bool)
    loops = np.empty(len(o.data.loops), np.int32)
    o.data.loops.foreach_get('vertex_index', loops)
    bad[loops.reshape(-1, 4)[per].ravel()] = False
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(bad)[0]], context='VERTS')
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
    bm.to_mesh(o.data)
    bm.free()
    o.data.shade_smooth()
    return o
