/**
 * 간판·광고·표지를 HTML로 조판하고 Chrome으로 찍어 아틀라스를 만든다. 업소와 상표는 모두 지어낸 것이고, 지명과 도로 표지만 실제 이름이다.
 *   node tools/city/look/signs.ts        → .cache/signs/{signs,screens}.png, atlas.json
 * 글꼴은 .cache/fonts의 OFL 글꼴이다(tools/city/look/download.sh).
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = new URL('../../../', import.meta.url);
const OUT = new URL('.cache/signs/', ROOT);
mkdirSync(OUT, { recursive: true });

interface Sprite { id: string; kind: string; w: number; h: number; html: string; meta?: Record<string, unknown> }
const sprites: Sprite[] = [];
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];

// ── 세로 돌출 간판 ─────────────────────────────────────────────
// [큰 글자, 작은 글자, 바탕, 글자색, 강조색, 글꼴, 모양]
type Blade = [string, string, string, string, string, string, string];
const BLADES: Blade[] = [
  ['居酒屋とり松', '炭火やきとり', '#c8161d', '#fff', '#ffd84a', 'Reggae', 'cap'],
  ['カラオケ', 'うたの森', '#1546b8', '#fff', '#ffe600', 'Dela', 'cap'],
  ['麺屋 龍神', '豚骨醤油', '#111', '#ffcf33', '#e0261b', 'YujiB', 'foot'],
  ['個室居酒屋', '月あかり', '#1c1230', '#f7d38a', '#a3416b', 'Shippori', 'line'],
  ['焼肉 牛王', '和牛一頭買い', '#a10f14', '#fff', '#f3c14b', 'Yuji', 'cap'],
  ['くすり', 'さくら薬局', '#fff', '#d5121e', '#17a05a', 'Rounded', 'cross'],
  ['マッサージ', 'もみ処 ほぐし庵', '#0f7a55', '#fff', '#ffe97a', 'Zen', 'foot'],
  ['美容室', 'hair LUMINA', '#f6f4ef', '#222', '#c79a5b', 'Serif', 'line'],
  ['ネットカフェ', '24時間営業', '#ffd400', '#1a1a1a', '#e4002b', 'Dela', 'foot'],
  ['寿司', '海鮮 魚河岸屋', '#123a72', '#fff', '#e8463a', 'YujiB', 'cap'],
  ['占い館', '月の雫', '#46176b', '#ffe28a', '#ff7fd0', 'Kaisei', 'line'],
  ['ラーメン', '一番星', '#e60012', '#fff', '#ffe600', 'Potta', 'cap'],
  ['歯科', 'しぶやステーション歯科', '#fff', '#0b72b8', '#39b7d8', 'Rounded', 'foot'],
  ['金券・切手', 'チケットのマルヨシ', '#ffe100', '#d6001c', '#1a1a1a', 'Dela', 'foot'],
  ['鳥だし中華そば', '麺処 すずめ', '#f3ead6', '#3a1c10', '#b3271e', 'YujiB', 'line'],
  ['BAR', 'Night Owl  5F', '#0c0c10', '#ff4f7b', '#5ad1ff', 'Monoton', 'neon'],
  ['英会話', 'ブリッジ外語学院', '#0a56a8', '#fff', '#ff9a1f', 'Zen', 'foot'],
  ['まんが喫茶', 'こもれび', '#118a3e', '#fff', '#fff04a', 'Mochiy', 'foot'],
  ['餃子酒場', '肉汁パンダ軒', '#f39800', '#fff', '#8b1a10', 'Rock', 'cap'],
  ['整体', '姿勢ラボ', '#fff', '#1c7f8a', '#f0a030', 'Zen', 'line'],
  ['もつ鍋', '博多 はなれ', '#2a0f0c', '#ffb64a', '#c8281e', 'Yuji', 'line'],
  ['ダーツ＆ビリヤード', 'CROSS POINT', '#101418', '#35e0a1', '#ff3f6e', 'Dela', 'neon'],
  ['質屋', 'ブランド買取 すみだ屋', '#ffef3a', '#c60018', '#1b2f86', 'Dela', 'foot'],
  ['しゃぶしゃぶ', '食べ放題 鍋ゆう', '#7c1220', '#fff', '#f4c76a', 'Shippori', 'cap'],
  ['眼科', 'コンタクト即日', '#fff', '#1a4fa0', '#e64b8a', 'Rounded', 'foot'],
  ['古着', 'VINTAGE MOTH', '#ede2c4', '#24382c', '#cf4a2a', 'Rock', 'line'],
  ['沖縄料理', 'ゆいまーる', '#0c7fae', '#fff', '#ffd23a', 'Potta', 'cap'],
  ['串カツ', '大衆酒場 まるはち', '#ffd200', '#c5161d', '#1a1a1a', 'Reggae', 'cap'],
  ['脱毛サロン', 'シルクリリー', '#f9d5de', '#9c2f57', '#ffffff', 'Kiwi', 'line'],
  ['ホルモン', '炭焼 どん源', '#1a1a1a', '#ff5a24', '#ffd23a', 'YujiB', 'foot'],
  ['珈琲', '喫茶 リラ', '#3a2114', '#f2d9a8', '#c4813a', 'Antique', 'line'],
  ['タピオカ', '茶々日和', '#f4c9a0', '#5b2d1b', '#fff', 'Mochiy', 'foot'],
  ['学習塾', '進学ゼミナール 明星', '#ed6d00', '#fff', '#fff04a', 'Zen', 'foot'],
  ['立呑処', '酒場 ひょうたん', '#efe0bd', '#7b1a12', '#1a1a1a', 'YujiB', 'line'],
  ['ゲームセンター', 'PLAY PARK', '#e4007f', '#fff', '#00e0ff', 'Dela', 'neon'],
  ['韓国料理', 'ソウルの台所', '#d3222a', '#fff', '#2fb36a', 'Potta', 'cap'],
  ['海鮮丼', '築地から毎日直送', '#0b3f8f', '#fff', '#ff8a3a', 'Reggae', 'foot'],
  ['ジム24', 'IRON WORKS', '#0d0d0f', '#f5ff3a', '#fff', 'Dela', 'foot'],
  ['お好み焼', '鉄板 ひろし', '#8f1d14', '#ffe9b0', '#f5a623', 'Reggae', 'cap'],
  ['時計買取', '高価査定', '#101a3c', '#ffd86a', '#fff', 'Serif', 'foot'],
  ['内科・皮膚科', '神南クリニック', '#fff', '#00806a', '#8fd0c0', 'Zen', 'foot'],
  ['らーめん横丁', 'B1F', '#f7b500', '#a3000f', '#1a1a1a', 'YujiB', 'cap'],
  ['ライブハウス', 'club ECHOES', '#090909', '#f0f0f0', '#e4002b', 'Rampart', 'neon'],
  ['漢方薬局', '延寿堂', '#0b5a3a', '#f8eccb', '#d8a53c', 'Antique', 'line'],
  ['天ぷら', '江戸前 てん吉', '#f6eedc', '#152b52', '#d08a1f', 'Yuji', 'line'],
  ['レンタル会議室', '1時間から', '#0091c8', '#fff', '#ffe600', 'Zen', 'foot'],
  ['エステ', 'サロン ド マリエ', '#fff', '#b3266b', '#f7a8c8', 'Kaisei', 'line'],
  ['ワイン食堂', 'ポルトローネ', '#4b0f22', '#f4e2c2', '#c99a4a', 'Kaisei', 'cap'],
  ['スマホ修理', '即日・データそのまま', '#ff5a00', '#fff', '#111', 'Dela', 'foot'],
  ['台湾小籠包', '福々茶楼', '#b3141b', '#ffd95a', '#0b6b4b', 'Antique', 'cap'],
  ['着物レンタル', '花ごろも', '#efd3e0', '#6a1b4d', '#c7913f', 'Shippori', 'line'],
  ['牛たん', '仙台 伊達や', '#14284b', '#fff', '#c8102e', 'YujiB', 'cap'],
  ['ヨガ', 'studio Nagi', '#dfeee6', '#1f6152', '#f2b14a', 'Kiwi', 'line'],
  ['楽器', 'ギターの森', '#231815', '#ffcf4a', '#e4572e', 'Rock', 'foot'],
  ['背脂まぜそば', '破天荒', '#ffe400', '#111', '#e60012', 'Potta', 'foot'],
  ['鍵・合鍵', '靴修理もどうぞ', '#e60012', '#fff', '#ffe600', 'Dela', 'foot'],
  ['おでん', '小料理 ゆき', '#fbf3df', '#8c1d18', '#2d3a4a', 'YujiB', 'line'],
  ['ネイル', 'atelier Pétale', '#ffc2d6', '#fff', '#c43b78', 'Pacifico', 'foot'],
  ['司法書士', '渋谷みやます事務所', '#f4f6f8', '#17365f', '#b59b5a', 'Serif', 'foot'],
  ['火鍋', '紅龍房', '#5a0b12', '#ffcb4d', '#ff3b2a', 'Antique', 'cap'],
  ['コスプレ', '貸衣装 ミルフィーユ', '#7a3cc8', '#fff', '#ffe14a', 'Mochiy', 'foot'],
  ['そば・うどん', '信州 山久', '#1f3b2d', '#f5ecd4', '#c9a55c', 'YujiB', 'line'],
  ['チーズダッカルビ', 'とろけるキッチン', '#ff8a00', '#fff', '#d0021b', 'Mochiy', 'foot'],
  ['占いカフェ', '星読み', '#141a4a', '#f7e29a', '#8fa8ff', 'Kiwi', 'neon'],
];
const FONT: Record<string, string> = {};
const faces = readdirSync(new URL('.cache/fonts/', ROOT)).filter((f) => f.endsWith('.ttf'));
const alias: Record<string, string> = {
  Reggae: 'ReggaeOne', Dela: 'DelaGothicOne', YujiB: 'YujiBoku', Yuji: 'YujiSyuku', Shippori: 'ShipporiMincho', Rounded: 'MPLUSRounded1c', Zen: 'ZenKakuGothicNew',
  Serif: 'NotoSerifJP', Kaisei: 'KaiseiDecol', Potta: 'PottaOne', Mochiy: 'MochiyPopOne', Rock: 'RocknRollOne', Kiwi: 'KiwiMaru', Antique: 'ZenAntique', Monoton: 'Monoton',
  Rampart: 'RampartOne', Pacifico: 'Pacifico', Sans: 'NotoSansJP', Bebas: 'BebasNeue', Righteous: 'Righteous', Oswald: 'Oswald', Abril: 'AbrilFatface', Dot: 'DotGothic16', Train: 'TrainOne', Hachi: 'HachiMaruPop',
};
for (const [name, start] of Object.entries(alias)) {
  const file = faces.find((f) => f.startsWith(start));
  if (!file) throw new Error(`글꼴이 없습니다: ${start}`);
  FONT[name] = `@font-face{font-family:'${name}';src:url('../fonts/${file}');font-weight:100 900}`;
}
const font = (name: string) => `font-family:'${name}','Sans','Dela'`;

/** 상자에 꼭 맞게 글자를 키우거나 줄인다. 브라우저에서 .fit을 찾아 처리한다. */
const fit = (text: string, w: number, h: number, css: string, vertical = false) =>
  `<div class="fit" style="width:${w}px;height:${h}px"><span style="${vertical ? 'writing-mode:vertical-rl;text-orientation:upright;' : ''}${css}">${text}</span></div>`;

