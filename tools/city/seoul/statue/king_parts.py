"""세종대왕의 옷 위 세부와 익선관, 책, 어좌. king.py가 만든 king_robe.blend에서 이어진다. 결과는 부품별 고해상도 메시(king_high.blend)."""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from carve import based, block, cloud, dragon, eye_panel, folds, fret, grid, hexes, onto, ridge, smooth_path, stamp, tree, tube, turn
from drape import trim
from king import seated
from face import LINES, ageing, beard, brows, eyes, moustache
from figure import WORK, apply, bone_matrix, carry, flesh, lettering, reopen, sculpt, shots, verts

FLOOR = .30          # 동상의 밑면
HEAD = 1.15
SCALE = 4.02         # 사람 크기 → 게임의 m
# 둥근 볼과 턱, 얕은 눈두덩, 낮고 짧은 코, 살짝 올린 입꼬리
FACE = [((0, -.14, 1.588), .014, (0, .006, 0)), ((0, -.150, 1.565), .012, (0, .006, 0)), ((0, -.162, 1.545), .012, (0, .010, .004)), ((.018, -.142, 1.538), .008, (-.0045, .001, .001)),
        ((.044, -.112, 1.536), .024, (.005, -.010, .001)), ((.064, -.045, 1.500), .030, (-.013, -.004, .006)), ((.034, -.115, 1.492), .020, (.002, -.005, -.002)),
        ((.022, -.142, 1.614), .016, (0, .005, 0)), ((0, -.130, 1.645), .030, (0, -.004, 0)), ((.034, -.128, 1.600), .010, (0, -.007, -.004)), ((.017, -.126, 1.592), .007, (0, -.005, -.002)), ((.036, -.128, 1.570), .011, (0, -.005, .001)),
        ((.034, -.130, 1.5905), .006, (0, -.001, -.0026)), ((.050, -.118, 1.590), .009, (.001, -.003, .001)),
        ((.024, -.137, 1.520), .008, (.0005, -.001, .003)), ((0, -.148, 1.509), .010, (0, .003, .001)), ((0, -.145, 1.475), .020, (0, .003, .002))]


def crown():
    """익선관: 이마를 두른 앞턱, 뒤로 한 단 높은 모체, 뒤에 곧추선 매미 날개 둘. 기본 자세의 머리 좌표."""
    c = np.array([0, -.036, 1.607])
    round_ = lambda a, z: 1 + .02 * np.cos(2 * a)
    low = turn('hat', [(.0, 0), (.0885, 0), (.0915, .004), (.0915, .022), (.0895, .025), (.0905, .055), (.089, .084), (.081, .106), (.062, .120), (.03, .126), (0, .127)], c, 96, (.99, 1.17), round_)
    high = turn('hat', [(.0, 0), (.082, .02), (.083, .09), (.0845, .15), (.080, .184), (.064, .204), (.035, .213), (0, .215)], c + [0, .030, 0], 96, (1.0, .92), round_)
    for o in (low, high):
        apply(o, 'SUBSURF', levels=2)
    parts = [low, high]
    # 앞턱과 모체가 만나는 곳의 끈과 매듭
    a = np.linspace(-1.25, 1.25, 40)
    parts.append(tube('hat_cord', np.stack([.0865 * np.sin(a) * 1.0, c[1] + .030 - .0785 * np.cos(a), c[2] + .116 + .010 * np.cos(a)], -1), .0042, 10))
    parts.append(tube('hat_cord', np.stack([.0865 * np.sin(a) * 1.0, c[1] + .030 - .0785 * np.cos(a), c[2] + .126 + .010 * np.cos(a)], -1), .0030, 10))
    for s in (-1, 1):
        t = np.linspace(0, 1, 40)
        w = .033 * np.sqrt(np.clip(1 - ((t - .56) / .56) ** 2, 0, 1)) + .003
        x, z = s * (.040 + .012 * t), c[2] + .100 + .160 * t
        y = c[1] + .118 + .004 * t
        k = np.linspace(-1, 1, 25)
        u = x[:, None] + s * w[:, None] * k
        cup = y[:, None] - .010 * k ** 2
        vein = .0014 * (np.exp(-(k / .09) ** 2) + np.exp(-((np.abs(k) - .9) / .09) ** 2) * 1.4 + .5 * (np.abs((t[:, None] * 9 + np.abs(k) * 2.2) % 1 - .5) < .1))
        front = np.stack([u, cup - .0032 - vein, np.broadcast_to(z[:, None], u.shape) + .004 * k ** 2], -1)
        back = np.stack([u, cup + .0032 + vein, np.broadcast_to(z[:, None], u.shape) + .004 * k ** 2], -1)
        parts.append(grid('hat_wing', np.concatenate([front, back[:, ::-1]], 1), wrap=True, close=True))
    return parts


