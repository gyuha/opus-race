"""원본 차량 GLB를 게임용 LOD GLB 세 개로 변환한다.

blender -b --python tools/assets/build_vehicle.py -- <creta|elantran|ioniq5n|ioniq6|kona> [출력 폴더]

원본 읽기·재질 병합·아틀라스(vehicle_sources.py) → 바깥에서 보이지 않는 면 제거(광선 검사)
→ LOD별 감축과 법선 복원, 안쪽 가림 속 추가 → 노드 규칙(src/core/vehicle.ts)에 맞춰 내보내기.
Blender 좌표에서 전방은 +Y이고 glTF로 내보내면 −Z가 된다.
"""
import hashlib
import inspect
import json
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
import vehicle_sources  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
args = sys.argv[sys.argv.index('--') + 1:]
CAR = args[0]
T0 = time.time()
OUT = Path(args[1]) if len(args) > 1 else ROOT / 'public/models'

# 재질 분류: 병합 후 재질 이름 -> (색, 금속성, 거칠기). 색이 None이면 아틀라스를 쓴다.
MATERIALS = {
    'paint': ((0.80, 0.80, 0.80), 0.55, 0.36),
    'cladding': ((0.385, 0.385, 0.385), 0.9, 0.5),
    'gloss_black': ((0.006, 0.006, 0.007), 0.0, 0.22),
    'matte_black': ((0.012, 0.012, 0.013), 0.0, 0.62),
    'chrome': ((0.85, 0.86, 0.87), 0.7, 0.22),
    'dark_metal': ((0.10, 0.12, 0.135), 0.7, 0.32),
    'decal': (None, 0.0, 0.45),
    'tire': (None, 0.0, 0.85),
    'glass': ((0.004, 0.005, 0.006), 0.0, 0.04),
    'headlight': (None, 0.1, 0.25),
    'taillight': (None, 0.1, 0.25),
    'rim': (None, 0.6, 0.35),
    'badge': (None, 0.4, 0.35),
    'carbon': (None, 0.0, 0.35),
}

C = vehicle_sources.SOURCES[CAR]
for name, pbr in C.get('pbr', {}).items():
    MATERIALS[name] = (None, *pbr)
vehicle_sources.precise_positions()

# LOD별 삼각형 예산: 차체(램프·유리 포함), 바퀴 1개, 이보다 작은 부품은 버림(m), 아틀라스 축소 배율
LODS = [
    {'body': 70000, 'wheel': 9500, 'min_part': 0.0, 'atlas': 1},
    {'body': 18000, 'wheel': 1600, 'min_part': 0.02, 'atlas': 2},
    {'body': 4100, 'wheel': 0, 'min_part': 0.12, 'atlas': 4,
     'merge': {'gloss_black': 'matte_black', 'dark_metal': 'matte_black', 'chrome': 'cladding', 'carbon': 'matte_black'}},
]
LODS[2]['merge'].update(C.get('merge', {}))


def T(label):
    print(f'TIME {label} {time.time() - T0:.1f}')


class Soup:
    """삼각형 묶음. 모서리마다 위치·법선·UV, 면마다 재질 분류."""

    def __init__(self, p, n, uv, cls):
        self.p, self.n, self.uv, self.cls = p, n, uv, cls

    def __len__(self):
        return len(self.p)

    def take(self, idx):
        return Soup(self.p[idx], self.n[idx], self.uv[idx], self.cls[idx])

    @staticmethod
    def join(parts):
        return Soup(*(np.concatenate([getattr(s, k) for s in parts]) for k in ('p', 'n', 'uv', 'cls')))


def geo_normals(p):
    g = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-20)


def weld(p, eps=2e-5):
    key = np.round(p.reshape(-1, 3) / eps).astype('i8')
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return p.reshape(-1, 3)[first], inv.reshape(-1, 3)


OPEN = 40  # 광선이 이만큼 빠져나가면 훤히 드러난 면으로 본다


