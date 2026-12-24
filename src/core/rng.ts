/** 0 이상 1 미만의 난수. */
export type Rng = () => number;

/**
 * 시드로 재현되는 난수열(FNV-1a로 섞은 mulberry32). 게임 코드에서는 Math.random 대신 이것을 쓴다.
 * stream 이름이 다르면 서로 독립이므로, 한 곳에서 난수를 더 뽑아도 다른 곳의 결과가 바뀌지 않는다.
 */
export function createRng(seed: number, stream: string): Rng {
  let a = 0x811c9dc5;
  for (const char of `${seed}:${stream}`) {
    a = Math.imul(a ^ char.codePointAt(0)!, 0x01000193);
  }
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