def belt(robe):
    """각대: 띠와 네모난 띠돈. 띠 뒤는 옷 속까지 채운다."""
    bvh = tree(robe)
    a = np.linspace(0, 2 * math.pi, 73)[:-1]
    c, tilt = np.array([0, .015, 1.125]), .10
    r = []
    for t in a:
        d = Vector((math.sin(t), -math.cos(t), -math.cos(t) * -tilt))
        hit = bvh.ray_cast(Vector(c), d)
        r.append(min(hit[3] if hit[0] else .2, .30))
    r = np.array(r)
    r = np.max([np.roll(r, k) for k in range(-4, 5)], 0)
    for _ in range(14):
        r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
    r += .008
    path = c + np.stack([np.sin(a) * r, -np.cos(a) * r, np.cos(a) * tilt * r * 1.0], -1)
    out = np.stack([np.sin(a), -np.cos(a), np.zeros(72)], -1)
    band = np.array([(-.04, -.024), (.006, -.0255), (.0085, -.021), (.0085, .021), (.006, .0255), (-.04, .024)])
    parts = [grid('belt', np.concatenate([(path[:, None] + out[:, None] * band[None, :, :1] + np.array([0, 0, 1]) * band[None, :, 1:])] * 1)[np.r_[0:72, 0]], wrap=True)]
    for k in range(0, 72, 6):
        big = k == 0
        parts.append(block('belt_plate', path[k] + out[k] * .010, (.052 if big else .036, .010, .046), .004, a[k]))
        parts.append(turn('belt_boss', [(0, -.004), (.013 if big else .010, 0), (.009, .004), (0, .0065)], (0, 0, 0), 24))
        q = Matrix.Translation(Vector(path[k] + out[k] * .0145)) @ Matrix.Rotation(a[k], 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
        carry(parts[-1:], q)
    return parts


def book(figure):
    """펼친 책. 왼 손바닥 위에 얹혀 얼굴 쪽으로 기운다."""
    root, tip = figure.at('handL'), figure.at('middle0L')
    c = root * .35 + tip * .65 + np.array([.005, -.030, .055])
    w, h = .165, .235
    parts, up = [], .020
    u = np.linspace(0, 1, 48)
    for s in (-1, 1):
        # 가운데에서 부풀었다 가장자리로 내려앉는 책장
        z = .004 + up * np.sin(np.clip(u * 1.15, 0, 1) * math.pi) ** .8 * (1 - .35 * u) + .004 * (1 - u)
        x = s * u * w
        v = np.linspace(-h / 2, h / 2, 70)
        line = np.zeros((70, 48))
        for col in range(5):                                # 세로쓰기 다섯 줄. 멀리서 글로 읽히는 새김
            uc = .16 + col * .165
            for row in range(9):
                vc = h / 2 - .030 - row * .0205
                q = np.maximum(np.abs(u - uc) / .045, np.abs(v[:, None] - vc) / .0072)
                line -= .0011 * np.clip((1 - q) * 4, 0, 1)
        frame = np.maximum(np.abs(u - .5) / .46, np.abs(v / h)[:, None] / .45)
        line -= .0012 * (np.abs(frame - 1) < .018)
        top = np.stack([np.broadcast_to(x, line.shape), np.broadcast_to(v[:, None], line.shape), z + line], -1)
        low = np.stack([np.broadcast_to(x, line.shape), np.broadcast_to(v[:, None], line.shape), np.full(line.shape, -.010)], -1)
        o = grid('book', np.concatenate([top, low[:, ::-1]], 1), wrap=True, close=True)
        parts.append(o)
        parts.append(block('book_cover', (s * w * .515, 0, -.0125), (w * 1.05, h * 1.06, .007), .002))
    # 책 제목: 왼쪽 면 위에 훈민정음 넉 자
    title = []
    for i, ch in enumerate('훈민정음'):
        t = lettering('book_title', ch, .036, .0016, upright=False)
        t.data.transform(Matrix.Translation((-w * .52, h / 2 - .048 - i * .043, .0225)))
        title.append(t)
    parts += title
    tilt = Matrix.Translation(Vector(c)) @ Matrix.Rotation(.14, 4, 'Z') @ Matrix.Rotation(.06, 4, 'Y') @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Rotation(-.34, 4, 'X')
    return carry(parts, tilt)


def boots(figure, base=FLOOR + .10, ahead=.10):
    out = []
    for s in 'LR':
        a, t = figure.at('foot' + s), figure.at('foot' + s, True)
        d = (t - a) * [1, 1, 0]
        d /= np.linalg.norm(d)
        a = a + d * ahead
        side = np.array([d[1], -d[0], 0])
        rows = []
        for f, wd, hg in ((-.075, .030, .05), (-.065, .041, .085), (-.03, .047, .12), (.02, .049, .115), (.07, .052, .085), (.12, .053, .066), (.165, .046, .055), (.195, .030, .050), (.208, .012, .046)):
            k = np.linspace(0, math.pi, 17)
            arc = a[None] * [1, 1, 0] + d * f + side * (np.cos(k) * wd)[:, None] + np.array([0, 0, 1]) * (base + .016 + np.sin(k) ** .8 * hg)[:, None]
            low = [a * [1, 1, 0] + d * f + side * x + [0, 0, base] for x in (-wd * 1.08, wd * 1.08)]
            rows.append(np.vstack([arc, low]))
        o = grid('boot', np.array(rows), wrap=True, close=True)
        apply(o, 'SUBSURF', levels=2)
        out.append(o)
    return out


def peaks(u, v):
    """일월오봉: 다섯 봉우리와 해와 달, 물결, 양옆의 소나무."""
    h = np.zeros(u.shape)
    for x, top, w, k in ((-.78, .16, .30, .35), (.78, .16, .30, .35), (-.42, .36, .27, .55), (.42, .36, .27, .55), (0, .62, .30, .8)):
        edge = top - 1.55 * np.abs(u - x) ** 1.35 / w * .62 + .03 * np.cos((u - x) * 22)
        inside = np.clip((edge - v) / .03, 0, 1)
        ray = (u - x) / np.maximum(top - v + .12, .05)
        fold = .20 * np.abs(np.cos(ray * 9 + 1.2 * np.sin(v * 9 + x * 5))) ** 1.5 * np.clip((top - v) * 3, 0, 1)
        h = np.where(inside > 0, np.maximum(inside * (k + fold - .25 * np.clip((edge - v) / .9, 0, 1)), h * (1 - inside)), h)
    for x in (-.66, .66):
        r = np.hypot((u - x), (v - .66) * 1.25)
        h = np.maximum(h, .7 * ridge(r, .115))
        h = np.maximum(h, .5 * ridge(np.abs(r - .155), .016))
    for x, y, r, t in ((-.36, .72, .08, 1), (.34, .74, .08, -1), (-.9, .40, .06, 1), (.9, .40, .06, -1)):
        h = np.maximum(h, .4 * cloud(u, v, x, y, r, t))
    for row in range(5):                                       # 물결 비늘
        y = -.92 + row * .105
        p = .17
        q = ((u + (row % 2) * p / 2) / p) % 1 - .5
        d = np.hypot(q * p, (v - y))
        wave = np.where((d < .092) & (v > y - .02), .35 + .3 * np.abs(np.cos(d * 105)), 0)
        h = np.where((v < y + .095) & (wave > 0), wave, h)
    frame = np.maximum(np.abs(u), np.abs(v))
    return np.where(frame > .955, .75 * ridge(frame - .978, .022), h)


def slab(name, center, size, relief, depth, yaw=0.0, n=420):
    """세운 판의 겉에 relief를 새긴 얇은 판. yaw 0은 앞(-Y)을 본다."""
    w, h = size
    m = max(6, round(n * h / w))
    a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m))
    m = np.array(Matrix.Translation(Vector(center)) @ Matrix.Rotation(yaw, 4, 'Z'))

    def form(k):
        front = np.stack([a * w / 2, -.004 - depth * k, b * h / 2], -1)
        back = np.stack([a * w / 2, np.full(a.shape, .02), b * h / 2], -1)
        return np.concatenate([front, back[:, ::-1]], 1) @ m[:3, :3].T + m[:3, 3]
    return based(grid(name, form(relief(a, b)), wrap=True, close=True), form(np.full(a.shape, .4)))