def visible_sides(s, tri, v, keep_dir):
    """면마다 바깥으로 빠져나간 광선 수(최대 OPEN). 뒷면만 보이면 음수, 안 보이면 0. 오래 걸려서 입력과 코드의 해시로 캐시한다."""
    key = hashlib.sha256(s.p.tobytes() + inspect.getsource(visible_sides).encode() + inspect.getsource(keep_dir).encode())
    cache = ROOT / f'.cache/vehicles/cull_{key.hexdigest()[:16]}.npy'
    if cache.exists():
        return np.load(cache)
    bvh = BVHTree.FromPolygons(v.tolist(), tri.tolist())
    k = np.arange(80)
    z = 1 - (2 * k + 1) / 80
    a = k * np.pi * (3 - 5 ** 0.5)
    dirs = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1)
    dirs = dirs[keep_dir(dirs)]
    g = geo_normals(s.p)
    weights = np.array([[1 / 3, 1 / 3, 1 / 3], [0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]])
    pts = np.einsum('wk,tkc->twc', weights, s.p)
    vdirs = [Vector(d) for d in dirs]
    offs = [d * 3e-4 for d in vdirs]
    state = np.zeros(len(s), 'i1')
    dots = g @ dirs.T
    cast = bvh.ray_cast
    for i in range(len(s)):
        order = np.argsort(-dots[i])
        starts = [Vector(q) for q in pts[i]]
        best = 0
        for side, ds in ((1, [j for j in order if dots[i, j] > 0.08]), (-1, [j for j in order[::-1] if dots[i, j] < -0.08])):
            hits = 0
            for j in ds:
                for q in starts:
                    if cast(q + offs[j], vdirs[j], 12.0)[0] is None:
                        hits += 1
                if hits >= OPEN:
                    break
            if hits > best:
                best = hits
                state[i] = side * min(hits, OPEN)
            if hits >= 6:  # 틈으로 새는 광선 한두 개로 앞면이라 판단하지 않는다
                break
    cache.parent.mkdir(parents=True, exist_ok=True)
    np.save(cache, state)
    return state


def cull(s, keep_dir):
    """바깥에서 보이는 면만 남긴다. 뒷면만 보이는 면은 뒤집는다."""
    _, tri = weld(s.p)
    _, uniq = np.unique(np.sort(tri, axis=1), axis=0, return_index=True)
    s = s.take(np.sort(uniq))
    v, tri = weld(s.p)
    hits = visible_sides(s, tri, v, keep_dir)
    state = np.sign(hits)
    # 표본이 놓친 틈을 막기 위해, 보이는 면과 모서리를 공유하는 면은 함께 남긴다.
    edges = np.sort(np.stack([tri, np.roll(tri, -1, 1)], 2).reshape(-1, 2), axis=1)
    eid = np.unique(edges, axis=0, return_inverse=True)[1].reshape(-1, 3)
    for sign in (1, -1):
        cnt = np.bincount(eid[state == sign].ravel(), minlength=eid.max() + 1)
        state[(state == 0) & ((cnt[eid] > 0).sum(1) >= 2)] = sign
    out = s.take(np.nonzero(state)[0])
    openness = np.abs(hits[state != 0])
    flip = state[state != 0] < 0
    for arr in (out.p, out.n, out.uv):
        arr[flip] = arr[flip][:, ::-1]
    out.n[np.einsum('tkc,tc->t', out.n, geo_normals(out.p)) < 0] *= -1
    print(f'CULL {len(s)} -> {len(out)} (뒤집음 {flip.sum()})')
    return out, openness


def components(s):
    """면마다 연결된 부품 번호."""
    v, tri = weld(s.p)
    parent = np.arange(len(v))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for a, b, c in tri:
        ra = find(a)
        parent[find(b)] = ra
        parent[find(c)] = ra
    return np.unique([find(a) for a in tri[:, 0]], return_inverse=True)[1]


