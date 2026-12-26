"""이순신: 칼을 세워 짚고 선 장수. 갑옷 자락과 속의 철릭을 천 시뮬레이션으로 드리운다."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from drape import drape
from figure import WORK, Figure, clear, shots
from carve import grid

SPREAD = {f'{part}{s}': (x, y, z) for s, x in (('L', 1), ('R', -1)) for part, y, z in (('arm', .05, -.62), ('fore', -.12, -.5), ('hand', -.1, -.5))}
GRIP = {n: (1.05, 1.25, .75) for n in ('index', 'middle', 'ring', 'pinky')}
FIST = {n: (1.0, 1.35, .8) for n in ('index', 'middle', 'ring', 'pinky')}


def standing(figure):
    """오른손은 가슴 아래에서 칼을 쥐고, 왼손은 허리띠 앞에 주먹을 쥔다. 무게는 오른다리에 싣는다."""
    return {
        'pelvis': (.02, 0, 1), 'spine': (-.02, .02, 1), 'chest': (0, .03, 1), 'neck': (0, -.10, 1), 'head': (.02, -.13, 1),
        'thighL': (.20, -.16, -1), 'shinL': (.10, .06, -1), 'footL': (.42, -1, -.30), 'thighR': (-.12, .0, -1), 'shinR': (-.05, .05, -1), 'footR': (-.32, -1, -.30),
        'armL': (.62, .20, -1), 'foreL': ((-.28, -1, -.20), -.3), 'handL': ((-.75, -.80, -.16), -.3),
        'armR': (-.60, -.12, -1), 'foreR': ((.02, -1, .14), .32), 'handR': ((.08, -1, .26), .32),
        **figure.curl('L', {**FIST, 'thumb': ((.55, .75, .35), (.75, .5, -.35), (.45, .2, -.9))}), **figure.curl('R', {**GRIP, 'thumb': ((.85, .35, .45), (.65, .75, .05), (.1, 1, -.15))}),
    }


def skirt(name, levels, n, rows, split=None):
    """높이별 (z, 반폭 x, 반깊이 y, 가운데 y)의 자락. split이면 앞을 튼다."""
    z = np.array([l[0] for l in levels])
    at = np.linspace(z[0], z[-1], rows)
    k = [np.interp(at, z[::-1], np.array([l[i] for l in levels])[::-1]) if z[0] > z[-1] else np.interp(at, z, [l[i] for l in levels]) for i in (1, 2, 3)]
    a = np.linspace(0, 2 * math.pi, n + 1)[:-1] if split is None else np.linspace(split, 2 * math.pi - split, n)
    p = np.stack([np.sin(a)[None] * k[0][:, None], k[2][:, None] - np.cos(a)[None] * k[1][:, None], np.broadcast_to(at[:, None], (rows, n if split is None else n))], -1)
    return grid(name, p, wrap=split is None)


if __name__ == '__main__':
    clear()
    figure = Figure()
    figure.rest(SPREAD)
    figure.body.modifiers['Multires'].levels = 1
    # 철릭: 무릎 아래까지 내려오는 주름치마
    under = skirt('under', [(1.06, .165, .125, .01), (.95, .20, .165, .01), (.6, .31, .28, .02), (.19, .42, .38, .02)], 150, 56)
    v = np.empty(len(under.data.vertices) * 3, np.float32)
    under.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    a = np.arctan2(v[:, 0], -(v[:, 1] - .015))
    pleat = 1 + .055 * np.sin(a * 25) * np.clip((1.06 - v[:, 2]) / .2, 0, 1)
    v[:, 0] *= pleat
    v[:, 1] = .015 + (v[:, 1] - .015) * pleat
    under.data.vertices.foreach_set('co', v.ravel())
    pose = standing(figure)
    d = drape(figure, under, lambda p: np.where(p[:, 2] > 1.03, 1, 0), pose, move=25, settle=55, stiff=10, squash=2, bend=6, air=3, mass=1)
    d.name = 'under_draped'
    under.hide_render = True
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'admiral_robe.blend'))
    R = figure.at('handR', True)
    print('OBJ 손', R, figure.at('handL', True), figure.at('footL'), figure.at('footR'))
    shots('/tmp/st/y', {'a': ((0, 0, .85), 0, 1.9, 0), 'b': ((0, 0, .85), .8, 1.9, 0), 'c': ((0, 0, .85), -.8, 1.9, 0), 'd': (R, -.6, .4, .2), 'e': (figure.at('handL', True), .5, .4, 0), 'f': (R, 0, .4, 0)}, 700)
