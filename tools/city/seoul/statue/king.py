"""세종대왕: 곤룡포를 입고 어좌에 앉아 책을 펼친 임금."""
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from drape import cut, drape, fuse, rings, trim
from figure import WORK, Figure, apply, clear, mesh, shots, verts

HANDS = {
    'L': dict(index=(.25, .35, .2), middle=(.2, .35, .2), ring=(.2, .35, .25), pinky=(.25, .4, .25), thumb=(-.1, .1, .1)),
    'R': dict(index=((.08, 1, -.42), (.16, 1, -.42), (.20, 1, -.42)), middle=((.08, 1, 0), (.20, 1, 0), (.26, 1, 0)), ring=((.10, 1, .07), (.26, 1, .06), (.34, 1, .05)),
              pinky=((.13, 1, .15), (.32, 1, .12), (.42, 1, .10)), thumb=((.30, .75, .60), (.30, .95, .35), (.28, 1, .20))),
}


def seated(figure):
    """왼손은 왼무릎 위에서 책을 받치고, 오른손은 손가락을 모아 들어 보인다."""
    return {
        'spine': (0, .03, 1), 'neck': (0, -.12, 1), 'head': (0, -.18, 1),
        'thighL': (.20, -1, -.08), 'shinL': (.02, .10, -1), 'footL': (.22, -1, -.28), 'thighR': (-.20, -1, -.08), 'shinR': (-.02, .06, -1), 'footR': (-.22, -1, -.28),
        'armL': (.40, -.10, -1), 'foreL': ((-.08, -1, -.30), -.9), 'handL': ((-.12, -1, .02), -1.0),
        'armR': (-.52, -.30, -1), 'foreR': ((.02, -1, .55), -.1), 'handR': ((.06, -.20, 1), -.25),
        **figure.curl('L', HANDS['L'], .6), **figure.curl('R', HANDS['R'], 1),
    }


# 소매가 넓어 팔을 거의 수평으로 벌리고 재단한다.
SPREAD = {f'{part}{s}': (x, y, z) for s, x in (('L', 1), ('R', -1)) for part, y, z in (('arm', .05, -.22), ('fore', -.08, -.16), ('hand', -.08, -.16))}


def robe(figure):
    """팔을 벌린 몸에 맞춘 넓은 소매의 도포 모양. 몸통은 근육이 비치지 않게 두껍고 매끈하다."""
    v = verts(figure.body)
    n = np.empty(len(v) * 3, np.float32)
    figure.body.data.vertices.foreach_get('normal', n)
    # 가슴 근육이 옷에 비치지 않게 몸통을 고른다. 이 몸은 옷에 가려 보이지 않는다.
    smoother = mesh('flat', v, [p.vertices for p in figure.body.data.polygons])
    smoother.vertex_groups.new(name='torso').add([i for i, p in enumerate(v) if .8 < p[2] < 1.42 and abs(p[0]) < .2], 1, 'REPLACE')
    apply(smoother, 'SMOOTH', factor=.6, iterations=40, vertex_group='torso')
    v = verts(smoother)
    bpy.data.objects.remove(smoother)
    figure.body.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
    figure.body.data.update()
    inner = mesh('robe', v + n.reshape(-1, 3) * .040, [p.vertices for p in figure.body.data.polygons])
    cut(inner, lambda p: (p[:, 2] > 1.48) | (np.abs(p[:, 0]) > .33) | (p[:, 2] < .8))
    level = lambda z, x, y, cy=.0: ((0, cy, z), (x, 0, 0), (0, y, 0))
    parts = [inner, mesh('skirt', *rings([level(.05, .6, .5, .02), level(.5, .43, .37, .02), level(.9, .26, .21, .02), level(1.02, .22, .175, .015), level(1.12, .200, .158, .012), level(1.2, .222, .172, .012), level(1.3, .235, .175, .012), level(1.385, .185, .125, .022), level(1.43, .09, .08, .02)]))]
    cuffs = []
    for s in 'LR':
        a, e, w = (figure.at(k + s) for k in ('arm', 'fore', 'hand'))
        d = (w - e) / np.linalg.norm(w - e)
        cuffs.append((w, d))
        across = np.cross(d, [0, 1, 0])
        across /= np.linalg.norm(across)
        at = lambda p, r, drop: (p + across * drop * np.sign(-across[2]), across * r, np.array([0, min(r * .8, .13), 0]))
        parts.append(mesh('sleeve', *rings([at(a, .092, .0), at((a + e) / 2, .125, .025), at(e, .190, .080), at((e + w) / 2, .255, .140), at(w + d * .06, .300, .185)])))
    o = fuse(parts, .02, 8, 'robe')
    trim(o, (0, 0, .115), (0, .16, -1))
    trim(o, (0, .02, 1.45), (0, 0, 1))
    for w, d in cuffs:
        trim(o, w + d * .035, d, lambda p: (np.abs(p[:, 0]) > .45) & (p[:, 2] > .62))
    return o


if __name__ == '__main__':
    clear()
    figure = Figure(1.13)
    figure.body.modifiers['Multires'].levels = 2
    figure.rest(SPREAD)
    o = robe(figure)
    print('OBJ robe', len(o.data.vertices))
    shots('/tmp/st/r0', {'a': ((0, 0, .85), .4, 2, 0)})
    # 깃과 허리띠 자리를 몸에 묶는다
    collar = lambda p: np.where(p[:, 2] > 1.42, 1, np.where((np.abs(p[:, 2] - 1.115) < .022) & (np.abs(p[:, 0]) < .28), .85, 0))
    pose = seated(figure)
    d = drape(figure, o, collar, pose, settle=90, stiff=10, squash=2, bend=10, air=2.5, mass=1)
    o.hide_render = True
    d.name = 'robe_draped'
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'king_robe.blend'))
    from figure import modify; modify(d, 'SUBSURF', levels=2, render_levels=2)
    shots('/tmp/st/r', {'a': ((0, -.2, 1), 0, 1.5, 0), 'b': ((0, -.2, 1), .8, 1.5, 0), 'c': ((0, -.2, 1), 1.57, 1.5, 0), 'd': ((0, -.2, 1), -.8, 1.5, .3)})
