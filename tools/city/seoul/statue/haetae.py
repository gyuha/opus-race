"""광화문 앞의 해태. 거리장을 이어 붙여 고해상도 모양을 만든다(+Y 위, +Z 앞, m). haetae_low.py가 저해상도 모델과 텍스처로 굽는다."""
import math
from pathlib import Path

import numpy as np
from skimage.measure import marching_cubes

WORK = Path(__file__).resolve().parents[4] / '.cache/statue/work'
STEP = .0085
LOW, HIGH = np.array((-1.12, -.03, -1.5)), np.array((1.12, 2.62, 1.45))


class Stone:
    """부드럽게 이어 붙인 거리장. 부품마다 둘레의 상자 안에서만 셈한다."""

    def __init__(self):
        self.axes = [np.arange(a, b, STEP, dtype=np.float32) for a, b in zip(LOW, HIGH)]
        self.d = np.full([len(a) for a in self.axes], .5, np.float32)
        self.frame = (np.zeros(3), np.eye(3))               # 부품의 좌표를 세계로: 원점, 축(열)

    def put(self, shape, center, reach, k=.05, cut=False):
        """shape(p)는 부품 좌표의 점에서 거리. center와 reach는 부품 좌표의 상자."""
        o, m = self.frame
        c = o + m @ np.asarray(center, float)
        r = float(np.max(reach)) + 2.5 * k + .03
        lo = [int(np.clip((c[i] - r - LOW[i]) / STEP, 0, len(self.axes[i]))) for i in range(3)]
        hi = [int(np.clip((c[i] + r - LOW[i]) / STEP + 1, 0, len(self.axes[i]))) for i in range(3)]
        if any(a >= b for a, b in zip(lo, hi)):
            return self
        p = np.stack(np.meshgrid(*[a[i:j] for a, i, j in zip(self.axes, lo, hi)], indexing='ij'), -1)
        d = shape((p - o) @ m).astype(np.float32)
        box = tuple(slice(a, b) for a, b in zip(lo, hi))
        old = self.d[box]
        if cut:
            h = np.clip(.5 - .5 * (old + d) / k, 0, 1)
            self.d[box] = old * (1 - h) - d * h + k * h * (1 - h)
        else:
            h = np.clip(.5 + .5 * (old - d) / k, 0, 1)
            self.d[box] = old * (1 - h) + d * h - k * h * (1 - h)
        return self

    def ball(self, c, r, k=.05, turn=0.0, cut=False):
        """타원체. turn은 x축 둘레로 숙인 각도."""
        c, r = np.array(c, float), np.broadcast_to(np.array(r, float), 3)
        s, e = math.sin(turn), math.cos(turn)

        def shape(p):
            q = p - c
            q = np.stack([q[..., 0], q[..., 1] * e + q[..., 2] * s, -q[..., 1] * s + q[..., 2] * e], -1)
            a, b = np.linalg.norm(q / r, axis=-1), np.linalg.norm(q / (r * r), axis=-1)
            return a * (a - 1) / np.maximum(b, 1e-6)
        return self.put(shape, c, r, k, cut)

    def limb(self, path, radius, k=.05, cut=False):
        """꺾은선을 따라가는 굵기가 변하는 통."""
        path, radius = np.array(path, float), np.broadcast_to(radius, len(path))

        def shape(p):
            out = np.full(p.shape[:-1], 9.0)
            for a, b, r0, r1 in zip(path, path[1:], radius, radius[1:]):
                t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
                out = np.minimum(out, np.linalg.norm(p - a - t[..., None] * (b - a), axis=-1) - (r0 + (r1 - r0) * t))
            return out
        return self.put(shape, (path.min(0) + path.max(0)) / 2, (path.max(0) - path.min(0)) / 2 + radius.max(), k, cut)

    def block(self, c, half, r=.02, k=.02, cut=False):
        c, half = np.array(c, float), np.array(half, float)

        def shape(p):
            q = np.abs(p - c) - half + r
            return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
        return self.put(shape, c, half, k, cut)

    def curl(self, c, n, r, turn=1, k=.018):
        """소라처럼 말린 털 뭉치. n은 바깥 방향."""
        c, n = np.array(c, float), np.array(n, float) / np.linalg.norm(n)
        u = np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (0, 0, 1))
        u /= np.linalg.norm(u)
        w = np.cross(n, u)

        def shape(p):
            q = p - c
            a, b, h = q @ u, q @ w, q @ n
            rho = np.hypot(a, b) / r
            coil = np.cos(turn * np.arctan2(b, a) + rho * 11.5)
            s = np.sqrt(a * a + b * b + (h / .72) ** 2 + 1e-9)
            return (s - r) * .8 + .16 * r * (.5 - .5 * coil) * np.clip(1.25 - rho, 0, 1) ** .5 * (rho > .10)
        return self.put(shape, c, r, k)

    def scales(self, inside, rows, height):
        """몸통에 물고기 비늘을 새긴다. 몸통의 축은 엉덩이에서 가슴으로 기운다."""
        a, b = np.array((0, .55, -.75)), np.array((0, 1.45, .45))
        axis = (b - a) / np.linalg.norm(b - a)
        up = np.cross(axis, (1, 0, 0))
        near = np.abs(self.d) < .05
        i = np.argwhere(near)
        p = i * STEP + LOW
        q = p - a
        t, angle = q @ axis, np.arctan2(q[:, 0], q @ -up)
        size = 1.0 / rows
        depth = np.full(len(p), -1.0)
        for shift in (0, 1):                                # 엇갈린 두 줄 가운데 위에 얹힌 것
            row = np.floor(t / size) + shift
            col = angle / (2 * math.pi) * 22 + .5 * (row % 2)
            x, y = (col - np.floor(col) - .5) * 2, t / size - row + 1.0
            r = np.hypot(x * .92, y * .92)
            lift = np.where(r < 1, .35 + .65 * r ** 3 + (.18 * (np.abs(x) < .10)), -1)
            depth = np.where((depth < 0) & (lift >= 0), lift, depth)
        keep = inside(p)
        self.d[near] += (height * (.75 - np.clip(depth, 0, 1.2)) * keep).astype(np.float32)
        return self