def throne():
    """어좌: 안상을 새긴 평상, 거북등 무늬의 등받이와 팔걸이판, 연꽃 봉오리 기둥. 등받이 뒤에 일월오봉을 새긴다."""
    B, p = 'throne', []
    seat, back = .790, .275
    add = p.append
    # 평상: 받침, 안상을 새긴 몸, 연잎 띠, 좌판
    add(block(B, (0, -.01, FLOOR + .025), (1.16, .74, .05), .008))
    add(block(B, (0, -.01, FLOOR + .065), (1.10, .69, .04), .012))
    add(block(B, (0, -.01, .575), (1.00, .60, .40), .004))
    add(block(B, (0, -.01, seat - .055), (1.08, .67, .030), .012))
    add(block(B, (0, -.01, seat - .020), (1.14, .72, .044), .014))
    for y, yaw in ((-.310, 0), (.290, math.pi)):
        add(slab(B, (0, y, .560), (1.00, .33), lambda u, v: eye_panel(u, v, 4, 3.03), .014, yaw))
    for s in (-1, 1):
        add(slab(B, (s * .500, -.01, .560), (.60, .33), lambda u, v: eye_panel(u, v, 2, 1.82), .014, s * math.pi / 2))
    # 등받이
    top = 1.335                                             # 머리와 익선관이 등받이 위로 온전히 올라온다
    add(block(B, (0, back, (seat + top) / 2), (.80, .036, top - seat), .004))
    add(slab(B, (0, back - .018, 1.085), (.76, .44), lambda u, v: hexes(u, v, 1.727, 7), .009, 0, 560))
    add(slab(B, (0, back + .018, 1.075), (.76, .44), lambda u, v: peaks(u * 1.35, v), .018, math.pi, 640))
    for z in (top - .010, .835):
        add(block(B, (0, back, z), (.82, .070, .046), .010))
    bud = [(0, 0), (.040, 0), (.040, .010), (.030, .016), (.030, .022), (.037, .032), (.038, .046), (.030, .064), (.014, .078), (0, .082)]
    petal = lambda a, z: 1 + .07 * np.abs(np.cos(a * 4)) * (z > .025)
    for s in (-1, 1):
        x = s * .425
        add(block(B, (x, back, (seat + top + .02) / 2), (.062, .062, top + .02 - seat), .012))
        add(turn(B, bud, (x, back, top + .02), 64, shape=petal))
    # 마루: 가운데가 완만하게 솟는다
    a = np.linspace(-1, 1, 160)
    crest = top + .022 + .050 * np.exp(-(a / .55) ** 2)
    rows = [[(x, back + y, z) for y, z in ((-.022, top), (-.030, top + .010), (-.026, c - .014), (-.012, c), (.012, c), (.026, c - .014), (.030, top + .010), (.022, top))] for x, c in zip(a * .392, crest)]
    add(grid(B, np.array(rows), wrap=True, close=True))
    # 팔걸이: 앞 기둥 사이를 판으로 막고 난간의 앞끝이 구름처럼 말린다.
    for s in (-1, 1):
        x = s * .520
        add(block(B, (x, -.03, .895), (.030, .56, .19), .004))
        for side in (-1, 1):
            add(slab(B, (x + side * .015, -.03, .895), (.54, .175), lambda u, v: hexes(u, v, 3.09, 7), .007, side * math.pi / 2, 340))
        add(block(B, (x, -.315, .900), (.062, .062, .23), .010))
        rail = smooth_path([(x, back, 1.045), (x, .05, 1.020), (x, -.20, 1.012), (x, -.335, 1.020), (x, -.392, 1.055), (x, -.372, 1.098), (x, -.330, 1.092), (x, -.330, 1.062)], 80)
        add(tube(B, rail, np.interp(np.linspace(0, 1, 80), [0, .6, .8, 1], [.034, .034, .033, .020]), 20, flat=.8))
    # 발판
    add(block(B, (0, -.600, FLOOR + .012), (1.00, .48, .024), .008))
    add(block(B, (0, -.600, FLOOR + .050), (.92, .42, .060), .006))
    add(block(B, (0, -.600, FLOOR + .088), (.98, .47, .024), .010))
    add(slab(B, (0, -.808, FLOOR + .050), (.90, .052), lambda u, v: fret(u, v, 12) * (np.abs(v) < .9), .007))
    return p


