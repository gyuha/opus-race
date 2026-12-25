"""Sketchfab 원본 다섯 대(resource/)를 build_vehicle.py가 쓰는 삼각형 묶음과 아틀라스로 바꾼다.

원본은 모두 앞이 −Y라 180도 돌리고, 공개 제원의 축거에 맞춰 균일하게 확대·축소한다.
재질마다 규칙(rule)이 삼각형별 병합 재질과 아틀라스 칸을 정한다. 색상표 텍스처는 삼각형마다 색을 읽어 분류한다.
"""
import json
import struct
from pathlib import Path

import blf
import bpy
import imbuf
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ATLAS_W = 2048
SWATCH = 32
# 텍스처가 없는 유색 부품의 (색, 발광색). 선형 값.
SWATCHES = {
    'red_lit': ((0.45, 0.01, 0.01), (1.0, 0.03, 0.02)),
    'red_dim': ((0.30, 0.0, 0.0), (0.30, 0.008, 0.005)),
    'white_lit': ((0.6, 0.6, 0.6), (0.9, 0.95, 1.0)),
    'projector': ((0.35, 0.37, 0.4), (0.55, 0.6, 0.7)),
    'satin': ((0.5, 0.5, 0.5), (0.0, 0.0, 0.0)),
    'red': ((0.6, 0.005, 0.005), (0.0, 0.0, 0.0)),
    'caliper_blue': ((0.273, 0.477, 0.793), (0.0, 0.0, 0.0)),
    'black': ((0.012, 0.012, 0.012), (0.0, 0.0, 0.0)),
}


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def linear(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def grid(px):
    """그림 좌표(왼쪽 위가 0,0)의 x, y."""
    h, w = px.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    return (x + 0.5) / w, 1 - (y + 0.5) / h


# ---------------------------------------------------------------- 램프 발광: (바탕 그림, 발광 그림) -> (바탕, 발광)
def plate_ink(text, w, h, size, gap):
    """번호판 글자의 불투명도(h, w, 1). 원본 그림은 위아래가 뒤집혀 있어 배열에서는 글자가 바로 선다."""
    ink = imbuf.new((w, h))
    blf.size(0, size)
    blf.color(0, 1, 1, 1, 1)
    width = [blf.dimensions(0, c)[0] for c in text]
    pen = (w - sum(width) - gap * (len(text) - 1)) / 2
    with blf.bind_imbuf(0, ink):
        for c, advance in zip(text, width):
            for bold in range(-3, 4):  # 내장 글꼴은 보통 굵기라 옆으로 겹쳐 굵게 한다
                blf.position(0, pen + bold, (h - blf.dimensions(0, 'E')[1]) / 2, 0)
                blf.draw_buffer(0, c)
            pen += advance + gap
    path = Path(__file__).resolve().parents[2] / f'.cache/vehicles/plate_{text}.png'
    path.parent.mkdir(parents=True, exist_ok=True)
    imbuf.write(ink, filepath=str(path))
    img = bpy.data.images.load(str(path))
    img.colorspace_settings.name = 'Non-Color'
    ink = np.empty(w * h * 4, 'f')
    img.pixels.foreach_get(ink)
    return ink.reshape(h, w, 4)[::-1, :, 3:]


def creta_plates(px):
    """앞뒤 번호판의 'ix25'를 지우고 게임 이름 'CRETA'를 쓴다."""
    ink = plate_ink('CRETA', 600, 200, 122, 9)
    px = px.copy()
    for mid in (918, 710):  # 판의 가운데 줄
        rows = slice(mid - 55, mid + 55)
        left, right = px[rows, 190:206].mean(1, keepdims=True), px[rows, 410:426].mean(1, keepdims=True)
        t = np.linspace(0, 1, 220)[None, :, None]
        px[rows, 198:418] = left * (1 - t) + right * t
        plate = px[mid - 100:mid + 100, 8:608]
        plate[:] = plate * (1 - ink) + 0.02 * ink
    return px


def plain_sidewall(cx, cy, inner, outer):
    """타이어 옆면(반지름 inner~outer)을 반지름마다 중앙값으로 채워 타이어 회사의 이름과 로고를 지운다."""
    def bake(px, _):
        x, y = grid(px)
        r = np.hypot(x - cx, y - cy)
        ring = np.floor(r * px.shape[0]).astype(int)
        px = px.copy()
        for k in range(int(inner * px.shape[0]), int(outer * px.shape[0])):
            on = ring == k
            px[on] = np.median(px[on], 0)
        return px, 0
    return bake


def creta_tire(px, _):
    """타이어 옆면의 글자와, 그 옆의 볼트와 빈 구석에 새겨진 다른 회사 이름과 로고를 덮는다."""
    px, _ = plain_sidewall(0.346, 0.658, 0.225, 0.322)(px, 0)
    x, y = grid(px)
    other = (x > 0.6) & (y > 0.32) & (np.hypot(x - 0.346, y - 0.658) > 0.336)
    return np.where(other[..., None], 0.15, px), 0


def kona_plates(px, _):
    """앞뒤가 함께 쓰는 빈 번호판에 게임 이름 'KONA'를 쓴다."""
    ink = plate_ink('KONA', 600, 130, 118, 26)
    px = px.copy()
    plate = px[537:667, 376:976]
    plate[:] = plate * (1 - ink) + 0.02 * ink
    return px, 0


def creta_lights(px, e):
    px = creta_plates(px)
    x, y = grid(px)
    red = (e[..., 0] > 1.8 * e[..., 1]) & (e[..., 0] > 1.8 * e[..., 2])  # 방향지시등(주황)과 반사는 뺀다
    tail = red & (((x > 0.5) & (y > 0.27) & (y < 0.77)) | ((x > 0.27) & (x < 0.43) & (y > 0.89)))
    head = (x > 0.6) & (y < 0.33) & ~((x > 0.73) & (y > 0.075) & (y < 0.18)) & ~red
    # 후미등 색은 다른 차와 같은 빨강으로 맞춘다
    return px, e[..., :1] * (0.9, 0.11, 0.08) * tail[..., None] + e * 0.8 * head[..., None]


def elantra_front(px, _):
    _, y = grid(px)
    gain = np.select([y < 0.12, y < 0.25, y < 0.40], [1.0, 0.35, 0.8], 0.0)
    return px, np.clip(px * 1.4, 0, 1) * gain[..., None]


def elantra_red(px, _):
    """붉은 커버 아래의 무늬. 커버를 없앤 만큼 무늬를 붉게 물들인다."""
    _, y = grid(px)
    lum = px.mean(2, keepdims=True)
    gain = np.where((y < 0.25) | ((y > 0.4) & (y < 0.5)), 1.0, 0.7)[..., None]
    return lum * (0.75, 0.06, 0.06), np.clip(lum * 1.3, 0, 1) * gain * (1.0, 0.12, 0.08)


def npx1_red(px, _):
    lum = px.mean(2, keepdims=True)
    return lum * (0.75, 0.06, 0.06), np.clip(lum * 1.5, 0, 1) * (1.0, 0.12, 0.08)


def npx1_white(px, _):
    return px, np.clip(px * 1.3, 0, 1)


def ioniq6_plates(px, _):
    """실제 번호판 'MRC 1920'을 지우고 게임 이름 'IONIQ 6'을 쓴다. 검은 테두리는 남긴다."""
    ink = plate_ink('IONIQ 6', 512, 256, 96, 6)
    px = px.copy()
    px[8:-8, 8:-8] = 0.9
    return px * (1 - ink) + 0.02 * ink, 0


def ioniq6_tread(px, _):
    """무늬가 없는 원본 타이어에 회사 이름 없는 홈을 그린다. 가로는 둘레 한 바퀴, 세로는 바깥 옆면(0)에서 안쪽 옆면(1)까지."""
    x, y = grid(px)
    y = 1 - y
    tread = (y > 0.2) & (y < 0.8)
    groove = np.min([np.abs(y - k) for k in (0.36, 0.45, 0.55, 0.64)], 0) < 0.012
    slot = ((x * 72 + 0.6 * np.abs(y - 0.5)) % 1 < 0.14) & (np.abs(y - 0.5) > 0.16)
    rib = ~tread & (np.abs((np.abs(y - 0.5) - 0.40)) < 0.008)
    return np.where(tread & (groove | slot), 0.06, np.where(rib, 0.28, 0.2))[..., None] * np.ones(3), 0


SOURCES = {
    'creta': {
        'src': 'resource/2020_hyundai_ix25_-_2022_hyundai_creta.glb', 'wheelbase': 2.610,
        'colors': {'cladding': (0.55,) * 3}, 'pbr': {'cladding': (0.4, 0.36)},
        'drop': ('inner_map', 'chair_map', 'door_map'), 'drop_objects': ('16_headlight_glass', '26_', '45_'),
        'atlas': {'lights': (0, 0, 1024, 1024), 'tire': (1024, 0, 1024, 1024), 'breaks': (0, 1024, 512, 512)},
        'atlas_h': 1536, 'bake': {'lights': creta_lights, 'tire': creta_tire},
    },
    'elantran': {
        'src': 'resource/2024_hyundai_elantra_n.glb', 'wheelbase': 2.720,
        'colors': {'cladding': (0.45,) * 3},
        'drop': ('EngineA', 'InteriorA', 'InteriorTilling', 'red_glass'), 'drop_objects': ('H:SeatBelt', 'H:WindowInside'),
        'atlas': {'LightA_front': (0, 0, 512, 512), 'LightA': (512, 0, 512, 512), 'LightA_red': (1024, 0, 512, 512),
                  'Wheel2A': (1536, 0, 512, 512), 'ManufacturerPlate': (0, 512, 512, 512), 'Coloured': (512, 512, 256, 256)},
        'atlas_h': 1024, 'bake': {'LightA_front': elantra_front, 'LightA_red': elantra_red, 'Wheel2A': plain_sidewall(0.5, 0.5, 0.25, 0.386)},
        'badge': {'BadgeA_Material': (0, 0, 512, 512), 'CalliperBadge': (512, 0, 256, 256)}, 'badge_h': 512,
    },
    'ioniq5n': {
        'src': 'resource/2024_hyundai_ioniq_5_n_npx1_concept.glb', 'wheelbase': 3.000,
        'colors': {'cladding': (0.40,) * 3},
        'drop': ('EngineA', 'InteriorA', 'int_Color', 'Int_Color', 'InteriorTilling', 'light_glass', 'GrilleAlpha9', 'TexturedA'),
        'drop_objects': ('Icosphere', 'ioniq:SeatBelt', 'ioniq:WindowInside'),
        'atlas': {'LightA': (0, 0, 512, 512), 'LightA_white': (512, 0, 512, 512), 'LightA_red': (1024, 0, 512, 512), 'Wheel1A': (1536, 0, 512, 512),
                  'ManufacturerPlate': (0, 512, 512, 512), '2024Paint': (512, 512, 256, 256), 'Coloured': (768, 512, 256, 256),
                  'CallipersCallipe_2724': (1024, 512, 256, 256)},
        'atlas_h': 1024, 'bake': {'LightA': lambda px, _: (px * 0.55, 0), 'LightA_white': npx1_white, 'LightA_red': npx1_red, 'Wheel1A': plain_sidewall(0.5, 0.5, 0.25, 0.372)},
        'badge': {'BadgeA_Material': (0, 0, 512, 512), 'Carbon1DetailsB': (0, 512, 1024, 512)},
        'badge_h': 1024,
    },
    'kona': {
        'src': 'resource/2024_hyundai_kona_electric.glb', 'wheelbase': 2.660,
        'colors': {'cladding': (0.62,) * 3, 'dark_metal': (0.28,) * 3}, 'grey': 'dark_metal', 'pbr': {'cladding': (0.4, 0.4)},
        'drop': ('A_Light_Mesh', 'INT_Leather', 'INT_Main', 'INT_Speaker', 'INT_Belt', 'INT_Carpet', 'INT_Cloth', 'INT_DB',
                 'Display', 'INT_Hair', 'INT_Stitch', 'Glass_Light', 'Red_Glass'),
        'drop_objects': (), 'drop_contains': ('_ANI_', 'ChargingCover_IS'),
        'atlas': {'Tex_s': (0, 0, 1024, 1024), 'INT_Tire': (1024, 0, 512, 512), 'ORM_s': (1536, 0, 256, 256)},
        'atlas_h': 1024, 'bake': {'Tex_s': kona_plates, 'INT_Tire': plain_sidewall(0.5, 0.5, 0.362, 0.47)},
    },
    'ioniq6': {
        'src': 'resource/2023_hyundai_ioiq_6.glb', 'wheelbase': 2.950,
        'colors': {'cladding': (0.047,) * 3}, 'pbr': {'cladding': (0.0, 0.5)},
        'open': (-1.80, 0.94),  # 이보다 뒤쪽 위는 스포일러와 트렁크 사이의 빈 곳이다(원점에서 y, z)
        'paint_share': 1.7,  # 원본이 촘촘해 도장도 감축된다. 다른 재질보다 덜 줄이고 이웃한 면의 법선을 합쳐 반사가 끊기지 않게 한다
        'lamp_lift': 0.015,  # 가장 먼 LOD에서 등화 칸을 이만큼 내밀어, 뭉개진 테두리에 묻히지 않게 한다
        'merge': {'chrome': 'chrome'},  # cladding이 어두운 플라스틱이라 가장 먼 LOD에서도 은색을 따로 둔다
        'atlas': {'License_Plate': (0, 0, 512, 256), 'Tires': (0, 256, 1024, 128)},
        'atlas_h': 512, 'bake': {'License_Plate': ioniq6_plates, 'Tires': ioniq6_tread},
    },
}


class Source:
    def __init__(self, car, root):
        self.car, self.C = car, SOURCES[car]
        path = root / self.C['src']
        raw = path.read_bytes()
        self.extras = json.loads(raw[20:20 + struct.unpack('<I', raw[12:16])[0]])['asset']['extras']
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(path))
        self.mats = {m.name: m for m in bpy.data.materials}
        self.swatch_y = self.C['atlas_h'] - SWATCH
        self.cache = {}
        self.scale, self.shift = 1.0, np.zeros(3)

    # ------------------------------------------------------------ 재질 읽기
    def image(self, mat, socket):
        """재질 입력에 연결된 그림의 픽셀(sRGB 값 그대로)과 채널 번호."""
        b = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        stack, channel = [(b.inputs[socket], 0)], 0
        while stack:
            sock, channel = stack.pop()
            for link in sock.links:
                f = link.from_node
                if f.type == 'TEX_IMAGE':
                    return f.image, channel
                ch = {'Red': 0, 'Green': 1, 'Blue': 2}.get(link.from_socket.name, channel)
                stack += [(i, ch) for i in f.inputs]
        return None, 0

    def pixels(self, img):
        if img.name not in self.cache:
            px = np.empty(img.size[0] * img.size[1] * 4, 'f')
            img.pixels.foreach_get(px)
            self.cache[img.name] = px.reshape(img.size[1], img.size[0], 4)
        return self.cache[img.name]

    def sample(self, mat, socket, uv):
        """삼각형 가운데의 값. 연결된 그림이 없으면 재질 값."""
        img, ch = self.image(mat, socket)
        if img is None:
            b = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            v = b.inputs[socket].default_value
            return np.tile(np.array(v[:3] if socket in ('Base Color', 'Emission Color') else [v] * 3), (len(uv), 1))
        px, c = self.pixels(img), uv.mean(1) % 1
        px = px[(c[:, 1] * px.shape[0]).astype(int) % px.shape[0], (c[:, 0] * px.shape[1]).astype(int) % px.shape[1]]
        return px[:, :3] if socket == 'Emission Color' else linear(px[:, :3]) if socket == 'Base Color' else np.repeat(px[:, ch:ch + 1], 3, 1)

    # ------------------------------------------------------------ 분류
    def flat(self, mat, uv):
        """무늬가 없는 면을 색·금속성·거칠기로 병합 재질에 나눈다."""
        rgb = self.sample(mat, 'Base Color', uv)
        metal, rough = self.sample(mat, 'Metallic', uv)[:, 0], self.sample(mat, 'Roughness', uv)[:, 0]
        top, sat = rgb.max(1), rgb.max(1) - rgb.min(1)
        cls = np.select(
            [(sat > 0.08) & (sat > 0.4 * top), (top > 0.45) & (metal > 0.5) & (rough < 0.35), top > 0.4, top > 0.16, (top > 0.035) & (metal > 0.4), rough < 0.35],
            ['decal', 'chrome', 'cladding', 'grey', 'dark_metal', 'gloss_black'], 'matte_black').astype(object)
        cls[cls == 'grey'] = self.C.get('grey', 'cladding')
        if self.car == 'ioniq5n':  # 은색 부품이 거의 없어 드로우콜을 아낀다
            cls[cls == 'cladding'] = 'chrome'
        return cls

    def place(self, uv, key, sel=slice(None), clamp=True):
        """그림 좌표를 아틀라스 칸으로 옮긴다."""
        x, y, w, h = self.C['atlas'][key]
        u = uv[sel]
        u = np.clip(u - np.floor(u.mean(1, keepdims=True)), 1.5 / w, 1 - 1.5 / w)
        uv[sel] = (u * (w, h) + (x, y)) / (ATLAS_W, self.C['atlas_h'])

    def swatch(self, uv, name, sel=slice(None)):
        i = list(SWATCHES).index(name)
        uv[sel] = ((ATLAS_W - SWATCH * (i + 0.5)) / ATLAS_W, (self.swatch_y + SWATCH / 2) / self.C['atlas_h'])

    def badge(self, uv, key):
        x, y, w, h = self.C['badge'][key]
        uv[:] = (np.clip(uv, 0, 1) * (w, h) + (x, y)) / (1024, self.C['badge_h'])

    # ------------------------------------------------------------ 형상 읽기
    def read(self, o, layer=0):
        """(위치, 법선, UV, 재질) 삼각형 배열. 게임 좌표(앞 +Y, 미터)."""
        me = o.data
        me.calc_loop_triangles()
        nt = len(me.loop_triangles)
        loops, vi = np.empty(nt * 3, 'i'), np.empty(len(me.loops), 'i')
        me.loop_triangles.foreach_get('loops', loops)
        me.loops.foreach_get('vertex_index', vi)
        co, cn = np.empty(len(me.vertices) * 3, 'f'), np.empty(len(me.loops) * 3, 'f')
        me.vertices.foreach_get('co', co)
        me.corner_normals.foreach_get('vector', cn)
        uv = np.zeros(len(me.loops) * 2, 'f')
        if me.uv_layers:
            me.uv_layers[layer].data.foreach_get('uv', uv)
        m = np.array(o.matrix_world)
        m[:2] *= -1  # 앞이 −Y인 원본을 180도 돌린다
        p = (co.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])[vi[loops]].reshape(-1, 3, 3).astype('f8') * self.scale + self.shift
        n = (cn.reshape(-1, 3) @ np.linalg.inv(m[:3, :3]))[loops].reshape(-1, 3, 3).astype('f8')
        n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-12
        uv = uv.reshape(-1, 2)[loops].reshape(-1, 3, 2).astype('f8')
        if np.linalg.det(m[:3, :3]) < 0:
            p, n, uv = p[:, ::-1], n[:, ::-1], uv[:, ::-1]
        ok = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) > 1e-10
        return p[ok].copy(), n[ok].copy(), uv[ok].copy()


