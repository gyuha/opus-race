"""이름 있는 건물의 덩어리. OSM의 평면을 그대로 세우면 실물과 다른 건물을 외벽이 다른 여러 덩어리로 나눈다. 모양은 사진을 보고 어림했다.

건물마다 함수 하나가 (평면, 높이, 부분의 평면)을 받아 {외벽: [(평면, 바닥, 꼭대기), …]}를 돌려준다. 높이는 건물 바닥에서 잰 m이고,
외벽은 src/world/seoulFacade.ts의 LOOKS에 있는 이름이다. ''는 그 건물의 원래 외벽(NAMED)이다.
"""
import math

import numpy as np
import shapely
from shapely import LineString, Point, Polygon, box

from city import triangulate


G1 = 1                                                       # OSM에 없는 G1 서울에 붙인 번호
G1_SITE = box(684, -190, 762, -118)


def slabs(shape, out, thick, heights, within=None):
    """벽에서 out만큼 나온 얇은 판을 높이마다 하나씩. within을 주면 그 안에서만 나온다."""
    ring = shape.buffer(out, join_style='mitre').difference(shape.buffer(-.4, join_style='mitre'))
    return [(ring if within is None else ring.intersection(within), h, h + thick) for h in heights]


def skin(shape, within, thick=.35):
    """벽에 덧댄 껍질: within 안에 있는 벽만 thick만큼 두꺼워진다."""
    return shape.buffer(thick, join_style='mitre').difference(shape.buffer(-.2, join_style='mitre')).intersection(within)


def corners(shape, wide, thick=.3):
    """튀어나온 모서리마다 양쪽으로 wide만큼 덮는 껍질."""
    ring = np.array(shapely.geometry.polygon.orient(shape, 1).exterior.coords)[:-1]
    a, b = ring - np.roll(ring, 1, 0), np.roll(ring, -1, 0) - ring
    turn = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
    out = turn > .3 * np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1)
    return skin(shape, shapely.union_all([Point(p).buffer(wide) for p in ring[out]]), thick)