def build():
    figure = reopen(WORK / 'king_robe.blend')
    figure.pose(seated(figure))
    rng = np.random.default_rng(11)
    for o in bpy.data.objects:
        o.hide_render = o.name != 'robe_draped'
    robe = bpy.data.objects['robe_draped']
    robe.name = 'robe'
    # 뒤판의 잔떨림을 펴고 매끈하게 나눈 뒤 두께를 준다.
    apply(robe, 'SMOOTH', factor=.5, iterations=3)
    settle_collar(robe, figure.at('neck'))
    apply(robe, 'SUBSURF', levels=2)
    trim(robe, (0, -.6, .462), (0, 0, -1))
    # 허리띠 아래에 뭉친 잔주름을 편다
    lap = robe.vertex_groups.new(name='lap')
    for i, p in enumerate(verts(robe)):
        w = max(0, min(1, (1.10 - p[2]) / .04)) * max(0, min(1, (p[2] - .84) / .05)) * max(0, min(1, (.27 - abs(p[0])) / .05)) * (p[1] < -.02)
        if w:
            lap.add([i], w, 'REPLACE')
    apply(robe, 'SMOOTH', factor=.6, iterations=60, vertex_group='lap')
    fall(robe, figure)
    folds(robe, strokes(tree(robe), rng))
    skin_ = tree(robe)
    parts = [robe]
    R = .118
    disc = lambda u, v: np.hypot(u, v) < .995
    parts.append(stamp('badge', skin_, (0, -.7, 1.318), (0, 1, -.10), (0, 0, 1), (R * 2, R * 2), lambda u, v: .0135 * dragon(u, v), 420, mask=disc))
    for s in (-1, 1):
        a = figure.at('armL' if s > 0 else 'armR')
        d = np.array([-s * .92, .12, -.38])
        parts.append(stamp('badge', skin_, a + [0, 0, -.045] - d * .5, d, (0, 0, 1), (.15, .15), lambda u, v: .009 * dragon(u, v), 260, mask=disc))
    apply(robe, 'SOLIDIFY', thickness=.009, offset=-1, use_even_offset=False)
    # 둥근 깃과 속깃
    n = figure.at('neck')
    for r, z, w in ((.083, .030, .0135), (.070, .044, .009)):
        a = np.linspace(0, 2 * math.pi, 61)
        ring = n + np.stack([np.sin(a) * r, .002 - np.cos(a) * r * 1.02, z - .030 * np.cos(a) - .012], -1)
        parts.append(tube('collar', ring, w, 12, flat=1.5))
    parts += belt(robe)
    # 머리
    rest = [((c), r, d) for c, r, d in FACE]
    sculpt(figure, rest)
    figure.arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    head = flesh(figure, 3, hands=False, below=1.415)
    ageing(head, [(p, w, d * .5) for p, w, d in LINES])
    bvh = tree(head)
    face = [head, *eyes(figure), *brows(bvh, rng), *moustache(bvh, rng, .043, .75), *beard(bvh, rng, .115, .036, (0, -.150)), *crown()]
    figure.arm.data.pose_position = 'POSE'
    bpy.context.view_layer.update()
    # 올려다보는 상이라 머리를 키운다.
    pivot = Matrix.Translation((0, 0, 1.45))
    parts += carry(face, bone_matrix(figure, 'head') @ pivot @ Matrix.Scale(HEAD, 4) @ pivot.inverted())
    hands = flesh(figure, 3, head=False)
    parts += [hands, *book(figure), *boots(figure), *throne()]
    keep = set(parts)
    for o in list(bpy.data.objects):
        if o not in keep:
            bpy.data.objects.remove(o)
    print('OBJ 세종 부품', len(parts), sum(len(o.data.polygons) for o in parts))
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'king_high.blend'))


