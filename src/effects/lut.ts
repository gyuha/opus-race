import * as THREE from 'three';

const SIZE = 32;
const mix = THREE.MathUtils.lerp, ramp = THREE.MathUtils.smoothstep;
type Color = [number, number, number];
const luma = ([r, g, b]: Color) => r * 0.2126 + g * 0.7152 + b * 0.0722;

/** 광화문: 어두운 곳은 청록, 밝은 곳은 호박색으로 조금 가른다. */
function dusk(c: Color): Color {
  const level = luma(c), shade = 1 - ramp(level, 0, 0.16), high = ramp(level, 0.22, 0.85);
  const cool: Color = [0.86, 1.02, 1.09], warm: Color = [1.035, 1, 0.945];
  const split = c.map((v, i) => v * mix(1, cool[i], shade) * mix(1, warm[i], high)) as Color, grey = luma(split);
  return split.map((v) => mix(grey, v, 1.14)) as Color;
}

/** 시부야: 그늘에는 남보라가 돌고, ACES가 희게 빼는 네온의 채도를 되돌린다. */
function night(c: Color): Color {
  const level = luma(c), most = Math.max(...c), vivid = (most - Math.min(...c)) / (most + 0.02), shade = 1 - ramp(level, 0, 0.1);
  const cool: Color = [0.93, 0.94, 1.16];
  return c.map((v, i) => mix(level, v, 1.12 + 0.24 * vivid * (1 - ramp(most, 0.6, 1))) * mix(1, cool[i], shade)) as Color;
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toDisplay = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** 코스별 색 보정표. ACES를 거친 화면 색(sRGB)을 넣으면 보정한 화면 색이 나온다. 외부 파일 없이 여기서 계산한다. */
export function createLut(isDusk: boolean): THREE.Data3DTexture {
  const data = new Uint16Array(SIZE ** 3 * 4), grade = isDusk ? dusk : night;
  let i = 0;
  for (let b = 0; b < SIZE; b++) for (let g = 0; g < SIZE; g++) for (let r = 0; r < SIZE; r++) {
    const out = grade([r, g, b].map((v) => toLinear(v / (SIZE - 1))) as Color);
    for (const v of out) data[i++] = THREE.DataUtils.toHalfFloat(toDisplay(THREE.MathUtils.clamp(v, 0, 1)));
    data[i++] = THREE.DataUtils.toHalfFloat(1);
  }
  const lut = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE);
  lut.type = THREE.HalfFloatType;
  lut.minFilter = lut.magFilter = THREE.LinearFilter;
  lut.needsUpdate = true;
  return lut;
}

export const LUT_GLSL = /* glsl */ `
uniform mediump sampler3D uLut;
vec3 graded(vec3 display) { return texture(uLut, display * ${((SIZE - 1) / SIZE).toFixed(6)} + ${(0.5 / SIZE).toFixed(6)}).rgb; }
`;