def drop_small(s, size):
    comp = components(s)
    lo = np.full((comp.max() + 1, 3), np.inf)
    hi = -lo
    for k in range(3):
        np.minimum.at(lo, comp, s.p[:, k])
        np.maximum.at(hi, comp, s.p[:, k])
    return s.take(np.nonzero(np.linalg.norm(hi - lo, axis=1)[comp] >= size)[0])


def lamp_cells(s, glow, lit_only):
    """픽셀 램프의 작은 칸을 사각형 하나로 바꾼다. 작은 부품으로 버리거나 감축하면 멀리서 등화가 사라진다. (나머지, 칸)을 돌려준다."""
    lamp = np.isin(s.cls.astype(str), ('headlight', 'taillight'))
    rest, lamps = s.take(np.nonzero(~lamp)[0]), s.take(np.nonzero(lamp)[0])
    comp = components(lamps)
    small, cells, quads = np.zeros(len(lamps), bool), {}, []
    for k in range(comp.max() + 1):
        i = np.nonzero(comp == k)[0]
        p = lamps.p[i].reshape(-1, 3)
        if np.linalg.norm(np.ptp(p, 0)) > 0.06:
            continue
        small[i] = True
        c = (p.min(0) + p.max(0)) / 2
        # 가장 먼 LOD에서는 같은 줄에서 이웃한 칸을 8cm씩 묶는다.
        cells.setdefault((lamps.cls[i[0]], round(c[0] / 0.08), round(c[2] / 0.015)) if lit_only else k, []).append(i)
    for i in map(np.concatenate, cells.values()):
        p = lamps.p[i].reshape(-1, 3)
        area = np.linalg.norm(np.cross(lamps.p[i, 1] - lamps.p[i, 0], lamps.p[i, 2] - lamps.p[i, 0]), axis=1)
        mid = lamps.uv[i[np.argmax(area)]].mean(0)
        h, w = glow.shape[:2]
        if lit_only and glow[int(mid[1] * h), int(mid[0] * w), :3].max() < 0.1:
            continue
        lo, hi = p.min(0), p.max(0)
        sign = np.sign(p[:, 1].mean())
        near = [p[np.argmin(np.hypot(p[:, 0] - x, p[:, 2] - z) - 0.5 * sign * p[:, 1])]
                for x, z in ((lo[0], lo[2]), (hi[0], lo[2]), (hi[0], hi[2]), (lo[0], hi[2]))]
        q = np.array([[near[a] for a in t] for t in ((0, 1, 2), (0, 2, 3))])
        if sign > 0:
            q = q[:, ::-1]
        if lit_only:
            q[..., 1] += sign * C.get('lamp_lift', 0)
        quads.append(Soup(q, np.repeat(geo_normals(q)[:, None], 3, 1), np.tile(mid, (2, 3, 1)), np.full(2, lamps.cls[i[0]], object)))
    return Soup.join([rest, lamps.take(np.nonzero(~small)[0])]), quads


def drop_inner_panels(s, openness):
    """틈으로만 보이는 안쪽 철판을 버린다. 감축하면 겉면을 뚫고 나온다."""
    comp = components(s)
    area = np.linalg.norm(np.cross(s.p[:, 1] - s.p[:, 0], s.p[:, 2] - s.p[:, 0]), axis=1)
    mean = np.bincount(comp, area * openness) / np.bincount(comp, area)
    return s.take(np.nonzero((mean[comp] >= 0.4 * OPEN) | ~np.isin(s.cls.astype(str), ('paint', 'cladding')))[0])