BLADES.forEach(([main, sub, bg, fg, accent, face, shape], i) => {
  const w = 128, h = main.length > 6 ? 640 : main.length <= 2 ? 448 : 512;
  const latin = /^[A-Z]+$/.test(main);
  const glow = shape === 'neon' ? `text-shadow:0 0 4px ${fg},0 0 14px ${fg}` : '';
  const head = shape === 'cap' ? 92 : shape === 'cross' ? 118 : 0;
  const foot = shape === 'foot' || shape === 'neon' ? 104 : shape === 'line' ? 84 : 0;
  const body = h - 24 - head - foot;
  const lattice = i % 5 === 0 ? `background-image:repeating-linear-gradient(0deg,#00000014 0 1px,transparent 1px 64px)` : '';
  const html = `<div style="width:${w}px;height:${h}px;background-color:${bg};${lattice};color:${fg};display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-sizing:border-box;padding:12px 0;${shape === 'line' ? `box-shadow:inset 0 0 0 5px ${accent}` : shape === 'neon' ? `box-shadow:inset 0 0 0 3px ${accent},inset 0 0 22px ${accent}` : ''}">
    ${shape === 'cap' ? `<div style="width:92px;height:80px;border-radius:${i % 2 ? '50%' : '10px'};background:${accent};display:flex;align-items:center;justify-content:center">${fit(sub, 78, 62, `color:${bg === accent ? '#fff' : bg};${font(face)};white-space:normal;line-height:1.05;text-align:center`)}</div>` : ''}
    ${shape === 'cross' ? `<svg width="98" height="98" viewBox="0 0 98 98"><path d="M34 6h30v28h28v30H64v28H34V64H6V34h28z" fill="${accent}"/></svg>` : ''}
    ${fit(main, latin ? 100 : 108, body, `${font(face)};${glow}`, true)}
    ${foot ? `<div style="width:100%;height:${foot - 14}px;${shape === 'line' ? '' : shape === 'neon' ? `color:${accent}` : `background:${accent};color:${bg}`};display:flex;align-items:center;justify-content:center;margin-bottom:${shape === 'foot' ? -12 : 0}px">${fit(sub, 108, foot - 30, `${font('Zen')};white-space:normal;line-height:1.15;text-align:center;font-weight:700`)}</div>` : ''}
    ${shape === 'cross' ? fit(sub, 110, 40, font('Rounded')) : ''}
  </div>`;
  sprites.push({ id: `blade${i}`, kind: 'blade', w, h, html });
});

