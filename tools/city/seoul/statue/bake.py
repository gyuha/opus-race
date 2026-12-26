"""고해상도의 굴곡을 저해상도 모델의 텍스처로 굽고 청동의 색과 거칠기를 입힌다. blender -b --factory-startup --python bake.py -- admiral"""
import sys
import time
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from figure import WORK

SIZE = 2048
# 드러난 청동, 어두운 껍질, 녹(선형 RGB)
BRONZE = {'admiral': ((.150, .088, .049), (.042, .026, .016), (.048, .055, .040)), 'king': ((.520, .345, .175), (.105, .068, .038), (.150, .175, .115))}


def image(name, size, data=True):
    i = bpy.data.images.new(name, size, size, float_buffer=True)
    if data:
        i.colorspace_settings.name = 'Non-Color'
    return i


def pixels(i):
    p = np.empty(i.size[0] * i.size[1] * 4, np.float32)
    i.pixels.foreach_get(p)
    return p.reshape(i.size[1], i.size[0], 4)


def save(p, path, srgb=False):
    """p: (행, 열, 3) 0~1. 아래쪽 행이 먼저다."""
    if srgb:
        p = np.where(p <= .0031308, p * 12.92, 1.055 * np.maximum(p, 1e-9) ** (1 / 2.4) - .055)
    h, w = p.shape[:2]
    i = bpy.data.images.new('out', w, h, float_buffer=False)
    i.colorspace_settings.name = 'Non-Color'
    i.pixels.foreach_set(np.dstack([np.clip(p, 0, 1), np.ones((h, w))]).astype(np.float32).ravel())
    i.filepath_raw, i.file_format = str(path), 'PNG'
    i.save()
    bpy.data.images.remove(i)


def noise(p, freq, seed, octaves=4):
    """값 잡음 3차원."""
    rng = np.random.default_rng(seed)
    t = rng.random((32, 32, 32), dtype=np.float32)
    out, k = np.zeros(p.shape[:2], np.float32), 1.0
    for _ in range(octaves):
        q = p * freq
        i = np.floor(q).astype(int)
        f = q - i
        f = f * f * (3 - 2 * f)
        g = lambda x, y, z: t[(i[..., 0] + x) % 32, (i[..., 1] + y) % 32, (i[..., 2] + z) % 32]
        l = lambda a, b, w: a + (b - a) * w
        v = l(l(l(g(0, 0, 0), g(1, 0, 0), f[..., 0]), l(g(0, 1, 0), g(1, 1, 0), f[..., 0]), f[..., 1]), l(l(g(0, 0, 1), g(1, 0, 1), f[..., 0]), l(g(0, 1, 1), g(1, 1, 1), f[..., 0]), f[..., 1]), f[..., 2])
        out, freq, k = out + v * k, freq * 2.03, k * .5
    return out / (2 - 2 * k)


def blur(a, n):
    """상자 흐리기 세 번(비어 있는 자리도 그대로 섞는다)."""
    for _ in range(3):
        for axis in (0, 1):
            c = np.cumsum(np.concatenate([np.repeat(a.take([0], axis), n + 1, axis), a, np.repeat(a.take([-1], axis), n, axis)], axis), axis, dtype=np.float64)
            size = a.shape[axis]
            a = ((c.take(range(2 * n + 1, 2 * n + 1 + size), axis) - c.take(range(size), axis)) / (2 * n + 1)).astype(np.float32)
    return a


def paint(colors, place, ao, edge, up):
    """청동의 색(선형)과 (AO, 거칠기, 금속). 솟은 모서리는 닳아 밝고, 패인 곳은 검으며, 비가 흐르는 자리에 녹이 앉는다."""
    bare, skin, rust = (np.array(c) for c in colors)
    lerp = lambda a, b, w: a + (b - a) * w[..., None]
    step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    cloud, fine = noise(place, 5, 1), noise(place, 38, 2)
    streak = noise(place * [1, 1, .10], 26, 3)
    wear = np.clip(step(edge, .05, .22) * .95 + step(cloud, .42, .75) * .40 * step(ao, .45, .9) + step(up, .3, .95) * .15, 0, 1) * (.65 + .35 * fine)
    green = step(streak * .7 + cloud * .5, .56, .80) * step(1 - ao, .10, .65) * .90 + step(-edge, .03, .16) * .55 * step(cloud, .30, .65)
    c = lerp(np.broadcast_to(skin, (*ao.shape, 3)), bare, np.clip(.22 + .90 * wear, 0, 1))
    c = c * (.80 + .40 * fine[..., None] * .8)
    c = lerp(c, rust, np.clip(green, 0, .8))
    c = c * (.36 + .64 * step(ao, .0, .7))[..., None]
    rough = np.clip(.52 - .24 * wear + .28 * np.clip(green, 0, 1) + .10 * (fine - .5) + .08 * (1 - ao), .28, .9)
    return c, np.dstack([ao, rough, np.clip(.62 + .38 * wear - .5 * np.clip(green, 0, 1), 0, 1)])   # 껍질이 앉은 청동은 반쯤 무광이다


