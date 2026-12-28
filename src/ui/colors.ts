import { t } from './i18n';

/** 메뉴에서 고르는 색. 상대 차 색(gameplay/race.ts)과 떨어진 색이며 첫 색은 main.ts의 기본값이다. */
export const PLAYER_COLORS = [
  ['#c8ccd0', t('실버', 'シルバー', 'Silver')],
  ['#f26a1b', t('오렌지', 'オレンジ', 'Orange')],
  ['#ee4f8f', t('핑크', 'ピンク', 'Pink')],
  ['#a8d62a', t('라임', 'ライム', 'Lime')],
  ['#19c2c9', t('민트', 'ミント', 'Mint')],
  ['#6e1423', t('버건디', 'バーガンディ', 'Burgundy')],
  ['#0d0e10', t('검정', 'ブラック', 'Black')],
  ['#ffffff', t('흰색', 'ホワイト', 'White')],
];

/** 결과 화면에서 색을 읽어 주는 이름. 아래쪽은 상대 차 색이다. */
export const COLOR_NAMES: Record<string, string> = {
  ...Object.fromEntries(PLAYER_COLORS),
  '#c0392b': t('빨강', 'レッド', 'Red'),
  '#1f5fbf': t('파랑', 'ブルー', 'Blue'),
  '#e0a80d': t('노랑', 'イエロー', 'Yellow'),
  '#1f8a5b': t('초록', 'グリーン', 'Green'),
  '#e9ecef': t('흰색', 'ホワイト', 'White'),
  '#23262b': t('검정', 'ブラック', 'Black'),
  '#7a4fb5': t('보라', 'パープル', 'Purple'),
};