// ── 매장 위의 가로 간판. room은 매장 안의 그림 번호(rooms.py) ───────────
type Fascia = [string, string, string, string, string, string, number];
const FASCIAS: Fascia[] = [
  ['デイリーストア 花丸', 'OPEN 24 HOURS', 'linear-gradient(#fff 0 58%,#0a8f4d 58% 78%,#f28c00 78%)', '#0a6b3c', '#0a8f4d', 'Rounded', 0],
  ['まちかどマート', '酒・たばこ・ATM', 'linear-gradient(#1a57b5 0 22%,#fff 22% 80%,#e4002b 80%)', '#1a57b5', '#e4002b', 'Rounded', 0],
  ['ミニマート 青空', '24h', 'linear-gradient(#35a6e0 0 25%,#fff 25%)', '#0a5fa8', '#ff8a00', 'Mochiy', 0],
  ['くすりのサンライズ', '薬・化粧品・日用品', '#ffe100', '#d5001c', '#0a56a8', 'Dela', 1],
  ['ドラッグ ひまわり', '免税 TAX FREE 薬', '#fff', '#e4007f', '#0a9a4a', 'Dela', 1],
  ['クスリの銀杏堂', '処方せん受付', '#0b8a4a', '#fff', '#ffe600', 'Dela', 1],
  ['コスメ&ドラッグ PINKY', '免税', '#ff5fa2', '#fff', '#fff36a', 'Mochiy', 1],
  ['らーめん 一番星', '濃厚味噌・替玉一杯無料', '#c4141a', '#fff', '#ffe04a', 'Potta', 2],
  ['麺屋 龍神', '豚骨醤油', '#141414', '#ffcf33', '#e0261b', 'YujiB', 2],
  ['中華そば すずめ', '創業昭和三十八年', '#f1e4c6', '#8a1a12', '#3a1c10', 'YujiB', 2],
  ['炭火やきとり とり松', '大衆酒場', '#7a1410', '#ffe9c0', '#ffb400', 'Reggae', 3],
  ['大衆酒場 まるはち', '生ビール 串カツ 煮込み', '#f6d400', '#c5161d', '#111', 'Reggae', 3],
  ['海鮮居酒屋 魚河岸屋', '産地直送', '#0b3a7a', '#fff', '#ff5a3a', 'YujiB', 3],
  ['立呑処 ひょうたん', '昼から営業', '#3c2415', '#f3dcae', '#c8281e', 'YujiB', 3],
  ['NORTHLANE', 'APPAREL', '#f7f7f5', '#111', '#111', 'Oswald', 4],
  ['atelier moss', 'womens / unisex', '#22302a', '#eee8d8', '#c9a55c', 'Abril', 4],
  ['KUMO GENERAL SUPPLY', 'TOKYO', '#111', '#fff', '#fff', 'Bebas', 5],
  ['VINTAGE MOTH', '古着 買取・販売', '#d9c79a', '#24382c', '#cf4a2a', 'Righteous', 5],
  ['OTOWA DENIM', 'since 1981', '#17264a', '#f5efe0', '#c98a3a', 'Bebas', 5],
  ['珈琲 リラ', 'COFFEE & SAND', '#33190e', '#f2d9a8', '#c4813a', 'Antique', 6],
  ['Cafe Komorebi', 'espresso · cake', '#e9dfcb', '#40301f', '#7a8b4a', 'Pacifico', 6],
  ['STAND NAGI', 'COFFEE ROASTER', '#1d5a55', '#fff', '#f2c14a', 'Righteous', 6],
  ['靴のマルゴ', 'SNEAKERS & SHOES', '#e60012', '#fff', '#ffe600', 'Dela', 7],
  ['KICKS DEPOT', 'スニーカー専門店', '#0d0d0d', '#ff5a1f', '#fff', 'Righteous', 7],
  ['Fleur de Peau', 'BEAUTY & COSMETICS', '#f7dfe4', '#8f3350', '#c9a13a', 'Abril', 8],
  ['ゲームセンター PLAY PARK', 'クレーンゲーム 1F-4F', 'linear-gradient(90deg,#e4007f,#5a2ad0,#0090e0)', '#fff', '#ffe600', 'Dela', 9],
  ['プリズム', 'プリントシール & カプセルトイ', 'linear-gradient(90deg,#ffb0d8,#c8a0ff,#9ad8ff)', '#fff', '#e4007f', 'Mochiy', 9],
  ['中古レコード 針音堂', 'CD・レコード 高価買取', '#f3c51d', '#1a1a1a', '#c23a2c', 'Rock', 10],
  ['本 文栄書房', '雑誌・コミック・文庫', '#0f4c81', '#fff', '#ffe08a', 'Serif', 10],
  ['牛めし 大福屋', '牛丼・カレー・定食', '#e06a00', '#fff', '#fff04a', 'Potta', 11],
  ['カレーハウス 山吹', '辛さ選べます', '#f5b800', '#7a1f0c', '#d2001a', 'Rock', 11],
  ['そば処 山久', 'かき揚げそば・うどん', '#1f3b2d', '#f5ecd4', '#c9a55c', 'YujiB', 11],
  ['天文堂時計店', 'WATCH & JEWELRY', '#15151a', '#e2c17a', '#e2c17a', 'Serif', 12],
  ['金・プラチナ買取 すみだ屋', '質・ブランド', '#ffe600', '#c60018', '#1b2f86', 'Dela', 12],
  ['モバイルポート', 'スマートフォン', '#fff', '#0a6ad0', '#ff5a00', 'Rounded', 13],
  ['スマホ修理のピコ', 'iケース・フィルム', '#ff5a00', '#fff', '#111', 'Mochiy', 13],
  ['東都みらい信用金庫', 'ATM', '#0b6b55', '#fff', '#9fe0c0', 'Zen', 14],
  ['あおば不動産', '賃貸・売買・事業用', '#12a05a', '#fff', '#ffe600', 'Zen', 14],
  ['旅行 スカイトラベル', '国内・海外・格安航空券', '#0077c8', '#fff', '#ffe04a', 'Zen', 14],
  ['スマホの明視堂', '画面修理 30分', '#fff', '#1b2f86', '#e60012', 'Rounded', 13],
  ['しずくモバイル', '格安スマホ・SIM', '#0a0a0a', '#7ae0ff', '#fff', 'Zen', 13],
  ['たい焼き 福ふく', '一丁焼き', '#f7efdc', '#a3271c', '#a3271c', 'Yuji', 11],
  ['コスメ Lollipop', 'ネイル・コスメ', '#ff8fbd', '#fff', '#fff36a', 'Pacifico', 8],
  ['ハンバーガー BIG JACK', '100% BEEF', '#c8102e', '#fff', '#ffc72c', 'Righteous', 11],
  ['回転寿司 うみまる', '一皿 120円から', '#0a4fa0', '#fff', '#ff4a3a', 'Potta', 11],
  ['喫茶 みどりの窓', 'COFFEE', '#24573a', '#fff', '#ffd1dc', 'Kaisei', 6],
  ['洋服と小物 ことり', 'boutique', '#fdf6e6', '#48617a', '#e8806a', 'Hachi', 4],
  ['無国籍食堂 サバイ', 'タイ・ベトナム料理', '#0f8a7a', '#ffe9a0', '#ff5a3a', 'Rock', 3],
  ['ゲームのスター会館', 'プライズ新入荷', 'linear-gradient(#ffd400,#ff7a00)', '#d0001c', '#fff', 'Dela', 9],
  ['ベーカリー こむぎ', '焼きたてパン', '#c98a4a', '#fff8e8', '#5a3015', 'Kiwi', 6],
];
FASCIAS.forEach(([main, sub, bg, fg, accent, face, room], i) => {
  const w = 512, h = 88, side = i % 3;
  const badge = `<div style="background:${accent};color:${accent.toLowerCase() === '#fff' ? '#111' : bg.startsWith('linear') || accent === fg ? '#fff' : bg};border-radius:${i % 2 ? 8 : 40}px;padding:4px 10px;display:flex">${fit(sub, 118, 44, `${font('Zen')};white-space:normal;text-align:center;line-height:1.15;font-weight:700`)}</div>`;
  const title = fit(main, side === 2 ? 440 : 330, side === 2 ? 46 : 70, `${font(face)}`);
  sprites.push({
    id: `fascia${i}`, kind: 'fascia', w, h, meta: { room },
    html: `<div style="width:${w}px;height:${h}px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;gap:12px;${side === 2 ? 'flex-direction:column;gap:7px' : ''}">${side === 1 ? badge + title : side === 0 ? title + badge : `${title}<div style="color:${accent === bg ? fg : accent};height:17px;display:flex">${fit(sub, 420, 17, `${font('Zen')};letter-spacing:.2em;font-weight:700`)}</div>`}</div>`,
  });
});

// ── 층별 업소 안내판 ───────────────────────────────────────────
const TENANTS: [string, string, string, string][] = [
  ['カラオケ うたの森', '#1546b8', '#fff', 'Dela'], ['個室居酒屋 月あかり', '#1c1230', '#f7d38a', 'Shippori'], ['ダーツバー CROSS POINT', '#101418', '#35e0a1', 'Rock'],
  ['美容室 hair LUMINA', '#f6f4ef', '#222', 'Serif'], ['渋谷みやます歯科', '#fff', '#0b72b8', 'Rounded'], ['もみ処 ほぐし庵', '#0f7a55', '#fff', 'Zen'], ['占い館 月の雫', '#46176b', '#ffe28a', 'Kaisei'],
  ['焼肉 牛王', '#a10f14', '#fff', 'Yuji'], ['ワイン食堂 ポルトローネ', '#4b0f22', '#f4e2c2', 'Kaisei'], ['ネイル atelier Pétale', '#ffc2d6', '#a02a60', 'Kiwi'], ['まんが喫茶 こもれび', '#118a3e', '#fff', 'Mochiy'],
  ['餃子酒場 肉汁パンダ軒', '#f39800', '#fff', 'Rock'], ['Bar Night Owl', '#0c0c10', '#ff7f9b', 'Pacifico'], ['ブリッジ外語学院', '#0a56a8', '#fff', 'Zen'], ['もつ鍋 博多はなれ', '#2a0f0c', '#ffb64a', 'Yuji'],
  ['神南クリニック 内科', '#fff', '#00806a', 'Zen'], ['ヨガ studio Nagi', '#dfeee6', '#1f6152', 'Kiwi'], ['韓国料理 ソウルの台所', '#d3222a', '#fff', 'Potta'], ['レンタル会議室', '#0091c8', '#fff', 'Zen'],
  ['スナック 葵', '#5a2a7a', '#ffd8f0', 'Kaisei'], ['しゃぶしゃぶ 鍋ゆう', '#7c1220', '#fff', 'Shippori'], ['貸衣装 ミルフィーユ', '#7a3cc8', '#fff', 'Mochiy'], ['テナント募集中', '#e8e8e4', '#5a5a5a', 'Zen'], ['串カツ まるはち', '#ffd200', '#c5161d', 'Reggae'],
];
for (let i = 0; i < 18; i++) {
  const floors = 6 + (i % 4), w = 160, h = 64 * floors;
  const rows = [...TENANTS].sort(() => random() - .5).slice(0, floors);
  sprites.push({
    id: `directory${i}`, kind: 'directory', w, h,
    html: `<div style="width:${w}px;height:${h}px;background:#16181a">${rows.map(([name, bg, fg, face], k) => {
      const floor = floors - k - (i % 3 === 0 ? 1 : 0);
      return `<div style="height:60px;margin-bottom:4px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;gap:4px"><b style="font:700 19px 'Oswald';width:26px;text-align:center">${floor === 0 ? 'B1' : `${floor}F`}</b>${fit(name, 118, 46, `${font(face)};white-space:normal;line-height:1.12;text-align:center`)}</div>`;
    }).join('')}</div>`,
  });
}

