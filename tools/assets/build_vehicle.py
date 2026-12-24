"""원본 차량 GLB를 게임용 LOD GLB 세 개로 변환한다.

blender -b --python tools/assets/build_vehicle.py -- <ioniq5|nexo> [출력 폴더]

실내 제거(계층 이름) → 바깥에서 보이지 않는 면 제거(광선 검사) → 재질 병합·아틀라스
→ LOD별 감축과 법선 복원 → 노드 규칙(src/core/vehicle.ts)에 맞춰 내보내기.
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
    'decal': (None, 0.6, 0.5),
    'tire': (None, 0.0, 0.85),
    'glass': ((0.004, 0.005, 0.006), 0.0, 0.04),
    'headlight': (None, 0.1, 0.25),
    'taillight': (None, 0.1, 0.25),
}

CARS = {
    'ioniq5': {
        'src': 'PIP_NE.glb',
        'interior': 'NE_IN',
        # 19인치 휠(WH_2)과 20인치 픽셀 휠(WH)이 겹쳐 있어 20인치만 쓴다.
        # 전면 패널은 카메라 유무 옵션이 겹쳐 있어 카메라가 있는 쪽만, 충전구는 닫힌 덮개만, 트렁크는 겉판만 남긴다.
        'drop': lambda o, m: o.name.startswith(('WH_2', '_shell_01_Default', 'NE_trunk_outframe_01')) or m in ('Mat_FR_GRILLE_pattern', 'Carbody_Lacquer', 'button_bump'),
        'rim': lambda o: o.name.startswith('WH'),
        'tire': 'lambert2_3',
        'tire_image': 'Image_3',
        # 타이어도 두 벌이며, 네 바퀴의 치수가 같은 쪽을 쓴다(반지름 0.371).
        'tire_ok': lambda radius: radius < 0.375,
        'rim_scale': 0.2678 / 0.2757,
        'colors': {},
        'lens_tint': {'Image_78': 0.4},
        'caliper': lambda o: False,
        'classes': {
            'E_XXX_Carbody_Lacquer_Trimcolor': 'paint',
            'Mat_FR_FENDER_YEV_SENSOR': 'cladding',
            'E_CA_Default_Plastic_MattBlack': 'matte_black',
            'E_SPA_Default_Paint_LightSilverGlo': 'cladding',
            'E_SCR_Default_SemiGlossChrome': 'dark_metal',
            'E_XXX_RimFace_Metal_Trimcolor': 'chrome',
            'I_gGL_Default_Glass_MirrorINT': 'chrome',
        },
        'glass': ('E_XXX_WindowsRear_Glass_Trimcolor', 'E_XXX_Windows_Glass_Trimcolcor_4'),
        'lens': lambda o, m: m == 'E_gGL_Default_Glass_Clear',
        'lamps': ('RR_LAMP_1', 'RR_LAMP_1_1', 'RR_LAMP_1_2', 'RR_LAMP_2_1', 'RR_LAMP_3'),
        'atlas': {  # 재질 이미지 -> (x, y, 크기). 2048×2048 기준.
            'Image_78': (0, 0, 1024, 1024),
            '001_NE_edd_01_6': (1024, 0, 1024, 1024),
            'Image_3': (0, 1024, 1024, 1024),
            'NE_edd_13_2': (1024, 1024, 512, 512),
            'NE_edd_14_2': (1536, 1024, 512, 512),
            '001_NE_edd_20_4': (1024, 1536, 512, 512),
            '001_NE_edd_15': (1536, 1536, 256, 256),
            '003_IONIQ5': (1792, 1536, 256, 256),
            'grilel_cam': (1536, 1792, 256, 256),
            'Image_26': (1792, 1792, 256, 256),
        },
        'emission': {'Image_78': 'Image_78_Emission', '001_NE_edd_01_6': '001_NE_edd_01_6_Emission',
                     '001_NE_edd_15': '001_NE_edd_15_Emission'},
    },
    'nexo': {
        'src': 'PIP_NEXO.glb',
        'interior': 'NEXO_IN',
        'drop': lambda o, m: False,
        'rim': lambda o: 'wheel_' in o.name,
        'tire': 'Tire_D',
        'tire_image': 'lambert1_7_Base_Color_image',
        'tire_ok': lambda radius: True,
        'rim_scale': 1.0,
        'colors': {'cladding': (0.176,) * 3, 'dark_metal': (0.075, 0.075, 0.077)},
        'lens_tint': {'lambert2_3_image': 0.4},
        'caliper': lambda o: o.name.startswith('wheel_05'),
        'classes': {
            'Base_Color': 'paint',
            'Paint_DarkGray': 'cladding',
            'Raw_G': 'dark_metal',
            'Paint_Gary': 'dark_metal',
            'Raw_Blue': 'chrome',
            'Mirror': 'chrome',
            'SideGlass': 'gloss_black',
        },
        'glass': ('Glass_Clear',),
        # 유리 재질 하나를 창문과 램프 커버가 함께 쓴다. 창문은 z 1.05 위까지 이어진다.
        'lens': lambda o, m: m == 'Glass_Clear' and max((o.matrix_world @ v.co).z for v in o.data.vertices) < 1.15,
        'lamps': ('Light_D', 'Light_Y'),
        'atlas': {
            'lambert2_3_image': (0, 0, 1024, 1024),
            'lambert1_7_Base_Color_image': (1024, 0, 1024, 1024),
            'E_XXX_LicencePlate_Metal_Trimcolor_2 image': (0, 1024, 512, 512),
        },
        'emission': {'lambert2_3_image': 'lambert2_3_emission'},
    },
}
C = CARS[CAR]

# LOD별 삼각형 예산: 차체(램프·유리 포함), 바퀴 1개, 이보다 작은 부품은 버림(m), 아틀라스 축소 배율
LODS = [
    {'body': 78000, 'wheel': 9500, 'min_part': 0.0, 'atlas': 1},
    {'body': 18000, 'wheel': 1600, 'min_part': 0.02, 'atlas': 2},
    {'body': 4100, 'wheel': 0, 'min_part': 0.12, 'atlas': 4,
     'merge': {'gloss_black': 'matte_black', 'dark_metal': 'matte_black', 'chrome': 'cladding'}},
]


def T(label):
    print(f'TIME {label} {time.time() - T0:.1f}')


def base_image(mat):
    for n in mat.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            seen, stack = set(), [n.inputs['Base Color']]
            while stack:
                for link in stack.pop().links:
                    f = link.from_node
                    if f.type == 'TEX_IMAGE':
                        return f.image.name
                    if f not in seen:
                        seen.add(f)
                        stack += list(f.inputs)
    return None


def classify(mat):
    name = mat.name
    if name in C['classes']:
        return C['classes'][name]
    if base_image(mat) in C['atlas']:
        return 'decal'
    b = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    lum = max(b.inputs['Base Color'].default_value[:3])
    if lum > 0.5:
        return 'chrome'
    if lum > 0.1:
        return 'cladding'
    return 'gloss_black' if b.inputs['Roughness'].default_value < 0.4 else 'matte_black'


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


def read_object(o, cls_of):
    me = o.data
    me.calc_loop_triangles()
    nt = len(me.loop_triangles)
    loops = np.empty(nt * 3, 'i')
    me.loop_triangles.foreach_get('loops', loops)
    mats = np.empty(nt, 'i')
    me.loop_triangles.foreach_get('material_index', mats)
    vi = np.empty(len(me.loops), 'i')
    me.loops.foreach_get('vertex_index', vi)
    co = np.empty(len(me.vertices) * 3, 'f')
    me.vertices.foreach_get('co', co)
    cn = np.empty(len(me.loops) * 3, 'f')
    me.corner_normals.foreach_get('vector', cn)
    uv = np.zeros(len(me.loops) * 2, 'f')
    if me.uv_layers:
        me.uv_layers[0].data.foreach_get('uv', uv)
    m = np.array(o.matrix_world)
    p = (co.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])[vi[loops]].reshape(-1, 3, 3)
    n = (cn.reshape(-1, 3) @ np.linalg.inv(m[:3, :3]))[loops].reshape(-1, 3, 3)
    n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-12
    names = [cls_of(o, s.material) for s in o.material_slots]
    uv = uv.reshape(-1, 2)[loops].reshape(-1, 3, 2)
    for i, s in enumerate(o.material_slots):
        img = base_image(s.material)
        if img in C['atlas']:
            x, y, w, h = C['atlas'][img]
            sel = mats == i
            # 타일 경계를 넘는 섬은 섬 단위로 되돌린 뒤 여백 안쪽으로 자른다.
            u = uv[sel] - np.floor(uv[sel].mean(1, keepdims=True))
            u = np.clip(u, 2 / w, 1 - 2 / w)
            uv[sel] = (u * (w, h) + (x, y)) / (2048, ATLAS_H)
    s = Soup(p.astype('f8'), n.astype('f8'), uv, np.array(names, object)[mats])
    if np.linalg.det(m[:3, :3]) < 0:  # 좌우 대칭 복제된 노드는 감김 방향이 반대다
        s.p, s.n, s.uv = s.p[:, ::-1], s.n[:, ::-1], s.uv[:, ::-1]
    area = np.linalg.norm(np.cross(s.p[:, 1] - s.p[:, 0], s.p[:, 2] - s.p[:, 0]), axis=1)
    return s.take(np.nonzero(area > 1e-10)[0])


ATLAS_H = 2048 if CAR == 'ioniq5' else 1536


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


def drop_inner_panels(s, openness):
    """틈으로만 보이는 안쪽 철판을 버린다. 감축하면 겉면을 뚫고 나온다."""
    comp = components(s)
    area = np.linalg.norm(np.cross(s.p[:, 1] - s.p[:, 0], s.p[:, 2] - s.p[:, 0]), axis=1)
    mean = np.bincount(comp, area * openness) / np.bincount(comp, area)
    return s.take(np.nonzero((mean[comp] >= 0.4 * OPEN) | ~np.isin(s.cls.astype(str), ('paint', 'cladding')))[0])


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


def merge(s, lod):
    return Soup(s.p, s.n, s.uv, np.array([lod.get('merge', {}).get(c, c) for c in s.cls], object))


def decimate(s, target):
    """재질별로 나눠 감축한다."""
    out = []
    tire = (s.cls == 'tire').sum()
    keep_tire = min(1, 0.4 if tire else 1)  # 타이어는 원본이 1080개뿐이라 더 줄이면 둥근 모양이 무너진다
    ratio = target / len(s) if target >= 0.5 * len(s) else (target - tire * keep_tire) / (len(s) - tire)
    for cls in sorted(set(s.cls)):
        part = s.take(np.nonzero(s.cls == cls)[0])
        part_ratio = keep_tire if cls == 'tire' and ratio < keep_tire else ratio
        if ratio >= 1:
            out.append(part)
            continue
        if cls == 'decal':  # 번호판처럼 이미 단순한 판은 줄이면 글자가 깨진다
            comp = components(part)
            plain = np.bincount(comp)[comp] <= 12
            out.append(part.take(np.nonzero(plain)[0]))
            part = part.take(np.nonzero(~plain)[0])
        me, part = make_mesh('tmp', part)
        o = bpy.data.objects.new('tmp', me)
        bpy.context.scene.collection.objects.link(o)
        mod = o.modifiers.new('d', 'DECIMATE')
        mod.ratio = part_ratio
        mod.use_collapse_triangulate = True
        low = mesh_soup(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(), cls)
        low = low.take(np.nonzero(np.linalg.norm(np.cross(low.p[:, 1] - low.p[:, 0], low.p[:, 2] - low.p[:, 0]), axis=1) > 1e-10)[0])
        out.append(restore_normals(low, part))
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
    ring = [(0.8, 0, 'dark_metal'), (0.8, rim * 0.62, 'chrome' if CAR == 'ioniq5' else 'dark_metal'), (0.85, rim, 'tire'),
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
                    cls.append(c)
    p = np.array(p)
    n = np.repeat(geo_normals(p)[:, None], 3, 1)
    return Soup(p, n, np.tile(dark, (len(p), 3, 1)), np.array(cls, object))


def build_atlas():
    color = np.full((ATLAS_H, 2048, 4), 0.5, 'f')
    color[..., 3] = 1
    glow = np.zeros_like(color)
    glow[..., 3] = 1

    def fetch(name, w, h):
        img = bpy.data.images[name].copy()
        img.scale(w, h)
        px = np.empty(w * h * 4, 'f')
        img.pixels.foreach_get(px)
        return px.reshape(h, w, 4)
    for name, (x, y, w, h) in C['atlas'].items():
        # 반투명한 램프 커버를 없앤 만큼 바탕을 어둡게 한다. 타이어 원본은 금속성이라 어둡게 보인다.
        tint = C['lens_tint'].get(name, 0.6 if C['tire_image'] == name else 1)
        px = fetch(name, w, h)[..., :3]
        red = px[..., :1] > 2.2 * px[..., 1:2]  # 반사판에는 커버가 없다
        color[y:y + h, x:x + w, :3] = np.where(red, px, px * tint)
        if name in C['emission']:
            e = fetch(C['emission'][name], w, h)[..., :3]
            # 방향지시등(주황)은 상시 점등하지 않는다.
            amber = (e[..., 0] > 0.35) & (e[..., 1] > 0.3 * e[..., 0]) & (e[..., 2] < 0.6 * e[..., 0])
            e[amber] = 0
            if name == '001_NE_edd_01_6':
                e *= 0.35  # 범퍼 아래 띠는 주 램프보다 어둡다
            glow[y:y + h, x:x + w, :3] = e
    return color, glow


def save_image(name, px, scale):
    px = px[:, :, :].reshape(px.shape[0] // scale, scale, px.shape[1] // scale, scale, 4).mean((1, 3))
    img = bpy.data.images.new(name, px.shape[1], px.shape[0], alpha=False)
    img.pixels.foreach_set(px.astype('f').ravel())
    img.pack()
    return img


def make_materials(atlas, scale):
    color, glow = save_image('atlas', atlas[0], scale), save_image('atlas_emission', atlas[1], scale * 2)
    mats = {}
    for name, (rgb, metal, rough) in MATERIALS.items():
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
            t.image = color
            nt.links.new(t.outputs[0], b.inputs['Base Color'])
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
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT / C['src']))


def ancestors(o):
    while o.parent:
        o = o.parent
        yield o.name.split('.')[0]


def body_class(o, mat):
    name = mat.name
    if name in C['glass']:
        return 'glass'
    if name in C['lamps']:
        ys = [(o.matrix_world @ v.co).y for v in o.data.vertices]
        if CAR == 'nexo' and (min(ys) < 0 < max(ys) or o.name.startswith(('FR_Side', 'Object006'))):
            return 'decal'  # 펜더 반사판과 미러 지시등
        return 'headlight' if min(ys) > 0 else 'taillight'
    return classify(mat)


body, tires, rims, calipers = [], [], [], []
for o in sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: o.name):
    first = o.data.materials[0].name
    if o.name.lower() == 'shadow' or (C['interior'] in ancestors(o) and not o.name.startswith('NE_ext_')) or C['drop'](o, first) or C['lens'](o, first):
        continue
    if first == C['tire']:
        s = read_object(o, lambda *_: 'tire')
        if C['tire_ok'](np.ptp(s.p[..., 2]) / 2):
            tires.append(s)
    elif C['rim'](o) and not C['caliper'](o):
        rims.append(read_object(o, lambda _, m: classify(m)))
    elif C['caliper'](o) and (o.matrix_world @ o.data.vertices[0].co).y > 0:
        calipers.append(read_object(o, body_class))
    else:
        body.append(read_object(o, body_class))
body = Soup.join(body)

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
    parts = [r for r in rims if r.p[..., 1].mean() > 0 and r.p[..., 0].mean() * sx > 0]
    big = max(parts, key=lambda r: np.ptp(r.p[..., 2]))
    c = (big.p.min((0, 1)) + big.p.max((0, 1))) / 2
    if CAR == 'nexo':
        c[0] = ctr[[i for i in range(4) if ctr[i, 1] > 0 and ctr[i, 0] * sx > 0][0], 0]
    rim = Soup.join(parts)
    rim.cls[rim.cls == ('gloss_black' if CAR == 'nexo' else 'none')] = 'dark_metal'  # 드로우콜 절약
    rim.p = (rim.p - c) * (1, C['rim_scale'], C['rim_scale'])
    wheels[side], _ = cull(Soup.join([tire, rim]), lambda d: d[:, 0] < 2)

T('wheels')
body, body_open = cull(body, lambda d: d[:, 2] > -0.12)
for c in sorted(set(body.cls)):
    print('CLASS', c, (body.cls == c).sum())

# ---------------------------------------------------------------- LOD
atlas = build_atlas()
OUT.mkdir(parents=True, exist_ok=True)
hull = body.p.reshape(-1, 3)
no_mirror = hull[(hull[:, 2] < 0.95)]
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
    s = body if level == 0 else drop_small(drop_inner_panels(body, body_open), L['min_part'])
    s = decimate(merge(s, L), L['body'])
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
        sx = np.sign(c.p[..., 0].mean())
        pivot = np.array([sx * half_track, half_base, radius])
        o = bpy.data.objects.new('caliper_F' + 'LR'[int(sx > 0)], to_mesh('caliper', Soup(c.p - pivot, c.n, c.uv, c.cls), mats))
        o.location = pivot
        bpy.context.scene.collection.objects.link(o)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f'{CAR}_lod{level}.glb'), export_format='GLB', export_yup=True,
        export_image_format='JPEG', export_image_quality=88, export_animations=False,
        export_meshopt_compression_enable=True)
    T(f'lod{level}')