def bake(kind, target, **options):
    m = bpy.data.materials['low']
    n = m.node_tree.nodes['target']
    n.image = target
    m.node_tree.nodes.active = n
    bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=.022, max_ray_distance=.055, margin=6, margin_type='EXTEND', **options)
    return pixels(target)


def emit(material, build):
    """재질의 내보내는 빛을 build(nodes, links)가 돌려준 출력으로 바꾼다."""
    t = material.node_tree
    t.nodes.clear()
    e, o = t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(e.outputs[0], o.inputs[0])
    t.links.new(build(t.nodes, t.links), e.inputs[0])


if __name__ == '__main__':
    name = sys.argv[sys.argv.index('--') + 1]
    t0 = time.time()
    bpy.ops.wm.open_mainfile(filepath=str(WORK / f'{name}_low.blend'))
    s = bpy.context.scene
    s.render.engine, s.cycles.device, s.cycles.samples = 'CYCLES', 'GPU', 1
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    high, low = bpy.data.objects['high'], bpy.data.objects['near']
    high.hide_render = low.hide_render = False
    high.data.shade_smooth()
    m = bpy.data.materials.new('low')
    m.use_nodes = True
    m.node_tree.nodes.new('ShaderNodeTexImage').name = 'target'
    low.data.materials.append(m)
    hm = bpy.data.materials.new('high')
    hm.use_nodes = True
    high.data.materials.append(hm)
    bpy.ops.object.select_all(action='DESELECT')
    high.select_set(True)
    low.select_set(True)
    bpy.context.view_layer.objects.active = low

    normal = bake('NORMAL', image('normal', SIZE))[..., :3]
    print('OBJ', name, '노멀', round(time.time() - t0, 1), 's')
    s.cycles.samples = 48
    s.world = s.world or bpy.data.worlds.new('w')
    s.world.light_settings.distance = .35
    ao = bake('AO', image('ao', SIZE))[..., 0]
    print('OBJ', name, 'AO', round(time.time() - t0, 1), 's')
    s.cycles.samples = 1
    emit(hm, lambda n, l: n.new('ShaderNodeNewGeometry').outputs['Position'])
    place = bake('EMIT', image('place', SIZE))[..., :3]

    def curve(n, l):                                        # 볼록한 모서리와 골
        g = n.new('ShaderNodeNewGeometry')
        c = n.new('ShaderNodeCombineColor')
        l.new(g.outputs['Pointiness'], c.inputs[0])
        x = n.new('ShaderNodeSeparateXYZ')
        l.new(g.outputs['Normal'], x.inputs[0])
        a = n.new('ShaderNodeMath')
        a.operation, a.inputs[1].default_value, a.inputs[2].default_value = 'MULTIPLY_ADD', .5, .5
        l.new(x.outputs[2], a.inputs[0])
        l.new(a.outputs[0], c.inputs[1])
        return c.outputs[0]
    emit(hm, curve)
    c = bake('EMIT', image('curve', SIZE))
    edge, up = (c[..., 0] - .5) * 2, c[..., 1] * 2 - 1
    print('OBJ', name, '모서리', round(time.time() - t0, 1), 's', np.percentile(edge[edge > -.99], [2, 25, 50, 75, 98]).round(3), 'AO', np.percentile(ao, [5, 25, 50, 75, 95]).round(2))
    if name == 'admiral':                                   # 투구 그늘에 얼굴이 묻히지 않게 한다
        near = np.clip((.15 - np.linalg.norm(place - [0, -.12, 1.58], axis=2)) / .05, 0, 1)
        ao += (1 - ao) * near * .65
    color, orm = paint(BRONZE[name], place, ao, edge, up)
    save(normal, WORK / f'{name}_n.png')
    save(color, WORK / f'{name}_c.png', srgb=True)
    save(orm, WORK / f'{name}_m.png')
    print('OBJ', name, '색', round(time.time() - t0, 1), 's')
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / f'{name}_baked.blend'))