def split_tiles(p, n, uv):
    """텍스처 타일 경계를 넘는 삼각형을 경계에서 자른다. 아틀라스는 반복할 수 없다."""
    for axis in (0, 1):
        while True:
            lo, hi = uv[..., axis].min(1) + 1e-3, uv[..., axis].max(1) - 1e-3
            cut = np.floor(lo) < np.floor(hi)
            if not cut.any():
                break
            out = [[], [], []]
            for i in np.nonzero(cut)[0]:
                k = np.floor(lo[i]) + 1
                poly = {True: [], False: []}
                for a in range(3):
                    b = (a + 1) % 3
                    va = np.concatenate([p[i, a], n[i, a], uv[i, a]])
                    vb = np.concatenate([p[i, b], n[i, b], uv[i, b]])
                    da, db = va[6 + axis] - k, vb[6 + axis] - k
                    if da <= 1e-9:
                        poly[False].append(va)
                    if da >= -1e-9:
                        poly[True].append(va)
                    if da * db < 0 and min(abs(da), abs(db)) > 1e-9:
                        mid = va + (vb - va) * da / (da - db)
                        poly[True].append(mid)
                        poly[False].append(mid)
                for q in poly.values():
                    for j in range(1, len(q) - 1):
                        t = np.array([q[0], q[j], q[j + 1]])
                        out[0].append(t[:, :3])
                        out[1].append(t[:, 3:6])
                        out[2].append(t[:, 6:])
            p, n, uv = (np.concatenate([a[~cut], np.array(b)]) for a, b in zip((p, n, uv), out))
    return p, n, uv