// ── 큰 광고. 그림은 SVG로 그린다 ────────────────────────────────
const can = (a: string, b: string, name: string) => `<svg viewBox="0 0 120 220" style="height:92%"><defs><linearGradient id="g${name}"><stop offset="0" stop-color="#0007"/><stop offset=".18" stop-color="#fff8"/><stop offset=".35" stop-color="#fff0"/><stop offset=".8" stop-color="#0003"/><stop offset="1" stop-color="#0009"/></linearGradient></defs>
<path d="M18 20 Q60 6 102 20 L110 38 V190 Q108 206 96 212 H24 Q12 206 10 190 V38Z" fill="${a}"/><path d="M10 120 Q60 70 110 104 V190 Q108 206 96 212 H24 Q12 206 10 190Z" fill="${b}"/><ellipse cx="60" cy="18" rx="42" ry="8" fill="#cfd4d8"/><text x="60" y="98" text-anchor="middle" font-family="Dela" font-size="26" fill="#fff" transform="rotate(-90 60 110)">${name}</text><path d="M18 20 Q60 6 102 20 L110 38 V190 Q108 206 96 212 H24 Q12 206 10 190 V38Z" fill="url(#g${name})"/></svg>`;
const bottle = (a: string, b: string) => `<svg viewBox="0 0 160 220" style="height:88%"><rect x="62" y="6" width="36" height="42" rx="4" fill="#e9d9a8"/><rect x="68" y="46" width="24" height="14" fill="#b99a4a"/><rect x="18" y="58" width="124" height="150" rx="16" fill="${a}"/><rect x="30" y="92" width="100" height="106" rx="9" fill="${b}"/><rect x="26" y="66" width="13" height="134" rx="6" fill="#fff9"/><rect x="124" y="66" width="6" height="134" rx="3" fill="#fff6"/></svg>`;
const phone = (a: string, b: string) => `<svg viewBox="0 0 130 230" style="height:94%"><defs><linearGradient id="p${a.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="6" y="4" width="118" height="222" rx="20" fill="#111"/><rect x="12" y="10" width="106" height="210" rx="15" fill="url(#p${a.slice(1)})"/><circle cx="65" cy="96" r="34" fill="#fff5"/><path d="M12 150 Q50 110 118 160 V205 Q118 220 103 220 H27 Q12 220 12 205Z" fill="#fff4"/><rect x="48" y="16" width="34" height="8" rx="4" fill="#111"/></svg>`;
const sneaker = (a: string, b: string) => `<svg viewBox="0 0 300 170" style="width:92%"><path d="M22 120 Q18 62 40 40 Q66 58 96 44 L150 86 Q210 96 262 108 Q284 114 282 136 H24Z" fill="${a}"/><path d="M21 124 Q19 66 40 40 Q52 49 64 51 L70 124Z" fill="${b}"/><path d="M212 98 Q240 102 262 108 Q284 114 282 134 H236 Q232 112 212 98Z" fill="${b}"/><path d="M96 44 L150 86 L138 96 L84 52Z" fill="#8a8f96"/><g fill="${a}"><circle cx="100" cy="56" r="3"/><circle cx="112" cy="66" r="3"/><circle cx="124" cy="75" r="3"/><circle cx="136" cy="85" r="3"/></g><path d="M18 126 H286 Q288 150 268 152 H34 Q18 150 18 126Z" fill="#fff"/><path d="M18 140 H286 Q284 151 268 152 H34 Q20 151 18 140Z" fill="${b}"/></svg>`;
const burger = `<svg viewBox="0 0 240 190" style="height:86%"><path d="M20 84 Q26 14 120 14 Q214 14 220 84Z" fill="#d98a3a"/><path d="M14 88 H226 Q236 104 214 108 Q190 96 170 110 Q146 98 120 110 Q96 98 70 110 Q46 98 26 108 Q6 104 14 88Z" fill="#5fae3a"/><rect x="18" y="106" width="204" height="24" rx="12" fill="#6a3218"/><path d="M30 104 H214 L176 128 L150 106Z" fill="#ffc72c"/><path d="M22 132 H218 Q220 170 186 172 H54 Q20 170 22 132Z" fill="#c97a30"/><g fill="#f8e2b4"><ellipse cx="80" cy="44" rx="7" ry="4"/><ellipse cx="120" cy="32" rx="7" ry="4"/><ellipse cx="160" cy="46" rx="7" ry="4"/><ellipse cx="140" cy="60" rx="7" ry="4"/><ellipse cx="98" cy="62" rx="7" ry="4"/></g></svg>`;
const wave = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="300" cy="80" r="46" fill="#e8442e"/><g fill="none" stroke="#fff" stroke-width="5"><path d="M-10 230 Q60 120 150 150 Q210 172 190 214 Q170 190 140 206 Q200 250 410 210" fill="#1b4f8a"/><path d="M-10 262 Q80 180 170 236 T410 240" fill="#2b6fae"/><path d="M-10 288 Q90 240 200 276 T410 270" fill="#123a6a"/></g><path d="M250 206 L300 130 L350 206Z" fill="#f4ede0"/><path d="M285 153 L300 130 L315 153 L306 160 L298 152Z" fill="#fff"/></svg>`;
// [바탕, 그림, 큰 글자, 작은 글자, 색, 글꼴, 배치]
type Ad = [string, string, string, string, string, string, 'left' | 'right' | 'under' | 'over'];
const ADS: Ad[] = [
  ['radial-gradient(circle at 30% 40%,#7ff0ff,#0a7ad0 60%,#052a6a)', can('#0a5ad0', '#e8f8ff', 'SHUWA'), 'シュワッと、はじけろ。', '強炭酸レモン SHUWA', '#fff', 'Dela', 'left'],
  ['linear-gradient(135deg,#1a0a24,#5a1a4a 60%,#d06a8a)', bottle('#f0a8c0', '#ffe0ea'), 'NOCTURNE', '夜に咲く、香り。 Maison Hoshino', '#ffe9ef', 'Abril', 'left'],
  ['linear-gradient(160deg,#ffef5a,#ff9a1f)', sneaker('#111', '#ff3a2a'), 'RUN THE NIGHT', '新作 AERO-9 登場 / KICKS DEPOT', '#111', 'Bebas', 'under'],
  ['linear-gradient(120deg,#0a0a1a,#2a2a8a 55%,#a04aff)', phone('#ff7ac8', '#5a7aff'), 'つながる、もっと。', '5G スマホ PORTA 7 予約受付中', '#fff', 'Zen', 'right'],
  ['radial-gradient(circle at 70% 50%,#ffd04a,#d0101a 65%)', burger, '肉、二倍。', 'BIG JACK ダブルバーガー', '#fff', 'Reggae', 'right'],
  ['#e9dfc6', wave, '浮世絵 大展覧会', '上野の森 特別展 1月まで', '#15305a', 'Antique', 'over'],
  ['linear-gradient(135deg,#ffe0ea,#ffb0c8)', bottle('#fff', '#ff8fb0'), 'うるおい、続く。', '高保湿化粧水 しずく肌', '#b02a5a', 'Kaisei', 'right'],
  ['linear-gradient(#030818,#0a2a5a)', '<svg viewBox="0 0 300 200" style="position:absolute;inset:0;width:100%;height:100%"><g fill="#fff">' + Array.from({ length: 70 }, () => `<circle cx="${(random() * 300).toFixed(0)}" cy="${(random() * 200).toFixed(0)}" r="${(random() * 1.4 + .2).toFixed(1)}"/>`).join('') + '</g><circle cx="226" cy="64" r="40" fill="#ffe9a8"/><path d="M0 200 V150 L40 140 V120 H60 V146 L90 138 V100 H112 V150 H140 V128 H168 V156 H200 V134 H226 V160 H300 V200Z" fill="#02040c"/></svg>', '月がきれいな夜だから', '劇場版アニメ「星渡る街」12月25日公開', '#fff', 'Shippori', 'over'],
  ['linear-gradient(135deg,#00c48a,#006a8a)', phone('#fff36a', '#00d0a0'), 'バイト、即決。', 'スキマ時間で働こう ハタラコ', '#fff', 'Mochiy', 'right'],
  ['#111', sneaker('#f2f2f2', '#35e0a1'), 'NORTHLANE', 'WINTER COLLECTION 2026', '#fff', 'Oswald', 'under'],
  ['radial-gradient(circle at 30% 50%,#fff3c0,#f0a000 70%)', can('#e8a000', '#fff', 'MUGI'), 'ぷはーっ、の音。', '生ビール MUGI 〈お酒は20歳から〉', '#5a2a00', 'Potta', 'left'],
  ['linear-gradient(90deg,#ff2a6a,#ff8a2a)', '', '渋谷カウントダウン LIVE', '12.31 THU 22:00 START  club ECHOES', '#fff', 'Dela', 'under'],
  ['linear-gradient(135deg,#0a3a2a,#1a7a4a)', can('#1a6a3a', '#e8f4d0', 'OCHA'), 'ひと息、緑茶。', '国産茶葉100% こもれび茶', '#f4ffe0', 'Yuji', 'left'],
  ['linear-gradient(180deg,#8ad0ff,#fff)', '<svg viewBox="0 0 300 200" style="position:absolute;inset:0;width:100%;height:100%"><path d="M60 200 L150 60 L240 200Z" fill="#4a6aa8"/><path d="M122 104 L150 60 L178 104 L166 98 L152 108 L138 98Z" fill="#fff"/><path d="M0 200 Q150 160 300 200Z" fill="#2a8a4a"/></svg>', '次の休み、どこ行く？', '秋の富士山 日帰りバス 6,900円から スカイトラベル', '#0a3a7a', 'Zen', 'over'],
  ['#ffe600', '', '高価買取！', '金・プラチナ・ブランド すみだ屋 本日査定無料', '#d0001c', 'Dela', 'under'],
  ['linear-gradient(135deg,#2a0a5a,#e4007f)', '', '星野ミライ', '1st SINGLE「ネオンの雨」配信中', '#fff', 'Train', 'under'],
];
/** ADS의 번호 → photos/ad_<이름>.webp(AI 생성 사진). 왼쪽에 제품이 있고 오른쪽은 비어 있다. */
const PHOTOS: Record<number, string> = { 0: 'soda', 1: 'perfume', 2: 'sneaker', 3: 'phone', 4: 'burger', 6: 'cosmetics', 9: 'fashion', 10: 'beer', 12: 'greentea', 13: 'travel', 15: 'music' };
const photoAd = (photo: string, [, , main, sub, , face]: Ad, w: number, h: number) => {
  const tall = w / h < 1.15;
  const tw = tall ? w * .88 : w * .44, th = tall ? h * .17 : h * .34;
  // 세로 화면은 제품이 가운데 오도록 자르고 문구를 아래에 둔다.
  return `<div style="position:relative;overflow:hidden;width:${w}px;height:${h}px;background:#000 url('../../tools/city/look/photos/ad_${photo}.webp') ${tall ? '11%' : '0%'} 0%/cover;color:#fff">
    <div style="position:absolute;${tall ? `left:0;right:0;bottom:0;height:46%;background:linear-gradient(transparent,#000c 55%)` : ''}"></div>
    <div style="position:absolute;${tall ? `left:${w * .06}px;bottom:${h * .05}px` : `right:${w * .035}px;top:${h * .2}px`};display:flex;flex-direction:column;align-items:center;gap:${h * .03}px;text-shadow:0 0 ${h * .04}px #000a">${fit(main, tw, th, `${font(face)};white-space:normal;line-height:1.1;text-align:center`)}${fit(sub, tw, h * (tall ? .08 : .15), `${font('Zen')};white-space:normal;line-height:1.25;text-align:center;font-weight:700`)}</div></div>`;
};
const ad = (item: Ad, w: number, h: number) => {
  const photo = PHOTOS[ADS.findIndex((a) => a[2] === item[2])];
  if (photo) return photoAd(photo, item, w, h);
  const [bg, art, main, sub, fg, face, place] = item;
  const wide = place === 'left' || place === 'right';
  const drawn = !!art;
  const picture = !drawn ? '' : place === 'over' ? art : `<div style="flex:0 0 ${wide ? 38 : 50}%;height:${wide ? 100 : 50}%;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 8px 12px #0006)">${art}</div>`;
  const tw = wide ? w * .54 : w * .9, th = wide ? h * .5 : drawn && place !== 'over' ? h * .26 : h * .4;
  const text = `<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:${h * .03}px${place === 'over' ? `;justify-content:space-between;height:${h * .9}px` : ''}">${fit(main, tw, th, `${font(face)};white-space:normal;line-height:1.1;text-align:center`)}<div style="display:flex;${place === 'over' ? `background:${fg};color:${fg === '#fff' ? '#0a1a3a' : '#fff'};padding:${h * .015}px ${w * .02}px` : ''}">${fit(sub, tw, h * .13, `${font('Zen')};white-space:normal;line-height:1.2;text-align:center;font-weight:700`)}</div></div>`;
  return `<div style="position:relative;overflow:hidden;width:${w}px;height:${h}px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:${place === 'over' ? 'flex-start' : 'space-evenly'};flex-direction:${place === 'left' ? 'row' : place === 'right' ? 'row-reverse' : 'column'};${place === 'over' ? `padding-top:${h * .06}px;box-sizing:border-box` : ''}">${picture}${text}</div>`;
};
ADS.forEach((a, i) => sprites.push({ id: `board${i}`, kind: 'board', w: 480, h: 320, html: ad(a, 480, 320) }));
ADS.slice(0, 14).forEach((a, i) => sprites.push({ id: `poster${i}`, kind: 'poster', w: 176, h: 248, html: ad([a[0], a[1], a[2], a[3], a[4], a[5], a[6] === 'over' ? 'over' : 'under'], 176, 248) }));

