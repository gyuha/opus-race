"""모형을 만드는 도구. 삼각형마다 바탕색, 무늬 종류, uv(m), 구운 야간 조명을 갖는다. 앞은 +Z, 단위는 m다."""
import json
import math

import numpy as np

# 무늬 종류. src/world/seoul.ts의 셰이더와 같다.
PLAIN, ASHLAR, TILES, WOOD, BRONZE, PARAPET, GLOW, SLAB, CARVED, EAVE, GLASS, HALL, CURTAIN, LEAF, GRANITE, DANCHEONG = range(16)
LIGHT_SCALE = 16.0  # 구운 빛 = 값² × 이 수


def linear(hex_):
    c = np.array([int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def flat_normal(tri):
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    return np.repeat((n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12))[:, None], 3, 1)


def box(x, y, z, w, h, d, yaw=0.0, taper=1.0):
    """x, z는 가운데, y는 바닥. taper는 윗면의 크기 비율."""
    c = np.array([[sx * w / 2 * (taper if sy else 1), sy * h, sz * d / 2 * (taper if sy else 1)] for sy in (0, 1) for sz in (-1, 1) for sx in (-1, 1)])
    s, k = math.sin(yaw), math.cos(yaw)
    c = np.stack([c[:, 0] * k + c[:, 2] * s, c[:, 1], -c[:, 0] * s + c[:, 2] * k], -1) + [x, y, z]
    q = [(2, 3, 7, 6), (1, 0, 4, 5), (3, 1, 5, 7), (0, 2, 6, 4), (6, 7, 5, 4), (0, 1, 3, 2)]
    return c[np.array([t for a, b, e, f in q for t in ((a, b, e), (a, e, f))])]


def beam(a, b, w, h):
    """a에서 b로 가는 각재. 윗면이 위를 본다."""
    a, b = np.array(a, float), np.array(b, float)
    d = (b - a) / np.linalg.norm(b - a)
    r = np.cross([0, 1, 0], d)
    r = r / np.linalg.norm(r) if np.linalg.norm(r) > 1e-6 else np.array([1.0, 0, 0])
    u = np.cross(d, r)
    c = np.array([p + r * sx * w / 2 + u * sy * h / 2 for sy in (-1, 1) for p in (a, b) for sx in (-1, 1)])
    q = [(2, 3, 7, 6), (1, 0, 4, 5), (3, 1, 5, 7), (0, 2, 6, 4), (6, 7, 5, 4), (0, 1, 3, 2)]
    return outward(c[np.array([t for a_, b_, e, f in q for t in ((a_, b_, e), (a_, e, f))])])


def outward(tri):
    """볼록한 덩어리의 면을 바깥으로 맞춘다."""
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    tri = tri.copy()
    flip = ((tri.mean(1) - tri.reshape(-1, 3).mean(0)) * n).sum(1) < 0
    tri[flip] = tri[flip][:, ::-1]
    return tri


def sheet(points):
    """격자점 (m, n, 3)을 삼각형과 부드러운 법선으로."""
    p = np.asarray(points, float)
    du, dv = np.gradient(p, axis=1), np.gradient(p, axis=0)
    n = np.cross(du, dv)
    n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
    quad = lambda g: np.concatenate([np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], 2).reshape(-1, 3, g.shape[-1]), np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1]], 2).reshape(-1, 3, g.shape[-1])])
    return quad(p), quad(n), quad


def lathe(x, y, z, profile, sides=12):
    """(반지름, 높이) 목록을 돌린 몸. (삼각형, 법선)"""
    a = np.linspace(0, 2 * math.pi, sides + 1)
    p = np.array([[(x + r * math.sin(t), y + h, z + r * math.cos(t)) for t in a] for r, h in profile])
    tri, n, _ = sheet(p)
    n = n.copy()
    ok = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) > 1e-7
    tri, n = tri[ok], n[ok]
    away = (tri - [x, 0, z]) * [1, 0, 1]
    if (n * away).sum() < 0:
        tri, n = tri[:, ::-1], -n[:, ::-1]
    return tri, n


def rod(a, b, r, r2=None, sides=8):
    """원기둥(끝막이 포함)."""
    a, b = np.array(a, float), np.array(b, float)
    r2 = r if r2 is None else r2
    d = (b - a) / np.linalg.norm(b - a)
    e = np.cross(d, [0, 0, 1.0] if abs(d[2]) < .9 else [1.0, 0, 0])
    e /= np.linalg.norm(e)
    f = np.cross(d, e)
    t = np.linspace(0, 2 * math.pi, sides + 1)
    ring = np.cos(t)[:, None] * e + np.sin(t)[:, None] * f
    p, q = a + ring * r, b + ring * r2
    side = np.concatenate([np.stack([p[:-1], p[1:], q[1:]], 1), np.stack([p[:-1], q[1:], q[:-1]], 1)])
    normal = np.concatenate([np.stack([ring[:-1], ring[1:], ring[1:]], 1), np.stack([ring[:-1], ring[1:], ring[:-1]], 1)])
    caps = np.concatenate([np.stack([np.repeat(a[None], sides, 0), p[1:], p[:-1]], 1), np.stack([np.repeat(b[None], sides, 0), q[:-1], q[1:]], 1)])
    tri, n = np.concatenate([side, caps]), np.concatenate([normal, flat_normal(caps)])
    wrong = (np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]) * n.sum(1)).sum(1) < 0
    tri[wrong], n[wrong] = tri[wrong][:, ::-1], n[wrong][:, ::-1]
    ok = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) > 1e-8
    return tri[ok], n[ok]