def core(s, step):
    """차체 안쪽을 채우는 검은 속. 안쪽 면을 버려 비어 있으므로, 없으면 문과 보닛 이음새로 차 뒤의 밝은 배경이 비친다."""
    v, tri = weld(s.p)
    bvh = BVHTree.FromPolygons(v.tolist(), tri.tolist())
    lo, hi = v.min(0), v.max(0)
    y, z = (np.arange(a, b + step, step) for a, b in zip(lo[1:], hi[1:]))
    sides = []
    for sx in (-1, 1):
        hit = [[bvh.ray_cast(Vector((0, b, c)), Vector((sx, 0, 0)))[3] or 0 for c in z] for b in y]
        w = np.pad(np.maximum(np.array(hit) - 0.05, 0), 1)
        # 이웃 칸 중 가장 좁은 폭을 써서 겉면을 뚫고 나오지 않게 한다.
        w = np.min([np.roll(w, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)], 0)[1:-1, 1:-1]
        wheel = np.hypot(np.abs(y[:, None]) - half_base, z - radius) < radius + 0.15
        w = np.where(wheel, np.minimum(w, half_track - 0.25), w)
        if 'open' in C:  # 차체 바깥인 빈 곳에는 속을 넣지 않는다
            w[(y < C['open'][0]).nonzero()[0][:, None], (z > C['open'][1]).nonzero()[0]] = 0
        q = np.stack([sx * w, *np.meshgrid(y, z, indexing='ij')], 2)
        a, b, c, d = q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]
        t = np.concatenate([np.stack(k, 2).reshape(-1, 3, 3) for k in ((a, b, c), (a, c, d))])
        sides.append((t if sx > 0 else t[:, ::-1])[np.abs(t[..., 0]).max(1) > 0])
    p = np.concatenate(sides)
    return Soup(p, np.repeat(geo_normals(p)[:, None], 3, 1), np.zeros((len(p), 3, 2)), np.full(len(p), 'matte_black', object))


def make_mesh(name, s):
    v, tri = weld(s.p)
    ok = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])
    s, tri = s.take(np.nonzero(ok)[0]), tri[ok]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], tri.tolist())
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', s.uv.astype('f').ravel())
    return me, s


def mesh_soup(me, cls):
    me.calc_loop_triangles()
    nt = len(me.loop_triangles)
    vi, li = np.empty(nt * 3, 'i'), np.empty(nt * 3, 'i')
    me.loop_triangles.foreach_get('vertices', vi)
    me.loop_triangles.foreach_get('loops', li)
    co = np.empty(len(me.vertices) * 3, 'f')
    me.vertices.foreach_get('co', co)
    uv = np.empty(len(me.loops) * 2, 'f')
    me.uv_layers[0].data.foreach_get('uv', uv)
    p = co.reshape(-1, 3)[vi].reshape(-1, 3, 3).astype('f8')
    return Soup(p, np.zeros_like(p), uv.reshape(-1, 2)[li].reshape(-1, 3, 2), np.full(nt, cls, object))


def restore_normals(low, high):
    """감축한 모서리마다 원래 표면의 가장 가까운 점에서 보간한 법선을 가져온다."""
    v, tri = weld(high.p)
    bvh = BVHTree.FromPolygons(v.tolist(), tri.tolist())
    g, high_g = geo_normals(low.p), geo_normals(high.p)
    ctr = low.p.mean(1, keepdims=True)
    # 날카로운 모서리에서 자기 면 쪽을 고르도록 안쪽으로 민다. 큰 삼각형은 접힌 테두리(약 3cm)를 벗어날 만큼 더 민다.
    reach = np.linalg.norm(ctr - low.p, axis=2, keepdims=True)
    q = low.p + (ctr - low.p) * np.clip(0.03 / reach, 0.08, 0.3 if len(low) < 0.5 * len(high) else 0.08)

    def smooth(h):
        a, b, c = high.p[h[2]]
        v0, v1, v2 = b - a, c - a, np.array(h[0]) - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01
        w1 = (d11 * d20 - d01 * d21) / den if den else 0
        w2 = (d00 * d21 - d01 * d20) / den if den else 0
        n = high.n[h[2], 0] * (1 - w1 - w2) + high.n[h[2], 1] * w1 + high.n[h[2], 2] * w2
        return n / (np.linalg.norm(n) + 1e-12)
    for i in range(len(low)):
        for k in range(3):
            hit = bvh.find_nearest(Vector(q[i, k]))
            if high_g[hit[2]] @ g[i] < 0.7:  # 접힌 판의 반대쪽 면이면 방향이 맞는 가까운 면을 다시 찾는다
                near = [h for h in bvh.find_nearest_range(Vector(q[i, k]), 0.04) if high_g[h[2]] @ g[i] >= 0.7]
                hit = min(near, key=lambda h: h[3]) if near else hit
            n = smooth(hit)
            if n @ g[i] < 0.95:  # 겹친 테두리 면의 꺾인 법선이 섞이지 않도록, 비슷한 거리의 면 중 가장 잘 맞는 법선을 쓴다
                n = max((smooth(h) for h in bvh.find_nearest_range(Vector(q[i, k]), hit[3] + 0.003)), key=lambda m: m @ g[i], default=n)
            low.n[i, k] = n if n @ g[i] > 0.35 else g[i]
    return low