def pilasters(a, b, pitch, wide, deep):
    """a에서 b로 가는 벽을 따라 pitch마다 선 기둥의 평면. 벽의 양쪽으로 deep의 반씩 나온다."""
    a, b = np.array(a, float), np.array(b, float)
    length = np.linalg.norm(b - a)
    u = (b - a) / length
    n, count = np.array([-u[1], u[0]]), max(2, round(length / pitch) + 1)
    at = lambda t: a + u * t
    return shapely.multipolygons([Polygon([at(t) + u * wide / 2 * i + n * deep / 2 * j for i, j in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
                                  for t in np.linspace(wide / 2, length - wide / 2, count)])


def council(shape, high, parts):
    """서울특별시의회: OSM에 부분마다 높이가 있다. 3층 본관과 동남쪽 모서리의 시계탑. 탑의 네 면에 가는 창 띠가 두 줄 있다."""
    at = lambda *numbers: [(parts[n][0], *parts[n][1:]) for n in numbers]
    base = {n: (parts[n][0], 0, parts[n][2]) for n in (1569328897, 1569328899, 1569328900, 1569328901, 1569328907)}
    tower = parts[1275728633][0]
    x0, z0, x1, z1 = tower.bounds
    mid = ((x0 + x1) / 2, (z0 + z1) / 2)
    strips = [box(mid[0] + s * .95 - .45, z0 - .2, mid[0] + s * .95 + .45, z1 + .2) for s in (-1, 1)] + [box(x0 - .2, mid[1] + s * .95 - .45, x1 + .2, mid[1] + s * .95 + .45) for s in (-1, 1)]
    ribs = [box(mid[0] + s * 1.75 - .25, z0 - .4, mid[0] + s * 1.75 + .25, z1 + .4) for s in (-1, 0, 1)] + [box(x0 - .4, mid[1] + s * 1.75 - .25, x1 + .4, mid[1] + s * 1.75 + .25) for s in (-1, 0, 1)]
    hall = base[1569328907][0].union(base[1569328899][0])
    east = lambda z, z2: skin(hall, box(-22, z, -10, z2), .55)
    return {'': [*base.values()],
            'cream': [(tower, 0, 43.6), *((r, 2, 43.1) for r in ribs), *at(1569328903, 1569328904, 1569328902, 1569328915, 1569328916),
                      (parts[1569328897][0].buffer(.5), 13.2, 13.7), (parts[1569328897][0].buffer(.6), 17.3, 17.8), (skin(hall, box(-60, 215, -10, 272), .5), 19.3, 20.3),
                      (parts[1569328898][0], 0, 16.5), (parts[1569328913][0], 16.5, 17), (parts[1569328908][0], 0, 1.75), *((east(z, z + .8), 2, 17.5) for z in np.arange(250.6, 269, 2.3))],
            'slit': [(s, 2, 42.6) for s in strips], 'black': [(parts[1569328906][0], 1.75, 4.5), (parts[1569328912][0], 4.5, 6)],
            'umber': [(box(x1 - .2, mid[1] - 2.4, x1 + 2.2, mid[1] + 2.4), 4.6, 5.1)],   # 정문 위의 검은 캐노피
            'plinth': [(skin(hall, box(-60, 215, -10, 274), .3), 0, 2), (skin(tower, tower.buffer(3), .3), 0, 2)]}


def media(shape, high, parts):
    """동아미디어센터: 서쪽 끝의 유리 원통 탑, 층마다 두른 루버, 탑 꼭대기의 원판. 몸체의 남쪽 벽에도 층마다 차양이 나온다."""
    c = Point(63.0, 35.8)
    drum, body = c.buffer(8.9, quad_segs=6), shape.difference(box(50, 20, 66.5, 50)).simplify(.4)
    floors = np.arange(18.5, 97, 4.05)
    south = box(66, 38, 120, 60)
    return {'': [(body, 0, 94)], 'drum': [(drum, 0, 100)], 'white': [(skin(body, box(66, 20, 120, 60), .3), 90, 94.6)],
            'metal': [*((c.buffer(10.3, quad_segs=6).difference(c.buffer(8.4, quad_segs=6)), h, h + .4) for h in floors), *((c.buffer(9.7, quad_segs=6).difference(c.buffer(8.4, quad_segs=6)), h + 1.15, h + 1.35) for h in floors),
                      *slabs(body, .9, .35, floors[:-2], south), (c.buffer(8.1, quad_segs=6), 100, 101.6), (c.buffer(10.6, quad_segs=6), 101.6, 102.7)]}


def gallery(shape, high, parts):
    """일민미술관: 모서리가 둥근 돌벽의 5층, 남쪽에 붙은 유리 증축."""
    stone, glass = shape.intersection(box(40, -20, 61, 9.5)), shape.intersection(box(40, 9.5, 61, 30))
    stone = stone.buffer(-2.2).buffer(2.2, quad_segs=4)
    return {'': [(stone, 0, high)], 'ilminStone': [(stone.buffer(1.05, quad_segs=4), high - .8, high), (stone.buffer(.5, quad_segs=4), high - 1.3, high - .8), (stone.buffer(.25, quad_segs=4), 4.3, 4.7)],
            'pale': [(glass.buffer(-.1), 0, high - 2.6)], 'metal': slabs(glass, .35, .3, (4.6, 8.4, 12.2, 16, high - 2.6)),
            'graphite': [(box(41.5, -14, 42.3, 6), high + 1.2, high + 7), *((box(41.5, z, 43.5, z + .4), high, high + 7) for z in (-14, -7.4, -.8, 5.6))]}   # 옥상의 전광판 틀


def post(shape, high, parts):
    """광화문우체국 건물: 흰 벽과 푸른 유리의 가로 띠, 종로 쪽 벽의 세로 기둥, 꼭대기의 짙은 띠를 두른 흰 틀."""
    x0, z0, x1, z1 = shape.bounds
    return {'': [(shape, 0, high - 6)], 'dark': [(shape.buffer(-.5, join_style='mitre'), high - 6, high - .9)],
            'white': [(shape.buffer(.25, join_style='mitre'), high - .9, high), (pilasters((x0, z0 + 1), (x0, z1), 4.8, .7, .7), high - 6, high - .9),
                      (skin(shape, box(x0 - 2, z0 - 2, x0 + 3, z0 + 3), .3), 0, high)],
            'cement': [(pilasters((x0 + 3.5, z0), (x1, z0), 3.8, .7, 1.0), 5.5, high - 1)]}


def kyobo(shape, high, parts):
    """교보: 길 쪽 벽은 갈색 타일과 창의 가로 띠, 남쪽과 북쪽의 끝은 갈색 틀에 낀 유리 두 폭과 가운데의 초록 루버."""
    x0, z0, x1, z1 = shape.bounds
    out = {'': [(shape, 0, high)], 'kyoboGlass': [], 'greenLouver': [], 'umber': [(pilasters((x0, z0 + 1), (x0, z1 - 1), 5.6, 1.2, 1.5), 0, 7.6), (pilasters((x0, z1), (x1, z1), 5.6, 1.2, 1.5), 0, 7.6)]}   # 저층의 열주
    for z, s in ((-77.7, 1), (-170.5, -1)):
        strip = lambda x0, x1, d: box(x0, min(z - s, z + s * d), x1, max(z - s, z + s * d))
        out['kyoboGlass'] += [(strip(65, 77.4, .4), 6, high - 3), (strip(83.6, 96, .4), 6, high - 3)]
        out['greenLouver'] += [(strip(78.4, 82.6, .3), 6, high - 3)]
        out['umber'] += [(strip(x, x + 1.1, 1.1), 0, high - .4) for x in (63.6, 77.3, 82.6, 96.1)] + [(strip(63.6, 97.2, 1.1), high - 3, high)]
    return out


def tower_west(shape, high, parts):
    """KT 웨스트(2024년에 바뀐 외벽): 긴 벽은 흰 세로 핀, 남쪽과 북쪽의 끝은 짙은 유리와 층마다의 회색 띠."""
    ends = box(63, -306, 92.5, -299.5).union(box(64.2, -212, 93, -205))
    rows = np.arange(9.5, high - 3, 3.9)
    return {'': [(shape, 0, high)], 'smoke': [(skin(shape, ends, .3), 5, high - 1.5)], 'metal': [*slabs(shape, .55, .7, rows, ends), (skin(shape, shape.buffer(3), .5), high - 1.4, high)]}


def embassy(shape, high, parts):
    """미국대사관: 회백색 판이 층마다 나오고, 북쪽 3분의 1에 무늬 벽돌의 계단실, 옥상에 흰 기계실."""
    rows = np.arange(4.0, high - 1.5, 2.85)
    stairs = box(60, -385, 66, -379.5)
    return {'': [(shape, 0, high - .4)], 'cement': [*slabs(shape, 1.35, .3, rows), (shape.buffer(1.4, join_style='mitre'), high - .5, high)], 'lattice': [(skin(shape, stairs, .75), 4.2, high - .5)],
            'metal': [(box(57.5, -376, 65, -352), 4.0, 4.5), *((box(57.8, z, 58.2, z + .4), 0, 4.0) for z in (-375.8, -368, -360.2, -352.4)), *((box(57.5, z, 65, z + .3), 4.5, 5.1) for z in np.arange(-376, -352, 2.3))],   # 정문 앞의 흰 캐노피
            'white': [(box(57, -401, 57.4, -342), 0, 3), (box(67, -392, 80, -374), high, high + 4.2), (box(69, -389, 77, -380), high + 4.2, high + 6)]}


def museum(shape, high, parts):
    """대한민국역사박물관: 층마다 나온 흰 판 사이의 뿌연 유리, 길 쪽의 큰 검은 화면, 물러난 꼭대기 층."""
    top = high - 5
    upper = shape.intersection(box(61.5, -466, 110, -410))
    rows = np.arange(9.4, top - 1, 4.4)
    front = box(56, -479, 60.5, -449)
    c = np.array(upper.simplify(.5).exterior.coords)
    pins = shapely.union_all([pilasters(a, b, 1.3, .22, .9) for a, b in zip(c, c[1:]) if np.linalg.norm(b - a) > 6])   # 최상층의 세로 핀
    return {'': [(shape, 0, top), (upper, top, high - .5)], 'white': [(pins, top + .5, high - .5), *slabs(shape, .9, .4, rows), (shape.buffer(1.0, join_style='mitre'), top, top + .5), (upper.buffer(.9, join_style='mitre'), high - .5, high)],
            'cement': [(skin(shape, shape.buffer(3), .3), 0, 5)], 'black': [(front.difference(shape), 9.2, 20.6)]}


def tower_east(shape, high, parts):
    """KT 이스트: 유리 덩어리 위에 넓은 처마판."""
    return {'': [(shape, 0, high - 1)], 'metal': [(shape.buffer(1.4, join_style='mitre'), high - 1, high), *slabs(shape, .3, .3, np.arange(13, high - 6, 8.2))]}


def complex_main(shape, high, parts):
    """정부서울청사 본관: 땅에서 옥상 위까지 솟는 굵은 회갈색 기둥 사이의 짙은 창 홈. 긴 몸통의 양 끝 한 칸은 조금 낮고, 아래에 처마를 두른 열주가 있다."""
    c = np.array(shapely.geometry.polygon.orient(shape, 1).exterior.coords)
    posts = shapely.union_all([pilasters(a, b, 6.4, 2.1, 2.2) for a, b in zip(c, c[1:]) if np.linalg.norm(b - a) > 8])
    a, b, d = np.array(shape.minimum_rotated_rectangle.exterior.coords)[:3]
    if math.dist(a, b) < math.dist(b, d):
        a, b = b, d
    u, mid = (b - a) / math.dist(a, b), np.array(shape.centroid.coords[0])
    half = math.dist(a, b) / 2 - 8.5
    middle = LineString([mid - u * half, mid + u * half]).buffer(60, cap_style='flat').difference(box(-230, -508.6, -140, -480))   # 남쪽은 물러선 끝 덩어리가 한 단 낮다
    return {'black': [(shape.buffer(-1.6, join_style='mitre'), 0, 7.4)], '': [(shape, 7.4, high - 4.5), (shape.intersection(middle), high - 4.5, high)], 'taupe': [(posts, 0, high - 3.4), (posts.intersection(middle), high - 3.4, high + 1.2)], 'cement': [(shape.buffer(2.4, join_style='mitre'), 7.4, 8.1)]}


def annex(shape, high, parts):
    """정부서울청사 별관(외교부): 흰 돌벽의 격자 창. 모서리는 물러난 푸른 유리, 꼭대기는 두 층 높이의 창 줄에 가운데가 뚫려 있고 얇은 판을 이었다."""
    x0, z0, x1, z1 = shape.bounds
    mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    edge = shapely.union_all([box(x - 2.6, z - 2.6, x + 2.6, z + 2.6) for x in (x0, x1) for z in (z0, z1)])
    gap = shapely.union_all([box(x0 - 1, mz - 6.5, x0 + 2.5, mz + 6.5), box(x1 - 2.5, mz - 6.5, x1 + 1, mz + 6.5), box(mx - 6.5, z0 - 1, mx + 6.5, z0 + 2.5), box(mx - 6.5, z1 - 2.5, mx + 6.5, z1 + 1)])
    stone = shape.difference(edge)
    return {'': [(stone, 0, high - 9)], 'annexTop': [(shape.difference(gap), high - 9, high - 1)], 'smoke': [(shape.buffer(-1.2, join_style='mitre'), 0, high - 1.2)],
            'cement': [(shape.buffer(1.3, join_style='mitre'), high - 1, high)]}


def plaza_office(shape, high, parts):
    """광화문빌딩: 베이지 돌의 가로 띠. 세종대로와 새문안로 쪽 벽의 가운데는 유리다."""
    glass = box(-60, 11, -55, 51).union(box(-85, 0, -65, 6.5))
    return {'': [(shape, 0, high)], 'teal': [(skin(shape, glass, .2), 9, high - 8)], 'greenGlass': [(skin(shape, shape.buffer(3), .25), 0, 9)], 'travertineTop': [(skin(shape, shape.buffer(3), .3), high - 7, high)]}


def hyundai(shape, high, parts):
    """현대해상: 짙은 회색 돌 격자에 깊이 들어간 작은 창, 꼭대기 한 층은 기둥만 남은 뚫린 골조."""
    c = np.array(shape.exterior.coords)
    posts = shapely.union_all([pilasters(a, b, 3.3, 1.0, 1.4) for a, b in zip(c, c[1:]) if math.dist(a, b) > 8]).intersection(shape)
    return {'': [(shape, 0, high - 3.4)], 'graphite': [(posts, high - 3.4, high - .7), (shape.difference(shape.buffer(-1.4, join_style='mitre')), high - .7, high), (shape.buffer(-5, join_style='mitre'), high - 3.4, high - .8)]}


def koreana(shape, high, parts):
    """코리아나호텔: 길고 좁은 흰 탑. 좁은 벽은 흰 판에 청회색 세로 띠 하나, 긴 벽은 밝은 회색 유리판이고 위쪽에 가로로 뚫린 검은 틈. 지붕선은 북쪽으로 조금씩 낮아진다."""
    shape = shape.buffer(-2.4, join_style='mitre').buffer(2.4, join_style='bevel')   # 모 깎은 모서리
    x0, z0, x1, z1 = shape.bounds
    long = box(x0 - 3, z0 + 2.4, x1 + 3, z1 - 2.4)
    steps = [(shape.intersection(box(x0, z0 + 34 * (k / 8) ** 1.6, x1, z1)), high - 8 + k, high - 7 + k) for k in range(8)]   # 북쪽으로 휘어 내려가는 지붕선
    return {'': [(shape, 0, high - 8), *steps], 'koreanaGlass': [(skin(shape, long, .15), 9, high - 9)], 'smoke': [(box(x0 + 5.5, z0 - .12, x0 + 7.5, z1 + .12), 14, high - 11)],
            'black': [(skin(shape, box(x0 - 3, z0 + 22, x1 + 3, z1 - 7), .25), high - 13, high - 10.6)]}


def dtower(shape, high, parts):
    """D타워: 벽돌색 저층부 위에 두 동. 동마다 세 덩어리가 조금씩 어긋나 쌓였고, 가운데는 구멍 뚫린 구릿빛 벽이다."""
    south, north = parts[1222775674][0], parts[1222775675][0]
    move = shapely.affinity.translate
    return {'': [(parts[1222776680][0], 0, 10), (parts[1222776681][0], 0, 16.5)], 'holesDark': [(south, 16.5, 47), (move(north, 1.5, 0), 76, high)],
            'holesCopper': [(move(south, -1.8, 1.5), 47, 78), (move(north, -1.2, 0), 47, 76)], 'silver': [(move(south, .8, -.8), 78, high - 7), (north, 16.5, 47)],
            'umberFins': [(move(south, .8, -.8), high - 7, high)]}


def press(shape, high, parts):
    """프레스센터: 밝은 세로 기둥 사이의 짙은 창 홈. 모서리와 꼭대기는 창 없는 벽이다."""
    shape = shape.simplify(5).minimum_rotated_rectangle.intersection(shape.buffer(3, join_style='mitre'))   # 곧은 직사각 탑
    return {'': [(shape, 0, high - 6)], 'cement': [(corners(shape, 3.6), 0, high - 6), (skin(shape, shape.buffer(3), .3), high - 11, high - 6), (shape.buffer(-7, join_style='mitre'), high - 6, high)]}


def finance(shape, high, parts):
    """서울파이낸스센터: 분홍빛 도는 베이지 돌벽의 네모 창, 벽마다 짙은 유리의 세로 띠, 꼭대기에서 두 번 물러나는 단."""
    x0, z0, x1, z1 = shape.bounds
    strips = [box(x, z0 - 3, x + 2.6, z1 + 3) for x in np.linspace(x0 + 12, x1 - 14, 5)] + [box(x0 - 3, 156.5, x0 + 6, 160.5)]
    return {'': [(shape, 0, high - 12), (shape.intersection(box(x0 + 5, z0 + 3, x1 - 5, z1 - 3)), high - 12, high - 6), (shape.intersection(box(x0 + 13, z0 + 5, x1 - 13, z1 - 5)), high - 6, high)],
            'bronze': [(skin(shape, s, .15), 9, high - 16) for s in strips], 'sfcStone': [(skin(shape, shape.buffer(3), .4), high - 12.6, high - 11.4)]}


def finance_wing(shape, high, parts):
    """서울파이낸스센터의 길 쪽 별동: 두 층 높이의 기둥 사이 유리 위에 창 다섯 줄."""
    return {'': [(shape, 0, high)], 'sfcStone': [(skin(shape, shape.buffer(3), .45), h, h + .7) for h in (8.2, 24.3, high - .8)]}


def plaza_hotel(shape, high, parts):
    """더플라자호텔: 벌집처럼 깎은 창틀의 벽, 양 끝의 짙은 갈색 판, 꼭대기의 창 없는 띠, 초록 띠와 흰 그물 무늬의 저층부."""
    x0, z0, x1, z1 = shape.bounds
    west, east = shape.intersection(box(x0, z0, 58.5, z1)), shape.intersection(box(131, z0, x1, z1))
    middle = shape.difference(west).difference(east)
    skirt = shape.buffer(1.2, join_style='mitre')
    north = box(58, 550, 131, 572)
    return {'': [(middle, 17, 78)], 'cocoa': [(west.buffer(.5, join_style='mitre'), 0, high + 1.5), (east.buffer(.5, join_style='mitre'), 0, high)], 'black': [(middle.buffer(-.8), 78, 80.5)],
            'tan': [(middle.buffer(.3), 80.5, high)], 'moss': [(middle, 0, 4.6), (skirt, 4.4, 17)], 'net': [(skin(skirt, north, .25), 4.6, 8.4)]}


def lemeilleur(shape, high, parts):
    """르메이에르: 낮은 연결부를 사이에 둔 두 동."""
    return {'': [(parts[1215689861][0], 0, high), (parts[1215689862][0], 0, high), (shape, 0, 25)], 'cement': [(p.buffer(.5, join_style='mitre'), high - 5, high - 4.2) for p in (parts[1215689861][0], parts[1215689862][0])]}


def arcade(shape, high, parts):
    """청계광장 남쪽의 흰 돌 건물 둘: 끝이 아치인 세로로 긴 창 홈, 창 없는 모서리."""
    return {'': [(shape, 0, high)], 'white': [(corners(shape, 2.6), 0, high)]}


def centropolis(shape, high, parts):
    """센트로폴리스 A·B: 짙은 격자 외피의 큰 덩어리와 그 옆에 붙은 얇고 조금 낮은 덩어리. 위쪽에 가로로 파인 홈, 꼭대기 한 층은 뚫린 틀. 아래 다섯 층은 갈색 돌이고 모서리에 유리 로비가 있다."""
    x0, z0, x1, z1 = shape.bounds
    first = x0 < 580
    cut = 569.3 if first else 657.3
    main, side = shape.intersection(box(x0, z0, cut - .3, z1)), shape.intersection(box(cut + .3, z0, x1, z1))
    lobby = box(x0 - 1, z1 - 13, x0 + 12, z1 + 1) if first else box(x0 - 1, z1 - 12, x0 + 12, z1 + 1)
    foot = shape.difference(lobby)
    inner = lambda p, d: p.buffer(-d, join_style='mitre')
    rows = [7.4, 12, 16.6, 21.2]
    slit, shoulder = high * .77, high * .74                  # 사진: 어깨는 한 단이고 홈은 그 위에 있다
    return {'': [(main, 24, slit), (main, slit + 2.6, high - 4.2), (side, 24, shoulder)], 'black': [(inner(main, 1.8), slit, slit + 2.6), (shape.intersection(box(cut - 1, z0 + 2, cut + 1, z1 - 2)), 20, shoulder - 1)],
            'cage': [(main, high - 4.2, high)], 'centroStone': [(foot, 0, 24)], 'umber': [*slabs(foot, .35, .5, rows)], 'pale': [(shape.intersection(lobby), 0, 20)]}


def lotte_store(shape, high, parts):
    """롯데백화점: 창이 거의 없는 밝은 돌판 벽. 길모퉁이에 좁고 둥근 유리 띠 하나, 벽에는 세로 띠창이 짝지어 드문드문 있고 맨 위층은 켜진 띠창이다. 거리 쪽 2층은 켜진 갈색 유리, 1층은 밝은 진열창이다."""
    corner = Point(457.3, 493).buffer(3.6)
    inner = lambda d: shape.buffer(-d, join_style='mitre')
    c = np.array(shape.simplify(1).exterior.coords)
    slots = shapely.union_all([pilasters(p + (q - p) * k - (q - p) / math.dist(p, q) * 3, p + (q - p) * k + (q - p) / math.dist(p, q) * 3, 5, 1.1, 2)
                               for p, q in zip(c, c[1:]) if math.dist(p, q) > 14 for k in (np.arange(max(1, round(math.dist(p, q) / 22))) + .5) / max(1, round(math.dist(p, q) / 22))]).difference(corner)
    return {'': [(shape, 0, high - 14), (inner(1.5), high - 14, high - 6), (inner(15), high - 6, high)], 'lotteGlass': [(skin(shape, shape.buffer(3), .3), 5.8, 8.8), (skin(shape, corner, .35), 9.5, high - 14), (skin(shape, slots, .2), 12, high - 19), (skin(inner(1.5), shape, .15), high - 13, high - 6.5)],
            'pale': [(skin(shape, shape.buffer(3), .08), 0, 5.4)],
            'cream': [(skin(shape, shape.buffer(3), .45), 5.2, 5.8), (skin(shape, shape.buffer(3), .4), high - 15.4, high - 13.4), (skin(inner(1.5), shape, .4), high - 6.6, high - 5.6)], 'cement': [(inner(22), high, high + 4)]}


def lotte_hotel(shape, high, parts):
    """롯데호텔: 짙은 청동색 유리 앞에 세로 핀이 촘촘한 본관과, 그 옆의 밝은 신관. 꼭대기는 짙은 띠다."""
    x0, z0, x1, z1 = shape.bounds
    east, west = shape.intersection(box(320, z0, x1, z1)), shape.intersection(box(268, z0 + 4, 312, z1))
    return {'': [(east, 14, high - 9)], 'ktWest': [(west, 14, high - 21)], 'graphite': [(east.buffer(.4, join_style='mitre'), high - 9, high), (west.buffer(.4, join_style='mitre'), high - 21, high - 14)],
            'cement': [(shape, 0, 14), (skin(east, box(x1 - 2, z0, x1 + 9, z1), .3), 14, high - 9), (box(338, 503, 368, 520), high, high + 5)]}


def forecourt(shape, high, parts):
    """롯데호텔 앞의 낮은 갈색 돌 건물: 길 쪽 처마가 앞으로 나온다."""
    return {'': [(shape, 0, high - 1.4)], 'umber': [(shape.buffer(1.4, join_style='mitre'), high - 1.4, high)]}


def youngpoong(shape, high, parts):
    """영풍빌딩: 적갈색 화강석에 작은 네모 창. 마주 보는 두 모서리가 한 번씩 꺾이고, 맨 위는 창 없는 갓돌, 1층은 짙은 유리 현관."""
    shape = box(435.6, -3.2, 482.2, 42.4).difference(shapely.union_all([box(473.6, -5, 484, 5), box(434, 34.6, 444.2, 44)]))
    return {'': [(shape, 0, high)], 'redStone': [(skin(shape, shape.buffer(3), .25), high - 1.6, high)]}


def first_bank(shape, high, parts):
    """제일은행 본점: 크림색 돌벽에 아래에서 위까지 끊기지 않는 굵은 청록 유리 세로 띠 열넷, 창 없는 꼭대기, 옆벽의 짙은 유리 홈. 앞에 5층 높이의 모 깎인 팔각 별동과 짙은 유리 연결부."""
    tower, link = parts[1203371664][0], parts[1203371665][0]
    low = shape.difference(tower.buffer(.1)).difference(link.buffer(.1))
    x0, z0, x1, z1 = tower.bounds
    sides = [box(x1 - 4, z0 + 11, x1 + 2, z1 - 11), box(x0 - 2, z0 + 11, x0 + 4, z1 - 11)]
    pitch = (x1 - x0 - 7) / 14
    strips = shapely.union_all([box(x0 + 3.5 + pitch * (k + .5) - 1.15, z0 - 3, x0 + 3.5 + pitch * (k + .5) + 1.15, z1 + 3) for k in range(14)])
    c = np.array(low.simplify(1).exterior.coords)
    panes = shapely.union_all([LineString([a + (b - a) * 1.6 / math.dist(a, b), b - (b - a) * 1.6 / math.dist(a, b)]).buffer(2.5, cap_style='flat') for a, b in zip(c, c[1:]) if math.dist(a, b) > 8])
    return {'': [(tower, 0, high)], 'scGlass': [(skin(tower, strips, .12), 7, 88)], 'scStone': [(low, 0, 21), (skin(low, low.buffer(3), .3), 19.6, 21.3)],
            'smoke': [*((skin(tower, s, .2), 9, 84) for s in sides)], 'teal': [(link, 0, 11), (skin(low, panes, .1), 1, 11.5)]}


def im_center(shape, high, parts):
    """iM금융센터: 베이지 격자에 청록 유리, 계단처럼 깎인 모서리. 꼭대기는 세로 기둥이 톱니처럼 솟은 관이고 아래 두 층은 통유리다."""
    c = np.array(shapely.geometry.polygon.orient(shape, 1).exterior.coords)
    teeth = shapely.union_all([pilasters(a, b, 1.75, .7, 1.0) for a, b in zip(c, c[1:]) if np.linalg.norm(b - a) > 2.5])
    return {'': [(shape, 0, high - 5)], 'sand': [(shape.buffer(-.8, join_style='mitre'), high - 5, high - 1), (teeth, high - 6.5, high)]}


def framed(east, glass, foot, head, roof=0):
    """돌로 두른 액자 안의 유리 벽. east(평면)은 유리가 앉는 자리, roof는 옥상에 떠 있는 판의 높이."""
    def make(shape, high, parts):
        out = {'': [(shape, 0, high)], glass: [(skin(shape, east(shape), .2), foot, high - head)]}
        if roof:
            out['metal'] = [(shape.buffer(1.1, join_style='mitre'), high + roof, high + roof + .5)]
            out['black'] = [(shape.buffer(-2.5, join_style='mitre'), high, high + roof)]
        return out
    return make


def east_wall(inset, more=()):
    """길 쪽(동쪽) 벽에서 양 끝 inset(m)을 뺀 자리와, more에 적은 다른 벽의 좁은 띠."""
    def at(shape):
        x0, z0, x1, z1 = shape.bounds
        return shapely.union_all([box(x1 - 2, z0 + inset, x1 + 2, z1 - inset), *(box(x1 - a, z0 - 2, x1 - b, z1 + 2) for a, b in more)])
    return at


def hankook(shape, high, parts):
    """을지한국빌딩: 양 끝이 둥근 회색 돌 몸통, 넓은 두 면은 푸른 유리. 유리는 가운데 돌 띠에서 한 번 끊기고, 그 위로 창 없는 돌 머리가 남는다."""
    axis = LineString([(545.2, 474.6), (568.8, 454.0)])
    face = skin(shape, axis.buffer(30, cap_style='flat'), .15)
    return {'': [(shape, 0, high)], 'blueBands': [(face, 7, high * .56), (face, high * .56 + 1.6, high - 6)], 'pale': [(face, 0, 5.2)]}


def samsung_fire(shape, high, parts):
    """삼성화재 을지로 건물: 가장자리에만 액자처럼 두른 흰 돌 틀, 그 안에서 끊기지 않고 이어지는 가로 띠창, 아래는 짙은 필로티와 기둥, 옥상의 원통 탑."""
    shape = box(237.2, 391, 270.5, 411.2).union(box(253.6, 378, 270.5, 411.2))   # 좁게 팬 모서리를 메운 곧은 벽
    c = np.array(shape.exterior.coords)
    posts = shapely.union_all([pilasters(a, b, 5.6, .95, 1.0) for a, b in zip(c, c[1:]) if math.dist(a, b) > 12])
    drum = Point(252, 402)
    return {'': [(shape, 10, high - 2)], 'white': [(corners(shape, 1.8, .5), 0, high), (skin(shape, shape.buffer(3), .5), high - 2, high), (skin(shape, shape.buffer(3), .5), 9, 10.4), (posts, 0, 10)],
            'black': [(shape.buffer(-2.4, join_style='mitre'), 0, 10)], 'graphite': [(drum.buffer(6.4, quad_segs=5), high - 2, high + 9)], 'metal': [(drum.buffer(6.8, quad_segs=5), high + 9, high + 9.7)], 'cement': [(box(255, 383, 268, 398), high - 2, high + 5)]}


def zigzag(shape, high, parts):
    """을지로 29: 분홍 돌과 짙은 유리의 가로 띠. 남동쪽 모서리가 톱니처럼 꺾이고 동쪽 벽은 통짜 유리이며 꼭대기가 계단처럼 물러난다."""
    x0, z0, x1, z1 = shape.bounds
    teeth = [box(x1 - 5.2 * (k + 1), z1 - 2.7 * (5 - k), x1 + 1, z1 + 1) for k in range(5)]
    body = shape.difference(shapely.union_all(teeth))
    step = lambda d: body.buffer(-d, join_style='mitre')
    return {'': [(body, 0, high - 7), (step(2.5), high - 7, high - 3.5), (step(5), high - 3.5, high)], 'bronze': [(skin(body, box(x1 - 1.5, z0 - 1, x1 + 1, z1 - 14.5), .2), 8, high - 8)]}


def hana(shape, high, parts):
    """을지로입구의 짙푸른 유리 탑: 네거리 모서리가 위로 갈수록 조금 넓어지는 큰 원통이고, 남쪽 벽에 깊은 세로 홈 하나. 원통 꼭대기의 금속 띠에 지름 1m의 구멍 한 줄, 아래 두 층은 맑은 유리."""
    corner = Point(444, 389.6)
    slot = box(430.6, 393.5, 432.8, 400)
    drum = [(corner.buffer(9.3 + .28 * k, quad_segs=12), a, b) for k, (a, b) in enumerate(zip(np.linspace(9, high, 6), np.linspace(9, high, 6)[1:]))]
    top = drum[-1][0].exterior
    holes = [(top.interpolate(d), k) for d in np.arange(0, top.length, 1.75) for k in ((.5, 0, .22), (.42, .22, .5), (.28, .5, .72))]
    return {'': [(shape.difference(slot), 0, high), *drum], 'black': [(shape.intersection(slot).buffer(-.05), 9, high - 1), *((p.buffer(r, quad_segs=2), high - 1.3 + s * a, high - 1.3 + s * b) if s > 0 else (p.buffer(r, quad_segs=2), high - 1.3 - b, high - 1.3 - a) for p, (r, a, b) in holes for s in (1, -1))], 'metal': [(skin(drum[-1][0], drum[-1][0].buffer(3), .12), high - 2.6, high)],
            'graphite': [(skin(shape, shape.buffer(3), .5), 8.4, 9.2)]}


def hanwha_sogong(shape, high, parts):
    """한화 소공동 건물: 흰 격자 틀과 푸른 유리, 층마다 발코니처럼 나온 동쪽 면, 둥글게 두른 차양 꼭대기."""
    shape = shape.convex_hull.intersection(Polygon([(105.4, 617.5), (136.6, 654), (180, 660), (180, 600), (100, 600)]))   # 앞면은 꺾임 없는 한 면이고
    corner = Point(136.6, 654).buffer(16)                    # 남쪽 모서리만 둥글다
    shape = shapely.union_all([shape.difference(corner), shape.buffer(-8).buffer(8, quad_segs=6).intersection(corner)])
    crown = shape.buffer(-1).buffer(1, quad_segs=5)
    east = box(146, 610, 170, 650)
    return {'': [(shape, 0, high - 7)], 'azure': [(crown.buffer(-1.2), high - 7, high - 1), (skin(shape, east, .15), 9, high - 8)], 'metal': [*slabs(shape, 1.1, .3, np.arange(13, high - 8, 3.9), east), (crown.buffer(.8), high - 1, high)]}


def anguk(shape, high, parts):
    """안국빌딩: 서쪽 끝의 적갈색 벽돌 기둥 둘이 유리 몸통보다 높이 솟는다."""
    core = lambda x, z: shapely.affinity.rotate(Point(x, z).buffer(4.5, quad_segs=2), 22)
    flat_ = Polygon([(540, -663.4), (549, -664.1), (590, -667.4), (590, -700), (540, -700)])       # 길 쪽 유리는 꺾이지 않은 한 면이다
    body = shape.intersection(flat_).difference(box(540, -690, 566.5, -650))
    return {'': [(body, 0, high)], 'redBrick': [(core(552.0, -667.4), 0, high + 1), (core(562.3, -667.6), 0, high + 7)], 'metal': [(skin(body, body.buffer(3), .4), high - 2.4, high)], 'black': [(shape.intersection(flat_).intersection(box(553, -680, 567, -655)), 0, high - 4)]}


def twintree(cut):
    """트윈트리타워: 모서리가 둥글고 앞면이 갈라져 물결치는 유리 덩어리. cut은 앞면을 가르는 쐐기(바깥 두 점, 안쪽 한 점)."""
    def make(shape, high, parts):
        body = shape.difference(Polygon(cut)).buffer(-4).buffer(7.5, quad_segs=5).buffer(-3.5, quad_segs=5).intersection(shape.buffer(.2)).simplify(.15)
        return {'': [(body, 0, high)], 'metal': [(body.buffer(.25), high - .5, high)]}
    return make


def president_hotel(shape, high, parts):
    """프레지던트호텔: 휜 저층부에 구멍 뚫린 베이지 막, 그 위에 흰 골조와 갈색 벽의 얇은 탑. 탑 꼭대기는 유리층이다."""
    u, c = np.array([-.39, .92]), np.array([211.0, 472.0])
    n = np.array([u[1], -u[0]])
    tower = Polygon([c + u * 18.5 * a + n * 9.5 * b for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]).intersection(shape.buffer(-.8))
    c = np.array(tower.simplify(2).exterior.coords)
    posts = shapely.union_all([pilasters(a, b, 3.5, .42, .36) for a, b in zip(c, c[1:])])
    return {'': [(tower, 24, high - 4)], 'presidentTop': [(tower, high - 4, high - .6)], 'white': [(corners(tower.simplify(2), 1.2, .4), 24, high), (posts, 24, high - 4), *slabs(tower, .12, .3, np.arange(24, high - 4, 3) - .15), (skin(tower, tower.buffer(3), .4), high - .6, high)],
            'black': [(shape, 0, 9)], 'screen': [(shape.buffer(.9, join_style='mitre'), 9, 23)], 'cement': [(shape.buffer(1.1, join_style='mitre'), 23, 24), (shape.buffer(1.1, join_style='mitre'), 8.4, 9)]}


def kookje(shape, high, parts):
    """국제빌딩: 갈색 유리의 띠창과 베이지 돌 띠, 모서리의 돌기둥."""
    return {'': [(shape, 0, high)], 'sand': [(corners(shape, 1.8, .3), 0, high - 4)], 'graphite': [(shape.buffer(.2, join_style='mitre'), high - 4, high)]}


def ss_building(shape, high, parts):
    """우정국로 48: 흰 타일 벽의 작은 창, 길 쪽은 푸른 유리의 띠창, 북쪽 끝에 층마다 나온 발코니, 옥상의 탑옥."""
    x0, z0, x1, z1 = shape.bounds
    out = box(x1 - 7, z0 - 3, x1 - 1, z0 + 4)
    return {'': [(shape, 0, high)], 'tileBands': [(skin(shape, box(x0 - 2, z0 + 3, x0 + 3.5, z1 + 1), .2), 5, high - 1.5)], 'white': [*slabs(shape, 1.5, .25, np.arange(8, high - 3, 3.3), out), *slabs(shape, 1.5, .9, np.arange(8, high - 3, 6.6), out.buffer(-1.2)), (box(550, -392, 561, -382), high, high + 4)]}


def hanoe(shape, high, parts):
    """한외빌딩: 넓은 청록 유리와 밝은 돌로 감싼 모서리."""
    return {'': [(shape, 0, high)], 'scStone': [(corners(shape.simplify(3.5), 4.2, .35), 0, high), (skin(shape, shape.buffer(3), .3), high - 2.5, high)]}


def center_one(shape, high, parts):
    """센터원: 은청색 유리 탑 둘과 낮은 연결부. 꼭대기에 위로 이어진 유리 테가 있다."""
    west, east = parts[1004836021][0], parts[1004836022][0]
    return {'': [(west, 0, high), (east, 0, high - 6), (shape, 0, 22)], 'metal': [(skin(p, p.buffer(3), .2), h - .8, h) for p, h in ((west, high), (east, high - 6))]}


def skyrex(shape, high, parts):
    """삼봉로 95: 회베이지 화강석 골조, 4층 위의 돌림띠, 얇게 내민 처마, 깎은 모서리 위의 팔각 옥탑."""
    ring = np.array(shape.exterior.coords)[:-1]
    x, z = ring[np.argsort(ring.sum(1))[-2:]].mean(0) - 2.6
    octagon = lambda r: shapely.affinity.rotate(Point(x, z).buffer(r, quad_segs=2), 22.5)
    posts = shapely.multipolygons([Point(p).buffer(.32, quad_segs=1) for p in octagon(4.1).exterior.coords[:-1]])
    return {'': [(shape, 14, high)], 'skyrexBase': [(shape, 0, 14)], 'cement': [*slabs(shape, .4, .7, (9.6, 14.2)), *slabs(shape, 1.5, .35, (high - .35,)), (octagon(4.4), high, high + 1.2), (posts, high + 1.2, high + 4), (octagon(5.3), high + 4, high + 4.7)], 'slit': [(octagon(3.5), high + 1.2, high + 4)]}


def g1(shape, high, parts):
    """G1 서울(2026년 완공, OSM에 없음): 흰 다각형 판과 푸른 유리가 층마다 어긋난 외피가 푸른 유리면의 위와 동쪽을 액자처럼 두른 높은 A동과, 더 낮고 넓은 B동. 앞에 옛 상가 줄이 남아 있다. 자리와 크기는 길과 사진에서 어림했다."""
    south, north, middle = box(686, -160, 716, -126), box(690, -190, 716, -163), box(720, -188, 762, -134)
    pane = box(684, -127, 708, -124).union(box(684, -146, 687, -124))
    wide = box(724, -135.5, 744, -132)
    shops = [(684, 10), (695, 14), (706, 12), (719, 15), (731, 12), (743, 14), (754, 10)]
    return {'': [(south, 14, high), (north, 14, high - 8), (middle, 14, 52)], 'azure': [(skin(south, pane, .5), 44, high - 18), (skin(middle, wide, .3), 24, 44)], 'metal': [(skin(south, pane.buffer(.6), .7), high - 18, high - 17.2), (box(707.6, -126.2, 708.6, -125.2), 44, high - 18)],
            'graphite': [(shapely.union_all([south, north, box(716, -170, 724, -140)]), 0, 14), (middle, 0, 14), *((box(x, -123.5, x + 10.2, -118), 0, h) for x, h in shops[1::2])], 'taupe': [(box(x, -123.5, x + 10.2, -118), 0, h) for x, h in shops[::2]]}


def gwanggyo(shape, high, parts):
    """신한은행 광교: 길모퉁이를 따라 휘는 흰 돌 저층부(1층은 짙은 유리, 그 위 두 층은 촘촘한 흰 열주) 위에 뒤로 물러난 푸른 반사 유리의 판상 탑. 옥상에 작은 흰 옥탑."""
    u, n, at = np.array([.980, .197]), np.array([-.197, .980]), np.array([533, 142.4])
    plate = lambda a, b, c, d: Polygon([at + u * p + n * q for p, q in ((a, c), (b, c), (b, d), (a, d))])
    podium = shape.buffer(-9).buffer(9, quad_segs=8)
    return {'': [(podium, 0, 12.6)], 'white': [(podium.buffer(.5), 12.6, 14.6), (podium.buffer(.5), 4.7, 5.9), (plate(20, 42, 3.2, 7.5), high, high + 5.5)], 'reflect': [(plate(3, 58, 3.5, 19.5), 14.6, high)], 'cement': [(shape.intersection(box(520, 183, 545, 200)).buffer(-3), 14.6, 19)]}


def ninetree(shape, high, parts):
    """나인트리 인사동: 앞뒤로 어긋나게 붙인 회백색 불투명 유리 상자들. 상자마다 층층의 가는 줄눈과 넓은 가로 홈이 있고, 사이는 짙은 유리와 돌, 아래 두 층은 짙은 기둥의 필로티다."""
    cuts = (530, 545.4, 556.2, 574, 595.4, 616, 642)
    tops = (high, high - .1, high - 5, high, high - 6, high - 2.5)
    core = shape.buffer(-2.6, join_style='mitre')
    boxes = [(shape.intersection(box(a + .7, -560, b - .7, -470)).buffer(-1.8 * (k % 2), join_style='mitre'), top) for k, (a, b, top) in enumerate(zip(cuts, cuts[1:], tops))]
    grooves = (7, 17.4, 36.6)
    c = np.array(shape.exterior.coords)
    posts = shapely.union_all([pilasters(a, b, 5.4, 1.2, 1.5) for a, b in zip(c, c[1:]) if math.dist(a, b) > 9])
    screen = shapely.union_all([pilasters(a, b, .55, .2, .6) for a, b in (((541, -499.6), (553, -503.4)), ((565.4, -507.4), (569.5, -492)))])
    return {'': [(p, a + .45, min(b, top)) for p, top in boxes for a, b in zip(grooves, (*grooves[1:], high)) if a + 1 < top and not p.is_empty], 'graphite': [(core, 7, high - 3), (posts, 0, 7.3), (box(562, -500, 570, -492).intersection(shape.buffer(-1.5)), high - 3, high + 4)],
            'smoke': [(core, 0, 7)], 'rust': [(screen, 0, 7), *((LineString(line).buffer(.28, cap_style='flat'), h, h + .22) for line in ([(541, -499.6), (553, -503.4)], [(565, -507.2), (569.5, -492)]) for h in (2.9, 4.8, 6.8))]}


def kyowon_tower(shape, high, parts):
    """교원투어: 가는 흰 세로 핀이 가르는 푸른 유리 탑. 북서쪽 뒤에 은색 코어, 꼭대기는 은색의 둥근 옥탑."""
    core = shape.intersection(box(555, 60, 577, 82.5))
    body = shape.difference(core)
    c = np.array(body.simplify(.6).exterior.coords)
    fins = shapely.union_all([pilasters(a, b, 3.1, .22, 1.1) for a, b in zip(c, c[1:]) if math.dist(a, b) > 6])
    top = body.centroid
    return {'': [(body, 0, high - 5)], 'white': [(fins, 7, high - 4)], 'metal': [(core.buffer(.2, join_style='mitre'), 0, high + 3.5), *((body.intersection(top.buffer(r, quad_segs=6)), high - 5 + a, high - 5 + b) for r, a, b in ((10.5, 0, 3), (9.4, 3, 5), (7, 5, 6.4)))]}


def curved_tower(shape, high, parts):
    """소공로의 어두운 곡면 탑: 서쪽으로 휜 짙은 유리면에 층마다 가로 띠창, 북쪽 끝은 창 없는 회베이지 판벽."""
    end = LineString([(162.5, 539.2), (184, 548)]).buffer(2.4)
    return {'': [(shape, 0, high)], 'taupe': [(skin(shape, end, .5), 0, high + 1.6), (skin(shape, shape.buffer(3), .3), high - 3.2, high - .4)], 'umber': [*slabs(shape, .35, .5, np.arange(8, high - 4, 3.6)), (skin(shape, shape.buffer(3), .35), high - .4, high)]}


def arches(shape, low, high, span, thick=.75, hidden=None):
    """벽마다 span(m) 폭의 둥근 아치 틀을 두 단으로 엇갈리게 세운다. 벽면에서 thick만큼 나온 판 하나이고, 삼각형 그대로 돌려준다.
    hidden = (점, 높이)이면 그 점을 지나는 벽은 옆 건물에 가려 높이 위에만 세운다."""
    c, out = np.array(shapely.geometry.polygon.orient(shape, 1).exterior.coords), []
    turn = np.linspace(0, math.pi, 41)

    def add(tri, toward):
        """삼각형을 toward 쪽이 앞이 되게 넣는다."""
        back = (np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]) * toward).sum(1) < 0
        tri[back] = tri[back][:, ::-1]
        out.append(tri)

    for a, b in zip(c, c[1:]):
        length = math.dist(a, b)
        if length < 5:
            continue
        u, count = (b - a) / length, max(1, round(length / span))
        n, wide, tall = np.array([u[1], -u[0]]), length / count, (high - low) / 2
        rings = []
        for tier in (0, 1):
            for k in range(count + tier):
                x, y0 = (k + (.5 if tier == 0 else 0)) * wide, low + tier * tall
                line = lambda w, h: Polygon([(x + w, y0), *zip(x + w * np.cos(turn), y0 + tall * .45 + h * np.sin(turn)), (x - w, y0)])
                rings.append(line(wide / 2 + .02, tall * .55 + .1).difference(line(wide / 2 - .75, tall * .55 - .8)))
        shut = hidden and LineString([a, b]).distance(Point(hidden[0])) < 1
        face = shapely.union_all(rings).intersection(box(0, hidden[1] if shut else low, length, high + .1))
        at = lambda q, d: np.stack([a[0] + u[0] * q[..., 0] + n[0] * d, q[..., 1], a[1] + u[1] * q[..., 0] + n[1] * d], -1)
        for part in shapely.get_parts(face):
            if part.geom_type != 'Polygon':
                continue
            v, f = triangulate(part)
            add(at(v[f], thick), np.array([n[0], 0, n[1]]))
            for ring in (shapely.geometry.polygon.orient(part, 1).exterior, *shapely.geometry.polygon.orient(part, 1).interiors):
                q = np.array(ring.coords)
                d, p0, p1, q0, q1 = np.diff(q, axis=0), at(q[:-1], thick), at(q[1:], thick), at(q[:-1], -.3), at(q[1:], -.3)
                side = np.column_stack([u[0] * d[:, 1], -d[:, 0], u[1] * d[:, 1]])
                add(np.stack([p0, p1, q1], 1), side)
                add(np.stack([p0, q1, q0], 1), side)
    return [(np.concatenate(out), 0, 0)]


