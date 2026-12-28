"""표지판, 현판, 노면 글자, 가상 상호 간판을 글꼴로 그려 public/data/gwanghwamun/signs.webp와 자리표(.cache/seoul/work/signs.json)를 만든다.

글꼴은 google/fonts의 SIL OFL 글꼴만 쓴다. 상호는 모두 지어낸 것이다.
"""
import json
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import place  # noqa: F401
from common import CACHE, PUBLIC, WORK

SIZE = 4096
FONTS = CACHE / 'fonts'
SOURCES = {'sans': 'notosanskr/NotoSansKR%5Bwght%5D.ttf', 'serif': 'notoserifkr/NotoSerifKR%5Bwght%5D.ttf', 'black': 'blackhansans/BlackHanSans-Regular.ttf', 'jua': 'jua/Jua-Regular.ttf',
           'gowun': 'gowunbatang/GowunBatang-Bold.ttf', 'song': 'songmyung/SongMyung-Regular.ttf', 'brush': 'nanumbrushscript/NanumBrushScript-Regular.ttf', 'dohyeon': 'dohyeon/DoHyeon-Regular.ttf'}
BLUE, GREEN, WHITE = '#0b4da2', '#00713d', '#f6f8f8'
# 지어낸 상호. 갈래는 가게 안의 그림(rooms.webp)에 맞춘 것이라, 그림에 없는 업종은 1층 상호로 쓰지 않는다(street.py의 INSIDE).
SHOPS = {
    'food': '온담국밥 뚝배기마당 솔내칼국수 종지기전집 두레박불고기 달구지곱창 밀밭손만두 청솔골냉면 뭉근순두부 구름국수 장독대찌개 참숯골목 바다섬횟집 고갯마루갈비 돌담보쌈 다솜분식 새참김밥 작은소반 굴뚝집통닭 늦가을포차',
    'cafe': '첫눈커피 골목안다방 달무리찻집 느린오후 은행잎커피 호두나무제과 모란떡집 보리밭빵집',
    'clothes': '단정한양복 자락한복 오누이옷집 바늘땀옷수선 누비솜옷 한땀맞춤옷',
    'shoes': '걸음신발 산너머등산화 발자국구두 댓돌신발',
    'bag': '나래가방 보자기가방 매듭가죽공방',
    'beauty': '분꽃화장품 살결화장품 고운빛화장대',
    'pharmacy': '해든약국 새솔약국 단풍약국',
    'clinic': '맑은눈안과 고른이치과 솔숲한의원 참봄의원',
    'office': '번개복사 두루여행사 든든부동산 세움행정사 열린환전 바른셈세무 곧은법무사 말문영어학원',
    'mart': '모퉁이편의점 불빛마트 이웃슈퍼 별별잡화',
    'bank': '도토리은행 물결은행 너른들은행',
}
# 2~4층 창에 붙인 글자(업종과 지어낸 이름)
WINDOWS = '노래연습장 당구클럽 영어회화 수학교실 한의원 치과 피부관리 네일아트 헬스장 요가 바둑교실 스터디룸 법무사 세무회계 미용실 만화카페 보드게임 사진관 통증의학과 안과 댄스학원 피아노 여행사 직업소개소'.split()
# 옥상 광고: (큰 글자, 작은 글자, 바탕 위, 바탕 아래, 그림)
ADS = [('물결은행', '오늘도 잔잔하게', '#0a2a5e', '#2f8fd0', 'wave'), ('첫눈커피', '겨울밤, 따뜻한 한 잔', '#2b1a12', '#8a4a24', 'cup'), ('구름항공', '퇴근하고 구름 위로', '#15204a', '#e58a6a', 'plane'),
       ('소리골악기', '당신의 첫 기타', '#3a0f1e', '#c23a2e', 'bars'), ('별빛노래방', '새벽까지 반짝', '#1a0b3c', '#8a2fc0', 'star'), ('달구지곱창', '종로 삼대째', '#4a0d08', '#e0601a', 'fire'),
       ('너머등산', '산 너머 산', '#0c3a34', '#58a878', 'hill'), ('새벽안경', '선명한 하루', '#0d1c22', '#1f9aa6', 'ring'), ('모란떡집', '갓 쪄낸 아침', '#5a1f3e', '#e9a0b0', 'moon'), ('솔바람통신', '끊김 없이, 밤새', '#071a3a', '#1a6bd8', 'bars')]
