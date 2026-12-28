export type Lang = 'ko' | 'ja' | 'en';

/** index.html이 첫 화면을 그리기 전에 <html lang>으로 정해 둔다. DOM이 없는 단위 테스트에서는 ko다. */
export const lang = (globalThis.document?.documentElement.lang || 'ko') as Lang;

export const t = <T>(ko: T, ja: T, en: T): T => ({ ko, ja, en })[lang];
