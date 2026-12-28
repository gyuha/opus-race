"""한국식 거리 소품을 public/data/gwanghwamun/props.glb로 만든다. 형식은 models/street/props.glb와 같다(정점 색 rgb 선형, a 발광; uv는 거칠기와 1 − 금속성).

이름이 같은 것(lamp, signal_go, signal_stop)은 시부야의 소품을 대신한다. 앞은 +Z다. 신호등은 길 오른쪽에 서서 차로 위(−X)로 팔을 뻗는다.
"""
import json
import math

import numpy as np

import place  # noqa: F401
from common import PUBLIC
from kit import beam, box, flat_normal, lathe, linear, rod, sheet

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
    p.add(rod((0, 6.45, 0), (-9.0, 6.85, 0), .095, .06), pole, **STEEL)
    p.add(rod((0, 6.95, 0), (-2.6, 6.55, 0), .03), pole, **STEEL)
    # 가로형 4등: 왼쪽부터 빨강, 노랑, 좌회전 화살표, 초록
    for c in (-8.0, -4.2):
        p.add(box(c, 5.95, .1, 1.72, .46, .2), '#23272b', rough=.6)
        p.add(rod((c, 6.4, .05), (c, 6.62, .02), .03), pole, **STEEL)
        for y, tall in ((5.93, .03), (6.40, .03)):                                                   # 함을 두른 테와 뒤뚜껑의 이음, 걸쇠
            p.add(box(c, y, .1, 1.78, tall, .24), '#868d92', rough=.4)
        for i in range(4):
            p.add(box(c - .63 + i * .42, 6.0, -.012, .37, .36, .02), '#4d545b', rough=.4)
            p.add(box(c - .47 + i * .42, 6.15, -.03, .05, .10, .02), '#b4babd', **STEEL)
        for i, (name, on, off) in enumerate((('r', '#ff1c10', '#2a0705'), ('y', '#ffb01a', '#2a1c04'), ('a', '#12f0a0', '#06281f'), ('g', '#12f0a0', '#06281f'))):
            x, y = c - .63 + i * .42, 6.18
            here = name == lit
            p.add(rod((x, y, .2), (x, y, .215), .15, sides=18), on if here else off, glow=.42 if here else 0, rough=.25)
            a = np.radians(np.arange(0, 181, 20))
            for t, u in zip(a, a[1:]):  # 차양
                q = [np.array([x + .175 * math.cos(v), y + .175 * math.sin(v), z]) for v, z in ((t, .2), (u, .2), (u, .23 + .24 * math.sin(u)), (t, .23 + .24 * math.sin(t)))]
                p.add(np.array([[q[0], q[1], q[2]], [q[0], q[2], q[3]]]), '#17191b', rough=.7)
    # 보행 신호: 세로 두 칸
    go = lit != 'r'
    p.add(box(-.02, 2.5, .24, .34, .78, .2), '#17191b')
    p.add(box(-.02, 2.92, .345, .25, .28, .015), '#ff2a1a' if go else '#2a0705', glow=.3 if go else 0)
    p.add(box(-.02, 2.56, .345, .25, .28, .015), '#06281f' if go else '#1af0a0', glow=0 if go else .3)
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


def lamp_arm():
    """남대문로와 우정국로의 가로등: 굵은 회색 기둥에서 곧은 팔이 비스듬히 올라가 납작한 등을 단다. 등의 자리는 lamp()와 같다."""
    p, c = Prop(), '#8b9296'
    p.add(lathe(0, 0, 0, [(.24, 0), (.24, .5), (.16, .55), (.09, 8.35)], 10), c, **STEEL)
    p.add(rod((0, 8.1, 0), (0, 8.72, 1.75), .05, .04), c, **STEEL)
    p.add(rod((0, 7.3, 0), (0, 8.4, .85), .025), c, **STEEL)
    p.add(box(0, 8.68, 2.15, .30, .10, 1.0), '#c4cacc', **STEEL)
    p.add(box(0, 8.63, 2.2, .22, .05, .7), '#ffe2b8', glow=1)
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
        p.add(np.array([[a, c, b], [a, d, c]]), color, glow=.006, rough=.4)
    for s in (-1, 1):
        fan = [np.array([s * .59, y, z]) for z, y in section]
        tri = np.array([[fan[0], fan[i], fan[i + 1]] for i in range(1, 7)])
        p.add(tri if s < 0 else tri[:, ::-1], color, glow=.006, rough=.4)
    for x in (-.3, .3):
        p.add(box(x, .5, .1, .34, .13, .05), '#f4f2ea' if color != '#f0eee6' else '#e8590c', glow=.03, rough=.2)
    p.add(rod((0, .79, 0), (0, .84, 0), .05), '#2a2c2e')
    return p


