/** 광화문은 해가 지고 20분쯤 지난 저녁이다. createStage가 재질을 만들기 전에 정하고, 셰이더는 DUSK 정의로 갈린다. */
export const mood = { dusk: false };

/** 서쪽 지평선만 터진 비구름 아래의 저녁 하늘과 그 빛에 물든 공기. 하늘, 산, 먼 건물, 안개, 창에 비친 하늘이 모두 이 함수를 쓴다. 해는 서쪽(−x)으로 졌다. */
export const DUSK_SKY = /* glsl */ `
vec3 duskSky(vec3 d) {
  float up = max(d.y, 0.), west = pow(clamp(.5 - .5 * d.x / max(length(d.xz), 1e-4), 0., 1.), 2.2);
  vec3 rim = mix(vec3(.43, .54, .66), vec3(1.25, .86, .58), west);
  vec3 middle = mix(vec3(.120, .225, .38), vec3(.29, .37, .52), west);
  vec3 zenith = vec3(.030, .064, .130);
  return mix(mix(rim, middle, 1. - exp(-up * 9.)), zenith, 1. - exp(-up * 1.9));
}
/** 그쪽 지평선의 빛에 물든 공기. */
vec3 duskHaze(vec3 d) { return duskSky(normalize(vec3(d.x, .05 * length(d.xz), d.z))) * .52; }
/** 거리 far(m)의 물체가 공기에 묻히는 비율. */
float duskFade(float far) { return 1. - exp(-pow(far / 1500., 1.2)); }
`;