def lift_corners(p, n, uv, rear, ground):
    """아이오닉 5 N 뒤범퍼 양 끝의 낮은 장식 판을 0.36m 높이까지 잘라, 실제 차처럼 뒤에서 타이어가 보이게 한다."""
    side = np.repeat(np.sign(p[..., 0].mean(1))[:, None, None], 3, 1)
    kept, rest = [], np.concatenate([p, n, uv, side], 2)
    # 면마다 상자 밖의 조각을 남긴다. 끝까지 남는 것이 잘라 낼 상자 안이다.
    for outside in (lambda t: 0.69 - t[:, 0] * t[:, 8], lambda t: t[:, 1] - (rear - 0.38), lambda t: t[:, 2] - (ground + 0.36)):
        inside = []
        for t in rest:
            d, parts = outside(t), ([], [])
            for a in range(3):
                b = (a + 1) % 3
                parts[int(d[a] < 0)].append(t[a])
                if d[a] * d[b] < 0:
                    mid = t[a] + (t[b] - t[a]) * d[a] / (d[a] - d[b])
                    parts[0].append(mid)
                    parts[1].append(mid)
            for q, target in zip(parts, (kept, inside)):
                target += [[q[0], q[j], q[j + 1]] for j in range(1, len(q) - 1)]
        rest = np.array(inside).reshape(-1, 3, 9)
    t = np.array(kept).reshape(-1, 3, 9)
    return t[..., :3], t[..., 3:6], t[..., 6:8]