// ── 도로 표지. 지명은 실제 이름 ─────────────────────────────────
const guide = (id: string, up: [string, string], left: [string, string] | null, right: [string, string] | null, route = '') => {
  const name = ([ja, en]: [string, string], x: number, y: number) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Zen" font-size="${Math.min(46, 172 / ja.length)}" fill="#fff">${ja}</text><text x="${x}" y="${y + 27}" text-anchor="middle" font-family="Sans" font-weight="600" font-size="${Math.min(24, 290 / en.length)}" fill="#fff">${en}</text>`;
  const body = `<rect x="5" y="5" width="502" height="310" rx="14" fill="#0a4aa0" stroke="#fff" stroke-width="5"/>
    <path d="M249 292 V132 H263 V292Z M${left ? 150 : 249} 196 H${right ? 362 : 263} V210 H${left ? 150 : 249}Z" fill="#fff"/><path d="M256 92 L232 136 H280Z" fill="#fff"/>
    ${left ? '<path d="M118 203 L156 180 V226Z" fill="#fff"/>' : ''}${right ? '<path d="M394 203 L356 180 V226Z" fill="#fff"/>' : ''}
    ${name(up, 256, 56)}${left ? name(left, 104, 262) : ''}${right ? name(right, 408, 262) : ''}
    ${route ? `<path d="M300 104 q26 -12 52 0 q6 34 -26 54 q-32 -20 -26 -54Z" fill="#0a4aa0" stroke="#fff" stroke-width="3"/><text x="326" y="134" text-anchor="middle" font-family="Oswald" font-weight="600" font-size="24" fill="#fff">${route}</text>` : ''}`;
  sprites.push({ id, kind: 'guide', w: 384, h: 240, html: `<svg width="384" height="240" viewBox="0 0 512 320">${body}</svg>` });
};
guide('guideMiyamasu', ['道玄坂', 'Dogenzaka'], ['恵比寿', 'Ebisu'], ['原宿', 'Harajuku'], '246');
guide('guideScramble', ['道玄坂', 'Dogenzaka'], ['渋谷駅', 'Shibuya Sta.'], ['神宮通公園', 'Jingu-dori Park']);
guide('guideJingu', ['原宿', 'Harajuku'], ['代々木公園', 'Yoyogi Park'], ['明治通り', 'Meiji-dori Ave.']);
guide('guideMeiji', ['新宿', 'Shinjuku'], ['代々木公園', 'Yoyogi Park'], ['青山', 'Aoyama']);
guide('guideOmotesando', ['青山通り', 'Aoyama-dori Ave.'], ['千駄ヶ谷', 'Sendagaya'], ['渋谷', 'Shibuya']);
guide('guideAoyama', ['渋谷', 'Shibuya'], ['西麻布', 'Nishi-Azabu'], ['神宮前', 'Jingumae'], '246');
guide('guideAkasaka', ['南青山', 'Minami-Aoyama'], ['赤坂', 'Akasaka'], ['渋谷', 'Shibuya'], '246');
guide('guideAoyamaWest', ['渋谷', 'Shibuya'], ['六本木', 'Roppongi'], ['表参道', 'Omotesando'], '246');
guide('guideMiyamasuUe', ['渋谷駅', 'Shibuya Sta.'], ['恵比寿', 'Ebisu'], ['明治神宮', 'Meiji Jingu'], '246');
const round = (id: string, body: string) => sprites.push({ id, kind: 'plate', w: 96, h: 96, html: `<svg width="96" height="96" viewBox="0 0 100 100">${body}</svg>` });
round('limit40', '<circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="41" fill="none" stroke="#d0101c" stroke-width="11"/><text x="50" y="67" text-anchor="middle" font-family="Oswald" font-weight="600" font-size="46" fill="#0a3a90">40</text>');
round('noStopping', '<circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="46" fill="#0a4aa0"/><g fill="none" stroke="#d0101c" stroke-width="9"><circle cx="50" cy="50" r="41"/><path d="M21 21 L79 79 M79 21 L21 79"/></g>');
round('crossing', '<path d="M50 3 L97 88 Q97 97 88 97 H12 Q3 97 3 88Z" fill="#fff"/><path d="M50 11 L90 88 H10Z" fill="#0a4aa0"/><path d="M50 26 L78 82 H22Z" fill="#fff"/><g stroke="#111" stroke-width="5" fill="none"><circle cx="51" cy="43" r="4" fill="#111"/><path d="M50 50 L48 64 L40 76 M48 64 L58 76 M42 56 L58 58"/></g>');
const place = (id: string, ja: string, en: string, bg = '#fff', fg = '#111') => sprites.push({ id, kind: 'place', w: 256, h: 64, html: `<div style="width:256px;height:64px;background:${bg};color:${fg};border:3px solid ${fg};box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center">${fit(ja, 230, 34, font('Zen'))}${fit(en, 230, 18, `${font('Sans')};font-weight:700`)}</div>` });
place('placeScramble', '渋谷駅前', 'Shibuya Sta.');
place('placeMiyamasu', '宮益坂下', 'Miyamasuzaka-shita');
place('placeJingumae', '神宮前', 'Jingumae');
place('placeOmotesando', '表参道', 'Omotesando');
place('placeHills', '神宮前四丁目', 'Jingumae 4');
place('placeAoyama5', '南青山五丁目', 'Minami-Aoyama 5');
place('placeGakuin', '青山学院前', 'Aoyama-gakuin');
place('placeMiyamasuUe', '宮益坂上', 'Miyamasuzaka-ue');