def carve():
    s = Stone()
    # 몸통: 엉덩이를 붙이고 앞다리를 세워 앉았다
    s.ball((0, .72, -.52), (.60, .60, .70), .1).limb([(0, .78, -.45), (0, 1.12, -.05), (0, 1.38, .24)], [.57, .55, .48], .15).ball((0, 1.20, .40), (.50, .56, .42), .12)
    for e in (-1, 1):
        s.ball((e * .47, .60, -.42), (.31, .47, .58), .09, .25)
    s.scales(lambda p: np.clip((p[:, 1] - .30) / .1, 0, 1) * np.clip((.42 - p[:, 2]) / .12, 0, 1), 9.5, .024)
    for i in range(9):                                      # 가슴의 가로 주름
        y = .72 + i * .085
        s.limb([(x, y + abs(x) * .22, .40 + math.sqrt(max(0, 1 - (x / .5) ** 2 - ((y - 1.2) / .57) ** 2)) * .42) for x in np.linspace(-.24, .24, 7)], .011, .02, cut=True)
    s.block((0, .05, -.08), (.98, .10, 1.32), .02, .02)     # 몸과 한 덩이인 바닥돌
    for e in (-1, 1):
        s.ball((e * .58, .26, .05), (.19, .13, .36), .06)     # 뒷발
        s.limb([(e * .36, 1.18, .46), (e * .39, .74, .62), (e * .38, .32, .68)], [.24, .185, .165], .06).ball((e * .38, .25, .82), (.225, .14, .27), .05)
        for foot, z, w in ((.38, 1.03, .062), (.58, .36, .052)):
            for j in range(4):
                x = e * foot + (j - 1.5) * w * 1.75
                s.ball((x, .225, z - .03 * abs(j - 1.5)), (w, .085, .10), .022).limb([(x, .20, z + .065 - .03 * abs(j - 1.5)), (x, .165, z + .115 - .03 * abs(j - 1.5))], [.026, .010], .012)
        # 앞다리 뒤의 불꽃 갈기와 다리의 소용돌이
        for (x, y, z), r in (((.54, 1.30, .22), .10), ((.57, 1.08, .28), .085), ((.55, .88, .38), .07)):
            for a, long in ((.15, 1.0), (.75, .8)):         # 뒤로 날리는 두 갈래
                s.limb([(e * (x + .03 * t), y - long * 3.6 * r * t * math.sin(a) - .5 * r * math.sin(t * 5), z - long * 3.6 * r * t * math.cos(a)) for t in np.linspace(0, 1, 7)], np.linspace(.55, .08, 7) * r, .025)
            s.curl((e * (x + .02), y, z), (e, .1, .25), r, e)
        s.curl((e * .575, .60, .62), (e, 0, .1), .065, e).curl((e * .54, .43, .60), (e, 0, -.2), .05, -e)
        s.curl((e * .74, .66, -.34), (e, .1, .1), .17, e).curl((e * .66, .92, -.58), (e, .3, -.2), .12, -e)
    # 등뼈와 등 위로 말려 붙은 꼬리
    for t in np.linspace(0, 1, 9):
        s.ball((0, .74 + .84 * t, -1.12 + .86 * t - .20 * math.sin(math.pi * t)), .062, .03)
    for x, y, z, r in ((0, 1.42, -.92, .16), (-.21, 1.20, -1.02, .13), (.21, 1.20, -1.02, .13), (-.27, .90, -1.12, .11), (.27, .90, -1.12, .11), (0, 1.08, -1.20, .13)):
        s.limb([(x * t ** 1.6 + .03 * math.sin(t * 6), .34 + (y - .34) * t, -1.14 - .16 * math.sin(math.pi * t) + (z + 1.14) * t) for t in np.linspace(0, 1, 10)], np.linspace(.085, .05, 10), .022)
        s.curl((x, y, z), (x * 1.5, .25, -1), r, 1 if x >= 0 else -1)
    # 목걸이와 방울
    ring = [(math.sin(a) * .55, 1.43 - .19 * math.cos(a), .30 + math.cos(a) * .545) for a in np.linspace(-2.2, 2.2, 25)]
    s.limb(ring, .040, .015)
    for q in ring[2:-2:2]:
        s.ball(q, .053, .012)
    s.ball((0, 1.15, .90), (.115, .12, .10), .02).block((0, 1.10, .985), (.012, .06, .05), .008, .01, cut=True).limb([(-.06, 1.10, .97), (.06, 1.10, .97)], .012, .01, cut=True)

    # 머리: 옆을 조금 돌아본다
    y, x = .16, -.06
    turn = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]]) @ np.array([[1, 0, 0], [0, math.cos(x), -math.sin(x)], [0, math.sin(x), math.cos(x)]])
    s.limb([(0, 1.35, .22), (0, 1.75, .40)], [.46, .42], .08)
    s.frame = (np.array((0, 1.86, .50)), turn)
    s.ball((0, 0, 0), (.50, .43, .46), .08).ball((0, -.10, .33), (.43, .23, .27), .08).ball((0, -.335, .30), (.36, .10, .25), .035)
    s.block((0, -.235, .48), (.34, .036, .24), .03, .02, cut=True)                                      # 벌린 입
    for e in (-1, 1):
        s.ball((e * .30, -.235, .36), (.07, .045, .12), .02, cut=True)
        s.ball((e * .16, -.095, .545), (.19, .095, .10), .03).ball((e * .37, -.13, .34), (.12, .11, .16), .04)   # 윗입술, 볼
        s.limb([(e * .245, -.18, .575), (e * .235, -.31, .60)], [.034, .010], .01)                         # 송곳니
        s.ball((e * .105, .035, .600), (.085, .062, .072), .02).ball((e * .072, .012, .665), (.030, .026, .035), .012, cut=True)  # 콧방울, 콧구멍
        # 부리부리한 눈: 겹눈꺼풀, 눈알, 눈동자
        eye = np.array((e * .225, .135, .385))
        s.ball(eye - (0, 0, .02), (.150, .130, .10), .03).ball(eye + (0, 0, .025), (.100, .092, .095), .008)
        ring_ = [eye + (math.cos(a) * .118, math.sin(a) * .104, .045 - .05 * abs(math.cos(a)) ** 2) for a in np.linspace(0, 2 * math.pi, 19)]
        s.limb(ring_, .020, .010)
        s.ball(eye + (e * .008, -.004, .130), (.036, .036, .030), .008, cut=True)
        for j in range(5):                                  # 눈썹 털
            a = .10 + j * .085
            s.curl((e * a, .285 + .03 * math.sin(j * .9), .385 - .035 * j), (e * .3 * j * .3, .5, 1), .062, e, .012)
        s.ball((e * .485, .02, -.02), (.065, .19, .11), .03, .45).ball((e * .545, .01, .01), (.035, .13, .06), .02, .45, cut=True)  # 귀
        for j, (a, b, c) in enumerate(((.42, -.30, .16), (.33, -.40, .27), (.20, -.45, .37), (.47, -.16, .06))):     # 턱수염
            s.curl((e * a, b, c), (e * a, -.35, c), .088, e)
    s.ball((0, .055, .575), (.095, .085, .09), .03).limb([(0, .06, .56), (0, .20, .44)], [.085, .06], .05)
    for j in range(8):
        s.block(((j - 3.5) * .055, -.200, .600 - .010 * abs(j - 3.5) ** 2 * .5), (.023, .026, .020), .008, .004).block(((j - 3.5) * .050, -.275, .530 - .010 * abs(j - 3.5) ** 2 * .5), (.021, .026, .020), .008, .004)
    s.ball((0, -.268, .43), (.17, .030, .15), .02)          # 혀
    for x in np.linspace(-.09, .09, 3):                     # 미간 주름
        s.limb([(x * .8, .13, .50), (x, .24, .47)], .010, .012, cut=True)
    s.curl((0, .37, .30), (0, .7, 1), .095, 1)
    # 갈기: 머리 뒤를 덮은 소라 모양 털
    k = np.arange(150) + .5
    h, a = 1 - 2 * k / 150, k * math.pi * (1 + 5 ** .5)
    for i, n in enumerate(np.stack([np.sqrt(1 - h * h) * np.sin(a), h, np.sqrt(1 - h * h) * np.cos(a)], -1)):
        c = n * (.50, .44, .47)
        if c[2] < .20 - .55 * max(0, .10 - c[1]) and c[1] > -.36 and not (abs(c[0]) > .38 and c[2] > -.12 and c[1] < .32):
            s.curl(c, n, .098, 1 if i % 2 else -1)
    s.frame = (np.zeros(3), np.eye(3))
    for i, (x, y, z) in enumerate(((0, 1.50, -.10), (-.22, 1.52, -.02), (.22, 1.52, -.02), (-.40, 1.50, .10), (.40, 1.50, .10), (-.11, 1.36, -.24), (.11, 1.36, -.24), (-.33, 1.34, -.10), (.33, 1.34, -.10))):
        s.curl((x, y, z), (x, .55, -.8), .115, 1 if i % 2 else -1)
    return s


if __name__ == '__main__':
    s = carve()
    s.d[:, 0], s.d[[0, -1]], s.d[:, :, [0, -1]] = .5, .5, .5
    v, f, _, _ = marching_cubes(s.d, 0.0)
    np.savez(WORK / 'haetae_high.npz', v=(v * STEP + LOW).astype(np.float32), f=f[:, ::-1].astype(np.int32))
    print('해태', len(v), len(f))