def beacon():
    """방호벽 위의 경고등."""
    p = Prop()
    p.add(box(0, .8, 0, .16, .12, .1), '#e0b020')
    p.add(rod((0, 1.02, -.045), (0, 1.02, .045), .105, sides=14), '#3a3428', rough=.5)               # 검은 테 안의 주황 렌즈
    for z in (-.05, .05):
        p.add(rod((0, 1.02, z - .008), (0, 1.02, z + .008), .085, sides=14), '#ff6a00', glow=.055, rough=.2)
        p.add(rod((0, 1.02, z - .014), (0, 1.02, z + .014), .035, sides=10), '#ff8a10', glow=.16, rough=.2)
    return p


def stand():
    """표지를 다는 이동식 받침."""
    p = Prop()
    for x in (-.4, .4):
        p.add(beam((x, 0, .35), (x, 1.9, 0), .05, .05), '#d8d8d4', **STEEL)
        p.add(beam((x, 0, -.4), (x, 1.2, .1), .04, .04), '#d8d8d4', **STEEL)
        p.add(box(x, 0, 0, .2, .12, .9), '#2a2c2e')
    return p


def hull(p, stations, section, color, **finish):
    """앞(+Z)에서 뒤로 이어지는 몸통. stations는 (z, 반폭, 아래, 위), section은 (폭의 비율, 높이의 비율)의 오른쪽 반쪽을 아래에서 위로."""
    half = np.array([[(w * a, low + (high - low) * b, z) for a, b in section] for z, w, low, high in stations])
    grid = np.concatenate([half, half[:, ::-1] * [-1, 1, 1]], 1)
    tri, n, _ = sheet(grid)
    if (n * (tri - [0, .8, 0])).sum() < 0:
        tri, n = tri[:, ::-1], -n[:, ::-1]
    p.add((tri, n), color, **finish)
    for ring, toward in ((grid[0], 1), (grid[-1], -1)):      # 앞뒤 막음
        cap = np.array([[ring[0], ring[i], ring[i + 1]] for i in range(1, len(ring) - 1)])
        flip = np.cross(cap[:, 1] - cap[:, 0], cap[:, 2] - cap[:, 0])[:, 2] * toward < 0
        cap[flip] = cap[flip][:, ::-1]
        p.add(cap, color, **finish)


def wheels(p, at, wide, r):
    for z in at:
        for s in (-1, 1):
            p.add(rod((s * (wide - .24), r, z), (s * wide, r, z), r, sides=14), '#0c0d0e', rough=.9)
            p.add(rod((s * (wide - .02), r, z), (s * (wide - .015), r, z), r * 1.17, sides=14), '#050606', rough=.95)       # 바퀴집의 그늘
            p.add(rod((s * wide, r, z), (s * (wide + .004), r, z), r * .68, sides=12), '#24272a', rough=.5)
            x = s * (wide + .009)
            for a in np.arange(5) * math.tau / 5 + .3:       # 살 다섯
                along, aside = np.array([0, math.cos(a), math.sin(a)]), np.array([0, -math.sin(a), math.cos(a)]) * r * .10
                hub, tip = np.array([x, r, z]) - along * r * .08, np.array([x, r, z]) + along * r * .64
                spoke = np.array([[hub - aside, tip - aside, tip + aside], [hub - aside, tip + aside, hub + aside]])
                p.add(spoke if s > 0 else spoke[:, ::-1], '#a4a8ab', rough=.35, metal=.4)