def smooth_normals(s):
    """같은 자리에서 5도 안쪽으로 어긋난 법선을 하나로 합친다. 면마다 조금씩 다르면 반사가 끊기고 꼭짓점도 공유하지 못한다."""
    corner = weld(s.p)[1].ravel()
    n = s.n.reshape(-1, 3)
    order = np.argsort(corner, kind='stable')
    for i in np.split(order, np.nonzero(np.diff(corner[order]))[0] + 1):
        mean = (n[i] @ n[i].T > 0.9962) @ n[i]
        n[i] = mean / np.linalg.norm(mean, axis=1, keepdims=True)
    return s


def merge(s, lod):
    return Soup(s.p, s.n, s.uv, np.array([lod.get('merge', {}).get(c, c) for c in s.cls], object))


def decimate(s, target):
    """재질별로 나눠 감축한다."""
    out = []
    tire = (s.cls == 'tire').sum()
    keep_tire = min(0.4, 0.5 * target / tire) if tire else 1  # 타이어는 원본이 1080개뿐이라 더 줄이면 둥근 모양이 무너진다
    keep_paint = 0.5 * len(s) <= target  # 넓은 도장 면은 조금만 줄여도 반사가 일그러진다
    # 배지와 번호판처럼 이미 단순한 판은 줄이면 글자가 깨진다.
    whole = (s.cls == 'badge') | (keep_paint & (s.cls == 'paint'))
    decal = np.nonzero(s.cls == 'decal')[0]
    if len(decal):
        comp = components(s.take(decal))
        whole[decal] = np.bincount(comp)[comp] <= 80
    if 'lamp_lift' in C:  # 스포일러의 가는 제동등 띠처럼 단순한 등화도 줄이면 사라진다
        lamp = np.nonzero(s.cls == 'taillight')[0]
        comp = components(s.take(lamp))
        whole[lamp] = np.bincount(comp)[comp] <= 30
    fixed = whole.sum()
    ratio = (target - fixed) / (len(s) - fixed) if target >= 0.5 * len(s) else (target - fixed - tire * keep_tire) / (len(s) - fixed - tire)
    if ratio < 1:
        out.append(s.take(np.nonzero(whole)[0]))
        s = s.take(np.nonzero(~whole)[0])
    share = C.get('paint_share', 1)
    ratio /= 1 + (share - 1) * (s.cls == 'paint').mean() if ratio < 1 else 1
    for cls in sorted(set(s.cls)):
        part = s.take(np.nonzero(s.cls == cls)[0])
        part_ratio = keep_tire if cls == 'tire' and ratio < keep_tire else min(1, ratio * share) if cls == 'paint' else ratio
        if ratio >= 1:
            out.append(part)
            continue
        me, part = make_mesh('tmp', part)
        o = bpy.data.objects.new('tmp', me)
        bpy.context.scene.collection.objects.link(o)
        mod = o.modifiers.new('d', 'DECIMATE')
        mod.ratio = part_ratio
        mod.use_collapse_triangulate = True
        low = mesh_soup(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(), cls)
        low = low.take(np.nonzero(np.linalg.norm(np.cross(low.p[:, 1] - low.p[:, 0], low.p[:, 2] - low.p[:, 0]), axis=1) > 1e-10)[0])
        low = restore_normals(low, part)
        out.append(smooth_normals(low) if 'paint_share' in C else low)
        bpy.data.objects.remove(o)
    return Soup.join(out)


