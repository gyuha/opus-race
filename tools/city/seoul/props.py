"""한국식 거리 소품을 public/data/gwanghwamun/props.glb로 만든다. 형식은 models/street/props.glb와 같다(정점 색 rgb 선형, a 발광; uv는 거칠기와 1 − 금속성).

이름이 같은 것(lamp, signal_go, signal_stop)은 시부야의 소품을 대신한다. 앞은 +Z다. 신호등은 길 오른쪽에 서서 차로 위(−X)로 팔을 뻗는다.
"""
import json
import math

import numpy as np

import place  # noqa: F401
from common import PUBLIC
from kit import beam, box, flat_normal, lathe, linear, rod

STEEL = dict(rough=.45, metal=.4)


class Prop:
    def __init__(self):
        self.rows = []

    def add(self, shape, color, glow=0.0, rough=.5, metal=0.0):
        tri, n = shape if isinstance(shape, tuple) else (shape, flat_normal(shape))
        finish = np.broadcast_to([rough, 1 - metal, *linear(color), glow], (*tri.shape[:2], 6))
        self.rows.append(np.concatenate([tri, n, finish], 2))


def signal(lit):
    p, pole = Prop(), '#8f9496'
    p.add(rod((0, 0, 0), (0, 7.0, 0), .13, .1, 12), pole, **STEEL)
    p.add(lathe(0, 0, 0, [(.24, 0), (.24, .12), (.17, .5), (.14, .55)], 12), '#6f7476', **STEEL)
    p.add(rod((0, 6.35, 0), (-7.2, 6.75, 0), .085, .06), pole, **STEEL)
    p.add(rod((0, 6.95, 0), (-2.6, 6.55, 0), .03), pole, **STEEL)
    # 가로형 4등: 왼쪽부터 빨강, 노랑, 좌회전 화살표, 초록
    for c in (-6.3, -3.2):
        p.add(box(c, 5.95, .1, 1.72, .46, .2), '#17191b', rough=.6)
        p.add(rod((c, 6.4, .05), (c, 6.62, .02), .03), pole, **STEEL)
        for i, (name, on, off) in enumerate((('r', '#ff1c10', '#2a0705'), ('y', '#ffb01a', '#2a1c04'), ('a', '#12f0a0', '#06281f'), ('g', '#12f0a0', '#06281f'))):
            x, y = c - .63 + i * .42, 6.18
            here = name == lit
            p.add(rod((x, y, .2), (x, y, .215), .15, sides=18), on if here else off, glow=1.0 if here else 0, rough=.25)
            a = np.radians(np.arange(0, 181, 20))
            for t, u in zip(a, a[1:]):  # 차양
                q = [np.array([x + .175 * math.cos(v), y + .175 * math.sin(v), z]) for v, z in ((t, .2), (u, .2), (u, .23 + .24 * math.sin(u)), (t, .23 + .24 * math.sin(t)))]
                p.add(np.array([[q[0], q[1], q[2]], [q[0], q[2], q[3]]]), '#17191b', rough=.7)
    # 보행 신호: 세로 두 칸
    go = lit != 'r'
    p.add(box(-.02, 2.5, .24, .34, .78, .2), '#17191b')
    p.add(box(-.02, 2.92, .345, .25, .28, .015), '#ff2a1a' if go else '#2a0705', glow=.9 if go else 0)
    p.add(box(-.02, 2.56, .345, .25, .28, .015), '#06281f' if go else '#1af0a0', glow=0 if go else .9)
    p.add(box(.17, 1.0, 0, .12, .24, .16), '#e0a020')
    return p