# 아이오닉 6의 재질 -> 병합 재질. 이름은 Object_N뿐이고 여러 부품이 한 메시라 재질과 위치로 나눈다. 여기 없는 재질은 실내와 램프 커버라 버린다.
IONIQ6_BODY = {
    'car_paint': 'paint', 'side_mirror': 'paint', 'side_skirt': 'cladding', 'wind_glass': 'glass',
    'E_xxx_HEMBLEM': 'chrome', 'E_xxx_HEMBLEM_1': 'chrome', 'aluminum': 'chrome',
    **dict.fromkeys(('High_Glossy', 'High_Glossy_001', '06___Default', '13___Default', 'side1blinn7SG1', 'side1initialShadingGroup1'), 'gloss_black'),
}
IONIQ6_WHEEL = {
    'Tires': 'tire', 'matal': 'chrome', 'aluminum': 'chrome', 'wheel_logo': 'chrome', 'ionic6_reto_exterior04blinn1': 'dark_metal',
    **dict.fromkeys(('High_Glossy_002', 'plastic', 'High_Glossy_001', 'Material__102', 'Material__104', 'E_NGBoxox_Default_Plastic_BlackGlo_7'), 'gloss_black'),
    **dict.fromkeys(('Material__99', 'Material__103', 'E_XoXoX_RimFace_Metal_Trimcolor_10', 'E_XoXoX_RimFace_Metal_Trimcolor_6'), 'chrome'),
}
IONIQ6_LAMP = {  # 재질 -> (앞의 무늬, 뒤의 무늬)
    'led_light': ('white_lit', 'satin'), 'ionic6_reto_exterior04blinn12': ('white_lit', None), 'ionic6_reto_exterior04blinn1': ('projector', None),
    'brake_light': (None, 'red_lit'), 'brake_light_02': (None, 'red_lit'), 'wind_spoiler_light': (None, 'red_lit'),
}