def simple_wheel(source, segments=16):
    """LOD2용 바퀴: 타이어 단면을 돌린 회전체와 휠 원판."""
    tire = source.p[source.cls == 'tire'].reshape(-1, 3)
    uv = source.uv[source.cls == 'tire'].reshape(-1, 2)
    dark = uv[np.argmax(np.hypot(tire[:, 1], tire[:, 2]))]
    half, r = np.abs(tire[:, 0]).max(), np.hypot(tire[:, 1], tire[:, 2]).max()
    rim = np.hypot(*source.p[source.cls != 'tire'].reshape(-1, 3)[:, 1:].T).max()
    sx = np.sign(source.p[source.cls != 'tire'][..., 0].mean())
    # (x, 반지름, 이 점에서 다음 점까지의 재질). 바깥 원판 → 안쪽 면 순서
    ring = [(0.8, 0, 'dark_metal'), (0.8, rim * 0.62, 'chrome' if CAR in ('creta', 'ioniq6', 'kona') else 'dark_metal'), (0.85, rim, 'tire'),
            (1, (rim + r) / 2, 'tire'), (0.8, r, 'tire'), (-0.8, r, 'tire'), (-1, rim, 'matte_black'), (-0.7, 0, None)]
    a = np.arange(segments + 1) * 2 * np.pi / segments
    p, cls = [], []
    for (x0, r0, c), (x1, r1, _) in zip(ring, ring[1:]):
        for i in range(segments):
            q = [(sx * half * x, rr * np.cos(t), rr * np.sin(t)) for x, rr, t in ((x0, r0, a[i]), (x1, r1, a[i]), (x1, r1, a[i + 1]), (x0, r0, a[i + 1]))]
            for t in ((0, 1, 2), (0, 2, 3)):
                tri = [q[k] for k in (t if sx > 0 else t[::-1])]
                if np.linalg.norm(np.cross(np.subtract(tri[1], tri[0]), np.subtract(tri[2], tri[0]))) > 1e-9:
                    p.append(tri)
                    cls.append('dark_metal' if c == 'chrome' and i % 3 == 0 else c)
    p = np.array(p)
    n = np.repeat(geo_normals(p)[:, None], 3, 1)
    return Soup(p, n, np.tile(dark, (len(p), 3, 1)), np.array(cls, object))