def lamp():
    """세종대로의 가로등: 가는 회색 기둥에서 활처럼 휜 팔이 나온다. 등의 자리는 dress.ts의 빛(앞 2.2m, 높이 8.6m)과 맞춘다."""
    p, c = Prop(), '#6a7076'
    p.add(lathe(0, 0, 0, [(.22, 0), (.22, .08), (.15, .16), (.14, 1.1), (.105, 1.2), (.075, 7.6)], 12), c, **STEEL)
    t = np.linspace(0, math.pi / 2, 7)
    curve = [(0, 7.6 + 1.15 * math.sin(a), 1.75 * (1 - math.cos(a))) for a in t]
    for a, b in zip(curve, curve[1:]):
        p.add(rod(a, b, .06, .055), c, **STEEL)
    p.add(box(0, 8.68, 2.15, .34, .09, .95), c, **STEEL)
    p.add(box(0, 8.63, 2.2, .24, .05, .7), '#ffe2b8', glow=1)
    curve = [(0, 4.3 + .5 * math.sin(a), -.75 * (1 - math.cos(a))) for a in t]  # 보도 쪽 낮은 등
    for a, b in zip(curve, curve[1:]):
        p.add(rod(a, b, .035), c, **STEEL)
    p.add(box(0, 4.76, -.95, .22, .07, .5), c, **STEEL)
    p.add(box(0, 4.72, -.95, .15, .04, .38), '#ffd9a4', glow=.8)
    return p


def mast():
    """길 오른쪽에 서서 차로 위로 뻗는 도로 표지의 기둥."""
    p, c = Prop(), '#8f9496'
    p.add(rod((0, 0, 0), (0, 7.6, 0), .17, .14, 12), c, **STEEL)
    p.add(box(0, 0, 0, .6, .1, .6), '#6f7476', **STEEL)
    for y in (5.75, 7.3):
        p.add(rod((0, y, 0), (-7.6, y, 0), .08), c, **STEEL)
    for x in (-1.6, -4.6, -7.4):
        p.add(rod((x, 5.75, 0), (x, 7.3, 0), .05), c, **STEEL)
    return p


def barrier(color):
    """물을 채우는 플라스틱 방호벽 1.2m."""
    p = Prop()
    section = [(-.24, 0), (-.24, .22), (-.13, .36), (-.09, .8), (.09, .8), (.13, .36), (.24, .22), (.24, 0)]
    for (z0, y0), (z1, y1) in zip(section, section[1:]):
        a, b, c, d = (-.59, y0, z0), (.59, y0, z0), (.59, y1, z1), (-.59, y1, z1)
        p.add(np.array([[a, c, b], [a, d, c]]), color, glow=.028, rough=.4)
    for s in (-1, 1):
        fan = [np.array([s * .59, y, z]) for z, y in section]
        tri = np.array([[fan[0], fan[i], fan[i + 1]] for i in range(1, 7)])
        p.add(tri if s < 0 else tri[:, ::-1], color, glow=.028, rough=.4)
    for x in (-.3, .3):
        p.add(box(x, .5, .1, .34, .13, .05), '#f4f2ea' if color != '#f0eee6' else '#e8590c', glow=.05, rough=.2)
    p.add(rod((0, .79, 0), (0, .84, 0), .05), '#2a2c2e')
    return p


def beacon():
    """방호벽 위의 경고등."""
    p = Prop()
    p.add(box(0, .8, 0, .16, .12, .1), '#e0b020')
    p.add(rod((0, 1.02, -.05), (0, 1.02, .05), .1, sides=14), '#ff9a1a', glow=.9)
    return p


def stand():
    """표지를 다는 이동식 받침."""
    p = Prop()
    for x in (-.4, .4):
        p.add(beam((x, 0, .35), (x, 1.9, 0), .05, .05), '#d8d8d4', **STEEL)
        p.add(beam((x, 0, -.4), (x, 1.2, .1), .04, .04), '#d8d8d4', **STEEL)
        p.add(box(x, 0, 0, .2, .12, .9), '#2a2c2e')
    return p


def nameplate():
    """도로명판의 기둥."""
    p = Prop()
    p.add(rod((0, 0, 0), (0, 3.0, 0), .04), '#8f9496', **STEEL)
    return p