def load_ioniq6(S, Soup, components):
    objs = {}
    for o in sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: o.name):
        objs.setdefault(o.data.materials[0].name.removeprefix('M_2023_Hyundai_Ioniq_6_'), []).append(o)

    def read(m):
        return [np.concatenate(a) for a in zip(*map(S.read, objs[m]))]
    p = read('Tires')[0]
    lo, hi = p.min((0, 1)), p.max((0, 1))
    S.scale = S.C['wheelbase'] / ((hi - lo)[1] - (hi - lo)[2])  # 타이어 넷의 앞뒤 길이에서 지름을 뺀 것이 축거
    S.shift = -(lo + hi) / 2 * (1, 1, 0) * S.scale
    print('SCALE', round(float(S.scale), 7))
    radius, half_base = (hi - lo)[2] / 2 * S.scale, S.C['wheelbase'] / 2

    body, wheels, calipers = [], {}, {}
    for m in objs:
        p, n, uv = read(m)
        if m != 'Philippine_License_Plate_Recovered':
            uv[:] = 0  # 그림이 없는 재질의 UV는 면마다 달라서, 그대로 두면 꼭짓점을 공유하지 못해 파일만 커진다
        ctr = p.mean(1)
        reach = np.hypot(np.abs(ctr[:, 1]) - half_base, ctr[:, 2] - radius)
        wheel = (reach < radius * 1.01) & (np.abs(ctr[:, 0]) > 0.6) if m in IONIQ6_WHEEL else np.zeros(len(p), bool)
        front = ctr[:, 1] > 0

        def soup(sel, cls):
            i = np.nonzero(sel)[0]
            return Soup(p[i], n[i], uv[i], np.full(len(i), cls, object))
        for c in np.unique((front * 2 + (ctr[:, 0] > 0))[wheel]):
            w = soup(wheel & (front == (c >= 2)) & ((ctr[:, 0] > 0) == c % 2), IONIQ6_WHEEL[m])
            if m == 'Tires':
                y, z = w.p[..., 1] - half_base * (1 if c >= 2 else -1), w.p[..., 2] - radius
                a = np.arctan2(z, y) / (2 * np.pi)
                a -= np.round(a - a[:, :1])  # 각이 한 바퀴 넘어가는 면은 이어 붙인 뒤 경계에서 자른다
                x = np.abs(w.p[..., 0])
                w.uv = np.stack([a, np.arctan2(np.hypot(y, z) - 0.78 * radius, (x.min() + x.max()) / 2 - x) / -np.pi + 1], 2)
                w = Soup(*split_tiles(w.p, w.n, w.uv), None)
                w.cls = np.full(len(w), 'tire', object)
                w.uv[..., 1] = np.clip(w.uv[..., 1], 0.01, 0.99)
                S.place(w.uv, 'Tires')
            elif m == 'ionic6_reto_exterior04blinn1':  # 디스크와 캘리퍼가 한 재질이다. 중심이 축에 있으면 디스크
                comp = components(w)
                off = np.zeros(len(w), bool)
                for k in range(comp.max() + 1):
                    v = w.p[comp == k][..., 1]
                    off[comp == k] = abs(abs(v.min() + v.max()) / 2 - half_base) > 0.03
                calipers[c] = w.take(np.nonzero(off)[0])
                w = w.take(np.nonzero(~off)[0])
                w.cls[:] = 'chrome'  # 바퀴마다 재질이 하나 늘면 드로우콜이 네 개 는다
            wheels.setdefault(c, []).append(w)
        rest = ~wheel
        if m == 'Philippine_License_Plate_Recovered':
            S.place(uv, 'License_Plate')
            body.append(soup(rest, 'decal'))
        elif m in IONIQ6_LAMP:
            rest &= np.abs(ctr[:, 1]) > 1.6  # 실내의 같은 재질은 뺀다
            for sel, name, cls in zip((rest & front, rest & ~front), IONIQ6_LAMP[m], ('headlight', 'taillight')):
                if name:
                    S.swatch(uv, name, sel)
                    body.append(soup(sel, 'decal' if name == 'satin' else cls))
        elif m == 'Material__74':  # 범퍼의 은색 세로 장식
            S.swatch(uv, 'satin')
            body.append(soup(rest, 'decal'))
        elif m in IONIQ6_BODY:
            body.append(soup(rest, IONIQ6_BODY[m]))
    body += [calipers.pop(c) for c in list(calipers) if c < 2]  # 뒤 캘리퍼는 차체에 붙인다
    wheels = [Soup.join(wheels[c]) for c in sorted(wheels)]
    tires, rims = ([w.take(np.nonzero((w.cls == 'tire') == t)[0]) for w in wheels] for t in (True, False))
    return S, Soup.join(body), tires, rims, list(calipers.values())


