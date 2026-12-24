"""창문 안쪽에 보일 방 32종을 Cycles로 렌더한다.

blender -b <people.blend> --python tools/city/look/rooms.py -- <출력 폴더> [번호,번호…]
방마다 정사각형 PNG 한 장. 카메라는 개구부에서 방 깊이만큼 앞에 있어, 뒷벽이 화면의 절반 크기로 찍힌다.
셰이더는 이 규칙으로 시선이 닿는 점을 그림의 좌표로 바꾼다(src/world/facade.ts).
0~15는 매장(폭 5 × 높이 3 × 깊이 5), 16~31은 위층(폭 3.4 × 높이 2.7 × 깊이 4.2)이다.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT = Path(args[0])
OUT.mkdir(parents=True, exist_ok=True)
CHOSEN = [int(v) for v in args[1].split(',')] if len(args) > 1 else range(32)
PEOPLE = [o for o in bpy.data.objects if o.name.endswith('_phone')]
scene = bpy.context.scene
materials = {}


def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


def material(color, rough=.6, glow=0.0, metal=0.0):
    key = (color, rough, glow, metal)
    if key not in materials:
        m = bpy.data.materials.new(str(key))
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*rgb(color), 1)
        b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal
        if glow:
            b.inputs['Emission Color'].default_value = (*rgb(color), 1)
            b.inputs['Emission Strength'].default_value = glow
        materials[key] = m
    return materials[key]


CUBE = [(x, y, z) for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]
FACES = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


class Room:
    """x: 왼쪽 −w/2 ~ 오른쪽 w/2, y: 개구부 0 ~ 뒷벽 d, z: 바닥 0 ~ 천장 h."""

    def __init__(self, number, w, h, d):
        self.r, self.w, self.h, self.d = random.Random(number * 77 + 5), w, h, d
        self.batches = {}
        self.objects = []

    def box(self, x, y, z, sx, sy, sz, color, **kw):
        """x, y는 중심, z는 바닥."""
        self.batches.setdefault(material(color, **kw), []).append((x, y, z + sz / 2, sx, sy, sz))

    def shape(self, kind, x, y, z, size, color, **kw):
        ops = bpy.ops.mesh
        if kind == 'ball':
            ops.primitive_uv_sphere_add(segments=20, ring_count=12, location=(x, y, z))
        else:
            ops.primitive_cylinder_add(vertices=20, location=(x, y, z))
        o = bpy.context.object
        o.scale = size
        o.data.materials.append(material(color, **kw))
        if kind == 'ball':
            bpy.ops.object.shade_smooth()
        self.objects.append(o)

    def shell(self, floor, wall, ceiling, back=None, rough=.4):
        w, h, d, t = self.w, self.h, self.d, .1
        self.box(0, d / 2, -t, w + 1, d, t, floor, rough=rough)
        self.box(0, d / 2, h, w + 1, d, t, ceiling)
        self.box(-w / 2 - t / 2, d / 2, 0, t, d, h, wall)
        self.box(w / 2 + t / 2, d / 2, 0, t, d, h, wall)
        self.box(0, d + t / 2, 0, w, t, h, back or wall)

    def person(self, x, y, turn=None, top=None):
        source = self.r.choice(PEOPLE)
        o = source.copy()
        o.data = source.data.copy()
        o.data.materials.clear()
        m = bpy.data.materials.new('person')
        m.use_nodes = True
        nodes, links = m.node_tree.nodes, m.node_tree.links
        attribute = nodes.new('ShaderNodeVertexColor')
        attribute.layer_name = 'Color'
        split = nodes.new('ShaderNodeSeparateColor')
        links.new(attribute.outputs['Color'], split.inputs['Color'])
        color = (*rgb('#171310'), 1)
        previous = None
        for channel, tint in (('Red', top or self.r.choice(['#20242c', '#d8d4ca', '#6b2f2c', '#3f5168', '#8a7a62', '#efefef'])),
                              ('Green', self.r.choice(['#1d2028', '#39465a', '#6d6250'])), ('Blue', '#d9a98a')):
            mix = nodes.new('ShaderNodeMix')
            mix.data_type = 'RGBA'
            links.new(split.outputs[channel], mix.inputs['Factor'])
            if previous:
                links.new(previous, mix.inputs[6])
            else:
                mix.inputs[6].default_value = color
            mix.inputs[7].default_value = (*rgb(tint), 1)
            previous = mix.outputs[2]
        links.new(previous, nodes['Principled BSDF'].inputs['Base Color'])
        o.data.materials.append(m)
        o.location = (x, y, 0)
        o.rotation_euler = (0, 0, self.r.uniform(0, 6.28) if turn is None else turn)
        scene.collection.objects.link(o)
        self.objects.append(o)

    def goods(self, x, y, z, length, depth, height, palette, axis='x', unit=(.07, .16), glow=0.0):
        """선반 한 칸을 채운 상품. axis는 늘어선 방향."""
        t = -length / 2
        while t < length / 2 - .04:
            size = self.r.uniform(*unit)
            color, count = self.r.choice(palette), self.r.randint(1, 4)
            tall = height * self.r.uniform(.6, .95)
            for _ in range(count):
                if t + size > length / 2:
                    t = length
                    break
                px, py = (x + t + size / 2, y) if axis == 'x' else (x, y + t + size / 2)
                a, b = size * .92, depth * .85
                self.box(px, py, z, *((a, b) if axis == 'x' else (b, a)), tall, color, rough=.35, glow=glow)
                if tall > .12:
                    self.box(px, py, z + tall * .35, *((a * 1.01, b * 1.01) if axis == 'x' else (b * 1.01, a * 1.01)), tall * .3, self.r.choice(['#ffffff', '#f4d21f', '#c9242b', '#1b4fa0', '#101010']), rough=.35)
                t += size

    def shelf(self, x, y, length, height, palette, axis='x', depth=.4, levels=5, frame='#e8e8e6', unit=(.07, .16), light=None, base=0.0):
        s = (lambda a, b: (a, b)) if axis == 'x' else (lambda a, b: (b, a))
        step = (height - .1) / levels
        for i in range(levels):
            z = base + .1 + i * step
            self.box(x, y, z - .03, *s(length, depth), .03, frame, rough=.4)
            if light:
                self.box(x, y, z + step - .05, *s(length * .96, .05), .015, light, glow=6)
            self.goods(x, y, z, length, depth, step - .06, palette, axis, unit)
        self.box(x, y, base + height, *s(length, depth), .03, frame)
        for e in (-1, 1):
            ex, ey = (x + e * length / 2, y) if axis == 'x' else (x, y + e * length / 2)
            self.box(ex, ey, base, *s(.03, depth), height, frame)

    def strips(self, count, color, glow, axis='y', width=.12, length=None):
        for i in range(count):
            p = (i + .5) / count - .5
            if axis == 'y':
                self.box(p * self.w, self.d / 2, self.h - .04, width, length or self.d * .86, .03, color, glow=glow)
            else:
                self.box(0, (p + .5) * self.d, self.h - .04, length or self.w * .86, width, .03, color, glow=glow)

    def spots(self, nx, ny, color, glow, size=.16):
        for i in range(nx):
            for j in range(ny):
                self.box(((i + .5) / nx - .5) * self.w, (j + .5) / ny * self.d, self.h - .02, size, size, .02, color, glow=glow)

    def posters(self, wall, z, count, palette, size=(.5, .7), glow=0.0):
        for i in range(count):
            p, color = (i + .5) / count, self.r.choice(palette)
            if wall == 'back':
                x, y, a, b = (p - .5) * self.w * .92, self.d - .02, size[0], .02
            else:
                x, y, a, b = (-1 if wall == 'left' else 1) * (self.w / 2 - .02), p * self.d, .02, size[0]
            self.box(x, y, z, a, b, size[1], color, glow=glow)
            self.box(x * (.996 if wall != 'back' else 1), y - (.012 if wall == 'back' else 0), z + size[1] * .12, a * .8 if wall == 'back' else a, b if wall == 'back' else b * .8, size[1] * .2, self.r.choice(['#ffffff', '#1a1a1a', '#f2d13a']), glow=glow)

    def table(self, x, y, sx, sy, top='#6b4427', seats='#2a2420'):
        self.box(x, y, .68, sx, sy, .05, top, rough=.35)
        self.box(x, y, 0, .08, .08, .68, '#26221f')
        for e in (-1, 1):
            self.box(x + e * (sx / 2 + .24), y, .4, .4, .4, .06, seats)
            self.box(x + e * (sx / 2 + .42), y, .4, .05, .4, .45, seats)
            self.box(x + e * (sx / 2 + .24), y, 0, .06, .06, .4, '#26221f')
        self.box(x + .12, y, .73, .09, .09, .13, '#e7d9b8', rough=.2)
        self.box(x - .14, y + .08, .73, .22, .16, .03, '#f1efe8')

    def rack(self, x, y, length, palette, axis='x', z=1.35, drop=(.55, .95)):
        s = (lambda a, b: (a, b)) if axis == 'x' else (lambda a, b: (b, a))
        self.box(x, y, z + .1, *s(length, .03), .03, '#2a2a2c', metal=1, rough=.3)
        for e in (-1, 1):
            ex, ey = (x + e * length / 2, y) if axis == 'x' else (x, y + e * length / 2)
            self.box(ex, ey, 0, .03, .03, z + .1, '#2a2a2c', metal=1, rough=.3)
        t = -length / 2 + .06
        while t < length / 2:
            drop_ = self.r.uniform(*drop)
            px, py = (x + t, y) if axis == 'x' else (x, y + t)
            self.box(px, py, z + .06 - drop_, *s(.045, .42), drop_, self.r.choice(palette), rough=.85)
            t += self.r.uniform(.055, .1)

    def finish(self):
        for m, boxes in self.batches.items():
            v, f = [], []
            for x, y, z, sx, sy, sz in boxes:
                k = len(v)
                v += [(x + a * sx, y + b * sy, z + c * sz) for a, b, c in CUBE]
                f += [tuple(k + i for i in q) for q in FACES]
            mesh = bpy.data.meshes.new('batch')
            mesh.from_pydata(v, [], f)
            mesh.materials.append(m)
            o = bpy.data.objects.new('batch', mesh)
            scene.collection.objects.link(o)
            self.objects.append(o)


CANDY = ['#d6262e', '#f3c51d', '#1f64b3', '#2a9a4a', '#ef7a1a', '#ffffff', '#e65c9c', '#6a3c94', '#13a3b8', '#f4efe2']
PILL = ['#ffffff', '#ffffff', '#f3c51d', '#1f64b3', '#2a9a4a', '#e8364f', '#f58fb4', '#13a3b8']
CLOTH = ['#1c1c20', '#e9e6df', '#8c8274', '#39465a', '#6b2f2c', '#c7b79a', '#4d5a44', '#a7a9ad']


def konbini(q):
    q.shell('#d9dadb', '#f2f3f3', '#f5f6f6', rough=.15)
    q.strips(4, '#f4faff', 9)
    q.shelf(0, 4.75, 4.9, 2.1, CANDY, levels=5, light='#f4faff', unit=(.06, .09))
    for y in (1.9, 3.2):
        q.shelf(-.55, y, 2.7, 1.35, CANDY, levels=4)
    q.shelf(-2.3, 2.6, 3.6, 2.0, CANDY, 'y', levels=5, light='#f4faff')
    q.box(1.95, 2.4, 0, .6, 2.6, .95, '#e9eaea'); q.box(1.95, 2.0, .95, .35, .4, .35, '#30343a')
    q.box(2.35, 2.4, 1.5, .1, 2.4, .55, '#3a7fc4', glow=1.4)
    q.shelf(-.9, .5, 2.9, 1.15, CANDY, levels=3, unit=(.2, .24))
    q.person(1.0, 2.5, -1.2); q.person(-1.6, 1.2); q.person(2.35, 3.2, -1.6, '#2f6fb0')


def drugstore(q):
    q.shell('#e6e6e4', '#fbfbfa', '#f7f8f8', rough=.2)
    q.strips(5, '#ffffff', 9)
    q.shelf(0, 4.75, 4.9, 2.4, PILL, levels=7, light='#ffffff')
    for side in (-1, 1):
        q.shelf(side * 2.3, 2.5, 4.6, 2.3, PILL, 'y', levels=7)
    for x in (-1.0, .95):
        q.shelf(x, 2.7, 2.6, 1.6, PILL, 'y', levels=5, depth=.7)
        q.box(x, 1.2, 1.7, .8, .03, .45, '#f7d81c', glow=.9); q.box(x, 1.18, 1.8, .6, .03, .12, '#d6262e')
    for x in (-1.6, -.4, .9, 1.9):
        q.box(x, .5, 0, .7, .5, .75, '#e33a3a'); q.goods(x, .5, .75, .66, .45, .28, PILL)
        q.box(x, .3, 1.05, .5, .02, .3, '#fff14a', glow=.7)
    q.person(0, 2.4); q.person(-1.7, 1.7)


def ramen(q):
    q.shell('#4a3527', '#7a4a29', '#33241a', '#8c5b34')
    q.box(0, 2.6, 0, 4.4, .5, 1.02, '#5b3319'); q.box(0, 2.45, 1.02, 4.5, .7, .06, '#b5793f', rough=.25)
    q.box(0, 2.9, 1.08, 4.4, .25, .3, '#8a2f22')
    q.box(0, 4.4, 0, 4.6, .7, .9, '#b9bcc0', metal=1, rough=.3); q.shelf(0, 4.75, 4.6, .9, ['#f2ede0', '#2b3b6b', '#c1322b'], levels=2, frame='#5b3319', base=1.5)
    for x in (-1.8, -.9, 0, .9, 1.8):
        q.shape('tube', x, 1.85, .62, (.17, .17, .04), '#a32a20'); q.box(x, 1.85, 0, .06, .06, .6, '#26221f')
        q.shape('tube', x + .1, 2.4, 1.13, (.12, .12, .05), '#c1322b', rough=.2)
    for x in (-2, -1, 0, 1, 2):
        q.shape('ball', x, 1.1, 2.45, (.2, .2, .27), '#ff4a2a', glow=2.6)
    q.posters('back', 1.95, 9, ['#f6efd8', '#f7e7a8'], (.2, .8)); q.posters('left', 1.5, 6, ['#f6efd8'], (.28, .8)); q.posters('right', 1.5, 6, ['#f6efd8'], (.28, .8))
    q.spots(4, 3, '#ffdca8', 30, .14)
    q.person(-.9, 3.7, 3.1, '#f2f2f2'); q.person(1.0, 3.7, 2.9, '#1d1d1f'); q.person(-1.85, 1.8, 0); q.person(1.8, 1.75, 0)


def izakaya(q):
    q.shell('#5a3d28', '#8a5a33', '#2c1f17', '#6a4427')
    for x in (-1.45, 1.45):
        for y in (1.2, 2.9):
            q.table(x, y, .8, .7, '#a86d38', '#5a2620')
    q.shelf(0, 4.75, 4.6, 1.2, ['#f2ede0', '#3a6b40', '#7a4a29', '#1c1c20', '#c9a13a'], levels=3, frame='#4a2f1c', unit=(.08, .11), light='#ffcf8a', base=1.1)
    q.box(0, 4.3, 0, 4.6, .5, 1.05, '#6b4427')
    for i, x in enumerate((-2, -1.2, -.4, .4, 1.2, 2)):
        q.shape('ball', x, .8 + (i % 2) * 2, 2.35, (.19, .19, .25), '#ff8a3a' if i % 2 else '#ff3b22', glow=2.6)
    for wall in ('left', 'right'):
        q.posters(wall, 1.5, 12, ['#f6efd8', '#ffffff', '#f7e7a8'], (.2, .85))
    q.spots(4, 3, '#ffd296', 26, .14)
    for x, y in ((-2.0, 1.2), (-.85, 1.25), (.85, 2.9), (2.0, 2.9), (0, 3.6)):
        q.person(x, y)


def fashion(q, dark=False):
    wall, floor = ('#2b2b2e', '#3a3632') if dark else ('#f0eeea', '#c9b79d')
    q.shell(floor, wall, '#1d1d1f' if dark else '#fafafa', '#55504a' if dark else '#e4e0d8', rough=.2)
    q.spots(5, 4, '#ffe9cc' if dark else '#fff6ea', 42, .13)
    q.rack(-2.1, 2.6, 3.4, CLOTH, 'y'); q.rack(2.1, 2.6, 3.4, CLOTH, 'y'); q.rack(0, 4.5, 3.6, CLOTH, z=1.75)
    q.box(0, 2.6, 0, 1.5, .9, .75, '#d8c7a8' if not dark else '#5a4634'); q.goods(0, 2.6, .75, 1.4, .7, .16, CLOTH, unit=(.25, .34))
    q.box(0, 4.92, 2.3, 2.2, .04, .35, '#ffffff', glow=2.2)
    for x in (-1.35, 1.35, .35):
        q.box(x, .8, 0, .5, .5, .12, '#ffffff' if not dark else '#161616'); q.person(x, .8, 0)
    q.person(1.1, 3.4)


def cafe(q):
    q.shell('#7a5a40', '#d8cdbd', '#3b322b', '#4a3a2e')
    q.box(.6, 3.9, 0, 3.6, .6, 1.05, '#3b2a1e'); q.box(.6, 3.9, 1.05, 3.7, .7, .05, '#d9d5cc', rough=.2)
    q.box(1.6, 3.9, 1.1, .7, .45, .45, '#c8ccd0', metal=1, rough=.2)
    q.box(.2, 3.9, 1.1, 1.3, .5, .35, '#ffe6bf', glow=1.2)
    q.box(.4, 4.9, 1.9, 3.8, .04, .7, '#15201b'); q.goods(.4, 4.86, 2.0, 3.4, .02, .4, ['#f2ede0'], unit=(.1, .3))
    for x, y in ((-1.7, 1.1), (0, 1.1), (1.7, 1.1), (-1.7, 2.6)):
        q.table(x, y, .6, .6, '#b98a5a', '#3c3c3e')
        q.shape('ball', x, y, 2.15, (.14, .14, .14), '#ffd9a0', glow=14); q.box(x, y, 2.25, .015, .015, .75, '#101010')
    q.strips(1, '#ffe2b8', 5, 'x')
    for x, y in ((-2.05, 1.1), (.45, 1.1), (1.3, 1.1), (-1.3, 2.6), (1.0, 4.5)):
        q.person(x, y)


def shoes(q):
    q.shell('#b9bbbd', '#f6f6f4', '#f2f2f2', '#e23b2e', rough=.15)
    q.strips(3, '#ffffff', 11)
    pair = ['#ffffff', '#1c1c20', '#d6262e', '#1f64b3', '#f3c51d', '#a7a9ad', '#2a9a4a']
    q.shelf(0, 4.75, 4.9, 2.4, pair, levels=8, light='#ffffff', unit=(.22, .28))
    for side in (-1, 1):
        q.shelf(side * 2.3, 2.5, 4.5, 2.3, pair, 'y', levels=8, unit=(.22, .28))
    for y in (1.3, 2.9):
        q.box(0, y, 0, 1.8, .7, .5, '#fafafa'); q.goods(0, y, .5, 1.7, .5, .15, pair, unit=(.22, .28))
    q.person(-1.2, 1.9); q.person(1.2, 3.2)


def cosmetics(q):
    q.shell('#f3e6e6', '#fbeef0', '#ffffff', '#f5c6d2', rough=.12)
    q.strips(4, '#fff4f4', 9)
    tone = ['#f4a6bd', '#ffffff', '#e65c7c', '#c9a13a', '#8f3350', '#f7dfe4', '#1c1c20']
    q.shelf(0, 4.75, 4.9, 2.3, tone, levels=7, light='#fff0f0', unit=(.04, .08))
    for side in (-1, 1):
        q.shelf(side * 2.3, 2.5, 4.4, 2.2, tone, 'y', levels=7, light='#fff0f0', unit=(.04, .08))
    for x in (-.85, .85):
        q.box(x, 2.3, 0, .75, 2.2, .95, '#ffffff'); q.goods(x, 2.3, .95, 2.1, .5, .16, tone, 'y', unit=(.04, .08))
    q.posters('back', 2.42, 3, ['#ffffff'], (1.3, .4), 1.5)
    q.person(0, 1.5); q.person(0, 3.6); q.person(1.6, 3.4)


def arcade(q):
    q.shell('#33304a', '#5b3fa0', '#1c1830', '#e0408a', rough=.12)
    glow = ['#ff5ab0', '#5ad1ff', '#ffe14a', '#8cff7a', '#ff7a3a', '#c79aff']
    for y in (.75, 2.3, 3.9):
        for i, x in enumerate((-2.0, -1.0, 0, 1.0, 2.0)):
            if y == .75 and i == 2:
                continue
            c = q.r.choice(glow)
            q.box(x, y, 0, .85, .8, .8, '#ffffff', rough=.25); q.box(x, y, 1.85, .87, .82, .28, c, glow=3.2)
            q.box(x, y + .38, .8, .8, .03, 1.05, '#fff2fa', glow=.9); q.box(x - .41, y, .8, .025, .8, 1.05, c, glow=1.6); q.box(x + .41, y, .8, .025, .8, 1.05, c, glow=1.6)
            for _ in range(9):
                r = q.r.uniform(.09, .15)
                q.shape('ball', x + q.r.uniform(-.27, .27), y + q.r.uniform(-.25, .2), .8 + r + q.r.uniform(0, .15), (r, r, r), q.r.choice(CANDY + ['#f7e0c0', '#ffd0e0']), rough=.9)
    q.strips(3, '#ffd6f2', 6); q.strips(2, '#7ad8ff', 5, 'x', .06)
    q.person(.1, 1.0, 1.2); q.person(-.4, 3.1)


def records(q):
    q.shell('#6b5846', '#c23a2c', '#2a2a2c', '#f3c51d')
    q.strips(4, '#fff3dc', 7)
    for side in (-1, 1):
        q.shelf(side * 2.3, 2.5, 4.6, 2.4, CANDY + ['#1c1c20'], 'y', levels=6, frame='#5a4634', unit=(.03, .05))
    for y in (1.2, 2.6, 3.9):
        q.box(0, y, 0, 2.6, .8, .8, '#4a3a2e'); q.goods(0, y, .75, 2.5, .6, .3, CANDY + ['#1c1c20'], unit=(.015, .05))
    q.posters('back', 1.3, 6, CANDY, (.62, .62)); q.posters('back', 2.1, 6, CANDY, (.62, .62))
    q.person(-1.5, 1.9); q.person(1.45, 3.2)


def gyudon(q):
    q.shell('#a8553a', '#f3ead8', '#f7f4ec', '#e06a1c', rough=.2)
    q.strips(4, '#fff2d8', 9)
    q.box(0, 3.0, .85, 3.6, .5, .06, '#e8c48a', rough=.2); q.box(0, 3.0, 0, 3.4, .3, .85, '#c4501c')
    for x in (-1.75, 1.75):
        q.box(x, 2.0, .85, .5, 2.4, .06, '#e8c48a', rough=.2); q.box(x, 2.0, 0, .3, 2.3, .85, '#c4501c')
    for y in (1.0, 1.7, 2.4):
        for x in (-2.25, 2.25):
            q.shape('tube', x, y, .5, (.16, .16, .04), '#8a2f22')
    q.box(0, 4.6, 0, 4.6, .6, 1.2, '#c8ccd0', metal=1, rough=.3); q.posters('back', 1.9, 5, ['#fff3c8', '#ffffff'], (.75, .6), .9)
    q.person(0, 3.8, 0, '#e06a1c'); q.person(-2.2, 1.6, 1.6); q.person(2.2, 2.3, -1.6)


def jewelry(q):
    q.shell('#2a2422', '#3a2d28', '#1d1816', '#b08a52', rough=.12)
    q.spots(6, 4, '#ffe6bc', 48, .12)
    for x, y in ((-1.5, 1.3), (1.5, 1.3), (-1.5, 3.0), (1.5, 3.0)):
        q.box(x, y, 0, 1.3, .6, .8, '#4a352a'); q.box(x, y, .8, 1.3, .6, .22, '#fff4dc', glow=1.1); q.goods(x, y, 1.02, 1.1, .3, .06, ['#d9b25a', '#ffffff', '#c8ccd0'], unit=(.04, .06))
    q.box(0, 4.9, .9, 2.6, .05, 1.5, '#e9d3a4', glow=1.0)
    q.person(0, 3.9, 0, '#1c1c20'); q.person(-.5, 2.2)


def phones(q):
    q.shell('#d8dadc', '#ffffff', '#ffffff', '#f2f2f2', rough=.12)
    q.strips(3, '#ffffff', 11, width=.3)
    for y in (1.3, 3.0):
        for x in (-1.2, 1.2):
            q.box(x, y, .82, 1.7, .75, .06, '#d9b88a', rough=.3); q.box(x, y, 0, 1.4, .1, .82, '#f4f4f4')
            for k in range(5):
                q.box(x - .64 + k * .32, y, .9, .09, .03, .17, '#4aa8ff' if k % 2 else '#ff6a9a', glow=2)
    q.box(0, 4.92, 1.0, 3.6, .04, 1.4, '#2f7fe0', glow=1.8); q.box(-.9, 4.9, 1.3, .7, .04, .9, '#ffffff', glow=2)
    q.person(0, 2.1); q.person(-2.0, 2.2); q.person(1.4, 3.8, 0, '#1f64b3')


def bank(q):
    q.shell('#c9c5bd', '#ecebe7', '#f7f7f5', '#dfe5ea', rough=.12)
    q.strips(3, '#f8fcff', 10, 'x', .2)
    for i in range(5):
        x = (i - 2) * .95
        q.box(x, 4.5, 0, .85, .7, 1.05, '#d7dbde'); q.box(x, 4.35, 1.05, .8, .5, .5, '#8a9298'); q.box(x, 4.08, 1.15, .5, .03, .32, '#5ac0e8', glow=2.2)
        q.box(x + .46, 4.3, 0, .04, 1.1, 1.8, '#b8c4cc'); q.box(x, 4.7, 1.9, .8, .04, .35, '#1c7a5a', glow=1.6)
    q.box(-2.3, 1.6, 0, .3, 1.2, 1.1, '#1c7a5a'); q.person(.0, 3.5, 3.1); q.person(.95, 3.6, 3.1); q.person(-.5, 1.8, 2.8)


def lobby(q):
    q.shell('#8d877d', '#b9aea0', '#efe9df', '#7d7265', rough=.1)
    q.strips(2, '#fff0d8', 9)
    for x in (-1.0, 1.0):
        q.box(x, 4.95, 0, 1.2, .06, 2.2, '#b4b8bc', metal=1, rough=.25); q.box(x, 4.9, 0, .012, .06, 2.2, '#33363a'); q.box(x, 4.92, 2.35, .3, .04, .12, '#ff7a3a', glow=4)
    q.box(-2.45, 2.2, .6, .05, 1.5, 1.7, '#2e3236'); q.goods(-2.4, 2.2, .75, 1.3, .03, 1.3, ['#f2ede0', '#d9d9d9'], 'y', unit=(.3, .34))
    q.box(2.42, 1.6, .7, .12, 1.0, 1.0, '#c8ccd0', metal=1, rough=.35); q.shape('ball', 1.9, 4.2, 1.0, (.35, .35, .5), '#3d5a34'); q.box(1.9, 4.2, 0, .4, .4, .6, '#e8e4da')
    q.person(.2, 3.9, 3.0)


def office(q, variant):
    lit = ['#f4f9ff', '#fff6e6', '#eef6ff', '#f8fbff'][variant % 4]
    q.shell(['#6d747c', '#8a8278', '#5b6470', '#7b7f84'][variant % 4], '#e9eaea', '#f2f3f3', ['#dfe2e4', '#cfd6dc', '#e8e2d8', '#c4d0d8'][variant % 4])
    for i in range(3):
        for x in (-.85, .85):
            q.box(x, .7 + i * 1.4, q.h - .03, .3, 1.1, .02, lit, glow=[8, 8, 5, 9][variant % 4])
    if variant == 3:
        q.box(0, 2.2, .7, 1.3, 2.6, .05, '#c9b08a', rough=.25)
        for y in (1.2, 2.0, 2.8):
            for x in (-1, 1):
                q.box(x, y, .4, .45, .45, .08, '#23272e'); q.box(x * 1.2, y, .45, .06, .45, .55, '#23272e')
        q.box(0, 4.15, 1.0, 1.7, .05, .95, '#6ab0e8', glow=1.2); q.person(-.7, 3.7, 0); return
    for y in (1.0, 2.6):
        for x in (-.95, .95):
            q.box(x, y, .7, 1.3, .7, .04, '#e4e2dc'); q.box(x, y, .72, 1.3, .03, .38, '#9aa6b2')
            for k in (-.33, .33):
                q.box(x + k, y - .12, .84, .5, .03, .32, '#1b1e22'); q.box(x + k, y - .14, .86, .46, .01, .28, q.r.choice(['#7ab4e8', '#e8eef4', '#4a6a8a']), glow=1.0)
            q.box(x, y - .55, .42, .45, .45, .07, '#2a3038'); q.box(x, y - .75, .5, .42, .06, .5, '#2a3038')
    q.shelf(0, 4.0, 3.2, 1.9, ['#dfe2e4', '#3a5a8a', '#b8bcc0', '#6a8a5a', '#e8e2c8'], levels=5, frame='#b8bcc0', unit=(.05, .08))
    if variant:
        q.person(-.95, .5); q.person(.6, 3.3)


def karaoke(q, tint, second):
    q.shell('#2a2030', '#4a2f5a', '#1a1420', '#3a2648')
    q.box(0, 2.0, q.h - .04, 2.6, .08, .03, tint, glow=26); q.box(-1.6, 2.1, q.h - .1, .04, 3.8, .04, second, glow=22); q.box(1.6, 2.1, q.h - .1, .04, 3.8, .04, tint, glow=22)
    q.box(0, 4.14, 1.0, 1.7, .05, .95, '#8ad0ff', glow=2.6); q.box(.2, 4.1, 1.2, .8, .04, .5, '#ff7ab8', glow=2.4)
    for x in (-1.3, 1.3):
        q.box(x, 2.2, 0, .6, 2.8, .42, '#a02a4a'); q.box(x * 1.2, 2.2, .42, .16, 2.8, .5, '#a02a4a')
    q.box(0, 2.2, .45, .8, 1.5, .05, '#1c1c20', rough=.15); q.goods(0, 2.2, .5, 1.2, .4, .16, ['#f3c51d', '#ffffff', '#d6262e'], 'y')
    q.person(.3, 3.4, .5); q.person(-1.0, 1.2); q.person(1.0, 2.4)


def dining(q, wall, lamp):
    q.shell('#6a4a34', wall, '#2e2620')
    for y in (1.0, 2.6):
        for x in (-.95, .95):
            q.table(x, y, .55, .6, '#8a5a34', '#3a2a20'); q.shape('ball', x, y, 1.95, (.13, .13, .13), lamp, glow=16); q.box(x, y, 2.0, .015, .015, .7, '#101010')
    q.posters('back', 1.3, 4, ['#e8dcc0', '#c1322b', '#2f4f3a'], (.55, .7)); q.spots(2, 3, lamp, 18, .14)
    for x, y in ((-1.35, 1.0), (.5, 1.0), (1.35, 2.6), (-.5, 2.6), (0, 3.6)):
        q.person(x, y)


def salon(q):
    q.shell('#cfc6b8', '#f7f5f1', '#ffffff', '#e4ddd0', rough=.15)
    q.strips(3, '#fffaf0', 10, 'x')
    for y in (.9, 2.1, 3.3):
        q.box(1.66, y, .8, .04, .75, 1.3, '#dfeaf0', metal=1, rough=.03); q.box(1.62, y, 2.12, .05, .75, .04, '#fff4e0', glow=12)
        q.box(.85, y, .45, .55, .55, .12, '#1c1c20'); q.box(.6, y, .5, .1, .5, .55, '#1c1c20')
    q.shelf(-1.5, 2.4, 2.4, 1.7, ['#ffffff', '#c9a13a', '#1c1c20', '#e8dcc0'], 'y', levels=5)
    q.person(.35, 2.1, 1.5, '#1c1c20'); q.person(-.4, 3.3)


def gym(q):
    q.shell('#2c2f33', '#e0422a', '#3a3d42', '#f2f2f2')
    q.strips(3, '#f4f9ff', 12)
    for x in (-1.0, 0, 1.0):
        q.box(x, 1.4, .1, .6, 1.5, .15, '#1c1e22'); q.box(x, 2.1, .2, .06, .06, 1.1, '#8a9298'); q.box(x, 2.15, 1.25, .5, .05, .3, '#4ab0ff', glow=1.6); q.person(x, 1.3, 3.14)
    q.box(0, 4.1, .8, 3.2, .04, 1.3, '#c0d0d8', metal=1, rough=.05)


def curtain(q, cloth, glow):
    """바깥에서 커튼만 보이는 창. 커튼 바로 뒤에서 빛이 비친다."""
    q.shell('#6a5a4a', '#e8dfd0', '#f4eee2')
    x = -q.w / 2
    while x < q.w / 2:
        w = q.r.uniform(.05, .11)
        gap = abs(x - q.w * .12) < .16
        if not gap:
            q.box(x + w / 2, .16 + q.r.uniform(0, .07), .02, w, .03, q.h - .06, cloth, glow=glow * q.r.uniform(.75, 1.1), rough=.9)
        x += w * .9
    q.spots(1, 1, '#ffd9a0', 60, .5)


def living(q, tone):
    q.shell('#a87f55', '#efe6d6', '#f7f2e8', tone)
    q.box(0, 2.2, q.h - .08, .7, .7, .08, '#ffe9c4', glow=16)
    q.box(-.9, 3.6, 0, 1.6, .8, .42, '#5a6a72'); q.box(-.9, 3.95, .42, 1.6, .18, .4, '#5a6a72'); q.box(1.3, 3.9, 0, .7, .4, 1.8, '#8a6440'); q.goods(1.3, 3.75, 1.0, .6, .1, .3, CANDY)
    q.box(0, 2.3, .38, 1.0, .6, .04, '#8a5a34'); q.box(-1.62, 2.0, .5, .05, 1.1, .65, '#4a7aa8', glow=1.1); q.shape('ball', 1.3, 1.0, .9, (.3, .3, .5), '#3d5a34')
    q.person(.7, 2.8)


def storage(q):
    q.shell('#55575a', '#8a8c8e', '#6a6c70')
    q.box(0, 2.6, q.h - .04, .12, 1.2, .03, '#e6f2ff', glow=7)
    for x in (-1.2, .2, 1.2):
        for z in (0, .5, 1.0, 1.5):
            if q.r.random() < .8:
                q.box(x + q.r.uniform(-.1, .1), 3.4, z, .75, .6, .48, q.r.choice(['#b08a5a', '#a87f4a', '#c49a68']), rough=.9)
    q.shelf(-1.5, 1.6, 2, 2.0, ['#b08a5a', '#c8ccd0', '#3a5a8a'], 'y', levels=4, unit=(.2, .4))


ROOMS = [konbini, drugstore, ramen, izakaya, fashion, lambda q: fashion(q, True), cafe, shoes, cosmetics, arcade, records, gyudon, jewelry, phones, bank, lobby,
         lambda q: office(q, 0), lambda q: office(q, 1), lambda q: office(q, 2), lambda q: office(q, 3),
         lambda q: karaoke(q, '#ff4ad0', '#4a7aff'), lambda q: karaoke(q, '#3affd0', '#8a4aff'),
         lambda q: dining(q, '#c9b090', '#ffd296'), lambda q: dining(q, '#5a2a22', '#ffb060'), salon, gym,
         lambda q: curtain(q, '#ffe0b0', .5), lambda q: curtain(q, '#f2f4f4', .42), lambda q: curtain(q, '#d8b89a', .3),
         lambda q: living(q, '#dfe5da'), lambda q: living(q, '#c8a888'), storage]

for o in list(scene.collection.all_objects):
    o.hide_render = True
    o.location.z -= 100
scene.render.engine = 'CYCLES'
preferences = bpy.context.preferences.addons['cycles'].preferences
preferences.compute_device_type = 'METAL'
preferences.get_devices()
for device in preferences.devices:
    device.use = device.type == 'METAL'
scene.cycles.device = 'GPU'
scene.cycles.samples = 128
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.sample_clamp_indirect = 4
scene.render.resolution_x = scene.render.resolution_y = 512
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.world = bpy.data.worlds.new('dark')
scene.world.color = (.012, .012, .02)
camera = bpy.data.objects.new('view', bpy.data.cameras.new('view'))
scene.collection.objects.link(camera)
scene.camera = camera
target = {k: .42 for k in range(32)} | {2: .3, 3: .3, 5: .3, 9: .42, 12: .32, 20: .3, 21: .3, 23: .3, 31: .16}

for number in CHOSEN:
    q = Room(number, *((5.0, 3.0, 5.0) if number < 16 else (3.4, 2.7, 4.2)))
    ROOMS[number](q)
    q.finish()
    for o in q.objects:
        o.hide_render = False
        if o.name.startswith(('man', 'woman')):
            o.location.z = 0
    camera.location, camera.rotation_euler = (0, -q.d, q.h / 2), (math.pi / 2, 0, 0)
    camera.data.sensor_fit = 'HORIZONTAL'
    camera.data.sensor_width, camera.data.lens = q.w, q.d
    camera.data.clip_start = q.d + .001
    scene.render.pixel_aspect_x, scene.render.pixel_aspect_y = q.w / q.h, 1
    path = OUT / f'{number:02d}.png'
    scene.render.filepath = str(path)
    # 한 번 작게 찍어 평균 밝기를 맞춘다.
    scene.view_settings.exposure = 0
    scene.render.resolution_percentage, scene.cycles.samples = 12, 32
    bpy.ops.render.render(write_still=True)
    image = bpy.data.images.load(str(path))
    pixels = list(image.pixels)
    mean = sum(.2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2] for i in range(0, len(pixels), 4)) / (len(pixels) / 4)
    bpy.data.images.remove(image)
    scene.view_settings.exposure = max(-5, min(4, math.log2((target[number] / max(mean, .004)) ** 2.2)))
    scene.render.resolution_percentage, scene.cycles.samples = 100, 128
    bpy.ops.render.render(write_still=True)
    print('ROOM', number, round(mean, 3), round(scene.view_settings.exposure, 2), flush=True)
    for o in q.objects:
        bpy.data.objects.remove(o)