def save_image(name, px, scale, alpha=False):
    px = px[:, :, :].reshape(px.shape[0] // scale, scale, px.shape[1] // scale, scale, 4).mean((1, 3))
    img = bpy.data.images.new(name, px.shape[1], px.shape[0], alpha=alpha)
    img.pixels.foreach_set(px.astype('f').ravel())
    if not alpha:  # 배지(PNG)와 섞어 내보내도록 JPEG로 저장해 둔다
        img.file_format = 'JPEG'
        img.filepath_raw = str(ROOT / f'.cache/vehicles/{CAR}_{name}.jpg')
        img.save(quality=88)
        img = bpy.data.images.load(img.filepath_raw)
    img.pack()
    return img


def make_materials(atlas, scale):
    color, glow = save_image('atlas', atlas[0], scale), save_image('atlas_emission', atlas[1], scale * 2)
    mats = {}
    badge = save_image('badge', atlas[2], min(scale, 2), True) if atlas[2] is not None else None
    carbon = [save_image(f'carbon{i}', px, 1) for i, px in enumerate(atlas[3])] if atlas[3] else None
    for name, (rgb, metal, rough) in MATERIALS.items():
        if (name == 'badge' and not badge) or (name == 'carbon' and not carbon):
            continue
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.use_backface_culling = True
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        b.inputs['Metallic'].default_value = metal
        b.inputs['Roughness'].default_value = rough
        if name == 'paint':
            b.inputs['Coat Weight'].default_value = 1
            b.inputs['Coat Roughness'].default_value = 0.06
        rgb = C['colors'].get(name, rgb)
        if rgb:
            b.inputs['Base Color'].default_value = (*rgb, 1)
        else:
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = {'badge': badge, 'carbon': carbon and carbon[0]}.get(name, color)
            nt.links.new(t.outputs[0], b.inputs['Base Color'])
        if name == 'badge':
            nt.links.new(t.outputs[1], b.inputs['Alpha'])
        if name == 'carbon':
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = carbon[1]
            t.image.colorspace_settings.name = 'Non-Color'
            bump = nt.nodes.new('ShaderNodeNormalMap')
            nt.links.new(t.outputs[0], bump.inputs['Color'])
            nt.links.new(bump.outputs[0], b.inputs['Normal'])
        if name in ('headlight', 'taillight'):
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = glow
            nt.links.new(t.outputs[0], b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value = 1
        mats[name] = m
    return mats


def to_mesh(name, s, mats):
    s = s.take(np.nonzero(np.linalg.norm(np.cross(s.p[:, 1] - s.p[:, 0], s.p[:, 2] - s.p[:, 0]), axis=1) > 1e-10)[0])
    # 위치·법선·UV가 모두 같은 모서리만 꼭짓점을 공유한다. 법선이 다른 면이 꼭짓점을 공유하면 Blender가 법선을 뒤틀어 저장한다.
    corners = np.concatenate([s.p.reshape(-1, 3) / 2e-5, s.n.reshape(-1, 3) / 4e-3, s.uv.reshape(-1, 2) / 1e-5], 1)
    _, first, inv = np.unique(np.round(corners).astype('i8'), axis=0, return_index=True, return_inverse=True)
    tri = inv.reshape(-1, 3)
    ok = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])
    s, tri = s.take(np.nonzero(ok)[0]), tri[ok]
    me = bpy.data.meshes.new(name)
    me.from_pydata((corners[first, :3] * 2e-5).tolist(), [], tri.tolist())
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', s.uv.astype('f').ravel())
    names = sorted(set(s.cls), key=list(MATERIALS).index)
    for c in names:
        me.materials.append(mats[c])
    me.polygons.foreach_set('material_index', np.array([names.index(c) for c in s.cls], 'i'))
    me.polygons.foreach_set('use_smooth', np.ones(len(s), bool))
    normals = corners[first, 3:6]
    me.normals_split_custom_set_from_vertices((normals / np.linalg.norm(normals, axis=1, keepdims=True)).tolist())
    return me


# ---------------------------------------------------------------- 읽기
source, body, tires, rims, calipers = vehicle_sources.load(CAR, ROOT, Soup, components)

# ---------------------------------------------------------------- 바퀴
assert len(tires) == 4, len(tires)
ctr = np.array([(t.p.min((0, 1)) + t.p.max((0, 1))) / 2 for t in tires])
radius = float(np.mean([np.ptp(t.p[..., 2]) / 2 for t in tires]))
half_track = float(np.abs(ctr[:, 0]).mean())
front, rear = ctr[ctr[:, 1] > 0, 1].mean(), ctr[ctr[:, 1] < 0, 1].mean()
origin = np.array([ctr[:, 0].mean(), (front + rear) / 2, ctr[:, 2].mean() - radius])  # 차축 사이 가운데, 접지면
half_base = float(front - rear) / 2
for s in (body, *calipers):
    s.p -= origin

wheels = {}
for side, sx in (('L', -1), ('R', 1)):  # 앞바퀴 메시를 뒷바퀴와 공유한다
    tire = next(t for t, c in zip(tires, ctr) if c[1] > 0 and c[0] * sx > 0)
    tire.p -= (tire.p.min((0, 1)) + tire.p.max((0, 1))) / 2
    rim = next(r for r in rims if r.p[..., 1].mean() > 0 and r.p[..., 0].mean() * sx > 0)
    rim.p -= next(c for c in ctr if c[1] > 0 and c[0] * sx > 0)
    wheels[side], _ = cull(Soup.join([tire, rim]), lambda d: d[:, 0] < 2)