def load(car, root, Soup, components):
    """차체·바퀴(귀퉁이별)·앞 캘리퍼 묶음과 아틀라스를 만든다."""
    S = Source(car, root)
    if car == 'ioniq6':
        return load_ioniq6(S, Soup, components)
    C = S.C
    objs = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0]]
    objs = sorted((o for o in objs if not o.name.startswith(tuple(C['drop_objects']) or '\0')
                   and not any(k in o.name for k in C.get('drop_contains', ()))), key=lambda o: o.name)

    # 바퀴 위치에서 배율을 정한다. 귀퉁이는 (앞?, 오른쪽?)
    is_wheel = {
        'creta': lambda o, m: o.name.startswith(('21_', '22_', '23_', '24_', '25_')),
        'elantran': lambda o, m: 'Wheel2A' in m,
        'ioniq5n': lambda o, m: 'Wheel1A' in m or o.name.startswith(('polySurface322', 'polySurface323', 'polySurface324', 'polySurface325')),
        'kona': lambda o, m: '_WT17' in o.name,
    }[car]
    is_caliper = {
        'elantran': lambda m: 'Callipers' in m,
        'ioniq5n': lambda m: 'Calliper' in m or 'Caliper' in m,
    }.get(car, lambda m: False)
    tire_mat = {'creta': 'tire', 'elantran': 'Wheel2A', 'ioniq5n': 'Wheel1A', 'kona': 'INT_Tire'}[car]
    ys = np.concatenate([S.read(o)[0][..., 1].ravel() for o in objs if tire_mat in o.data.materials[0].name])
    front, rear = ys[ys > 0], ys[ys < 0]
    S.scale = C['wheelbase'] / ((front.min() + front.max()) / 2 - (rear.min() + rear.max()) / 2)
    print('SCALE', round(float(S.scale), 5))
    tail = (rear.min() + rear.max()) / 2 * S.scale  # 뒤축의 위치
    ground = min(S.read(o)[0][..., 2].min() for o in objs if tire_mat in o.data.materials[0].name)

    red = None  # 아반떼 N의 붉은 램프 커버
    if car == 'elantran':
        rp = np.concatenate([S.read(o)[0] for o in objs if o.data.materials[0].name == 'red_glass'])
        red = BVHTree.FromPolygons(rp.reshape(-1, 3).tolist(), np.arange(len(rp) * 3).reshape(-1, 3).tolist())

    body, wheels, calipers = [], {}, {}
    for o in objs:
        mat = o.data.materials[0]
        m = mat.name
        if any(k in m for k in C['drop']):
            continue
        p, n, uv = S.read(o)
        if o.name.startswith('49_trunk_metal') and car == 'creta':  # 뒷면의 '北京现代'와 'ix25' 글자를 빼고 가운데 현대 로고만 남긴다
            logo = np.abs(p[..., 0]).max(1) < 0.2
            p, n, uv = p[logo], n[logo], uv[logo]
        if not len(p):
            continue
        cls = np.full(len(p), 'matte_black', object)
        tiled = 'LightA' in m
        if tiled:
            glow = np.zeros(len(p), int)
            if car == 'ioniq5n':  # 발광 그림은 두 번째 UV를 쓴다. 켜진 색을 읽어 흰색·붉은색으로 나눈다
                e = S.sample(mat, 'Emission Color', S.read(o, 1)[2])
                e = linear(e)
                glow = np.where(e[:, 0] > 2.5 * e[:, 1] + 0.05, 2, e.max(1) > 0.08)
            parts = [(g, *split_tiles(p[glow == g], n[glow == g], uv[glow == g])) for g in np.unique(glow)]
            glow = np.concatenate([np.full(len(q[1]), q[0]) for q in parts])
            p, n, uv = (np.concatenate([q[i] for q in parts]) for i in (1, 2, 3))
            cls = np.full(len(p), 'decal', object)
        ctr = p.mean(1)

        def soup(sel=slice(None)):
            return Soup(p[sel], n[sel], uv[sel], cls[sel])

        if car == 'ioniq5n' and not is_wheel(o, m) and not is_caliper(m) and not tiled and (ctr[:, 1] < tail).any():
            p, n, uv = lift_corners(p, n, uv, tail, ground)
            if not len(p):
                continue
            cls, ctr = np.full(len(p), 'matte_black', object), p.mean(1)

        # ------------------------------------------------ 바퀴와 캘리퍼
        if is_wheel(o, m):
            corner = (ctr[:, 1] > 0) * 2 + (ctr[:, 0] > 0)
            if 'Carbon1' in m:
                cls[:] = 'carbon'
            elif car == 'kona' and tire_mat not in m:
                cls = S.flat(mat, uv)
                S.place(uv, 'ORM_s')
            elif m in ('chrome', 'black_metal'):
                cls[:] = 'chrome' if m == 'chrome' else 'gloss_black'
            else:
                cls[:] = 'tire'
                S.place(uv, 'breaks' if m == 'breaks' else tire_mat)
            for c in np.unique(corner):
                sel = np.nonzero(corner == c)[0]
                w = soup(sel)
                q = w.p.reshape(-1, 3)
                hub = (q.min(0) + q.max(0)) / 2
                comp = components(w)
                if m == 'breaks':  # 디스크와 캘리퍼가 한 메시다. 중심이 축에 있으면 디스크
                    hub = np.array([0, C['wheelbase'] / 2 * (1 if c >= 2 else -1), 0])
                    off = np.zeros(len(w), bool)
                    for k in range(comp.max() + 1):
                        v = w.p[comp == k].reshape(-1, 3)
                        off[comp == k] = abs((v[:, 1].min() + v[:, 1].max()) / 2 - S.axle_y[c >= 2]) > 0.03
                    calipers.setdefault(c, []).append(w.take(np.nonzero(off)[0]))
                    w = w.take(np.nonzero(~off)[0])
                elif car in ('elantran', 'ioniq5n') and tire_mat in m:  # 타이어·휠·디스크가 한 메시다
                    r = np.hypot(w.p[..., 1] - hub[1], w.p[..., 2] - hub[2]).max(1)
                    far = np.zeros(comp.max() + 1)
                    np.maximum.at(far, comp, r)
                    w.cls[far[comp] < 0.93 * r.max()] = 'rim'
                elif m == 'tire':
                    S.axle_y = getattr(S, 'axle_y', {})
                    S.axle_y[c >= 2] = hub[1]
                wheels.setdefault(c, []).append(w)
            continue
        if is_caliper(m):
            if m == 'Caliper_Color':
                cls[:] = 'decal'
                S.swatch(uv, 'caliper_blue')
            elif 'Callipe_2724' in m:  # 드로우콜을 줄이려고 배지까지 데칼 하나로 합친다
                cls[:] = 'decal'
                S.place(uv, 'CallipersCallipe_2724')
            elif car == 'ioniq5n':
                cls[:] = 'decal'
                S.swatch(uv, 'black')
            elif 'CalliperBadge' in m:
                cls[:] = 'badge'
                S.badge(uv, 'CalliperBadge')
            else:
                cls = S.flat(mat, uv)
            calipers.setdefault((ctr[:, 1].mean() > 0) * 2 + (ctr[:, 0].mean() > 0), []).append(soup())
            continue

        # ------------------------------------------------ 차체
        badge = next((k for k in C.get('badge', ()) if k in m), None)
        front_half = ctr[:, 1] > 0
        lamp = np.where(front_half, 'headlight', 'taillight').astype(object)
        if m in ('glass', 'Windows') or 'Window_Material' in m:
            cls[:] = 'glass'
            comp = components(soup())
            top = np.full(comp.max() + 1, -1.0)
            np.maximum.at(top, comp, p[..., 2].max(1))
            keep = np.nonzero(top[comp] > 1.0)[0]  # 앞뒤 램프 커버가 차창과 한 메시다
            if len(keep):
                body.append(soup(keep))
            continue
        if badge:
            cls[:] = 'badge'
            S.badge(uv, badge)
        elif m in ('carpaint', 'CP_CarPaint', 'Col_Met') or 'ElantraNRewardRecycled_2022Paint' in m:
            cls[:] = 'paint'
        elif 'Carbon1' in m:
            cls[:] = 'carbon'
        elif m == 'mirror':
            cls[:] = 'chrome'
        elif 'TexturedA' in m:
            cls[:] = 'decal'
            S.swatch(uv, 'red')
        elif m == 'red_glass':  # NPX1 날개 밑 보조 제동등
            cls = lamp
            S.swatch(uv, 'red_lit')
        elif m == 'lights':
            u, v = uv.mean(1)[:, 0], 1 - uv.mean(1)[:, 1]
            rgb = S.sample(mat, 'Base Color', uv)
            grey = rgb[:, 0] < 1.8 * rgb[:, 1] + 0.01
            plain = ((u < 0.6) & (v < 0.41)) | (grey & (u < 0.57) & (v > 0.41) & (v < 0.77)) | (grey & (u > 0.34) & (v > 0.77))
            cls = np.where(plain, 'decal', lamp)
            S.place(uv, 'lights')
        elif 'LightA' in m:
            if car == 'ioniq5n':
                cls = lamp
                for g, key in enumerate(('LightA', 'LightA_white', 'LightA_red')):
                    S.place(uv, key, np.nonzero(glow == g)[0])
            else:
                g = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
                g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-20
                out = np.array([Vector((np.sign(x) * 0.35, -1, 0.1)).normalized() for x in ctr[:, 0]])
                hit = np.array([not f and any(red.ray_cast(Vector(c + d * 1e-3), Vector(d), 0.15)[0] is not None for d in (a, b))
                                for f, c, a, b in zip(front_half, ctr, out, g)])
                S.place(uv, 'LightA_front', np.nonzero(front_half)[0])
                S.place(uv, 'LightA_red', np.nonzero(hit)[0])
                S.place(uv, 'LightA', np.nonzero(~front_half & ~hit)[0])
                cls = np.where(front_half | (hit & (ctr[:, 2] > 0.7)), lamp, 'decal')  # 범퍼 반사판은 켜지지 않는다
        elif any(k in m for k in ('ManufacturerPlate', '2024Paint', 'Tex_s')):
            cls[:] = 'decal'
            S.place(uv, next(k for k in C['atlas'] if k in m))
        elif m.startswith('Lamp_') and m != 'Lamp_DarkGray_s':
            cls = lamp
            name = {'Lamp_Brake_s': 'red_dim', 'Lamp_DRL_s': 'white_lit', 'Lamp_ProjGlass_s': 'projector',
                    'Lamp_SatinGlass_s': 'satin', 'Lamp_SatinGlass_RED_s': 'red_lit'}[m]
            S.swatch(uv, name)
        elif 'Grille' in m:
            cls[:] = 'dark_metal' if any(k in m for k in ('Grille2A', 'NoAlpha4', 'NoAlpha8')) else 'matte_black'
        else:
            cls = S.flat(mat, uv)
            key = next((k for k in ('Coloured', 'ORM_s') if k in m), None)
            if key:
                S.place(uv, key)
        body.append(soup())

    for c, parts in list(calipers.items()):
        if c < 2:  # 뒤 캘리퍼는 차체에 붙인다
            body += calipers.pop(c)
    tires, rims = [], []
    for c in sorted(wheels):
        w = Soup.join(wheels[c])
        tires.append(w.take(np.nonzero(w.cls == 'tire')[0]))
        rims.append(w.take(np.nonzero(w.cls != 'tire')[0]))
    calipers = [Soup.join(v) for v in calipers.values()]
    return S, Soup.join(body), tires, rims, calipers


