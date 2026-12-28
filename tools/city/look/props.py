"""거리 소품을 만든다. blender -b --factory-startup --python tools/city/look/props.py -- <출력 폴더>

메시 하나가 소품 하나다. 정점 색 rgb = 바탕색(선형), a = 스스로 내는 빛(0~1). uv.x = 거칠기, uv.y = 금속성.
Blender의 −y가 소품의 앞이고, 게임에서는 +Z가 된다. 단위는 m.
"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

OUT = Path(sys.argv[sys.argv.index('--') + 1])
OUT.mkdir(parents=True, exist_ok=True)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]


class Prop:
    def __init__(self, name):
        self.name, self.bm = name, bmesh.new()
        self.color = self.bm.loops.layers.float_color.new('Color')
        self.uv = self.bm.loops.layers.uv.new('UVMap')

    def paint(self, faces, color, glow=0.0, rough=.5, metal=0.0):
        c = (*rgb(color), glow)
        for f in faces:
            for loop in f.loops:
                loop[self.color] = c
                loop[self.uv].uv = (rough, 1 - metal)

    def box(self, x, y, z, sx, sy, sz, color, bevel=0.0, turn=0.0, tilt=0.0, **kw):
        """x, y는 중심, z는 바닥."""
        m = Matrix.Translation((x, y, z + sz / 2)) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Diagonal((sx, sy, sz, 1))
        v = bmesh.ops.create_cube(self.bm, size=1, matrix=m)['verts']
        faces = {f for q in v for f in q.link_faces}
        if bevel:
            r = bmesh.ops.bevel(self.bm, geom=list({e for f in faces for e in f.edges}), offset=bevel, segments=2, affect='EDGES', profile=.5)
            faces = {f for q in r['verts'] for f in q.link_faces} | {f for f in faces if f.is_valid}
        self.paint(faces, color, **kw)

    def tube(self, a, b, r, color, r2=None, n=10, **kw):
        a, b = Vector(a), Vector(b)
        d = b - a
        m = Matrix.Translation((a + b) / 2) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
        v = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=m)['verts']
        faces = {f for q in v for f in q.link_faces}
        for f in faces:
            f.smooth = len(f.verts) == 4
        self.paint(faces, color, **kw)

    def ball(self, x, y, z, r, color, squash=1.0, **kw):
        v = bmesh.ops.create_uvsphere(self.bm, u_segments=12, v_segments=8, radius=r, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1, 1, squash, 1)))['verts']
        faces = {f for q in v for f in q.link_faces}
        for f in faces:
            f.smooth = True
        self.paint(faces, color, **kw)

    def loft(self, rings, color, caps=True, **kw):
        rows = [[self.bm.verts.new(p) for p in ring] for ring in rings]
        faces = []
        for a, b in zip(rows, rows[1:]):
            for k in range(len(a)):
                faces.append(self.bm.faces.new((a[k], a[(k + 1) % len(a)], b[(k + 1) % len(a)], b[k])))
        if caps:
            faces += [self.bm.faces.new(rows[0][::-1]), self.bm.faces.new(rows[-1])]
        for f in faces:
            f.smooth = True
        self.paint(faces, color, **kw)
        return faces

    def finish(self):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        mesh = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(mesh)
        o = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(o)
        mesh.color_attributes.active_color = mesh.color_attributes['Color']
        return o


POLE = dict(rough=.45, metal=.4)


def signal(name, lit):
    """가로형 신호등. 운전자가 볼 때 왼쪽부터 초록·노랑·빨강. 원점은 기둥 밑동, 팔은 +x(운전자의 오른쪽)로 뻗는다."""
    p = Prop(name)
    p.tube((0, 0, 0), (0, 0, 6.6), .1, '#8c8f90', .08, **POLE); p.tube((0, 0, 0), (0, 0, .5), .14, '#6c6f70', **POLE)
    p.tube((0, 0, 6.2), (3.6, 0, 6.35), .055, '#8c8f90', **POLE); p.tube((0, 0, 5.4), (1.6, 0, 6.25), .035, '#8c8f90', **POLE)
    c = 3.3
    p.box(c, -.08, 5.72, 1.3, .17, .4, '#c9cccb', bevel=.05, rough=.5)
    for i, (k, on, off) in enumerate((('g', '#12f0b8', '#06281f'), ('y', '#ffb01a', '#2a1c04'), ('r', '#ff1c10', '#2a0705'))):
        x = c + (i - 1) * .4
        p.tube((x, -.165, 5.92), (x, -.185, 5.92), .15, on if lit == k else off, n=20, glow=1.0 if lit == k else 0, rough=.25)
        # 차양: 위쪽 반만 덮고 옆으로 갈수록 짧아져, 아래와 옆에서 등이 가려지지 않는다.
        arc = [math.radians(a) for a in range(20, 161, 14)]
        rim = lambda r, depth: [(x + r * math.cos(a), -.165 - depth * math.sin(a) ** 1.5, 5.92 + r * math.sin(a)) for a in arc]
        for f in p.loft([rim(.168, 0) + rim(.176, 0)[::-1], rim(.168, .13) + rim(.176, .13)[::-1]], '#55595a', rough=.7):
            f.smooth = False
    # 보행자 신호
    p.box(-.02, -.22, 2.6, .34, .2, .8, '#50555a', bevel=.03); g = lit == 'g'
    p.box(-.02, -.33, 3.02, .26, .02, .3, '#2a0705' if not g else '#ff2a1a', glow=.9 if g else 0); p.box(-.02, -.33, 2.67, .26, .02, .3, '#06281f' if g else '#1af0b0', glow=0 if g else .9)
    p.finish()


signal('signal_go', 'g')
signal('signal_stop', 'r')

p = Prop('lamp')  # 가로등: 팔은 −y(앞)로 뻗는다
p.tube((0, 0, 0), (0, 0, 8.6), .1, '#3a3d42', .06, **POLE); p.box(0, 0, 0, .34, .34, .5, '#2e3136', bevel=.03, **POLE)
p.tube((0, 0, 8.25), (0, -2.0, 8.72), .085, '#3a3d42', **POLE); p.box(0, -2.2, 8.68, .32, .9, .13, '#3a3d42', bevel=.03, **POLE)
p.tube((0, 0, 4.4), (0, .75, 4.6), .05, '#3a3d42', **POLE); p.box(0, .85, 4.55, .22, .55, .09, '#3a3d42', **POLE)
# 기둥·팔·머리는 같은 색이고 하늘을 보는 면만 밝다. 어두운 하늘에서는 윗면이, 밝은 유리 앞에서는 아랫면이 윤곽을 잇는다.
p.bm.normal_update()
for f in p.bm.faces:
    if f.normal.z > .25 and f.calc_center_median().z > 1:
        for loop in f.loops:
            loop[p.color] = (*rgb('#aab0b6'), .012)
# 아래로 볼록한 등. 옆에서도 빛나 보인다.
p.box(0, -2.2, 8.63, .24, .7, .06, '#ffe2b8', glow=1); p.box(0, .85, 4.515, .16, .42, .04, '#ffd9a4', glow=.8)
p.finish()

p = Prop('guardpipe')  # 2m 한 칸, x 방향
for x in (-.98, 0):
    p.tube((x, 0, 0), (x, 0, .82), .036, '#c4c3ba', n=7, rough=.35, metal=.2); p.box(x, 0, 0, .15, .13, .016, '#c4c3ba', rough=.35, metal=.2)
for z in (.34, .56, .8):
    p.tube((-1, 0, z), (1, 0, z), .027 if z < .7 else .034, '#c4c3ba', n=6, rough=.35, metal=.2)
p.finish()

p = Prop('bollard')
p.tube((0, 0, 0), (0, 0, .8), .055, '#4a4038', rough=.4, metal=.5); p.ball(0, 0, .82, .065, '#4a4038', .7, rough=.4, metal=.5); p.tube((0, 0, .66), (0, 0, .71), .058, '#f4f0e0', rough=.3)
p.finish()

p = Prop('utility_pole')
p.tube((0, 0, 0), (0, 0, 11), .17, '#8b8a84', .11, n=12, rough=.9); p.tube((0, 0, .6), (0, 0, 2.0), .172, '#d8b02a', n=12, rough=.7)
for z in (10.4, 9.7):
    p.box(0, 0, z, 1.9, .09, .09, '#7c8082', rough=.6, metal=.5)
    for x in (-.85, -.45, .45, .85):
        p.tube((x, 0, z + .09), (x, 0, z + .26), .035, '#d8d8d2', n=8, rough=.3)
p.tube((.36, 0, 8.0), (.36, 0, 8.95), .24, '#9a9d9a', n=14, rough=.6); p.box(.1, 0, 8.4, .3, .1, .1, '#7c8082'); p.box(0, -.2, 5.6, .32, .2, .5, '#a4a7a4', bevel=.02); p.box(-.1, 0, 6.6, 1.0, .06, .06, '#7c8082')
for k in range(12):  # 엇갈려 박은 발판 못
    p.tube((0, 0, 2.6 + k * .45), ((-1) ** k * .27, 0, 2.6 + k * .45), .011, '#7c8082', n=4, rough=.6, metal=.5)
for a in range(6):  # 변압기의 방열판과 뚜껑, 절연관
    t = -.9 + a * .36
    p.box(.36 + .25 * math.cos(t), .25 * math.sin(t), 8.12, .07, .02, .66, '#8d908d', turn=t, rough=.6)
p.tube((.36, 0, 8.95), (.36, 0, 9.0), .26, '#8d908d', n=12, rough=.6)
for y in (-.1, .1):
    p.tube((.36, y, 9.0), (.36, y, 9.2), .03, '#5b4032', n=6, rough=.3); p.tube((.36, y, 9.2), (.45, 0, 9.7), .01, '#151515', n=4, rough=.7)
p.box(-.62, 0, 6.36, .5, .16, .2, '#1d1f21', bevel=.02, rough=.7)  # 통신선 접속함
p.tube((.17, .06, .3), (.13, .05, 6.6), .03, '#8a8c88', n=6, rough=.6); p.tube((.13, .05, 6.6), (.3, 0, 8.05), .018, '#151515', n=5, rough=.7)
for z in (3.1, 5.0, 7.7):
    p.tube((0, 0, z), (0, 0, z + .05), .158, '#7c8082', n=12, rough=.6, metal=.5)
p.finish()

p = Prop('water_tank')
for x in (-1.1, 1.1):
    for y in (-.8, .8):
        p.box(x, y, 0, .12, .12, 1.3, '#6d7072', metal=.4)
p.box(0, 0, 1.2, 2.6, 2.0, .12, '#6d7072'); p.box(0, 0, 1.32, 2.5, 1.9, 1.9, '#b9b6a4', bevel=.05, rough=.7)
for z in (1.9, 2.55):
    p.box(0, 0, z, 2.54, 1.94, .05, '#a5a292', rough=.7)
p.tube((.6, .3, 3.2), (.6, .3, 3.35), .3, '#9a988a', n=14); p.tube((1.32, .3, 0), (1.32, .3, 3.1), .05, '#8a8c8c', n=8)
p.finish()

p = Prop('water_drum')
p.tube((0, 0, 1.1), (0, 0, 3.2), 1.0, '#a9b0b0', n=20, rough=.6); p.tube((0, 0, 3.2), (0, 0, 3.55), 1.0, '#98a0a0', .15, n=20, rough=.6)
for a in range(4):
    x, y = .7 * math.cos(a * 1.57 + .78), .7 * math.sin(a * 1.57 + .78)
    p.box(x, y, 0, .1, .1, 1.1, '#6d7072')
p.finish()

p = Prop('ac_unit')  # 벽걸이 실외기. 벽이 +y
p.box(0, -.2, 0, .82, .32, .6, '#d4d2c8', bevel=.02, rough=.6); p.tube((-.12, -.365, .3), (-.12, -.37, .3), .24, '#3a3c3e', n=18, rough=.8)
for a in range(4):
    t = a * math.pi / 4
    p.box(-.12, -.375, .29, .46, .01, .02, '#a8a69c') if a == 0 else None
p.tube((-.12, -.37, .3), (-.12, -.385, .3), .06, '#a8a69c', n=10); p.box(-.3, -.15, -.08, .05, .36, .08, '#7a7c7c'); p.box(.3, -.15, -.08, .05, .36, .08, '#7a7c7c'); p.tube((.38, -.1, .1), (.38, -.04, -1.6), .03, '#c8c4b4', n=6)
p.finish()

p = Prop('roof_unit')
p.box(0, 0, .15, 2.4, 1.1, 1.6, '#c2c4c0', bevel=.03, rough=.6); p.box(0, -.56, .35, 2.2, .02, 1.1, '#4a4e50', rough=.8); p.box(0, 0, 0, 2.5, .9, .15, '#5a5d5e')
for x in (-.6, .6):
    p.tube((x, 0, 1.75), (x, 0, 1.92), .46, '#8c9090', n=16); p.tube((x, 0, 1.92), (x, 0, 1.93), .4, '#26282a', n=16)
p.finish()

p = Prop('antenna')
p.tube((0, 0, 0), (0, 0, 6), .06, '#c8412a', .03, n=8); p.tube((0, 0, 2), (0, 0, 4), .064, '#e8e8e4', n=8)
for z in (3.6, 4.4, 5.2):
    p.box(0, 0, z, 1.1, .03, .03, '#b0b4b6')
p.tube((0, 0, 6), (0, 0, 6.12), .07, '#5a5d5e'); p.ball(0, 0, 6.22, .13, '#ff1a0c', glow=1)
p.finish()

p = Prop('barricade')  # A형 바리케이드
for y in (-.28, .28):
    for x in (-.5, .5):
        p.tube((x, y, 0), (x, 0, .95), .02, '#d8a020', n=6)
for i in range(6):
    p.box((i - 2.5) * .2, -.13, .62, .2, .03, .2, '#f2c010' if i % 2 else '#151515', tilt=-.28, rough=.4); p.box((i - 2.5) * .2, -.22, .3, .2, .03, .14, '#151515' if i % 2 else '#f2c010', tilt=-.28, rough=.4)
# 점멸등: 검은 건전지함 위에 앞뒤를 보는 호박색 렌즈
p.box(0, 0, .95, .15, .10, .09, '#26282a', bevel=.012, rough=.6); p.tube((0, -.028, 1.115), (0, .028, 1.115), .088, '#26282a', n=14, rough=.6)
for y in (-1, 1):
    p.tube((0, y * .028, 1.115), (0, y * .046, 1.115), .074, '#ff8a08', .058, n=14, glow=.13, rough=.2)
p.finish()

p = Prop('tube')  # 고가 밑 천장등. 바닥에서 4.4m
p.box(0, 0, 4.42, .16, 1.5, .09, '#c9cdcc'); p.box(0, 0, 4.4, .1, 1.4, .025, '#eef6ff', glow=.8)
for y in (-.55, .55):
    p.tube((0, y, 4.5), (0, y, 5.6), .012, '#50555a', n=5)
p.finish()

p = Prop('hoarding')  # 공사장 가림막 3m 한 칸. 위에 줄조명이 있다
for i in range(6):
    p.box((i - 2.5) * .5, 0, .12, .485, .04, 2.9, '#d9dcdc', rough=.35)
p.box(0, .05, 0, 3.0, .1, .14, '#6b6f70'); p.box(0, -.02, 3.0, 3.0, .07, .07, '#8f9496', rough=.3, metal=.6)
p.box(0, -.022, .5, 3.0, .006, .16, '#1f8f5a', rough=.4)
p.tube((0, 0, 3.0), (0, -.35, 3.25), .015, '#50555a'); p.box(0, -.38, 3.22, .5, .12, .06, '#50555a'); p.box(0, -.38, 3.205, .44, .08, .015, '#fff2dc', glow=.7)
p.finish()

p = Prop('water_barrier')  # 물 채운 방호통 두 개
for x, c in ((-.5, '#e8541c'), (.5, '#f2f2ee')):
    p.box(x, 0, 0, .96, .46, .3, c, bevel=.04, rough=.45); p.box(x, 0, .28, .92, .3, .42, c, bevel=.05, rough=.45); p.box(x, 0, .68, .9, .2, .1, c, bevel=.03, rough=.45)
    p.box(x, 0, .42, .8, .312, .1, '#f8f8f4' if x < 0 else '#e8541c', rough=.2)
p.finish()

p = Prop('beacon')  # 공사용 점멸등
p.box(0, 0, 0, .4, .4, .06, '#202224'); p.tube((0, 0, 0), (0, 0, 1.25), .03, '#e8a81c', n=8); p.box(0, -.02, 1.2, .2, .1, .24, '#2a2c2e', bevel=.02)
p.tube((0, -.07, 1.32), (0, -.09, 1.32), .085, '#ff5a14', n=16, glow=.2); p.tube((0, .05, 1.32), (0, .03, 1.32), .085, '#ff5a14', n=16, glow=.2)
p.finish()

p = Prop('wagon')  # 가게 앞에 내놓은 상품 수레. 폭 1.2m
p.box(0, 0, .12, 1.2, .62, .5, '#d8322c', rough=.4); p.box(0, 0, .6, 1.24, .66, .05, '#f0f0ec')
for x in (-.5, .5):
    p.tube((x, .26, .6), (x, .26, 1.62), .015, '#c8ccd0', n=6); p.tube((x, -.2, .06), (x, -.26, .06), .06, '#1a1a1a', n=8)
colors = ['#d6262e', '#f3c51d', '#1f64b3', '#2a9a4a', '#ef7a1a', '#ffffff', '#e65c9c', '#13a3b8']
for row, (y, z) in enumerate(((-.2, .65), (0, .72), (.19, .8))):
    for i in range(11):
        c = colors[(i * 5 + row * 3) % 8]
        p.box(-.54 + i * .108, y, z, .095, .15, .17 + (i * 7 % 4) * .012, c, rough=.35); p.box(-.54 + i * .108, y - .077, z + .06, .07, .004, .05, colors[(i * 3 + row) % 8], rough=.35)
# 글자가 적힌 표지는 dress.py가 봉 사이에 건다.
p.finish()

p = Prop('cone')
p.box(0, 0, 0, .36, .36, .04, '#e0421a'); p.tube((0, 0, .04), (0, 0, .68), .13, '#e8481c', .03, n=14); p.tube((0, 0, .34), (0, 0, .48), .088, '#f8f8f4', .061, n=14)
p.finish()

p = Prop('umbrella')  # 투명 비닐우산: 천만. 원점은 손잡이 위치
rings = []
for r, z in ((.02, .98), (.2, .95), (.36, .87), (.48, .74), (.53, .64)):
    rings.append([(r * math.cos(t * math.pi / 8) * (1 if t % 2 == 0 or r < .3 else .95), r * math.sin(t * math.pi / 8) * (1 if t % 2 == 0 or r < .3 else .95), z) for t in range(16)])
p.loft(rings, '#e8f2f6', caps=False, rough=.08)
p.finish()
p = Prop('umbrella_shaft')  # 대와 손잡이
p.tube((0, 0, -.12), (0, 0, 1.06), .015, '#3c4147', n=6, rough=.3); p.tube((0, 0, -.22), (0, 0, .02), .021, '#f4f4f4', n=6)
for a, b in (((0, 0, -.22), (0, -.02, -.27)), ((0, -.02, -.27), (0, -.07, -.28)), ((0, -.07, -.28), (0, -.1, -.23))):
    p.tube(a, b, .017, '#f4f4f4', n=6)
p.finish()
p = Prop('umbrella_ribs')
for t in range(8):
    a = t * math.pi / 4
    pts = [(r * math.cos(a), r * math.sin(a), z - .006) for r, z in ((.02, .98), (.36, .87), (.53, .64))]
    for q, w in zip(pts, pts[1:]):
        p.tube(q, w, .006, '#8b9298', n=4)
p.finish()

p = Prop('conduit')  # 고가 밑 벽의 전선관 3m 한 칸. 벽이 +y
for z, r in ((4.32, .055), (4.46, .035), (4.55, .035)):
    p.tube((-1.5, -.1, z), (1.5, -.1, z), r, '#8d9290', n=10, rough=.5, metal=.3)
for x in (-1.0, .5):
    p.box(x, -.06, 4.22, .05, .12, .42, '#6a6e6e', rough=.6, metal=.4)
p.finish()
p = Prop('downpipe')  # 벽을 타고 내려오는 배수관과 분전함. 벽이 +y
p.tube((0, -.1, .15), (0, -.1, 5.2), .075, '#7e837f', n=12, rough=.55)
p.tube((.24, -.07, 1.75), (.24, -.07, 4.4), .025, '#8d9290', n=8, rough=.5, metal=.3)
for z in (.5, 1.9, 3.3, 4.7):
    p.box(0, -.07, z, .22, .16, .05, '#5c6060', rough=.6, metal=.4)
p.box(.3, -.11, 1.15, .42, .2, .62, '#a9ada6', bevel=.015, rough=.5); p.box(.3, -.215, 1.6, .12, .01, .08, '#f2c010', rough=.5)
p.finish()

p = Prop('gantry')  # 도로 안내 표지의 기둥. 팔은 +x
p.tube((0, 0, 0), (0, 0, 7.6), .13, '#9a9d9e', .1, **POLE)
for z in (5.9, 7.2):
    p.tube((0, .08, z), (5.4, .08, z), .05, '#9a9d9e', **POLE)
p.finish()
p = Prop('post')
p.tube((0, 0, 0), (0, 0, 3.0), .03, '#c4c6c4', **POLE)
p.finish()

# ── 택시: 키 큰 해치백 ────────────────────────────────────────
p = Prop('taxi')
G, L = '#1a6a3c', 4.4
def section(y, half, low, high, crown=.0, n=7):
    """차체 가로 단면: 아래에서 위로, 옆면이 살짝 부푼 모양."""
    right = [(half * s, y, low + (high - low) * t) for s, t in ((.86, 0), (.97, .12), (1.0, .4), (.99, .7), (.95, .92), (.82, 1.0), (.4, 1.0 + crown))]
    return right + [(-x, yy, z) for x, yy, z in right[::-1]]
stations = [(-2.2, .60, .32, .62), (-2.16, .72, .26, .74), (-2.0, .80, .22, .84), (-1.5, .84, .2, .93), (-1.0, .845, .2, .99), (0, .85, .2, 1.02), (1.2, .85, .2, 1.04), (1.9, .83, .22, 1.04), (2.12, .8, .27, 1.0), (2.2, .74, .34, .9)]
p.loft([section(*s, crown=.015) for s in stations], G, rough=.25, metal=.1)
cabin = [(-1.12, .74, .97, .99), (-.62, .72, .97, 1.44), (-.2, .70, .97, 1.66), (.4, .70, .97, 1.72), (1.2, .70, .97, 1.71), (1.75, .69, .97, 1.62), (2.1, .67, .97, 1.05)]
p.loft([[(h * s, y, lo + (hi - lo) * t) for s, t in ((1.12, 0), (1.06, .5), (.97, .9), (.8, .98))] + [(-h * s, y, lo + (hi - lo) * t) for s, t in ((.8, .98), (.97, .9), (1.06, .5), (1.12, 0))] for y, h, lo, hi in cabin], '#0a0d10', rough=.08)
p.loft([[(x, y, z + .012) for x in (-.62, -.3, .3, .62)] + [(x, y, z - .03) for x in (.62, .3, -.3, -.62)] for y, z in ((-.35, 1.61), (-.1, 1.68), (.4, 1.73), (1.2, 1.72), (1.72, 1.64))], G, rough=.25, metal=.1)
for x in (-1, 1):
    for y, z0, y1, z1 in ((-1.1, 1.0, -.25, 1.63), (.25, 1.0, .27, 1.7), (1.2, 1.0, 1.22, 1.69), (2.0, 1.02, 1.72, 1.62)):
        p.tube((x * .8, y, z0), (x * .66, y1, z1), .035, G, n=6, rough=.3)
    for y in (-1.36, 1.38):
        p.tube((x * .66, y, .32), (x * .865, y, .32), .32, '#0b0b0c', n=22, rough=.9); p.tube((x * .86, y, .32), (x * .872, y, .32), .2, '#b4b8bc', n=16, rough=.3, metal=.9); p.tube((x * .55, y, .36), (x * .852, y, .36), .37, '#050505', n=20, rough=1)
    p.box(x * .6, -2.14, .62, .3, .1, .13, '#fff2d8', bevel=.02, glow=.9); p.box(x * .7, 2.16, .72, .14, .08, .34, '#ff1a10', bevel=.02, glow=.45); p.box(x * .93, -.72, 1.0, .16, .1, .12, G, bevel=.03)
p.box(0, -2.19, .4, 1.0, .06, .2, '#101214'); p.box(0, -2.23, .42, .33, .02, .16, '#e8f0e0', glow=.12); p.box(0, 2.2, .52, .33, .03, .16, '#e8f0e0', glow=.2); p.box(0, -2.15, .24, 1.5, .1, .1, '#c8ccd0', metal=.8, rough=.2); p.box(0, 2.18, .3, 1.5, .1, .14, '#14161a')
p.box(0, .1, 1.72, .5, .16, .15, '#fff0c0', bevel=.04, glow=.8); p.box(.28, -.72, 1.12, .24, .03, .07, '#ff3a1a', glow=1, tilt=.6)
p.finish()

# ── 통근 열차 한 칸(20m). 창과 문은 띠처럼 밝다 ────────────────────
p = Prop('train')
p.box(0, 0, .95, 2.95, 19.6, 2.65, '#aeb4b8', bevel=.12, rough=.35, metal=.7); p.box(0, 0, .35, 2.5, 18.6, .6, '#24282a', rough=.9); p.box(0, 0, 3.62, 1.9, 5, .3, '#8a9094', bevel=.05)
for x in (-1, 1):
    p.box(x * 1.478, 0, 1.55, .012, 19.4, .2, '#3fae3a', rough=.4); p.box(x * 1.478, 0, 3.22, .012, 19.4, .16, '#3fae3a', rough=.4)
    for i in range(4):
        y = -7.35 + i * 4.9
        for k in (-.36, .36):
            p.box(x * 1.48, y + k, 1.1, .02, .66, 2.0, '#c0c6ca', rough=.3, metal=.7); p.box(x * 1.492, y + k, 2.05, .012, .46, .85, '#fff6e0', glow=.85, rough=.1)
        if i < 3:
            p.box(x * 1.48, y + 2.45, 2.0, .02, 3.0, .95, '#fff4dc', glow=.8, rough=.1)
            for k in range(7):
                p.box(x * 1.495, y + 1.25 + k * .4, 2.0, .012, .22, .5 + (k * 37 % 5) * .05, '#3a3230', glow=.04)  # 창에 비친 승객
    for y in (-6.5, 6.5):
        for k in (-1.05, 1.05):
            p.tube((x * .7, y + k, .43), (x * .84, y + k, .43), .43, '#3a3634', n=16, rough=.7)
p.finish()

bpy.context.scene.world = bpy.data.worlds.new('w')
for o in bpy.data.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT / 'props.glb'), export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_texcoords=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'VERTEX'
scene.display.shading.show_cavity = True
scene.render.resolution_x, scene.render.resolution_y = 1800, 700
x = 0
for o in bpy.data.objects:
    w = max(v.co.x for v in o.data.vertices) - min(v.co.x for v in o.data.vertices)
    d = max(v.co.y for v in o.data.vertices) - min(v.co.y for v in o.data.vertices)
    if o.name == 'train':
        o.location, o.rotation_euler = (14, 14, 0), (0, 0, 1.3)
        continue
    o.location = (x + w / 2, 0, 0)
    o.rotation_euler = (0, 0, .6)
    x += max(w, d * .8) + .7
camera = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
scene.collection.objects.link(camera)
camera.data.type, camera.data.ortho_scale = 'ORTHO', x + 2
camera.location, camera.rotation_euler = (x / 2, -40, 14), (1.3, 0, 0)
camera.data.clip_end = 200
scene.camera = camera
scene.render.filepath = str(OUT / 'props.png')
bpy.ops.render.render(write_still=True)
print('DONE', {o.name: sum(len(f.vertices) - 2 for f in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