// ── 특수한 것 ────────────────────────────────────────────────
const wide = (id: string, w: number, h: number, html: string) => sprites.push({ id, kind: 'special', w, h, html });
wide('centerGai', 768, 128, `<div style="width:768px;height:128px;background:linear-gradient(#0a2a7a,#1a5ad0);color:#fff;display:flex;align-items:center;justify-content:center;gap:26px;box-shadow:inset 0 0 0 6px #ffd84a">${fit('渋谷センター街', 480, 96, `${font('Dela')};text-shadow:0 0 14px #9ad0ff`)}<div>${fit('SHIBUYA', 180, 44, `${font('Righteous')};color:#ffd84a`)}${fit('CENTER-GAI', 180, 36, font('Righteous'))}</div></div>`);
// 원통 탑의 글자. 'NEON'에 드는 글자를 한 번씩만 그린다.
for (const letter of 'NEO') wide(`tower${letter}`, 112, 160, `<div style="width:112px;height:160px;display:flex;align-items:center;justify-content:center;font:700 184px 'Oswald';line-height:1;color:#ff2a3a"><span style="transform:translateY(-.045em)">${letter}</span></div>`);
wide('station', 512, 72, `<div style="width:512px;height:72px;background:#f4f6f4;color:#1a1a1a;display:flex;align-items:center;justify-content:center;gap:20px;border-bottom:10px solid #2a9a4a;box-sizing:border-box">${fit('渋谷駅', 170, 50, font('Zen'))}${fit('Shibuya Station', 250, 36, `${font('Sans')};font-weight:700`)}</div>`);
wide('parking', 96, 288, `<div style="width:96px;height:288px;background:#0a4ad0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-around">${fit('P', 80, 96, `${font('Sans')};font-weight:900`)}<div style="background:#0a0a0a;padding:4px">${fit('空車', 66, 40, `${font('Dot')};color:#4aff6a`)}</div>${fit('24時間<br>20分 440円', 86, 70, `${font('Zen')};white-space:normal;text-align:center;line-height:1.3`)}</div>`);
['#d0101c', '#1a4ab0', '#f2f2f0', '#0a7a5a'].forEach((color, i) => {
  const drinks = ['#d0101c', '#1a4ab0', '#ffe04a', '#0a9a4a', '#5a2a10', '#ff8a2a', '#f4f4f4', '#7a3ab0', '#0aa0c0', '#1a1a1a'];
  const row = (warm: boolean) => `<div style="display:flex;gap:4px;align-items:flex-end;height:46px;padding:0 5px;background:#fdfeff">${Array.from({ length: 9 }, () => {
    const c = pick(drinks), tall = random() < .5;
    return `<i style="flex:1;height:${tall ? 42 : 32}px;border-radius:${tall ? '5px 5px 2px 2px' : '2px'};background:linear-gradient(90deg,#0004,#fff7 30%,#0000 55%,#0005),linear-gradient(${c} 40%,${pick(['#fff', '#ffe9a0', c, '#101010'])} 40% 70%,${c} 70%)"></i>`;
  }).join('')}</div><div style="height:9px;background:repeating-linear-gradient(90deg,${warm ? '#e0202a' : '#1a6ad0'} 0 14px,#fff 14px 19px)"></div>`;
  sprites.push({ id: `vending${i}`, kind: 'vending', w: 176, h: 312, html: `<div style="width:176px;height:312px;background:${color};box-sizing:border-box;padding:8px"><div style="border-radius:4px;overflow:hidden">${row(false)}${row(false)}${row(i % 2 === 0)}</div><div style="display:flex;justify-content:space-between;margin-top:9px"><div style="width:96px;height:56px;background:${i === 2 ? '#1a4ab0' : '#fff'};color:${i === 2 ? '#fff' : color};display:flex;align-items:center;justify-content:center">${fit(['つめた〜い', 'あったか〜い', 'こもれび茶', 'SHUWA'][i], 88, 44, font('Mochiy'))}</div><div style="width:44px;height:56px;background:#c8ccd0;border-radius:3px"><div style="margin:7px;height:12px;background:#0c3a1a"></div><div style="margin:7px;height:18px;background:#202428"></div></div></div><div style="margin-top:9px;height:42px;background:#0e1012;border:4px solid #a8aeb4;border-radius:4px"></div></div>` });
});
for (let i = 0; i < 6; i++) {
  const [text, bg, fg] = [['ラーメン', '#c4141a', '#fff'], ['営業中', '#0b6b3a', '#fff'], ['生ビール', '#ffcf1f', '#7a1a0a'], ['大売出し', '#e4007f', '#fff'], ['空室あり', '#0a6ad0', '#fff'], ['歳末セール', '#fff', '#d0001c']][i];
  sprites.push({ id: `banner${i}`, kind: 'banner', w: 80, h: 256, html: `<div style="width:80px;height:256px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 5px ${fg}">${fit(text, 58, 226, font('Reggae'), true)}</div>` });
}
// 할인 수레 위의 표지
for (const [i, [text, sub]] of [['特売', '本日限り'], ['半額', 'SALE'], ['お買得', '店内商品']].entries())
  sprites.push({ id: `sale${i}`, kind: 'sale', w: 224, h: 72, html: `<div style="width:224px;height:72px;background:#ffe100;color:#d0001c;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 0 0 5px #d0001c">${fit(text, 122, 56, font('Dela'))}${fit(sub, 68, 24, `${font('Zen')};font-weight:700`)}</div>` });
// 노면 글자: 한 줄에 두 글자. 놓을 때 세로로 길게 늘인다(tools/city/dress.py).
for (const [id, text] of [['paint40', '40'], ['paintSlow', '徐行'], ['paintSchool', '学校'], ['paintCaution', '注意']]) {
  const html = `<div style="width:304px;height:180px;display:flex;align-items:center;justify-content:space-around;font:${text === '40' ? "700 180px 'Oswald'" : "700 143px 'Zen'"};line-height:1;color:#fff">${[...text].map((c) => `<span>${c}</span>`).join('')}</div>`;
  sprites.push({ id, kind: 'paint', w: 304, h: 180, html });
}
// ── 구역별 간판. 상호는 모두 가상이다 ─────────────────────────────────
// 오모테산도: 벽에 붙인 작은 글자만. 바탕이 없어 벽이 그대로 보인다.
const MAISONS: [string, string, string, number][] = [
  ['AURELLINE', 'Serif', '#fff1d6', 12], ['VAL ORMEAU', 'Oswald', '#ffffff', 4], ['花澄 Kasumire', 'Shippori', '#ffe2b0', 12], ['TORREVANO', 'Serif', '#ffffff', 4],
  ['HOSHIWA 星和', 'Shippori', '#fff1d6', 12], ['和菓子 初音', 'Shippori', '#ffffff', 6], ['NOIRVELLE', 'Oswald', '#ffe2b0', 4], ['SHIRAKIN 白金堂', 'Shippori', '#fff1d6', 12],
  ['靴 あしおと', 'Shippori', '#ffffff', 7], ['喫茶 欅', 'Shippori', '#ffe2b0', 6], ['黒羽 KUROHANE', 'Shippori', '#ffffff', 4], ['鞄 ゆきのした', 'Shippori', '#fff1d6', 12],
];
MAISONS.forEach(([name, face, color, room], i) => sprites.push({
  id: `maison${i}`, kind: 'maison', w: 320, h: 44, meta: { room },
  html: `<div style="width:320px;height:44px;color:${color};display:flex;justify-content:center">${fit(name, 312, 40, `${font(face)};letter-spacing:.14em;font-weight:600`)}</div>`,
}));
// 아오야마도리: 건물 이름판과 쇼룸, 카페.
const OFFICES: [string, string, string, string, number][] = [
  ['青山みなもビル', 'AOYAMA MINAMO BLDG.', '#23262a', '#f2efe6', 15], ['北青山クレスト', 'KITA-AOYAMA CREST', '#4b4a45', '#f4f0e4', 15], ['青山イーストゲート', 'AOYAMA EAST GATE', '#1b2a38', '#ffffff', 15],
  ['南青山テラス', 'MINAMI-AOYAMA TERRACE', '#3b332b', '#f6e6c8', 15], ['ひのき洋装店', 'HINOKI TAILOR', '#54412f', '#f3ead8', 4], ['響ジュエリー', 'JEWELRY SALON', '#101012', '#e8d5a4', 12],
  ['喫茶 しろい音', 'COFFEE & LUNCH', '#1d4a48', '#f4f1ea', 6], ['珈琲 青い木', 'KISSATEN', '#22382f', '#f0e3c4', 6], ['あかり革工房', 'LEATHER STUDIO', '#2b2d31', '#ffd9a0', 12],
  ['鞄 青猫堂', 'BAGS & LEATHER', '#26364f', '#f2efe6', 12], ['靴工房 あゆみ', 'SHOEMAKER', '#3a2a24', '#f4e6cf', 7],
  ['仕立屋 千草', 'CHIGUSA TAILOR', '#2a3444', '#efe8d8', 4], ['織部シャツ店', 'ORIBE SHIRTS', '#e9e4d8', '#2b2b2b', 4], ['LINEN あさぎ', 'WEAR & LINEN', '#35544f', '#f4f0e4', 4],
  ['喫茶 くるみ', 'COFFEE ROOM', '#4a2f22', '#f5e2c0', 6], ['むつき時計店', 'WATCH SALON', '#1c1c22', '#e2d2a8', 12], ['靴と革 つぐみ', 'SHOES', '#43402f', '#f3ecd6', 7],
];
OFFICES.forEach(([name, sub, bg, fg, room], i) => sprites.push({
  id: `office${i}`, kind: 'office', w: 320, h: 56, meta: { room },
  html: `<div style="width:320px;height:56px;background:${bg};color:${fg};display:flex;flex-direction:column;align-items:center;justify-content:center">${fit(name, 300, 33, `${font('Zen')};font-weight:700`)}<i style="height:4px"></i>${fit(sub, 240, 11, `${font('Sans')};font-weight:600;letter-spacing:.1em`)}</div>`,
}));
// 메이지도리: 스니커즈, 빈티지, 카페.
const SELECTS: Fascia[] = [
  ['SOLE KITCHEN', 'SNEAKERS', '#101010', '#f4f4f0', '#ff5a1f', 'Bebas', 7], ['古着屋 ミルク倉庫', 'used & vintage', '#f3ead6', '#7a2f1d', '#2f6b5a', 'Rock', 5], ['TAPE DECK VINTAGE', '70s–90s', '#e2572b', '#fff3d8', '#1f2b4d', 'Righteous', 5],
  ['原宿 スニーカー研究所', 'KICKS LAB', '#ffffff', '#111111', '#0a6ad0', 'Dela', 7], ['GREEN PORCH COFFEE', 'roaster', '#1f4a3a', '#f4ecd6', '#e9b44c', 'Righteous', 6], ['SKATE HANGAR', 'street wear', '#1d2a6b', '#ffe14a', '#ff5fa2', 'Bebas', 4],
  ['洋服屋 もくもく', 'WEAR', '#cfe3ea', '#23384a', '#e8806a', 'Kiwi', 4], ['焼き菓子 PONPON', 'bake · coffee', '#ff8fbd', '#ffffff', '#fff36a', 'Mochiy', 6], ['INDIGO MILL', 'denim & repair', '#17264a', '#f5efe0', '#c98a3a', 'Bebas', 5], ['Petit Marché', 'cosmetics', '#f7e3dc', '#5a2a3a', '#c9a13a', 'Pacifico', 8],
];
SELECTS.forEach(([main, sub, bg, fg, accent, face, room], i) => sprites.push({
  id: `select${i}`, kind: 'select', w: 448, h: 72, meta: { room },
  html: `<div style="width:448px;height:72px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;gap:14px">${fit(main, 316, 52, font(face))}<div style="color:${accent};display:flex">${fit(sub, 84, 26, `${font('Zen')};font-weight:700`)}</div></div>`,
}));
// ── 오모테산도와 아오야마도리의 거리 시설. 지명만 실제이고 빌딩과 입주사, 점포는 가상이다 ──────────────
const street = (id: string, kind: string, w: number, h: number, html: string, meta?: Record<string, unknown>) => sprites.push({ id, kind, w, h, html, meta });
// 가로등에 다는 상점가 깃발
for (const [id, text, sub, bg, fg] of [['flagOmotesando', '表参道', '欅並木', '#f0ead8', '#1f5a36'], ['flagAoyama', '青山通り', '商店会', '#1d3f73', '#f2efe6']])
  street(id, 'flag', 112, 320, `<div style="width:112px;height:320px;background:${bg};color:${fg};display:flex;flex-direction:column;align-items:center;justify-content:space-evenly">${fit(text, 84, 240, `${font('Shippori')};font-weight:700`, true)}${fit(sub, 90, 30, `${font('Zen')};font-weight:700`)}</div>`);
// 정류장 표지: 둥근 머리표, 이름, 시각표
['神宮前五丁目', '表参道', '南青山五丁目', '青山学院前', '渋谷二丁目'].forEach((name, i) => {
  const lines = Array.from({ length: 6 }, (_, k) => `<i style="display:block;height:3px;margin:4px 0;background:repeating-linear-gradient(90deg,#445 0 6px,#fff 6px ${11 + k % 3}px)"></i>`).join('');
  street(`busstop${i}`, 'busstop', 112, 320, `<div style="width:112px;height:320px;background:#f3f3ee;color:#15304f;display:flex;flex-direction:column;align-items:center"><div style="width:112px;height:50px;background:#1b6b4a;color:#fff;display:flex;align-items:center;justify-content:center">${fit('バスのりば', 100, 34, `${font('Zen')};font-weight:700`)}</div>${fit(name, 80, 206, `${font('Zen')};font-weight:700`, true)}<div style="width:92px;height:46px;background:#fff">${lines}</div></div>`);
});
// 지하철역 출입구
for (const [id, name, en, exit] of [['metroOmotesando', '表参道駅', 'Omotesando Sta.', 'B2'], ['metroMeiji', '明治神宮前駅', 'Meiji-jingumae Sta.', '4']]) {
  street(id, 'metro', 448, 72, `<div style="width:448px;height:72px;background:#22407c;color:#fff;display:flex;align-items:center;justify-content:space-evenly">${fit(name, 220, 52, `${font('Zen')};font-weight:700`)}<div>${fit(en, 130, 26, `${font('Sans')};font-weight:600`)}${fit('地下鉄 Subway', 130, 24, `${font('Zen')};font-weight:700`)}</div><div style="background:#ffd21a;color:#111">${fit(exit, 52, 48, `${font('Sans')};font-weight:800`)}</div></div>`);
}
// 번지 표시판
['神宮前四丁目', '神宮前五丁目', '南青山五丁目', '北青山三丁目', '渋谷二丁目'].forEach((name, i) => street(`address${i}`, 'address', 64, 224, `<div style="width:64px;height:224px;background:#14539a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;box-shadow:inset 0 0 0 3px #fff">${fit(name, 50, 160, `${font('Zen')};font-weight:700`, true)}${fit(['12', '9', '6', '5', '4'][i], 40, 34, `${font('Sans')};font-weight:800`)}</div>`));
// 빌딩 이름과 입주사 안내판
([['青山第二ビル', '#20262c', '#f0ece0', ['みなも設計', '東都出版', '青葉法律事務所', 'こだま歯科']], ['南青山和泉ビル', '#4a3a2c', '#f6e8cc', ['和泉薬品', '山吹会計', 'ひかり翻訳', '宮下建築']],
  ['第三千歳ビル', '#d2cfc6', '#22282c', ['千歳商事', '北斗情報', '渋谷測量', 'もみじ保険']], ['青山柏木会館', '#173a34', '#f2ecd8', ['柏木財団', '茶道教室', '能楽研究所', '会議室']]] as [string, string, string, string[]][]).forEach(([name, bg, fg, tenants], i) =>
  street(`totem${i}`, 'totem', 160, 320, `<div style="width:160px;height:320px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:space-evenly">${fit(name, 62, 296, `${font('Shippori')};font-weight:700`, true)}<div style="width:78px;height:280px;border-left:2px solid ${fg}">${fit('入居者案内', 74, 26, `${font('Zen')};font-weight:700`)}${tenants.map((t, k) => `<div style="margin-top:9px">${fit(`${8 - k * 2}F`, 74, 22, `${font('Sans')};font-weight:700`)}${fit(t, 74, 24, `${font('Zen')};font-weight:700`)}</div>`).join('')}</div></div>`));
// 처마 밑의 작은 돌출 간판. 방 번호는 어울리는 실내다.
([['珈琲', '#33241a', '#f2dfb8', 6], ['喫茶', '#23423a', '#f3ead2', 6], ['革鞄', '#26364f', '#f2efe6', 12], ['洋服', '#5a1f33', '#f4e3cf', 4], ['仕立', '#26283f', '#ecd9a6', 4], ['時計', '#54412f', '#f3ead8', 12], ['宝飾', '#17181c', '#e6cf96', 12], ['靴', '#2c2c2c', '#f2f2ee', 7]] as [string, string, string, number][]).forEach(([text, bg, fg, room], i) =>
  street(`small${i}`, 'small', 96, 152, `<div style="width:96px;height:152px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 3px ${fg}">${fit(text, 72, 124, `${font('Shippori')};font-weight:700`, true)}</div>`, { room }));
wide('white', 16, 16, '<div style="width:16px;height:16px;background:#fff"></div>');

// ── 배치와 촬영 ─────────────────────────────────────────────────
interface Placed extends Sprite { x: number; y: number }
/** 높은 것부터, 8px 폭의 세로줄마다 쌓인 높이가 가장 낮아지는 자리에 놓는다. */
function pack(list: Sprite[], size: number, gap: number): Placed[] {
  const filled = new Array<number>(size / 8).fill(0);
  return [...list].sort((a, b) => b.h - a.h || b.w - a.w).map((s) => {
    const span = Math.ceil((s.w + gap) / 8);
    let best = 0, y = Infinity;
    for (let i = 0; i + span <= filled.length; i++) {
      const top = Math.max(...filled.slice(i, i + span));
      if (top < y) [best, y] = [i, top];
    }
    if (y + s.h + gap > size) throw new Error(`아틀라스가 넘칩니다: ${s.id} ${y + s.h + gap}`);
    filled.fill(y + s.h + gap, best, best + span);
    return { ...s, x: best * 8 + gap / 2, y: y + gap / 2 };
  });
}
const SIZE = 4096;
const placed = pack(sprites, SIZE, 8);
// 전광판: 사진 광고 8종을 가로형(1024×576)과 세로형(512×768)으로. 자리는 src/world/dress.ts의 셰이더와 같다.
const TICKER = '渋谷の天気 雨のち曇り 気温6℃　●　首都高速は順調に流れています　●　明日の朝は晴れる見込みです　●　雨上がりの路面にご注意ください　●　';
/** 대형 전광판에 도는 여덟 편. */
const big = [0, 1, 13, 10, 4, 15, 6, 9].map((i) => ADS[i]);
const screens = [
  ...big.map((a, i) => ({ id: `wide${i}`, kind: 'screen', w: 1024, h: 576, x: (i % 2) * 1024, y: Math.floor(i / 2) * 576, html: ad(a, 1024, 576) })),
  { id: 'ticker', kind: 'screen', w: 2048, h: 64, x: 0, y: 3840, html: `<div style="width:2048px;height:64px;background:#04102c;color:#fff">${fit(TICKER, 2040, 60, `${font('Zen')};font-weight:700`)}</div>` },
  ...big.map((a, i) => ({ id: `tall${i}`, kind: 'screen', w: 512, h: 768, x: (i % 4) * 512, y: 2304 + Math.floor(i / 4) * 768, html: ad(a, 512, 768) })),
];

const document_ = (items: Placed[], size: number, height: number) => `<!doctype html><meta charset="utf-8"><style>${Object.values(FONT).join('\n')}
*{margin:0}svg{max-width:100%}html,body{width:${size}px;height:${height}px;background:transparent}.at{position:absolute}.fit{display:flex;align-items:center;justify-content:center;overflow:visible}.fit>span{white-space:nowrap;word-break:keep-all;line-height:1;font-size:40px;flex:none}</style>
${items.map((s) => `<div class="at" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;overflow:hidden">${s.html}</div>`).join('\n')}
<script>
window.ready=(async()=>{await Promise.all([...document.fonts].map(f=>f.load()));await document.fonts.ready;
for(const box of document.querySelectorAll('.fit')){const t=box.firstElementChild,W=box.offsetWidth,H=box.offsetHeight;let lo=4,hi=400;const wrap=getComputedStyle(t).whiteSpace!=='nowrap';if(wrap)t.style.width=W+'px';
for(let i=0;i<14;i++){const m=(lo+hi)/2;t.style.fontSize=m+'px';(t.scrollWidth<=W+1&&t.offsetWidth<=W+1&&t.offsetHeight<=H+1)?lo=m:hi=m}t.style.fontSize=lo+'px'}})();
</script>`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const [name, items, size, height] of [['signs', placed, SIZE, SIZE], ['screens', screens, 2048, 3904]] as const) {
    const html = new URL(`${name}.html`, OUT);
    writeFileSync(html, document_([...items], size, height));
    const page = await browser.newPage({ viewport: { width: size, height }, deviceScaleFactor: 1 });
    await page.goto(html.href);
    await page.evaluate(() => (window as unknown as { ready: Promise<void> }).ready);
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, OUT)), omitBackground: true });
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync(new URL('atlas.json', OUT), JSON.stringify({ size: SIZE, sprites: placed.map(({ id, kind, x, y, w, h, meta }) => ({ id, kind, x, y, w, h, ...meta })) }));
const counts: Record<string, number> = {};
for (const s of sprites) counts[s.kind] = (counts[s.kind] ?? 0) + 1;
console.log(sprites.length, counts, `높이 ${Math.max(...placed.map((s) => s.y + s.h))}/${SIZE}`);