def car(color, cab=False):
    """통제선 앞에 멈춘 승용차 4.7m. 특정한 차종이 아니다. cab이면 지붕에 표시등을 단 택시."""
    p, paint = Prop(), dict(rough=.22, metal=.1)
    side = [(.86, 0), (.97, .14), (1, .45), (.985, .75), (.93, .95), (.80, 1), (.35, 1.015)]
    hull(p, [(2.30, .72, .34, .62), (2.22, .82, .24, .74), (1.9, .90, .19, .84), (1.25, .92, .18, .96), (0, .92, .18, 1.02), (-1.3, .92, .18, 1.06), (-1.95, .90, .22, 1.08), (-2.22, .84, .30, 1.04), (-2.30, .76, .40, .95)], side, color, **paint)
    top = [(1, 0), (.93, .5), (.83, .93), (.74, 1)]
    hull(p, [(1.38, .84, .93, .97), (.55, .84, .97, 1.44), (0, .84, .99, 1.52), (-.95, .84, 1.02, 1.50), (-2.02, .82, 1.04, 1.09)], top, '#0a0d11', rough=.08)
    hull(p, [(.52, .64, 1.40, 1.465), (0, .66, 1.47, 1.545), (-.95, .65, 1.45, 1.525), (-1.22, .63, 1.37, 1.43)], [(1, 0), (.96, .8), (.7, 1)], color, **paint)
    for s in (-1, 1):
        for a, b in (((s * .80, .95, 1.28), (s * .64, 1.44, .54)), ((s * .81, 1.0, -.32), (s * .67, 1.50, -.30)), ((s * .78, 1.05, -1.92), (s * .63, 1.42, -1.12))):
            p.add(rod(a, b, .035, sides=5), color, **paint)
        p.add(box(s * .97, .94, .72, .18, .13, .10), color, **paint)
        p.add(box(s * .62, .60, 2.22, .34, .11, .10), '#fff4e2', glow=.75)
        p.add(box(s * .66, .80, -2.24, .32, .12, .08), '#ff1a10', glow=.30)
    p.add(box(0, .36, 2.26, 1.1, .17, .08), '#14171a')
    p.add(box(0, .46, 2.31, .50, .11, .02), '#e8eae6', glow=.05)
    p.add(box(0, .60, -2.31, .50, .11, .02), '#e8eae6', glow=.05)
    wheels(p, (1.42, -1.38), .925, .33)
    if cab:
        p.add(box(0, 1.53, -.25, .52, .15, .20), '#ffe9b8', glow=.7)
    return p


def bus():
    """시내버스 11m. 노선 번호와 광고는 넣지 않는다. 안쪽은 불이 켜져 있다."""
    p, blue = Prop(), '#1c57a6'
    side = [(.97, 0), (1, .06), (1, .5), (.99, .90), (.93, .98), (.5, 1)]
    hull(p, [(5.5, 1.18, .34, 3.02), (5.38, 1.24, .30, 3.12), (-5.35, 1.24, .30, 3.12), (-5.5, 1.18, .36, 3.04)], side, blue, rough=.3)
    for s in (-1, 1):
        for k in range(7):                                    # 옆 창: 짙은 유리 띠에 불 켜진 안쪽
            z = 4.0 - k * 1.42
            p.add(box(s * 1.235, 1.36, z, .03, 1.10, 1.32), '#c9c0a8' if k % 3 else '#a8b4b8', glow=.10, rough=.1)
            p.add(box(s * 1.25, 1.36, z - .1 + .3 * (k % 2), .02, .42 + .12 * (k % 3), .34), '#4c463c', rough=.3)   # 창에 비친 승객
        p.add(box(s * 1.245, .55, 0, .015, .10, 10.4), '#e6e8e6', rough=.4)
        p.add(box(s * .88, .66, 5.45, .40, .20, .10), '#fff4e2', glow=.75)
        p.add(box(s * 1.0, .85, -5.47, .20, .42, .08), '#ff1a10', glow=.28)
        p.add(box(s * 1.38, 2.0, 5.42, .22, .42, .12), '#14171a')
    p.add(box(0, 1.16, 5.46, 2.16, 1.36, .08), '#11161b', rough=.08)
    p.add(box(0, 2.62, 5.45, 1.7, .28, .10), '#ff9a2a', glow=.20)
    p.add(box(0, 1.5, -5.48, 1.9, 1.0, .06), '#11161b', rough=.08)
    p.add(box(0, .46, 5.50, .52, .12, .03), '#f0d54a', glow=.05)
    p.add(box(0, 3.1, -1.5, 1.7, .22, 3.0), '#d8dcdc', rough=.5)
    wheels(p, (2.75, -3.0), 1.23, .48)
    return p


def nameplate():
    """도로명판의 기둥."""
    p = Prop()
    p.add(rod((0, 0, 0), (0, 3.0, 0), .04), '#8f9496', **STEEL)
    return p


SPAN, REACH, BAYS = 1.62, 6.9, 5                             # 유리벽의 자리(가운데에서), 계단실의 길이, 유리의 칸 수


