/** 메뉴에서 고르는 색. 상대 차 색(gameplay/race.ts)과 떨어진 색이며 첫 색은 main.ts의 기본값이다. */
export const PLAYER_COLORS = [
  ['#c8ccd0', '실버'],
  ['#f26a1b', '오렌지'],
  ['#ee4f8f', '핑크'],
  ['#a8d62a', '라임'],
  ['#19c2c9', '민트'],
  ['#6e1423', '버건디'],
  ['#0d0e10', '검정'],
  ['#ffffff', '흰색'],
];

/** 결과 화면에서 색을 읽어 주는 이름. 아래쪽은 상대 차 색이다. */
export const COLOR_NAMES: Record<string, string> = {
  ...Object.fromEntries(PLAYER_COLORS),
  '#c0392b': '빨강',
  '#1f5fbf': '파랑',
  '#e0a80d': '노랑',
  '#1f8a5b': '초록',
  '#e9ecef': '흰색',
  '#23262b': '검정',
  '#7a4fb5': '보라',
};