def subway():
    """지하철 출입구: 유리 지붕을 얹은 계단실. 앞에서 내려간다. 폭 3.4, 길이 7m."""
    p, frame, stone = Prop(), '#4b5055', '#a9a59b'
    for s in (-1, 1):
        p.add(box(s * 1.65, 0, -3.5, .16, 1.05, 7), stone, rough=.7)
        for z in (-.1, -2.3, -4.6, -6.9):
            p.add(box(s * 1.65, 1.05, z, .09, 1.75 - z * .02, .09), frame, **STEEL)
        p.add(box(s * 1.65, 1.1, -3.5, .02, 1.55, 6.7), '#93a9b0', glow=.02, rough=.08)
    p.add(box(0, 0, -7, 3.4, 2.8, .16), stone, rough=.7)
    p.add(beam((0, 2.84, .7), (0, 2.98, -7.3), 3.8, .1), frame, **STEEL)
    p.add(beam((0, 2.77, .4), (0, 2.91, -7.0), .3, .03), '#fff2dc', glow=.9)
    p.add(np.array([[(-1.57, .03, 0), (1.57, .03, 0), (1.57, .03, -6.9)], [(-1.57, .03, 0), (1.57, .03, -6.9), (-1.57, .03, -6.9)]]), '#0a0a0b')
    for i in range(7):  # 땅을 파지 않으므로 내려가는 단은 밝은 디딤판으로만 그린다
        p.add(box(0, .03, -.25 - i * .42, 3.1, .012, .26), '#8f8a80', glow=.02 * (7 - i) / 7)
    p.add(box(0, 2.95, .72, 3.8, .62, .1), '#dcdcd8', rough=.4)
    return p


def write(props):
    doc = {'asset': {'version': '2.0', 'generator': 'opus-race tools/city/seoul'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(props)))}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
    blob = b''

    def accessor(data, kind, component, target, stride=None, **extra):
        nonlocal blob
        doc['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': data.nbytes, 'target': target, **({'byteStride': stride} if stride else {})})
        blob += data.tobytes() + bytes(-data.nbytes % 4)
        doc['accessors'].append({'bufferView': len(doc['bufferViews']) - 1, 'componentType': component, 'type': kind, 'count': len(data), **extra})
        return len(doc['accessors']) - 1

    for i, (name, p) in enumerate(props.items()):
        rows, index = np.unique(np.round(np.concatenate(p.rows).reshape(-1, 12), 4).astype(np.float32), axis=0, return_inverse=True)
        at, index = rows[:, :3], index.reshape(-1)
        doc['meshes'].append({'name': name, 'primitives': [{'attributes': {
            'POSITION': accessor(at, 'VEC3', 5126, 34962, min=at.min(0).tolist(), max=at.max(0).tolist()),
            'NORMAL': accessor(np.column_stack([np.round(rows[:, 3:6] * 127), np.zeros(len(rows))]).astype(np.int8), 'VEC3', 5120, 34962, 4, normalized=True),
            'TEXCOORD_0': accessor(rows[:, 6:8], 'VEC2', 5126, 34962),
            'COLOR_0': accessor(np.round(rows[:, 8:12] * 65535).astype(np.uint16), 'VEC4', 5123, 34962, normalized=True)}, 'indices': accessor(index.astype(np.uint16), 'SCALAR', 5123, 34963)}]})
        doc['nodes'].append({'name': name, 'mesh': i})
        print(f'  {name}: 삼각형 {len(index) // 3}')
    doc['buffers'] = [{'byteLength': len(blob)}]
    text = json.dumps(doc, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    u32 = lambda *v: np.array(v, np.uint32).tobytes()
    data = b'glTF' + u32(2, 28 + len(text) + len(blob), len(text)) + b'JSON' + text + u32(len(blob)) + b'BIN\0' + blob
    (PUBLIC / 'props.glb').write_bytes(data)
    print(f'props.glb {len(data) / 1e3:.0f}KB')


if __name__ == '__main__':
    write({'lamp': lamp(), 'signal_go': signal('g'), 'signal_stop': signal('r'), 'mast': mast(), 'barrier_orange': barrier('#f2660f'), 'barrier_white': barrier('#f0eee6'),
           'warning': beacon(), 'stand': stand(), 'nameplate': nameplate(), 'subway': subway()})