def subway():
    """지하철 출입구: 돌 난간벽 위의 유리벽과 얇은 금속 틀, 등을 단 얇은 지붕, 역 이름 기둥. 앞(+Z)에서 내려간다. 유리와 계단은 subway_glass가 그린다."""
    p, frame, stone, dark = Prop(), '#a9aeb2', '#b4b2ac', '#2e3236'
    metal = dict(rough=.28, metal=.75)
    for s in (-1, 1):
        p.add(box(s * SPAN, 0, -REACH / 2, .2, .62, REACH), stone, glow=.014, rough=.6)
        p.add(box(s * SPAN, .62, -REACH / 2, .26, .06, REACH + .06), '#8d8b86', glow=.014, rough=.4)
        for i in range(BAYS + 1):
            p.add(box(s * SPAN, .68, -.06 - i * (REACH - .12) / BAYS, .05, 2.02, .06), frame, glow=.012, **metal)
        p.add(box(s * SPAN, .68, -REACH / 2, .05, .05, REACH), frame, glow=.012, **metal)
        p.add(box(s * SPAN, 2.66, -REACH / 2, .07, .08, REACH), frame, glow=.012, **metal)
        p.add(rod((s * 1.42, .95, .35), (s * 1.42, .95, -.5), .024), frame, glow=.012, **metal)
        p.add(rod((s * 1.42, .95, .35), (s * 1.42, 0, .35), .024), frame, glow=.012, **metal)
        p.add(rod((s * 1.42, .95, -.5), (s * 1.42, 0, -2.0), .024), frame, glow=.012, **metal)
        p.add(box(s * 1.3, 2.80, -REACH / 2 + .1, .1, .025, REACH - .4), '#fff1da', glow=.95)       # 처마 밑의 줄조명
    for x in (-SPAN, 0, SPAN):
        p.add(box(x, .68, -REACH, .05, 2.02, .05), frame, glow=.012, **metal)
    p.add(box(0, 0, -REACH, 3.44, .62, .2), stone, glow=.014, rough=.6)
    p.add(box(0, 2.66, -REACH, 3.3, .08, .07), frame, glow=.012, **metal)
    # 짙은 회색의 평평한 지붕. 앞이 두껍고 밑면에 줄조명이 있다
    p.add(box(0, 2.84, -REACH / 2 + .4, 4.1, .5, REACH + 1.5), '#4d5154', glow=.006, rough=.5)
    p.add(box(0, 2.82, -REACH / 2 + .4, 3.9, .02, REACH + 1.3), '#7d8083', glow=.03)
    p.add(box(0, 2.78, 1.10, 4.3, .62, .12), '#101214', glow=.004, rough=.25, metal=.2)       # 검은 처마 띠
    p.add(box(0, 2.30, .06, 3.2, .5, .1), dark, rough=.4)                                            # 이름판의 상자
    p.add(box(0, 2.27, .06, 3.2, .03, .12), frame, glow=.012, **metal)
    for x in (-1.34, -.12, .12, 1.34):                       # 오르내리는 에스컬레이터 두 줄: 유리 난간과 검은 손잡이
        p.add(box(x, .06, -1.7, .05, .74, 3.6), '#7f9096', glow=.02, rough=.15, metal=.4)
        p.add(box(x, .80, -1.7, .10, .07, 3.8), '#0e0f10', rough=.35)
    for x in (-.73, .73):
        p.add(box(x, .055, .10, 1.1, .02, .5), '#c8b020', glow=.06, rough=.4)
    # 앞에 선 역 이름 기둥
    p.add(box(2.15, 0, .55, .3, .06, .3), dark, **metal)
    p.add(box(2.25, 0, .55, .80, 4.7, .16), '#2b2e31', glow=.006, rough=.4)
    return p


def subway_glass():
    """계단실의 바닥(내려가는 계단은 dress.ts의 셰이더가 그린다)과 유리."""
    p = Prop()
    quad = lambda a, b, c, d: p.add(np.array([[a, b, c], [a, c, d]], float), '#ffffff')
    quad((-1.52, .05, 0), (1.52, .05, 0), (1.52, .05, -REACH + .1), (-1.52, .05, -REACH + .1))
    step = (REACH - .12) / BAYS
    for s in (-1, 1):
        for i in range(BAYS):
            z0, z1 = -.10 - i * step, -.02 - (i + 1) * step
            quad((s * SPAN, .73, z0), (s * SPAN, .73, z1), (s * SPAN, 2.66, z1), (s * SPAN, 2.66, z0))
        quad((s * SPAN, .73, -REACH), (0, .73, -REACH), (0, 2.66, -REACH), (s * SPAN, 2.66, -REACH))
    return p


