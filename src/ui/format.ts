/** 초 → 1:23.45 */
export function formatTime(seconds: number): string {
  const cs = Math.round(seconds * 100);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${Math.floor(cs / 6000)}:${pad(Math.floor(cs / 100) % 60)}.${pad(cs % 100)}`;
}

/** 값이 바뀔 때만 DOM을 고친다. */
export function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}
