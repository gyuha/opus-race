"""구운 저해상도 모델을 밤의 상향 조명 아래에서 본다. python은 blender -b --factory-startup --python review.py -- admiral [뷰…]"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from figure import ROOT, WORK
import admiral_parts
import king_parts

OUT = ROOT / '.cache/statue/review'
# 이름: (크기, 발밑 높이, 바닥 z, 투광 (x, y, z, 세기) , 목표 높이, 색)
SPEC = {
    'admiral': (admiral_parts.SCALE, 10.5, -.030 - .031, [(-7, -11, 1, 1900), (8, -10, 1, 1200), (-11, 4, 1, 500), (11, 4, 1, 500)], 14, (1, .81, .61)),
    'king': (king_parts.SCALE, 3.3, king_parts.FLOOR, [(-6, -10, .8, 620), (7, -9, .8, 420), (-10, 4, .8, 160), (10, 4, .8, 160)], 7, (1, .80, .57)),
}


def textured(name, files, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']

    def tex(k, data):
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(str(WORK / f'{files}_{k}.png'))
        t.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'
        return t
    l.new(tex('c', False).outputs[0], b.inputs['Base Color'])
    s = n.new('ShaderNodeSeparateColor')
    l.new(tex('m', True).outputs[0], s.inputs[0])
    l.new(s.outputs[1], b.inputs['Roughness'])
    l.new(s.outputs[2], b.inputs['Metallic'])
    k = n.new('ShaderNodeNormalMap')
    k.inputs['Strength'].default_value = strength
    l.new(tex('n', True).outputs[0], k.inputs['Color'])
    l.new(k.outputs[0], b.inputs['Normal'])
    return m


def granite():
    """화강석: 돌판마다 다른 밝기와 잔 알갱이. 게임에서는 랜드마크 재질의 돌 무늬가 맡는다."""
    m = bpy.data.materials.new('granite')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    at = n.new('ShaderNodeNewGeometry')
    tone = n.new('ShaderNodeAttribute')
    tone.attribute_name = 'tone'
    a, big = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeTexNoise')
    a.inputs['Scale'].default_value, big.inputs['Scale'].default_value = 45, .9
    for t in (a, big):
        l.new(at.outputs['Position'], t.inputs['Vector'])
    mix = n.new('ShaderNodeMath')
    mix.operation = 'MULTIPLY_ADD'
    mix.inputs[1].default_value, mix.inputs[2].default_value = .7, .28
    l.new(a.outputs[0], mix.inputs[0])
    two = n.new('ShaderNodeMath')
    two.operation = 'MULTIPLY'
    l.new(mix.outputs[0], two.inputs[0])
    l.new(tone.outputs['Fac'], two.inputs[1])
    three = n.new('ShaderNodeMath')
    three.operation = 'MULTIPLY_ADD'
    three.inputs[1].default_value, three.inputs[2].default_value = .25, -.10
    l.new(big.outputs[0], three.inputs[0])
    add = n.new('ShaderNodeMath')
    l.new(two.outputs[0], add.inputs[0])
    l.new(three.outputs[0], add.inputs[1])
    c = n.new('ShaderNodeValToRGB')
    c.color_ramp.elements[0].color, c.color_ramp.elements[1].color = (.05, .047, .042, 1), (.40, .375, .335, 1)
    l.new(add.outputs[0], c.inputs[0])
    l.new(c.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .7
    return m


def append(path, names):
    with bpy.data.libraries.load(str(path), link=False) as (src, dst):
        dst.objects = [n for n in src.objects if n.split('.')[0] in names]
    for o in dst.objects:
        bpy.context.scene.collection.objects.link(o)
        o.hide_render = False
    return dst.objects


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    name, wanted = args[0], args[1:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scale, base, floor, lamps, aim, tint = SPEC[name]
    lod = 'far' if 'far' in wanted else 'near'
    statue = append(WORK / f'{name}_low.blend', [lod])[0]
    statue.matrix_world = Matrix.Translation((0, 0, base - floor * scale)) @ Matrix.Scale(scale, 4)
    statue.data.materials.clear()
    statue.data.materials.append(textured('bronze', name))
    stone, plates = sorted(append(WORK / 'pedestal.blend', [f'{name}_stone', f'{name}_plates']), key=lambda o: 'plates' in o.name)
    stone.data.shade_flat()
    stone.data.materials.append(granite())
    plates.data.set_sharp_from_angle(angle=.6)
    plates.data.materials.append(textured('plates', 'plates'))
    bpy.ops.mesh.primitive_plane_add(size=200)
    g = bpy.data.materials.new('ground')
    g.use_nodes = True
    g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.10, .098, .095, 1)
    g.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .5
    bpy.context.object.data.materials.append(g)
    s = bpy.context.scene
    for x, y, z, p in lamps:
        d = bpy.data.lights.new('flood', 'SPOT')
        d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = p * 17, tint, .62, .8, .5
        o = bpy.data.objects.new('flood', d)
        s.collection.objects.link(o)
        o.location = (x, y, z)
        o.rotation_euler = (Vector((0, 0, aim)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    for x, y in ((-3.4, -7.2), (3.4, -7.2), (-7, 0), (7, 0)):   # 받침을 훑는 바닥등
        k = 1 if name == 'admiral' else 1.25
        d = bpy.data.lights.new('wash', 'SPOT')
        d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = 420 if name == 'admiral' else 190, (1, .72, .44), 1.5, .9, .3
        o = bpy.data.objects.new('wash', d)
        s.collection.objects.link(o)
        o.location = (x * k, y * k, .5)
        o.rotation_euler = (Vector((0, 0, 6 if name == 'admiral' else 2)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    for x, p in ((-13, 2600), (12, 1700)):                    # 광장의 가로등: 높은 데서 오는 약한 앞빛
        d = bpy.data.lights.new('street', 'POINT')
        d.energy, d.color, d.shadow_soft_size = p * (1.5 if name == 'admiral' else 1), (1, .86, .70), .6
        o = bpy.data.objects.new('street', d)
        s.collection.objects.link(o)
        o.location = (x, -17, 12)
    # 밤하늘과 도시의 불빛: 위는 보랏빛, 지평선은 주황 띠
    w = s.world = bpy.data.worlds.new('night')
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    c, sep, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(c.outputs['Generated'], sep.inputs[0])
    l.new(sep.outputs[2], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = 0, (.34, .22, .13, 1), 1, (.010, .010, .022, 1)
    x = e.new(.18)
    x.color = (.075, .055, .065, 1)
    l.new(r.outputs[0], n['Background'].inputs[0])
    s.render.engine, s.cycles.samples, s.cycles.use_denoising, s.cycles.device = 'CYCLES', 64, True, 'GPU'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    cam = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
    s.collection.objects.link(cam)
    s.camera = cam
    mid, face = (14, 16.05) if name == 'admiral' else (6.4, 8.15)
    front = -.4 if name == 'admiral' else -1.1
    views = {                                                 # 카메라, 목표, 화각(도), (너비, 높이)
        'front': ((0, -26, 2.2), (0, 0, 8.6 if name == 'admiral' else 4.9), 40 if name == 'admiral' else 26, (1000, 1300)),
        'three': ((13, -17, 1.7), (0, 0, mid - .5), 21 if name == 'admiral' else 23, (1100, 1200)),
        'side': ((21, -.5, 2.0), (0, 0, mid - .4), 20 if name == 'admiral' else 22, (1100, 1200)),
        'back': ((-5, 21, 2.0), (0, 0, mid - .4), 20 if name == 'admiral' else 22, (1100, 1200)),
        'face': ((1.6, front - 6.5, face - 1.5), (0, front, face), 16 if name == 'admiral' else 17, (1100, 1100)),
        'body': ((-3.0, -11, mid - 3.5), (0, 0, mid - .1), 28 if name == 'admiral' else 30, (1100, 1200)),
        'base': ((3.5, -13, 1.7), (0, 0, 6.0 if name == 'admiral' else 2.0), 40 if name == 'admiral' else 44, (1200, 1100)),
        'far': ((16, -40, 1.6), (0, 0, 8.4 if name == 'admiral' else 4.9), 28 if name == 'admiral' else 20, (1000, 1000)),
    }
    OUT.mkdir(parents=True, exist_ok=True)
    for v in wanted or [k for k in views if k != 'far']:
        at, to, fov, size = views[v]
        cam.location = at
        cam.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
        cam.data.angle = math.radians(fov)
        s.render.resolution_x, s.render.resolution_y = size
        s.render.filepath = str(OUT / f'{name}_{v}.png')
        bpy.ops.render.render(write_still=True)