def planar_uv(tri, normal):
    """벽은 (가로로 잰 거리, 높이), 누운 면은 (x, z)."""
    n = normal.mean(1)
    h = np.stack([n[:, 2], -n[:, 0]], -1)
    h /= np.maximum(np.linalg.norm(h, axis=1, keepdims=True), 1e-9)
    wall = np.stack([(tri[:, :, [0, 2]] * h[:, None]).sum(2), tri[:, :, 1]], -1)
    return np.where((np.abs(n[:, 1]) < .7)[:, None, None], wall, tri[:, :, [0, 2]])


class Lamp:
    """투광등. to가 있으면 그쪽으로 넓게 비춘다."""

    def __init__(self, at, power, color='#ffdcae', to=None, soft=.4, wide=1.0):
        self.at, self.color, self.soft = np.array(at, float), linear(color) * power, soft
        self.to = None if to is None else np.array(to, float) - self.at
        self.wide = wide

    def on(self, p, n):
        l = self.at - p
        d2 = (l * l).sum(-1)
        d = np.sqrt(d2)
        e = np.maximum((l * n).sum(-1) / np.maximum(d, 1e-6), 0) / (d2 + self.soft)
        if self.to is not None:
            aim = self.to / np.linalg.norm(self.to)
            e = e * np.clip(((-l * aim).sum(-1) / np.maximum(d, 1e-6) + .1) / 1.1, 0, 1) ** self.wide
        return e[..., None] * self.color


class Model:
    def __init__(self, name, step=.005):
        self.name, self.step, self.rows, self.lamps = name, step, [], {}

    def add(self, shape, color, kind=PLAIN, lit=None, uv=None, size=None, light=0.0, flip=False):
        """shape는 삼각형이거나 (삼각형, 법선). lit은 lamps의 이름, size는 조명을 굽기 위해 자르는 크기(m), light는 고르게 더하는 빛."""
        tri, normal = shape if isinstance(shape, tuple) else (np.asarray(shape), None)
        if flip:
            tri, normal = tri[:, ::-1], None if normal is None else -normal[:, ::-1]
        normal = flat_normal(tri) if normal is None else normal
        uv = planar_uv(tri, normal) if uv is None else uv[:, ::-1] if flip else uv
        rows = np.concatenate([tri, normal, uv], 2)
        if size:
            while True:
                edge = np.linalg.norm(rows[:, [1, 2, 0], :3] - rows[:, :, :3], axis=2)
                k = edge.argmax(1)
                long = edge.max(1) > size
                if not long.any():
                    break
                r, k = rows[long], k[long]
                i = np.arange(len(r))
                a, b, c = r[i, k], r[i, (k + 1) % 3], r[i, (k + 2) % 3]
                m = (a + b) / 2
                rows = np.concatenate([rows[~long], np.stack([a, m, c], 1), np.stack([m, b, c], 1)])
        glow = np.full((*rows.shape[:2], 3), 0.0) + light
        for lamp in self.lamps.get(lit, []):
            glow = glow + lamp.on(rows[..., :3], rows[..., 3:6])
        color = np.broadcast_to(np.sqrt(linear(color)) if isinstance(color, str) else color, (*rows.shape[:2], 3))
        self.rows.append(np.concatenate([rows, color, np.full((*rows.shape[:2], 1), kind * 16 / 255), np.sqrt(np.clip(glow / LIGHT_SCALE, 0, 1))], 2))

    def merge(self, other, x, y, z, yaw=0.0):
        """다른 모형을 옮겨 붙인다."""
        r = np.concatenate(other.rows).copy()
        s, k = math.sin(yaw), math.cos(yaw)
        for i in (0, 3):
            r[..., i], r[..., i + 2] = r[..., i] * k + r[..., i + 2] * s, -r[..., i] * s + r[..., i + 2] * k
        r[..., :3] += [x, y, z]
        self.rows.append(r)

    def write(self, folder):
        """행: 위치 3, 법선 3, uv 2(1/40m), 색 4(u8), 빛 3(u8)"""
        v = np.concatenate(self.rows)
        # 법선이 0이거나 서로 마주 보면 셰이더에서 NaN이 되고, 그 한 점이 환경맵을 거쳐 화면 전체로 번진다. 면의 법선으로 바꾼다.
        n = v[..., 3:6]
        bad = (np.linalg.norm(n, axis=2) < .5).any(1) | ((n * n[:, [1, 2, 0]]).sum(2) < -.5).any(1)
        v[bad, :, 3:6] = flat_normal(v[bad][..., :3])
        v = v[~(bad & (np.linalg.norm(v[..., 3:6], axis=2) < .5).any(1))].reshape(-1, 15)
        v[np.isin(np.round(v[:, 11] * 255 / 16), (PLAIN, BRONZE, GLOW, LEAF, GRANITE)), 6:8] = 0  # 무늬가 없는 면은 uv가 필요 없다
        origin = np.round((v[:, :3].min(0) + v[:, :3].max(0)) / 2)
        data = np.concatenate([np.round((v[:, :3] - origin) / self.step), np.round(v[:, 3:6] * 127), np.round(v[:, 6:8] * 40), np.round(v[:, 8:] * 255)], 1)
        data, index = np.unique(data, axis=0, return_inverse=True)
        index = index.reshape(-1, 3)
        index = index[(index[:, 0] != index[:, 1]) & (index[:, 1] != index[:, 2]) & (index[:, 0] != index[:, 2])]
        used, index = np.unique(index, return_inverse=True)
        data = data[used]
        (folder / f'{self.name}.bin').write_bytes(data.astype(np.float32).tobytes() + index.astype(np.uint32).tobytes())
        (folder / f'{self.name}.json').write_text(json.dumps({'name': self.name, 'origin': origin.tolist(), 'step': self.step, 'vertices': len(data), 'indices': index.size}))
        print(f'  {self.name}: 삼각형 {index.size // 3}, 정점 {len(data)}')