def fall(robe, figure):
    """무릎 아래의 앞자락. 두 무릎에서 발등까지 곧게 떨어지며 아래로 갈수록 깊어지는 주름으로 다시 빚는다."""
    v = verts(robe)
    n = np.empty(len(v) * 3, np.float32)
    robe.data.vertices.foreach_get('normal', n)
    n = n.reshape(-1, 3)
    step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    knee = np.array([figure.at('shin' + s) for s in 'LR'])
    top, half = knee[:, 2].mean() + .02, np.abs(knee[:, 0]).mean()
    down = np.clip((top - v[:, 2]) / (top - .45), 0, 1)
    x = v[:, 0]
    swell = .5 * (np.exp(-((x - half) / .085) ** 2) + np.exp(-((x + half) / .085) ** 2))   # 무릎과 정강이의 볼록함
    front = knee[:, 1].min() - .075 - .085 * down + .075 * (1 - 2 * swell) * (1 - .5 * down)
    phase = x * 66 + 1.2 * np.sin(x * 15 + 1) + .25 * np.sin(down * 4 + x * 9)
    pleat = .5 * np.cos(phase) + .22 * np.cos(phase * .5 + .7)
    front = front - (.010 + .034 * down) * pleat * step(down, .02, .45) + 1.1 * np.clip(np.abs(x) - half - .06, 0, None) ** 1.5
    w = step(down, .0, .22) * step(-n[:, 1], .02, .35) * step(v[:, 1], -.10, -.20) * step(np.abs(x), half + .24, half + .08)
    v[:, 1] += (front - v[:, 1]) * w
    robe.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
    robe.data.update()
    apply(robe, 'SMOOTH', factor=.4, iterations=2)