def shelter_glass():
    """버스 승차대(landmarks.py의 shelter)의 뒷벽 유리."""
    p = Prop()
    for x in (-3.35, 0, 3.35):
        a, b = x - 1.55, x + 1.55
        p.add(np.array([[(a, .35, -1.05), (b, .35, -1.05), (b, 2.45, -1.05)], [(a, .35, -1.05), (b, 2.45, -1.05), (a, 2.45, -1.05)]]), '#ffffff')
    return p


def jet():
    """바닥분수의 물줄기 하나. 엇갈린 판 두 장이고 물결은 dress.ts의 셰이더가 그린다."""
    p = Prop()
    for a in (.4, .4 + math.pi / 2):
        x, z = .22 * math.cos(a), .22 * math.sin(a)
        p.add(np.array([[(-x, 0, -z), (x, 0, z), (x, 1, z)], [(-x, 0, -z), (x, 1, z), (-x, 1, -z)]]), '#000000')
    return p


def grate():
    """가로수 밑동의 주철 보호판(1.4m 사각): 테, 네모난 고리를 따라 뚫린 긴 구멍, 가운데의 흙."""
    p, y = Prop(), .022
    flat = lambda x0, x1, z0, z1, y, color, **k: p.add(np.array([[(x0, y, z0), (x1, y, z1), (x1, y, z0)], [(x0, y, z0), (x0, y, z1), (x1, y, z1)]], float), color, **k)
    flat(-.7, .7, -.7, .7, y, '#5a5650', rough=.5, metal=.5)
    for r in (.64, .54, .44):                                # 고리마다 긴 구멍이 네 변을 돈다
        n = int(r * 2 / .22)
        for i in range(n):
            a, b = -r + 2 * r * (i + .12) / n, -r + 2 * r * (i + .88) / n
            for s in (-1, 1):
                flat(a, b, s * r - .018, s * r + .018, y + .004, '#0a0a0a', rough=.9)
                flat(s * r - .018, s * r + .018, a, b, y + .004, '#0a0a0a', rough=.9)
    flat(-.34, .34, -.34, .34, y + .004, '#2a2018', rough=.95)
    for s in (-1, 1):
        flat(-.7, .7, s * .7 - .02, s * .7 + .02, y + .006, '#8a857c', rough=.4, metal=.6)
        flat(s * .7 - .02, s * .7 + .02, -.7, .7, y + .006, '#8a857c', rough=.4, metal=.6)
    flat(-.006, .006, .34, .7, y + .005, '#0a0a0a', rough=.9)
    flat(-.006, .006, -.7, -.34, y + .005, '#0a0a0a', rough=.9)
    return p


def stakes():
    """어린 나무의 지지대: 통나무 네 개가 위에서 가로대로 묶인다."""
    p, wood = Prop(), '#7a6248'
    for x in (-1, 1):
        for z in (-1, 1):
            p.add(rod((x * .55, 0, z * .55), (x * .26, 1.75, z * .26), .038, sides=6), wood, rough=.85)
    for s in (-1, 1):
        p.add(rod((-.42, 1.55, s * .29), (.42, 1.55, s * .29), .03, sides=6), wood, rough=.85)
        p.add(rod((s * .29, 1.62, -.42), (s * .29, 1.62, .42), .03, sides=6), wood, rough=.85)
    p.add(rod((0, 1.5, 0), (0, 1.68, 0), .19, sides=10), '#3c4a34', rough=.9)
    return p


def skybeam():
    """감사의 정원의 기둥에서 하늘로 오르는 빛. 위로 옅어지는 것은 dress.ts의 셰이더가 그린다(정점 색의 초록이 1)."""
    p = Prop()
    for a in (0, math.pi / 2):
        x, z = .5 * math.cos(a), .5 * math.sin(a)
        p.add(np.array([[(-x * .2, 0, -z * .2), (x * .2, 0, z * .2), (x, 70, z)], [(-x * .2, 0, -z * .2), (x, 70, z), (-x, 70, -z)]]), '#00ff00')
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
    write({'car_light': car('#b9bdc0'), 'car_dark': car('#1b2026'), 'cab': car('#c2591c', True), 'bus': bus(), 'lamp': lamp(), 'lamp_arm': lamp_arm(), 'signal_go': signal('g'), 'signal_stop': signal('r'), 'mast': mast(), 'barrier_orange': barrier('#f2660f'), 'barrier_white': barrier('#f0eee6'),
           'warning': beacon(), 'stand': stand(), 'nameplate': nameplate(), 'subway': subway(), 'subway_glass': subway_glass(), 'shelter_glass': shelter_glass(), 'jet': jet(), 'grate': grate(), 'stakes': stakes(), 'skybeam': skybeam()})