TALL = ('고른이치과 단골노래방 참봄내과 큐소리당구 달구지곱창 말문영어 솔숲한의원 돌소리기원 거품호프 붓길서예 맑은눈안과 불티숯불 온돌사우나 몰입독서실 두루여행 밀밭만두 골목주점 새벽안경 누렁소갈비 곧은법무사 '
        '장작통닭 별빛노래방 파도횟집 초침시계 달무리찻집 건반피아노 바른셈세무 첫눈커피 해든약국 찰칵사진 든든부동산 책벌레만화 단비미용 번쩍PC방 자락한복 뭉근순두부 가람서점 반짝금은방 솔향여관 종지기전집').split()
INKS = [('#7d1a14', '#fff0d8'), ('#f4f1e8', '#1d1a18'), ('#1d3b34', '#f0ead8'), ('#f5c518', '#15171a'), ('#17407a', '#ffffff'), ('#e9e2d2', '#7a1f16'), ('#2b211b', '#ffd9a0'), ('#f4f5f2', '#1c7a47'), ('#c8372b', '#ffffff'),
        ('#22262b', '#f2f2ee'), ('#f2ead6', '#23508a'), ('#0f6b4c', '#ffffff'), ('#e8792b', '#ffffff'), ('#3b2a52', '#f4e6c8')]
FACES = ('black', 'dohyeon', 'jua', 'gowun', 'sans', 'song', 'dohyeon', 'black', 'brush')


def font(name, size, weight=700):
    path = FONTS / f'{name}.ttf'
    if not path.exists():
        FONTS.mkdir(parents=True, exist_ok=True)
        subprocess.run(['curl', '-sfL', '-A', 'curl', '-o', path, f'https://raw.githubusercontent.com/google/fonts/main/ofl/{SOURCES[name]}'], check=True)
    f = ImageFont.truetype(str(path), size)
    if name in ('sans', 'serif'):
        f.set_variation_by_axes([weight])
    return f


def write(d, at, text, name, size, fill=WHITE, weight=700, anchor='mm', fit=None):
    f = font(name, size, weight)
    while fit and d.textlength(text, f) > fit:
        size = int(size * .95)
        f = font(name, size, weight)
    d.text(at, text, font=f, fill=fill, anchor=anchor)


def board(w, h, color, border=WHITE, radius=18, line=7):
    im = Image.new('RGBA', (w, h), color)
    if border:
        ImageDraw.Draw(im).rounded_rectangle((9, 9, w - 10, h - 10), radius, outline=border, width=line)
    return im, ImageDraw.Draw(im)


def arrow(d, tail, head, width, fill=WHITE):
    a, b = np.array(tail, float), np.array(head, float)
    t = (b - a) / np.linalg.norm(b - a)
    n = np.array([-t[1], t[0]])
    neck = b - t * width * 1.9
    d.line([tuple(a), tuple(neck + t * 2)], fill=fill, width=int(width))
    d.polygon([tuple(b), tuple(neck + n * width * 1.35), tuple(neck - n * width * 1.35)], fill=fill)


def guide(left, ahead, right, cross):
    """3방향 도로 표지. 가운데 화살표에 만나는 길의 이름을 얹는다."""
    im, d = board(1000, 500, BLUE)
    x, y = 500, 330
    d.line([(x, 455), (x, y)], fill=WHITE, width=34)
    if ahead:
        arrow(d, (x, y), (x, 150), 34)
        write(d, (x, 72), ahead[0], 'sans', 62, weight=800)
        write(d, (x, 122), ahead[1], 'sans', 30, weight=600)
    for sign, name in ((-1, left), (1, right)):
        if name:
            arrow(d, (x, y), (x + sign * 165, y), 34)
            write(d, (x + sign * 325, y - 60), name[0], 'sans', 66, weight=800, fit=290)
            write(d, (x + sign * 325, y - 5), name[1], 'sans', 31, weight=600, fit=290)
    if cross:
        d.rounded_rectangle((x + 60, 392, x + 440, 462), 12, fill=WHITE)
        write(d, (x + 250, 427), cross, 'sans', 38, BLUE, 800, fit=350)
    return im.resize((672, 336), Image.LANCZOS)