def arch_east(shape, high, parts):
    """율곡로 남쪽의 11층(동쪽): 흰 뾰족아치 틀이 엇갈려 덮은 유리 덩어리 위에, 짙은 천장으로 떠 있는 촘촘한 세로 핀 상자."""
    frames = arches(shape, .4, 33, 8.4, hidden=((450, -614.3), 24.4))   # 서쪽 벽은 6층 흰 상자와 맞닿는다
    return {'': [(shape, 0, 33)], 'white': [*frames, (skin(shape, shape.buffer(3), .8), 33, 33.7)], 'black': [(shape.buffer(-2.5, join_style='mitre'), 33.7, 36.6)], 'finBox': [(shape.buffer(.6, join_style='mitre'), 36.6, high)]}


def arch_west(shape, high, parts):
    """율곡로 남쪽의 11층(서쪽): 아래와 가운데에 흰 아치 틀을 두 번 두르고 그 사이와 위는 흰 세로 핀의 격자."""
    c = np.array(shape.exterior.coords)
    pins = shapely.union_all([pilasters(a, b, 1.5, .25, .8) for a, b in zip(c, c[1:]) if math.dist(a, b) > 3])
    inner = shape.buffer(-2.2, join_style='mitre')
    return {'': [(shape, 0, 36), (inner, 36, high - 3)], 'white': [*arches(shape, .4, 17, 7.2, .6), *arches(shape, 27, 39, 7.2, .6), (pins, 17, 28), (pins, 38, high), *slabs(shape, .3, .35, (17, 42.5, high - .5))]}