def build_atlas(S):
    """(색, 발광, 배지, 카본 색, 카본 법선). 없는 것은 None."""
    C = S.C
    H = C['atlas_h']
    color, glow = np.full((H, ATLAS_W, 4), 0.05, 'f'), np.zeros((H, ATLAS_W, 4), 'f')
    color[..., 3] = glow[..., 3] = 1

    def fetch(key, w, h, socket='Base Color'):
        mat = next(m for k, m in S.mats.items() if key.split('_front')[0].split('_red')[0].split('_white')[0] in k)
        img, _ = S.image(mat, socket)
        if img is None:
            return np.zeros((h, w, 4), 'f')
        img = img.copy()
        img.scale(w, h)
        px = np.empty(w * h * 4, 'f')
        img.pixels.foreach_get(px)
        return px.reshape(h, w, 4)
    for key, (x, y, w, h) in C['atlas'].items():
        px = fetch(key, w, h)
        px = px[..., :3] if key != 'CallipersCallipe_2724' else px[..., :3] * px[..., 3:] + srgb(np.array(SWATCHES['caliper_blue'][0])) * (1 - px[..., 3:])
        if key in C['bake']:
            px, glow[y:y + h, x:x + w, :3] = C['bake'][key](px, fetch(key, w, h, 'Emission Color')[..., :3])
        color[y:y + h, x:x + w, :3] = px
    for i, (rgb, e) in enumerate(SWATCHES.values()):
        x = ATLAS_W - SWATCH * (i + 1)
        color[S.swatch_y:, x:x + SWATCH, :3] = srgb(np.array(rgb))
        glow[S.swatch_y:, x:x + SWATCH, :3] = srgb(np.array(e))
    badge = None
    if 'badge' in C:
        badge = np.zeros((C['badge_h'], 1024, 4), 'f')
        for key, (x, y, w, h) in C['badge'].items():
            badge[y:y + h, x:x + w] = fetch(key, w, h)
    carbon = None
    if any('Carbon1_Material' in k for k in S.mats):
        carbon = fetch('Carbon1_Material', 128, 128), fetch('Carbon1_Material', 128, 128, 'Normal')
    return color, glow, badge, carbon