def plate(korean, english, color, w=700, h=170):
    im, d = board(w, h, color, radius=12, line=5)
    write(d, (w / 2, h * .38), korean, 'sans', int(h * .41), weight=800, fit=w - 60)
    write(d, (w / 2, h * .77), english, 'sans', int(h * .2), weight=600, fit=w - 60)
    return im


def shop(text, sub, back, fore, name, w=640, h=140):
    im, d = board(w, h, back, None)
    write(d, (w / 2, h * (.44 if sub else .5)), text, name, 92, fore, fit=w - 50)
    if sub:
        write(d, (w / 2, h * .86), sub, 'sans', 21, fore, 600)
    return im


def tall(text, back, fore, name):
    """세로 돌출 간판. 한 글자씩 아래로 쓴다."""
    im, d = board(224, 800, back, None)
    d.rectangle((0, 0, 223, 22), fill=fore)
    d.rectangle((0, 777, 223, 799), fill=fore)
    step = min(726 / len(text), 178)
    for i, c in enumerate(text):
        write(d, (112, 400 + (i - (len(text) - 1) / 2) * step), c, name, int(min(step * 1.02, 170)), fore, 800)
    return im.resize((112, 400), Image.LANCZOS)


def advert(text, sub, top, low, motif):
    """옥상 광고판 2:1. 두 배로 그려 줄인다."""
    w, h = 1280, 640
    rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
    t = np.linspace(0, 1, h)[:, None, None]
    x = np.linspace(0, 1, w)[None, :, None]
    im = Image.fromarray(np.uint8(np.clip(rgb(top) * (1 - t) + rgb(low) * t + 26 * np.exp(-((x - .78) / .25) ** 2 - ((t - .5) / .4) ** 2), 0, 255))).convert('RGBA')
    d, pale = ImageDraw.Draw(im), '#fff3dc'
    if motif == 'wave':
        for k in range(5):
            d.line([(q, 250 + k * 62 + 26 * np.sin(q / 90 + k)) for q in range(740, 1281, 8)], fill=pale if k % 2 else '#9fd4f2', width=20)
    elif motif == 'cup':
        d.rounded_rectangle((870, 260, 1080, 460), 50, fill=pale)
        d.arc((1040, 290, 1160, 410), -100, 100, fill=pale, width=26)
        d.ellipse((820, 450, 1130, 500), fill=pale)
        for k in range(3):
            d.line([(920 + k * 55 + 14 * np.sin(q / 18), q) for q in range(130, 235, 6)], fill='#e8b98a', width=12)
    elif motif == 'plane':
        d.ellipse((880, 90, 1120, 330), fill='#ffd9a0')
        d.polygon([(780, 400), (1180, 250), (1210, 275), (1050, 380), (1080, 500), (1040, 505), (960, 420), (860, 450), (800, 430)], fill='white')
    elif motif == 'bars':
        for k, v in enumerate((120, 230, 330, 200, 280, 150, 90)):
            d.rounded_rectangle((800 + k * 62, 320 - v / 2, 836 + k * 62, 320 + v / 2), 18, fill=pale if k % 2 else '#ffb45a')
    elif motif == 'star':
        for (a, b), r in zip(((1000, 300), (840, 170), (1150, 440), (1130, 150)), (150, 60, 70, 40)):
            d.polygon([(a + r * (1 if k % 2 == 0 else .42) * np.sin(k * np.pi / 5), b - r * (1 if k % 2 == 0 else .42) * np.cos(k * np.pi / 5)) for k in range(10)], fill='#ffe06a')
    elif motif == 'fire':
        for r, q in ((190, '#ffb02a'), (125, '#ffe07a'), (60, '#fff6d8')):
            d.polygon([(1000 + r * np.sin(k) * (.75 + .25 * np.cos(5 * k)), 470 - r * 1.05 - r * np.cos(k) * (1.0 if np.cos(k) < 0 else 1.55)) for k in np.linspace(0, 2 * np.pi, 60)], fill=q)
    elif motif == 'hill':
        for k, q in enumerate(('#bfe3c4', '#6fb98c', '#1d6b55')):
            d.polygon([(700 + k * 70, 640), (900 + k * 90, 180 + k * 110), (1130 + k * 90, 640)], fill=q)
    elif motif == 'ring':
        for q in (890, 1110):
            d.ellipse((q - 95, 215, q + 95, 405), outline=pale, width=24)
        d.arc((960, 270, 1040, 340), 180, 360, fill=pale, width=20)
    else:
        d.ellipse((860, 160, 1140, 440), fill=pale)
        d.ellipse((930, 130, 1190, 390), fill=low)
    write(d, (60, 270), text, 'black', 190, 'white', anchor='lm', fit=700)
    write(d, (66, 440), sub, 'sans', 72, pale, 700, anchor='lm', fit=680)
    return im.resize((640, 320), Image.LANCZOS)


