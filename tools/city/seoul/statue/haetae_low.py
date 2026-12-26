"""해태의 저해상도 모델, UV, 1K 텍스처. blender -b --factory-startup --python haetae_low.py"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
import bake
from export import corners, seen
from figure import WORK, clear, mesh, shots, apply

SIZE, FACES = 1024, 11000

clear()
d = np.load(WORK / 'haetae_high.npz')
turn = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)
high = mesh('high', turn(d['v']), d['f'])
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active = high
high.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')
if '--look' in sys.argv:
    at = (0, 0, 1.3)
    shots('/tmp/st/h', {'a': (at, .5, 2.9, .05), 'b': (at, -1.4, 2.9, .05), 'c': (at, 2.6, 2.9, .1), 'd': ((0, -.6, 1.8), .15, 1.3, 0)}, 900)
    sys.exit()
low = high.copy()
low.data = high.data.copy()
low.name = 'near'
bpy.context.scene.collection.objects.link(low)
apply(low, 'SMOOTH', factor=.5, iterations=10)
apply(low, 'DECIMATE', ratio=FACES / len(low.data.polygons))
low.data.shade_smooth()
bpy.ops.object.select_all(action='DESELECT')
low.select_set(True)
bpy.context.view_layer.objects.active = low
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.0, area_weight=.3)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.002, shape_method='CONCAVE')
bpy.ops.object.mode_set(mode='OBJECT')

s = bpy.context.scene
s.render.engine, s.cycles.device, s.cycles.samples = 'CYCLES', 'GPU', 1
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for device in prefs.devices:
    device.use = device.type == 'METAL'
high.data.shade_smooth()
m = bpy.data.materials.new('low')
m.use_nodes = True
m.node_tree.nodes.new('ShaderNodeTexImage').name = 'target'
low.data.materials.append(m)
hm = bpy.data.materials.new('high')
hm.use_nodes = True
high.data.materials.append(hm)
high.select_set(True)
normal = bake.bake('NORMAL', bake.image('normal', SIZE))[..., :3]
s.cycles.samples = 48
s.world = bpy.data.worlds.new('w')
s.world.light_settings.distance = .30
ao = bake.bake('AO', bake.image('ao', SIZE))[..., 0]
s.cycles.samples = 1
bake.emit(hm, lambda n, l: n.new('ShaderNodeNewGeometry').outputs['Position'])
place = bake.bake('EMIT', bake.image('place', SIZE))[..., :3]
# 오래된 화강석: 자잘한 알갱이, 골에 낀 검은 때, 빗물이 흐른 줄
step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
cloud, grain, streak = bake.noise(place, 3, 1), bake.noise(place, 90, 2, 2), bake.noise(place * [1, 1, .08], 14, 3)
tone = (.78 + .30 * cloud) * (.86 + .28 * grain) * (1 - .35 * step(streak, .55, .8)) * (.30 + .70 * step(ao, .05, .75))
color = np.array((.47, .44, .39)) * tone[..., None]
color = color + (np.array((.10, .105, .075)) - color) * (.45 * step(1 - ao, .35, .8) * step(cloud, .4, .7))[..., None]
bake.save(normal, WORK / 'haetae_n.png')
bake.save(color, WORK / 'haetae_c.png', srgb=True)
bake.save(np.dstack([ao, np.clip(.80 + .15 * (grain - .5), 0, 1), np.zeros_like(ao)]), WORK / 'haetae_m.png')
p, n, uv, _ = corners(low)
rows, index = np.unique(np.concatenate([np.round(p, 5), np.round(n, 3), np.round(uv, 6)], 1), axis=0, return_inverse=True)
tree = BVHTree.FromPolygons(p.tolist(), np.arange(len(p)).reshape(-1, 3).tolist())
lamps = json.loads((Path(__file__).parent / 'lamps.json').read_text())['haetae']
vis = seen(rows[:, :3], rows[:, 3:6], tree, lamps)
np.savez(WORK / 'haetae_near.npz', rows=np.concatenate([rows, vis], 1).astype(np.float32), index=index.astype(np.uint32))
print('OBJ 해태', len(index) // 3, len(rows), vis.mean(0).round(2))
