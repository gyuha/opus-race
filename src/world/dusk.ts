/** 광화문은 해가 지고 20분쯤 지난 저녁이고, 시부야는 깊은 밤이다. createStage가 재질을 만들기 전에 정하고, 셰이더의 색은 DUSK 정의로 갈린다. */
export const mood = { dusk: false };
/** ShaderMaterial에 주는 정의. */
export const duskDefine = (): Record<string, string> => (mood.dusk ? { DUSK: '' } : {});

/**
 * 하늘과 그 빛에 물든 공기. 하늘, 산, 먼 건물, 안개, 창에 비친 하늘이 모두 이 함수를 쓴다.
 * 광화문은 서쪽(−x) 지평선만 터진 비구름 아래의 저녁이다. 시부야는 거리의 불빛 두 색(uAir)이 낮은 구름과 습기를 방향마다 다르게 물들인다.
 */
export const AIR = /* glsl */ `
#ifdef DUSK
vec3 skyLight(vec3 d) {
  float up = max(d.y, 0.), west = pow(clamp(.5 - .5 * d.x / max(length(d.xz), 1e-4), 0., 1.), 2.2);
  vec3 rim = mix(vec3(.43, .54, .66), vec3(.98, .84, .62), west);
  vec3 middle = mix(vec3(.120, .225, .38), vec3(.175, .33, .45), west);
  vec3 zenith = vec3(.030, .064, .130);
  return mix(mix(rim, middle, 1. - exp(-up * 9.)), zenith, 1. - exp(-up * 1.9));
}
/** 그쪽 지평선의 빛에 물든 공기. */
vec3 airLight(vec3 d) { return skyLight(normalize(vec3(d.x, .05 * length(d.xz), d.z))) * .52; }
/** ray만큼 떨어진 물체가 묻히는 공기의 빛과, 거리 far(m)의 물체가 묻히는 비율. */
vec3 airFar(vec3 ray) {
  // 북쪽 산을 등진 먼 지붕과 땅은 산보다 허옇게 뜨지 않도록 산 그늘의 공기에 묻는다
  float far = length(ray), north = smoothstep(.45, .85, -ray.z / max(far, 1.)) * smoothstep(350., 1000., far);
  return airLight(ray) * mix(vec3(1.), vec3(.24, .34, .47), north);
}
float airFade(float far) { return 1. - exp(-pow(far / 1500., 1.2)); }
#else
uniform vec3 uAir[2];
/** 그 방향의 거리가 내는 빛. */
vec3 airTint(vec3 d) { float turn = atan(d.z, d.x + 1e-5); return mix(uAir[0], uAir[1], smoothstep(.2, .8, .5 + .34 * sin(turn * 2. + 1.) + .16 * sin(turn * 5.))); }
vec3 skyLight(vec3 d) { return mix(vec3(.0035, .0045, .0105), airTint(d) * .085, exp(-max(d.y, 0.) * 5.5)); }
vec3 airLight(vec3 d) { return airTint(d) * .062; }
vec3 airFar(vec3 ray) { return airLight(ray); }
float airFade(float far) { return 1. - exp(-pow(far / 900., 1.25)); }
#endif
`;

/** 시부야의 구간마다 다른 공기의 두 색: [시작 s, 색 둘]. 역 앞은 자홍과 청록, 메이지 거리는 보라와 살구, 오모테산도는 호박색, 아오야마는 남색이다. 끝에서 처음으로 이어진다. */
const AIR_ALONG: [number, number[], number[]][] = [
  [60, [0.34, 0.44, 0.85], [0.72, 0.55, 0.5]], [260, [0.95, 0.3, 0.72], [0.22, 0.62, 0.95]], [620, [1.25, 0.26, 0.86], [0.12, 0.86, 1.15]], [980, [1, 0.3, 0.8], [0.2, 0.7, 1]],
  [1320, [0.56, 0.4, 0.92], [0.9, 0.55, 0.42]], [1640, [0.5, 0.42, 0.8], [0.95, 0.6, 0.36]], [1860, [1.05, 0.6, 0.25], [0.8, 0.44, 0.24]], [2420, [1.05, 0.6, 0.25], [0.74, 0.46, 0.3]], [2640, [0.34, 0.44, 0.85], [0.72, 0.55, 0.5]],
];
/** 코스 거리 s에서의 공기 색을 out에 적는다. */
export function airAt(s: number, out: { set(x: number, y: number, z: number): unknown }[]): void {
  let i = AIR_ALONG.findIndex(([from]) => from > s);
  if (i < 1) i = i < 0 ? AIR_ALONG.length : 1;
  const a = AIR_ALONG[i - 1], b = AIR_ALONG[Math.min(i, AIR_ALONG.length - 1)], t = Math.min(Math.max((s - a[0]) / Math.max(b[0] - a[0], 1), 0), 1);
  out.forEach((color, k) => { const p = a[k + 1] as number[], q = b[k + 1] as number[]; color.set(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); });
}