def clear(w, h):
    im = Image.new('RGBA', (w, h), (255, 255, 255, 0))
    return im, ImageDraw.Draw(im)


def sprites():
    out = {
        'g_sejong': guide(('서대문', 'Seodaemun'), ('광화문', 'Gwanghwamun'), ('종로', 'Jong-ro'), '세종대로사거리'),
        'g_gate': guide(('독립문', 'Dongnimmun'), None, ('안국역', 'Anguk Stn.'), '사직로 · 율곡로'),
        'g_anguk': guide(None, ('창덕궁', 'Changdeokgung'), ('종각', 'Jonggak'), '우정국로'),
        'g_jonggak': guide(('종로3가', 'Jongno 3-ga'), ('명동', 'Myeong-dong'), ('광화문', 'Gwanghwamun'), '종각사거리'),
        'g_euljiro': guide(('을지로3가', 'Euljiro 3-ga'), ('숭례문', 'Sungnyemun'), ('시청', 'City Hall'), '을지로입구'),
        'g_eulji1': guide(('소공로', 'Sogong-ro'), ('시청', 'City Hall'), ('광화문', 'Gwanghwamun'), '을지로 Eulji-ro'),
        'g_cityhall': guide(('서울역', 'Seoul Stn.'), None, ('광화문', 'Gwanghwamun'), '세종대로'),
    }
    for key, k, e in (('x_sejong', '세종대로사거리', 'Sejong-daero Sageori'), ('x_gate', '광화문', 'Gwanghwamun'), ('x_jonggak', '종각', 'Jonggak'), ('x_anguk', '안국동사거리', 'Anguk-dong Sageori'), ('x_euljiro', '을지로입구', 'Euljiro 1(il)-ga')):
        out[key] = plate(k, e, GREEN).resize((504, 122), Image.LANCZOS)
    for key, k, e in (('n_sejong', '세종대로', 'Sejong-daero'), ('n_yulgok', '율곡로', 'Yulgok-ro'), ('n_ujeong', '우정국로', 'Ujeongguk-ro'), ('n_namdaemun', '남대문로', 'Namdaemun-ro'), ('n_eulji', '을지로', 'Eulji-ro'), ('n_sogong', '소공로', 'Sogong-ro')):
        out[key] = plate(k, e, BLUE, 460, 120).resize((248, 65), Image.LANCZOS)
    # 통제 표지
    im, d = board(520, 520, '#f4f4f2', None)
    d.ellipse((90, 20, 430, 360), fill='#c8102e')
    d.rounded_rectangle((140, 160, 380, 220), 6, fill=WHITE)
    write(d, (260, 418), '진입금지', 'sans', 96, '#15171a', 900)
    write(d, (260, 488), 'NO ENTRY', 'sans', 40, '#15171a', 700)
    out['no_entry'] = im.resize((340, 340), Image.LANCZOS)
    im, d = board(760, 260, '#f28c00', '#15171a', 10, 8)
    write(d, (380, 95), '행사로 교통통제', 'sans', 86, '#15171a', 900)
    write(d, (380, 190), '우회하세요  DETOUR', 'sans', 50, '#15171a', 700)
    out['detour'] = im
    # 광화문 현판: 검은 바탕에 금빛 글자, 오른쪽부터 읽는다.
    im = Image.new('RGBA', (900, 330), '#1c1512')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 899, 329), outline='#5d2015', width=34)
    d.rectangle((34, 34, 865, 295), outline='#b98a35', width=5)
    for i, c in enumerate('門化光'):
        write(d, (190 + i * 260, 158), c, 'serif', 215, '#e2b14e', 900)
    out['hyeonpan'] = im.resize((680, 249), Image.LANCZOS)
    out['council'] = tall('서울특별시의회', '#d9cfb8', '#2c6a57', 'serif')
    for key, text, ground, ink in (('daehanmun', '門漢大', '#e9e2d0', '#15120f'), ('bosingak', '閣信普', '#1c1512', '#e2b14e'), ('bijeon', '殿碑念紀', '#1c1512', '#f1ede2')):
        wide = 120 + len(text) * 260
        im = Image.new('RGBA', (wide, 330), ground)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, wide - 1, 329), outline='#5d2015', width=34)
        for i, c in enumerate(text):
            write(d, (190 + i * 260, 158), c, 'serif', 215, ink, 900)
        out[key] = im.resize((wide * 164 // 330, 164), Image.LANCZOS)
    for key, line, color, k, e in (('subway', '5', '#7b4ba0', '광화문역', 'Gwanghwamun Stn.'), ('sub_anguk', '3', '#e06a10', '안국역', 'Anguk Stn.'), ('sub_jonggak', '1', '#0d3f95', '종각역', 'Jonggak Stn.'),
                                   ('sub_euljiro', '2', '#1f9a48', '을지로입구역', 'Euljiro 1(il)-ga Stn.'), ('sub_cityhall', '1', '#0d3f95', '시청역', 'City Hall Stn.')):
        im, d = board(560, 150, '#f3f3ef', None)
        d.rectangle((0, 0, 559, 16), fill=color)
        d.ellipse((26, 36, 122, 132), outline=color, width=13)
        write(d, (74, 83), line, 'sans', 62, color, 800)
        write(d, (335, 66), k, 'sans', 64, '#15171a', 800, fit=400)
        write(d, (335, 120), e, 'sans', 30, '#15171a', 600)
        out[key] = im
        im, d = board(224, 750, '#2b2e31', None)            # 출입구 앞 기둥: 노란 칸의 열차, 세로로 쓴 역 이름, 노선의 색과 번호
        d.rectangle((0, 0, 223, 180), fill='#f2b21c')
        d.rounded_rectangle((62, 24, 162, 132), 26, fill='#2b2e31')
        d.rounded_rectangle((78, 44, 146, 82), 8, fill='#f2b21c')
        for x in (84, 126):
            d.ellipse((x, 98, x + 14, 112), fill='#f2b21c')
        d.line([(78, 138), (58, 162)], fill='#2b2e31', width=10)
        d.line([(146, 138), (166, 162)], fill='#2b2e31', width=10)
        name_ = k.removesuffix('역')
        for i, c in enumerate(name_):
            step = min(390 / len(name_), 112)
            write(d, (112, 390 + (i - (len(name_) - 1) / 2) * step), c, 'sans', int(step * 1.02), '#f6f6f2', 800)
        d.ellipse((52, 612, 172, 732), fill=color)
        write(d, (112, 670), line, 'sans', 92, 'white', 900)
        out[f'pole_{key}'] = im.resize((149, 500), Image.LANCZOS)
    for i in range(1, 13):                                   # 출구 번호
        im, d = board(150, 150, '#f6c614', None)
        write(d, (75, 72), str(i), 'sans', 118, '#15171a', 900)
        out[f'exit_{i}'] = im
    im, d = board(560, 700, '#e8f0f2', None)
    d.rectangle((0, 0, 559, 130), fill='#0a5a9c')
    write(d, (280, 65), '버스 노선 안내', 'sans', 62, weight=800)
    for i in range(6):
        c = ('#0068b7', '#53b332', '#0068b7', '#53b332', '#c8102e', '#0068b7')[i]
        d.rounded_rectangle((34, 165 + i * 86, 190, 225 + i * 86), 12, fill=c)
        write(d, (112, 195 + i * 86), ('간선', '지선', '간선', '지선', '광역', '간선')[i], 'sans', 36, weight=700)
        d.line((220, 195 + i * 86, 520, 195 + i * 86), fill='#8d979c', width=6)
        for k in range(5):
            d.ellipse((214 + k * 74, 187 + i * 86, 230 + k * 74, 203 + i * 86), fill='#33393d')
    out['routes'] = im.resize((272, 340), Image.LANCZOS)
    # 가상 상호
    for key, row in {
        's_cafe': ('달빛한잔', 'COFFEE & TEA', '#2b211b', '#ffd9a0', 'gowun'), 's_soup': ('온기국밥', None, '#7d1a14', '#fff0d8', 'black'), 's_bag': ('느루가방', 'BAGS', '#1d3b34', '#f0ead8', 'song'),
        's_pharmacy': ('해솔약국', None, '#f4f5f2', '#1c8a4d', 'dohyeon'), 's_bakery': ('소담빵집', 'BAKERY', '#f0e2c6', '#5a3218', 'jua'), 's_mart': ('늘곁편의점', '24', '#17588f', '#ffffff', 'dohyeon'),
        's_noodle': ('고운면옥', None, '#e9e2d2', '#1d1a18', 'brush'), 's_print': ('바른인쇄 · 복사', None, '#f5c518', '#15171a', 'sans'),
    }.items():
        out[key] = shop(*row)
    names = [(kind, n) for kind, row in SHOPS.items() for n in row.split()]
    for i, (kind, n) in enumerate(names):
        out[f'h_{kind}_{i}'] = shop(n, None, *INKS[i * 5 % len(INKS)], FACES[i * 4 % len(FACES)]).resize((448, 98), Image.LANCZOS)
    for i, n in enumerate(TALL):
        out[f'v_{i}'] = tall(n, *INKS[(i * 3 + 1) % len(INKS)], FACES[i * 2 % 8])
    for i, n in enumerate(WINDOWS):                          # 바탕 없이 창유리에 붙인 글자
        im, d = clear(512, 150)
        write(d, (256, 72), n, ('dohyeon', 'black', 'jua')[i % 3], 128, ('#ffffff', '#ffd23a', '#ff6a4a', '#7fe08a', '#7ac8ff')[i * 2 % 5], fit=496)
        out[f'w_{i}'] = im.resize((256, 75), Image.LANCZOS)
    for i, row in enumerate(ADS):
        out[f'ad_{i}'] = advert(*row)
    for i, (big, small, top, low) in enumerate((('한글의밤', '광화문광장', '#17305c', '#4a78b8'), ('겨울빛길', '걷고 싶은 서울', '#5a1a2c', '#c86a4a'), ('밤의궁궐', '달빛 산책', '#12382f', '#5a9a72'), ('광장음악회', '토요일 저녁', '#3a2458', '#a070b8'))):
        t = np.linspace(0, 1, 720)[:, None, None]             # 광장의 배너
        rgb = lambda c: np.array([int(c[k:k + 2], 16) for k in (1, 3, 5)], float)
        im = Image.fromarray(np.uint8(np.broadcast_to(rgb(top) * (1 - t) + rgb(low) * t, (720, 240, 3)))).convert('RGBA')
        d = ImageDraw.Draw(im)
        d.ellipse((60, 40, 180, 160), fill='#fff0c8')
        d.ellipse((90, 26, 200, 136), fill=top)
        for j, c in enumerate(big):
            step = min(420 / len(big), 100)
            write(d, (120, 215 + (j + .5) * step), c, 'song', int(step * 1.0), WHITE)
        write(d, (120, 676), small, 'sans', 32, WHITE, 700, fit=216)
        out[f'ban_{i}'] = im.resize((160, 480), Image.LANCZOS)
    # 노면 글자: 흰 칠. 멀리서 보이게 길이로 늘려 칠하므로 여기서는 납작하다.
    im, d = clear(300, 300)
    write(d, (150, 146), '50', 'sans', 235, 'white', 800)
    out['p_50'] = im
    im, d = clear(300, 300)
    write(d, (150, 146), '30', 'sans', 235, 'white', 800)
    out['p_30'] = im
    im, d = clear(300, 300)                                  # 가로변 버스전용차로: 07:00부터 21:00까지
    for y, text in ((48, '07:00'), (146, '21:00'), (246, '버스전용')):
        write(d, (150, y), text, 'sans', 88 if y < 200 else 76, 'white', 800)
    out['p_bus'] = im
    im, d = clear(160, 300)
    d.polygon([(80, 10), (150, 150), (80, 290), (10, 150)], outline='white', width=22)
    out['p_diamond'] = im
    im, d = clear(120, 300)
    arrow(d, (60, 296), (60, 8), 26, 'white')
    out['p_ahead'] = im
    for sign, key in ((1, 'p_right'), (-1, 'p_left')):
        im, d = clear(200, 300)
        d.line([(100 - sign * 40, 296), (100 - sign * 40, 120), (100 + sign * 15, 90)], fill='white', width=26, joint='curve')
        arrow(d, (100 - sign * 30, 100), (100 + sign * 92, 70), 24, 'white')
        out[key] = im
    im, d = clear(420, 150)
    write(d, (210, 72), '천천히', 'sans', 138, 'white', 800)
    out['p_slow'] = im
    for i, text in enumerate(('시청', '을지로')):
        im, d = clear(300, 200)
        write(d, (150, 96), text, 'sans', 150 if i == 0 else 104, 'white', 800)
        out[f'p_to{i}'] = im
    for digit in '0123456789':                               # 광장 연표 띠의 연도에 쓰는 숫자
        im, d = clear(44, 70)
        write(d, (22, 33), digit, 'sans', 62, '#d9d6cc', 700)
        out[f'y_{digit}'] = im
    im, d = board(300, 72, '#eef2f5', None)                  # 광교 은행 옥상의 흰 간판 상자. 글자와 상표는 없다
    d.rectangle((0, 50, 299, 60), fill='#2f6fb5')
    out['roofbox'] = im
    return out


def main():
    sheet = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    x = y = tall = 0
    rows = {}
    for name, im in sorted(sprites().items(), key=lambda item: -item[1].height):
        w, h = im.size
        if x + w > SIZE:
            x, y, tall = 0, y + tall + 8, 0
        if y + h > SIZE:
            raise SystemExit('간판 그림이 넘친다')
        sheet.paste(im, (x, y))
        a = np.asarray(im).astype(float) / 255
        light = np.where(a[..., :3] <= .04045, a[..., :3] / 12.92, ((a[..., :3] + .055) / 1.055) ** 2.4)
        rows[name] = [x, y, w, h, *[round(float(v), 3) for v in (light * a[..., 3:]).mean((0, 1))]]
        x, tall = x + w + 8, max(tall, h)
    print(f'간판 그림 {len(rows)}장, 높이 {y + tall}/{SIZE}')
    WORK.mkdir(parents=True, exist_ok=True)
    sheet.save(PUBLIC / 'signs.webp', quality=84, method=6)
    sheet.save(WORK / 'signs.png')
    (WORK / 'signs.json').write_text(json.dumps(rows))


if __name__ == '__main__':
    main()