def precise_positions():
    """Blender는 좌표를 12비트로 줄여 차 끝에서 1mm씩 어긋난다. 얇은 글자가 묻히지 않도록 위치만 15비트로 올린다."""
    from io_scene_gltf2.io.exp import meshopt
    encode = meshopt.MeshoptEncoder.encode_attribute

    def precise(name, *rest):
        meshopt.EXP_FILTER_BITS = 15 if name == 'POSITION' else 12
        return encode(name, *rest)
    meshopt.MeshoptEncoder.encode_attribute = staticmethod(precise)


def write_extras(path, extras):
    """원본의 출처 정보(asset.extras)를 변환한 GLB에 남기고, 배지 재질을 알파 컷으로 바꾼다."""
    raw = path.read_bytes()
    n = struct.unpack('<I', raw[12:16])[0]
    gltf = json.loads(raw[20:20 + n])
    gltf['asset']['extras'] = extras
    for m in gltf['materials']:
        if m['name'] == 'badge':
            m['alphaMode'], m['alphaCutoff'] = 'MASK', 0.5
        if m['name'] == 'tire':  # 원본 타이어는 금속성이라 더 어둡게 보인다
            m['pbrMetallicRoughness']['baseColorFactor'] = [0.45, 0.45, 0.45, 1]
    head = json.dumps(gltf, separators=(',', ':'), ensure_ascii=False).encode()
    head += b' ' * (-len(head) % 4)
    rest = raw[20 + n:]
    path.write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(head) + len(rest)) + struct.pack('<I4s', len(head), b'JSON') + head + rest)