def white_box(shape, high, parts):
    """두 아치 건물 사이의 6층 흰 상자: 창 없는 흰 벽, 동쪽 아치 건물에 붙은 앞면의 큰 격자 유리."""
    front = LineString([(443.2, -621.8), (449.6, -620.2)]).buffer(1.6, cap_style='flat')
    return {'': [(shape, 0, high)], 'pale': [(skin(shape, front, .15), 5, high - 5)]}


MASSES = {223418692: council, 223166193: media, 141779172: gallery, 141957147: post, 141957172: kyobo, 141957176: tower_west, 196079106: embassy, 141957171: museum, 525629947: tower_east,
          196076051: complex_main, 196076050: annex, 142096705: plaza_office, 142096702: hyundai, 377289798: koreana, 506252766: dtower, 233593617: press, 332565592: finance, 1215689859: finance_wing,
          233593619: plaza_hotel, 233593644: president_hotel, 233593643: lemeilleur, 332565595: arcade, 332565598: arcade,
          840120858: centropolis, 840120859: centropolis, 233592424: lotte_store, 117914845: lotte_hotel, 400821755: forecourt, 141957167: youngpoong, 223158459: first_bank, 142096704: im_center,
          431428106: framed(east_wall(4.2, ((8.5, 5.5),)), 'azure', 7, 5), 431428105: framed(east_wall(2.2), 'greenGlass', 6, 3, 2.6), 518561379: hankook, 233593620: samsung_fire,
          233593621: zigzag, 223165015: hana, 233593622: hanwha_sogong, 560045906: anguk, 446597148: twintree([(243.5, -640), (239.5, -640), (243, -626)]), 446597149: twintree([(309, -642), (313.5, -642), (310.5, -625)]),
          431428104: kookje, 492414693: ss_building, 332565611: hanoe, 358295173: center_one, 512604959: skyrex, 358297322: gwanggyo, 772209894: ninetree, 355849661: kyowon_tower, 233593640: curved_tower, 555212631: arch_east, 1279049505: arch_west, 555212633: white_box, G1: g1}