T('wheels')
calipers = [cull(c, lambda d: d[:, 0] < 2)[0] for c in calipers]
# 투명한 배지 판이 그 아래 면을 가린다고 판정하지 않도록 배지는 검사에서 뺀다.
badge = body.take(np.nonzero(body.cls == 'badge')[0])
body, body_open = cull(body.take(np.nonzero(body.cls != 'badge')[0]), lambda d: d[:, 2] > -0.12)
body, body_open = Soup.join([body, badge]), np.concatenate([body_open, np.full(len(badge), OPEN)])
for c in sorted(set(body.cls)):
    print('CLASS', c, (body.cls == c).sum())

# ---------------------------------------------------------------- LOD
atlas = vehicle_sources.build_atlas(source)
OUT.mkdir(parents=True, exist_ok=True)
hull = body.p.reshape(-1, 3)
no_mirror = hull[hull[:, 2] < 0.7]
spec = {
    'length': np.ptp(hull[:, 1]), 'width': np.ptp(no_mirror[:, 0]), 'widthWithMirrors': np.ptp(hull[:, 0]),
    'height': hull[:, 2].max(), 'wheelbase': half_base * 2, 'trackWidth': half_track * 2, 'wheelRadius': radius,
    'frontOverhangFromOrigin': hull[:, 1].max(), 'rearOverhangFromOrigin': -hull[:, 1].min(), 'groundClearance': hull[:, 2].min(),
}
print('SPEC', json.dumps({k: round(float(v), 4) for k, v in spec.items()}))
T('body')
LAMPS = ('glass', 'headlight', 'taillight')
for level, L in enumerate(LODS):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = make_materials(atlas, L['atlas'])
    s, cells = body, [core(body, 0.09)]
    if level:
        s, cells = lamp_cells(drop_inner_panels(body, body_open), atlas[1], lit_only=level == 2)
        s = drop_small(s, L['min_part'])
        if level == 2:
            s = s.take(np.nonzero(s.cls != 'badge')[0])
        else:
            cells.append(core(body, 0.18))
    s = Soup.join([decimate(merge(s, L), L['body'] - sum(map(len, cells))), *cells])
    groups = {'body': s.take(np.nonzero(~np.isin(s.cls.astype(str), LAMPS))[0])}
    for n in LAMPS:
        groups[n] = s.take(np.nonzero(s.cls == n)[0])
    for n, g in groups.items():
        o = bpy.data.objects.new(n, to_mesh(n, g, mats))
        bpy.context.scene.collection.objects.link(o)
    for side, sx in (('L', -1), ('R', 1)):
        w = decimate(drop_small(wheels[side], L['min_part']) if level else wheels[side], L['wheel']) if L['wheel'] else simple_wheel(wheels[side])
        me = to_mesh(f'wheel_{side}', merge(w, L), mats)
        for end, y in (('F', half_base), ('R', -half_base)):
            o = bpy.data.objects.new(f'wheel_{end}{side}', me)
            o.location = (sx * half_track, y, radius)
            bpy.context.scene.collection.objects.link(o)
    # 앞 캘리퍼는 돌지 않고 조향만 따라간다. 스포크 사이로만 보이므로 LOD0에만 둔다.
    for c in calipers if level == 0 else ():
        c = decimate(c, 1400)
        sx = np.sign(c.p[..., 0].mean())
        pivot = np.array([sx * half_track, half_base, radius])
        o = bpy.data.objects.new('caliper_F' + 'LR'[int(sx > 0)], to_mesh('caliper', Soup(c.p - pivot, c.n, c.uv, c.cls), mats))
        o.location = pivot
        bpy.context.scene.collection.objects.link(o)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f'{CAR}_lod{level}.glb'), export_format='GLB', export_yup=True,
        export_image_format='AUTO', export_animations=False,
        export_meshopt_compression_enable=True)
    vehicle_sources.write_extras(OUT / f'{CAR}_lod{level}.glb', source.extras)
    T(f'lod{level}')