def settle_collar(robe, neck):
    """목 뒤에 뜬 천을 어깨 경사에 눕힌다."""
    v = verts(robe)
    d = np.hypot(v[:, 0] - neck[0], v[:, 1] - neck[1])
    roof = neck[2] + .040 - .42 * np.clip(d - .06, 0, None)
    near = d < .24
    v[near, 2] = np.minimum(v[near, 2], roof[near])
    robe.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
    robe.data.update()
    apply(robe, 'SMOOTH', factor=.5, iterations=2)


def strokes(bvh, rng):
    """시뮬레이션 위에 더 새기는 큰 주름: (점들, 폭, 높이)."""
    out = []

    def draw(direction, points, width, height):
        p = onto(bvh, direction, points)
        if len(p) >= 3:
            out.append((p, width, height))

    front = (0, 1, 0)
    for s in (-1, 1):                                       # 띠 아래에서 무릎으로 퍼지는 주름, 가슴의 주름
        for k in range(4):
            draw((0, 1, -1.1), [(s * (.030 + .050 * k + (.03 + .025 * k) * t), -.17 - .24 * t, 1.06 - .10 * t) for t in np.linspace(0, 1, 7)], .015, .007)
        for k in range(3):
            draw(front, [(s * (.165 - .02 * k + .012 * t), -.2, 1.40 - .05 * k - (.20 - .02 * k) * t) for t in np.linspace(0, 1, 7)], .011, .009)
        for k in range(4):                                  # 늘어진 소매
            draw((-s, 0, 0), [(s * .4, .10 - .075 * k - .02 * t, 1.12 - .02 * k - (.20 - .02 * k) * t) for t in np.linspace(0, 1, 8)], .014, .009)
        for k in range(3):                                  # 접힌 팔꿈치
            draw((-s, .25, 0), [(s * .4, .06 - .10 * t, 1.26 - .045 * k - .05 * t + .03 * t * t) for t in np.linspace(0, 1, 7)], .013, .005)
    return out


if __name__ == '__main__':
    build()
    a = .3
    shots('/tmp/st/k', {'a': ((0, -.2, 1.12), 0, 1.75, .0), 'b': ((0, -.2, 1.12), .75, 1.75, .0), 'c': ((0, -.2, 1.12), 1.57, 1.75, .0), 'd': ((0, -.2, 1.12), 3.14, 1.75, .0), 'e': ((0, -.2, 1.35), .3, .85, -.15), 'f': ((0, -.2, 1.12), -.75, 1.75, .0)}, 1000)
