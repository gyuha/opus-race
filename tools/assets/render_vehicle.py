"""차량 GLB를 고정된 카메라로 렌더링한다(원본·결과 비교용).

blender -b --python tools/assets/render_vehicle.py -- <glb> <출력 접두사> [--hide 이름,이름] [--steer 도] [--spin 도] [--tint r,g,b] [--views 이름,이름]
    [--scale 배율] [--turn 도] [--shift x,y,z]
변환 결과는 전방 +Y, 오른쪽 +X이다. 원본은 --scale과 --turn, --shift(돌린 뒤의 이동, m)로 맞춰 같은 카메라를 쓴다.
"""
import argparse
import math
import sys

import bpy
from mathutils import Matrix, Vector

VIEWS = {  # 카메라 위치, 바라보는 점, 초점거리(mm)
    'front': ((0, 8, 1.1), (0, 0, 0.8), 70),
    'rear': ((0, -8, 1.1), (0, 0, 0.8), 70),
    'side': ((-9, 0, 1.0), (0, 0, 0.8), 60),
    'front34': ((-4.2, 5.6, 1.9), (0, 0, 0.7), 50),
    'rear34': ((3.6, -5.8, 2.0), (0, 0, 0.7), 50),
    'chase': ((0, -7.0, 2.6), (0, 0, 0.9), 45),
    'wheel': ((-3.0, 2.3, 0.7), (-0.85, 1.45, 0.37), 70),
    'lamp': ((1.8, -4.2, 1.1), (0.45, -2.1, 0.85), 70),
    'nose': ((-1.6, 4.4, 1.2), (-0.35, 2.1, 0.75), 60),
    'top': ((-3.0, 2.0, 6.0), (0, 0, 0.7), 45),
}

p = argparse.ArgumentParser()
p.add_argument('glb')
p.add_argument('out')
p.add_argument('--hide', default='')
p.add_argument('--steer', type=float, default=0)
p.add_argument('--spin', type=float, default=0)
p.add_argument('--tint', help='도장 색 r,g,b(선형)')
p.add_argument('--views', default=','.join(VIEWS))
p.add_argument('--size', default='800x500')
p.add_argument('--scale', type=float, default=1)
p.add_argument('--turn', type=float, default=0)
p.add_argument('--shift', default='0,0,0')
a = p.parse_args(sys.argv[sys.argv.index('--') + 1:])

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a.glb)
for o in bpy.data.objects:
    if o.name in a.hide.split(',') or o.name.lower() == 'shadow':
        o.hide_render = True
if a.scale != 1 or a.turn:
    place = Matrix.Translation(list(map(float, a.shift.split(',')))) @ Matrix.Rotation(math.radians(a.turn), 4, 'Z') @ Matrix.Scale(a.scale, 4)
    for o in [o for o in bpy.data.objects if not o.parent]:
        o.matrix_world = place @ o.matrix_world
    bpy.context.view_layer.update()
for n in ('wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR', 'caliper_FL', 'caliper_FR'):
    o = bpy.data.objects.get(n)
    if o and (a.steer or a.spin):
        steer = Matrix.Rotation(math.radians(a.steer if n[-2] == 'F' else 0), 4, 'Z')
        spin = Matrix.Rotation(math.radians(a.spin if n[0] == 'w' else 0), 4, 'X')
        o.matrix_world = o.matrix_world @ steer @ spin

if a.tint:
    for m in bpy.data.materials:
        if m.name.startswith('paint'):
            b = m.node_tree.nodes['Principled BSDF'].inputs['Base Color']
            rgb = (*map(float, a.tint.split(',')), 1)
            b.default_value = rgb
            for link in b.links:  # 아틀라스를 곱하는 도장 재질
                for i in link.from_node.inputs:
                    if i.type == 'RGBA' and not i.is_linked:
                        i.default_value = rgb

s = bpy.context.scene
s.render.engine = 'BLENDER_EEVEE'
s.eevee.taa_render_samples = 24
s.eevee.use_raytracing = False
s.render.resolution_x, s.render.resolution_y = map(int, a.size.split('x'))
s.view_settings.view_transform = 'AgX'
s.world = bpy.data.worlds.new('w')
s.world.use_nodes = True
nt = s.world.node_tree
bg = nt.nodes['Background']
grad = nt.nodes.new('ShaderNodeTexGradient')
ramp = nt.nodes.new('ShaderNodeValToRGB')
geo = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
nt.links.new(geo.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], ramp.inputs[0])
nt.nodes.remove(grad)
ramp.color_ramp.elements[0].color = (0.12, 0.12, 0.13, 1)
ramp.color_ramp.elements[1].color = (0.9, 0.95, 1, 1)
nt.links.new(ramp.outputs[0], bg.inputs[0])
for pos, e in (((-5, 6, 6), 500), ((6, -5, 6), 500), ((0, 0, 8), 300)):
    l = bpy.data.lights.new('l', 'AREA')
    l.energy, l.size = e, 4
    lo = bpy.data.objects.new('l', l)
    lo.location = pos
    lo.rotation_euler = (Vector((0, 0, 0.5)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    s.collection.objects.link(lo)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
s.collection.objects.link(cam)
s.camera = cam
for v in a.views.split(','):
    pos, tgt, cam.data.lens = VIEWS[v]
    cam.location = pos
    cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = f'{a.out}_{v}.png'
    bpy.ops.render.render(write_still=True)
