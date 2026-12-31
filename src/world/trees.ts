import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AIR } from './dusk';
import { lightByNight } from './night';

/** 실행할 때마다 같은 난수. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 가로수. uv의 가로에 2×종류를 더해 잎의 그림을 고르고(streetTreeMaterial), 소나무의 껍질은 -2다. 세로에는 2×(0~7)로 수관 안쪽일수록 작은 값을 더한다. */
export type Species = 'broad' | 'ginkgo' | 'pine';

/**
 * 잔가지 하나(1.2m쯤)의 그림. 아래 가운데에서 위로 휘어 오르는 줄기에 곁가지가 어긋나게 나고, 그 끝까지 5cm쯤의 잎이 붙는다. 곁가지 사이로는 뒤가 비친다.
 * R 밝기, G 알파, BA 잎마다 다른 기울기. 밉맵마다 알파가 덮는 넓이를 지켜 멀어도 성기어지거나 깜빡이지 않는다.
 */
function twigTexture(species: Species): THREE.Texture {
  const size = 512, next = random(11 + species.length), canvas = document.createElement('canvas'), pine = species === 'pine';
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.lineCap = 'round';
  const leaves: [number, number, number][] = [], shoots: Parameters<typeof stem>[] = [];
  const stem = (x: number, y: number, a: number, long: number, wide: number, depth: number) => {
    const steps = Math.ceil(long / 13), bend = (next() - 0.5) * 0.05;
    c.strokeStyle = 'rgb(52,128,128)';
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 1; i <= steps; i++) {
      a += bend + (next() - 0.5) * 0.14;
      x += Math.cos(a) * 13;
      y += Math.sin(a) * 13;
      if (Math.min(x, y, size - x, size - y) < 30) break;
      c.lineTo(x, y);
      const side = i % 2 ? 1 : -1, t = i / steps;
      // 곁가지는 아래쪽에서 길고 끝으로 갈수록 짧다. 군데군데 빠져 틈이 난다
      if (depth === 0 && i > 1 && i % 2 === 0 && next() < 0.86) shoots.push([x, y, a + (i % 4 ? 1 : -1) * (0.6 + next() * 0.45), long * (0.60 - 0.42 * t) * (0.55 + next() * 0.6), wide * 0.6, 1]);
      if (depth === 1 && i > 1 && next() < 0.3) shoots.push([x, y, a + side * (0.5 + next() * 0.4), long * (0.55 - 0.3 * t) * (0.5 + next() * 0.6), wide * 0.6, 2]);
      if (pine ? depth > 0 && (i === steps || next() < 0.22) : depth > 0 || i > 6) leaves.push([x, y, a + (pine ? 0 : side * (0.5 + next() * 0.7))]);
    }
    c.stroke();
  };
  for (const [x, a, long] of [[256, -1.57, 430], [240, -2.25, 230], [272, -0.9, 240]]) shoots.push([x, 478, a + (next() - 0.5) * 0.1, long, 4, 0]);
  while (shoots.length) stem(...shoots.shift()!);
  // 뒤의 잎은 어둡고 앞의 잎은 밝다
  const order = leaves.map((leaf) => [next(), leaf] as const).sort((p, q) => p[0] - q[0]);
  order.forEach(([, [x, y, a]], i) => {
    const g = Math.round(205 * (0.30 + 0.70 * (i / order.length)) * (0.62 + next() * 0.62)), k = (pine ? 0.9 : 0.8) * (0.7 + next() * 0.55), tilt = `${Math.round(40 + next() * 175)},${Math.round(40 + next() * 175)}`;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k * (pine ? 1 : 0.45 + next() * 0.55));   // 비스듬히 선 잎은 좁아 보인다
    c.fillStyle = `rgb(${g},${tilt})`;
    c.beginPath();
    if (pine) {
      // 바늘잎 한 다발: 가지 끝을 향해 부챗살로 선다. 바늘마다 밑동은 어둡고 끝은 밝아야 다발로 갈라져 보인다
      c.lineWidth = 2.2;
      for (let n = 0; n < 22; n++) {
        const b = (n / 21 - 0.5) * 2.7 + (next() - 0.5) * 0.24, r = 30 + next() * 24, tip = Math.min(255, Math.round(g * (0.75 + 0.7 * next()))), run = c.createRadialGradient(0, 0, 4, 0, 0, r);
        run.addColorStop(0, `rgb(34,${tilt})`);
        run.addColorStop(1, `rgb(${tip},${tilt})`);
        c.strokeStyle = run;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(b) * r, Math.sin(b) * r);
        c.stroke();
      }
    } else if (species === 'ginkgo') {
      // 긴 자루 끝의 부채. 가운데가 갈라진다
      c.moveTo(0, 0);
      c.lineTo(8, -1);
      c.quadraticCurveTo(13, -4, 17, -12);
      c.quadraticCurveTo(24, -8, 25, -1.5);
      c.lineTo(20, 0);
      c.lineTo(25, 1.5);
      c.quadraticCurveTo(24, 8, 17, 12);
      c.quadraticCurveTo(13, 4, 8, 1);
      c.fill();
    } else {
      c.moveTo(0, 0);
      c.bezierCurveTo(5, -8, 14, -7, 25, 0);
      c.bezierCurveTo(14, 7, 5, 8, 0, 0);
      c.fill();
    }
    c.restore();
  });
  // 밝기와 기울기는 알파로 가중해 줄이고, 알파는 상자로 줄인 뒤 원래의 덮임에 맞게 키운다
  const source = c.getImageData(0, 0, size, size).data;
  let layers = [0, 1, 2, 3].map((k) => Float32Array.from({ length: size * size }, (_, i) => (k === 3 ? source[i * 4 + 3] : source[i * 4 + k] * (source[i * 4 + 3] / 255))));
  const CUT = LEAF_CUT * 255, full = layers[3].reduce((sum, v) => sum + (v > CUT ? 1 : 0), 0) / (size * size);
  const mipmaps: { data: Uint8Array; width: number; height: number }[] = [];
  for (let n = size; ; n /= 2) {
    const [tone, x, y, cover] = layers, many = new Uint32Array(256);
    for (const v of cover) many[Math.round(v)]++;
    let edge = 255;
    for (let seen = many[255]; edge > 1 && seen < full * n * n; seen += many[--edge]);
    const gain = n === size ? 1 : CUT / edge, data = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) {
      const a = cover[i] / 255;
      data.set(a > 0 ? [Math.min(255, tone[i] / a), Math.min(255, cover[i] * gain), Math.min(255, x[i] / a), Math.min(255, y[i] / a)] : [90, 0, 128, 128], i * 4);
    }
    mipmaps.push({ data, width: n, height: n });
    if (n === 1) break;
    layers = layers.map((from) => Float32Array.from({ length: (n * n) / 4 }, (_, i) => {
      const u = (i % (n / 2)) * 2, v = Math.floor(i / (n / 2)) * 2;
      return (from[v * n + u] + from[v * n + u + 1] + from[(v + 1) * n + u] + from[(v + 1) * n + u + 1]) / 4;
    }));
  }
  const texture = new THREE.DataTexture(mipmaps[0].data, size, size, THREE.RGBAFormat);
  texture.mipmaps = mipmaps as unknown as THREE.DataTexture['mipmaps'];
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** 잎이 덮은 것으로 치는 알파. */
const LEAF_CUT = 0.4;
/** 잎이 있는 자리만 감싼 판의 윤곽(uv). twigTexture의 그림에서 구했다. 그림의 빈 귀퉁이를 그리지 않아 겹쳐 그리는 화소가 4분의 1 준다. 그림을 바꾸면 다시 구한다. */
const OUTLINE: Record<Species, [number, number][]> = {
  broad: [[0.023, 0], [0.414, 0], [0.99, 0.575], [0.914, 0.955], [0.023, 0.955]],
  ginkgo: [[0.19, 0], [0.719, 0], [0.998, 0.675], [0.817, 0.945], [0.002, 0.945]],
  pine: [[0, 0], [0.684, 0], [0.999, 0.473], [0.999, 0.998], [0, 0.998]],
};
/** 가까운 모형이 먼 모형으로 바뀌는 거리(m). dress.ts가 far에서 모형을 바꾼다. 그 앞에서 판을 하나씩 거두고 남은 판을 키워 바뀌는 순간이 드러나지 않게 한다. */
export const TREE_FADE = { near: 34, far: 60 };

/**
 * 잔가지 판을 수관의 윤곽에 흩어 붙인 나무. 수관의 크기는 tools/city/seoul/street.py의 canopy()와 맞춘다.
 * 앞의 keep장은 먼 모형에도 남는 판이다. 먼 모형은 cards를 keep과 같게 준다. aCard는 판의 가운데와, 먼 모형 −1, 남는 판 0, 거두는 판 1 + 거두는 차례(0~1)다.
 * 넓은 나무(느티나무, 플라타너스)는 둥글게 퍼지고, 은행나무는 위로 선 가지마다 고르지 않게 뭉치고, 소나무는 휜 줄기 위에 납작한 층을 얹는다.
 */
export function streetTree(species: Species, cards: number, cardSize: number, keep = cards): THREE.BufferGeometry {
  const kind = { broad: 0, ginkgo: 1, pine: 2 }[species], next = random(31 + kind * 7);
  const parts: THREE.BufferGeometry[] = [];
  const bark = kind === 2 ? -2 : -1, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  /** 점들을 부드럽게 잇는 가지. 끝으로 갈수록 가늘다. */
  const bough = (points: THREE.Vector3[], r0: number, r1: number, steps: number, sides = 5) => {
    // 잎 판이 적은 먼 모형은 가지의 면도 줄인다. 60m 밖에서는 굵기만 보인다.
    if (cards === keep) [steps, sides] = [Math.ceil(steps / 2), Math.max(sides - 2, 3)];
    const curve = new THREE.CatmullRomCurve3(points), g = new THREE.TubeGeometry(curve, steps, 1, sides).toNonIndexed();
    const position = g.getAttribute('position'), uv = g.getAttribute('uv'), axis = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < uv.count; i++) {
      const t = uv.getX(i);
      curve.getPointAt(t, axis);
      p.fromBufferAttribute(position, i).sub(axis).multiplyScalar(r0 + (r1 - r0) * t).add(axis);
      position.setXYZ(i, p.x, p.y, p.z);
      uv.setXY(i, bark, 0);
    }
    parts.push(g.setAttribute('aPlate', new THREE.BufferAttribute(new Float32Array(uv.count * 3), 3)).setAttribute('aCard', new THREE.BufferAttribute(new Float32Array(uv.count * 4), 4)));
  };
  const clumps: { at: THREE.Vector3; wide: number; tall: number }[] = [];
  if (species === 'broad') {
    // 한 줄기가 2m쯤에서 굵은 가지 다섯으로 벌어지고(항아리꼴), 거기서 잔가지가 덩어리마다 뻗는다
    bough([V(0, -0.1, 0), V(0.05, 1, 0.04), V(0.04, 2.3, 0)], 0.25, 0.17, 3, 8);
    const mains = Array.from({ length: 5 }, (_, i) => {
      const a = i * 1.257 + next() * 0.5, lean = 0.75 + next() * 0.7;
      const points = [V(0.04, 1.75 + i * 0.09, 0), V(Math.cos(a) * lean * 0.36, 3.2, Math.sin(a) * lean * 0.36), V(Math.cos(a) * lean, 4.9 + next() * 0.5, Math.sin(a) * lean), V(Math.cos(a) * lean * 1.45, 6.8 + next(), Math.sin(a) * lean * 1.45)];
      bough(points, 0.135, 0.035, 6, 6);
      return new THREE.CatmullRomCurve3(points);
    });
    for (let i = 0; i < 24; i++) {
      const y = 1 - (2 * (i + 0.5)) / 24, r = Math.sqrt(1 - y * y) * (0.7 + next() * 0.5), a = i * 2.4 + next() * 0.7;
      const at = V(Math.cos(a) * r * 2.9, 6.5 + y * 2.35 + (next() - 0.5) * 0.8, Math.sin(a) * r * 2.9);
      clumps.push({ at, wide: 0.72 + next() * 0.5, tall: 0.45 + next() * 0.25 });
      const root = mains.map((m) => m.getPoint(0.45 + 0.5 * next())).sort((p, q) => p.distanceTo(at) - q.distanceTo(at))[0];
      bough([root, V((root.x + at.x) / 2, (root.y + at.y) / 2 + 0.15, (root.z + at.z) / 2), at], 0.045, 0.012, 2, 4);
    }
  } else if (species === 'ginkgo') {
    bough([V(0, -0.1, 0), V(0.08, 3.4, -0.05), V(-0.04, 7, 0.08), V(0.1, 10.4, 0)], 0.2, 0.03, 6, 6);
    // 비스듬히 선 가지를 따라 잎이 뭉친다. 가지마다 길이가 달라 윤곽이 들쭉날쭉하다.
    for (let i = 0; i < 13; i++) {
      const t = (i + next() * 0.6) / 13, a = i * 2.4 + next() * 0.9, reach = (0.9 + 1.5 * Math.sin(Math.PI * Math.min(t * 0.8 + 0.24, 1))) * (0.6 + next() * 0.6);
      const from = 2.4 + t * 6.2, rise = 0.9 + next() * 1.1, tip = V(Math.cos(a) * reach, from + rise, Math.sin(a) * reach);
      bough([V(0, from, 0), V(tip.x * 0.55, from + rise * 0.35, tip.z * 0.55), tip], 0.055, 0.012, 3, 4);
      clumps.push({ at: tip, wide: 0.72 + next() * 0.25, tall: 0.55 }, { at: V(tip.x * 0.5, from + rise * 0.45, tip.z * 0.5), wide: 0.62, tall: 0.6 });
    }
    clumps.push({ at: V(0.05, 10.2, 0), wide: 0.5, tall: 0.85 });
  } else {
    const spine = [V(0, -0.1, 0), V(0.32, 1.7, 0.1), V(0.12, 3.6, 0.32), V(0.52, 5.4, 0.12), V(0.22, 7, -0.05), V(0.4, 8.5, 0)], trunk = new THREE.CatmullRomCurve3(spine);
    bough(spine, 0.2, 0.05, 11, 7);
    for (let i = 0; i < 12; i++) {
      const t = i / 11, a = i * 2.4 + next() * 0.9, r = i === 11 ? 0.2 : (2.4 - 1.3 * t) * (0.55 + next() * 0.6);
      const at = V(0.3 + Math.cos(a) * r, 5.0 + (Math.floor(t * 4.99) / 4) * 3.9 + (next() - 0.5) * 0.24, Math.sin(a) * r), root = trunk.getPointAt(Math.min(0.52 + t * 0.44, 0.96));
      clumps.push({ at, wide: 1.2 - 0.35 * t + next() * 0.3, tall: 0.17 });
      bough([root, V((root.x + at.x) / 2, Math.min(root.y, at.y) + 0.05, (root.z + at.z) / 2), at], 0.06, 0.02, 3, 4);
    }
  }
  const outline = OUTLINE[species].slice(1, -1).flatMap((_, i) => [OUTLINE[species][0], OUTLINE[species][i + 1], OUTLINE[species][i + 2]]);
  const at = V(0, 0, 0), out = V(0, 0, 0), core = V(0, species === 'pine' ? 6 : 5.8, 0), reach = species === 'ginkgo' ? 2.3 : 3.3;
  for (let i = 0; i < cards; i++) {
    const { at: middle, wide, tall } = clumps[i % clumps.length];
    const a = next() * Math.PI * 2, y = next() * 2 - 1, r = Math.sqrt(1 - y * y) * Math.cbrt(next());
    at.set(Math.cos(a) * r * wide, y * tall, Math.sin(a) * r * wide).add(middle);
    const size = cardSize * (0.65 + next() * 0.7), order = next();
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(outline.flatMap(([u, v]) => [(u - 0.5) * size, (v - 0.5) * size, 0]), 3))
      .setAttribute('normal', new THREE.BufferAttribute(new Float32Array(outline.length * 3), 3)).setAttribute('uv', new THREE.Float32BufferAttribute(outline.flat(), 2));
    // 덩어리마다 위는 밝고 아래는 어둡도록, 덩어리와 수관 양쪽의 바깥을 섞은 법선을 쓴다.
    out.copy(at).sub(middle).normalize().multiplyScalar(0.9).add(at.clone().sub(core).normalize()).normalize();
    // 잔가지는 덩어리의 가운데에서 바깥과 조금 위로 뻗는다
    const along = out.clone().add(V((next() - 0.5) * 1.1, (next() - 0.5) * 1.1 + (species === 'broad' ? 0.1 : 0.3), (next() - 0.5) * 1.1)).normalize();
    const plate = V(next() - 0.5, next() - 0.5, next() - 0.5).cross(along).normalize();
    g.applyMatrix4(new THREE.Matrix4().makeBasis(along.clone().cross(plate), along, plate)).translate(at.x, at.y, at.z);
    // 하늘이 보이는 정도: 수관의 바깥이고 덩어리의 위일수록 크다
    const open = Math.min(1, Math.hypot(at.x, at.z) / reach) * 0.55 + Math.max(0, (at.y - 4.4) / 5) * 0.35 + ((y + 1) / 2) * 0.3;
    const normal = g.getAttribute('normal'), uv = g.getAttribute('uv'), step = Math.round(Math.min(open, 1) * 7), card = [at.x, at.y, at.z, cards === keep ? -1 : i < keep ? 0 : 1 + order];
    for (let v = 0; v < normal.count; v++) {
      normal.setXYZ(v, out.x, out.y, out.z);
      uv.setXY(v, uv.getX(v) + kind * 2, uv.getY(v) + step * 2);
    }
    // 판이 보는 쪽. 옆으로 선 판을 지울 때 쓴다.
    const facing = plate.toArray();
    parts.push(g.setAttribute('aPlate', new THREE.BufferAttribute(new Float32Array(normal.count * 3).map((_, v) => facing[v % 3]), 3)).setAttribute('aCard', new THREE.BufferAttribute(new Float32Array(normal.count * 4).map((_, v) => card[v % 4]), 4)));
  }
  return mergeGeometries(parts);
}

/** 저녁의 나무. 하늘의 푸른 빛은 수관의 겉에만 닿고, 가로등에 가까운 쪽의 잎만 노르스름하게 비쳐 보인다. */
export function streetTreeMaterial(dusk: boolean): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, alphaToCoverage: true }), {
    key: 'tree', street: 0, near: 'vLeaf.x < -.5',
    uniforms: { uBroad: { value: twigTexture('broad') }, uGinkgo: { value: twigTexture('ginkgo') }, uPine: { value: twigTexture('pine') } },
    vertexHead: `${dusk ? '#define DUSK\n' : ''}uniform sampler2D uLightMap;\nuniform vec4 uLightRect;\nvarying vec3 vLamp, vThrough, vBehind, vSky;\n${AIR}` + 'uniform float uTime;\nattribute vec3 aPlate;\nattribute vec4 aCard;\nvarying float vFacing;\nvarying vec2 vLeaf;\nflat varying vec3 vRoot;\nflat varying float vOpen;\nfloat treeHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    // 그루마다 수관을 다르게 부풀리고 잎 판을 조금씩 덜어, 한 모형으로 저마다 다른 나무를 만든다.
    vertexMain: /* glsl */ `
      vRoot = instanceMatrix[3].xyz;
      vOpen = floor(uv.y / 2.) / 7.;
      vLeaf = vec2(uv.x, uv.y - 2. * floor(uv.y / 2.));
      vec3 whole = uv.x > -.5 ? aCard.xyz : position;    // 잎 판은 통째로 옮겨 휘지 않게 한다
      float one = treeHash(vRoot.xz), two = treeHash(vRoot.zx + 7.), turn = atan(whole.z, whole.x + 1e-4), high = smoothstep(2.5, 6., whole.y);
      float swell = 1. + high * (.2 * sin(turn * 2. + one * 6.3) + .13 * sin(turn * 3. + whole.y * .9 + two * 6.3) + .24 * (two - .5) * sin(whole.y * .75 + one * 6.3));
      transformed.xz *= swell;
      if (uv.x > -.5) {
        float fade = smoothstep(${TREE_FADE.near.toFixed(1)}, ${(TREE_FADE.far - 3).toFixed(1)}, distance(vRoot.xz, cameraPosition.xz)), grown = uv.x < 1.5 ? 1.75 : 1.6;
        transformed = aCard.xyz + (position - aCard.xyz) * (aCard.w < -.5 ? grown : aCard.w < .5 ? mix(1., grown, fade) : 1. - smoothstep((aCard.w - 1.) * .75, (aCard.w - 1.) * .75 + .25, fade));
        transformed.xz *= swell;
        vLeaf.x = mod(uv.x, 2.) + 2. * floor(uv.x / 2.);
        transformed.y += high * .5 * (one - .5) * sin(turn + two * 6.3);
        if (treeHash(normal.xz * 91. + vRoot.xz) > mix(.72, 1.02, two)) transformed = vec3(0., 4., 0.);
${dusk ? '' : `        // 바람: 수관이 천천히 기울고 잔가지 판은 저마다 잘게 떤다
        transformed.xz += high * vec2(.05, .035) * sin(uTime * .9 + one * 6.3 + position.y * .15) + high * .03 * sin(uTime * 2.7 + vec2(position.y + position.z, position.x - position.y) * 1.9 + two * 6.3);
`}        vFacing = abs(dot(normalize(mat3(instanceMatrix) * aPlate), normalize(cameraPosition - (instanceMatrix * vec4(transformed, 1.)).xyz)));
      }
      {
        // 거리의 빛은 1m 안에서 거의 변하지 않으므로 정점에서 구한다. 잎은 여러 겹으로 겹쳐 그려 화소마다 구하면 비싸다.
        // 가로등은 8.6m에 있다. 그 둘레의 잎은 등을 향한 쪽이 밝고, 등진 쪽도 잎을 뚫고 온 빛으로 노르스름하다.
        vec3 p = (instanceMatrix * vec4(transformed, 1.)).xyz, n = normalize(mat3(instanceMatrix) * normal), ray = normalize(p - cameraPosition);
        vec2 here = (p.xz - uLightRect.xy) * uLightRect.zw, aside = n.xz * 2.2 * uLightRect.zw;
        vec4 near_ = textureLod(uLightMap, here + aside, 0.);
        vLamp = near_.rgb; vThrough = textureLod(uLightMap, here - aside, 0.).rgb; vBehind = textureLod(uLightMap, here + ray.xz * 3.2 * uLightRect.zw, 0.).rgb;
        float reach = exp(-max(p.y - near_.a - 3.2, 0.) / ${dusk ? '3.' : '5.5'});
        vLamp *= reach / (1. + dot(vLamp, vec3(.3, .5, .2)) * .22); vThrough *= reach / (1. + dot(vThrough, vec3(.3, .5, .2)) * .22);
        // 잎 뒤에 등이 있으면 얇은 잎이 비쳐 노르스름하게 빛난다
        vBehind *= reach / (1. + dot(vBehind, vec3(.3, .5, .2)) * .22) * smoothstep(-.35, .5, dot(ray.xz, normalize(p.xz - vRoot.xz + 1e-4)));
        vSky = skyLight(ray);
      }`,
    fragmentHead: 'varying vec3 vLamp, vThrough, vBehind, vSky;\nuniform sampler2D uBroad, uGinkgo, uPine;\nvarying float vFacing;\nvarying vec2 vLeaf;\nflat varying vec3 vRoot;\nflat varying float vOpen;\nfloat leafTone = 0.;',
    surface: /* glsl */ `
      nightNormal = normalize(vNightNormal);
      float open = 1., tree = hash12(vRoot.xz);
      if (vLeaf.x > -.5) {
        vec2 at = vec2(mod(vLeaf.x, 2.), vLeaf.y), dx = dFdx(at), dy = dFdy(at);
        float texel = max(length(dx), length(dy)) * 512., far = smoothstep(4., 26., texel);    // 화소 하나에 드는 텍셀 수
        bool ginkgo = vLeaf.x > 1.5 && vLeaf.x < 3.5, pine = vLeaf.x > 3.5;
        vec4 leaf = pine ? textureGrad(uPine, at, dx, dy) : ginkgo ? textureGrad(uGinkgo, at, dx, dy) : textureGrad(uBroad, at, dx, dy);
        // 옆으로 선 판은 선으로 보이므로 잎을 성기게 하다가 지운다. 덮임은 MSAA의 표본 넷에 맞춰 끊는다. 그 사이의 값은 GPU가 망점으로 흩뿌린다.
        float cut = mix(1.3, ${LEAF_CUT}, smoothstep(.06, .30, vFacing));
        float cover = floor(clamp((leaf.g - cut) / max(fwidth(leaf.g), .12) + .5, 0., 1.) * 4. + .5) * .25;
        if (cover < .1) discard;
        // 잎마다 다른 쪽을 본다. 화소보다 잘면 평균만 남아 어른거리지 않는다
        nightNormal = normalize(nightNormal + vec3(leaf.b - .5, (leaf.a - .5) * .6, leaf.a - leaf.b) * 1.9);
        leafTone = leaf.r;
        nightCrevice = 0.;    // 잎의 깊이는 잘게 흩어져 있어 화면 깊이의 그늘이 어른거린다
        // 10월: 느티나무는 묵은 초록에 드문드문 갈색이 돌고, 은행나무 몇 그루는 노랗게 물들었다
        vec3 tint = pine ? vec3(.088, .116, .088) : ginkgo ? mix(vec3(.125, .143, .050), vec3(.40, .27, .05), smoothstep(.55, .85, tree)) : ${dusk ? 'mix(mix(vec3(.098, .113, .054), vec3(.185, .160, .054), smoothstep(.30, .55, tree)), mix(vec3(.235, .122, .052), vec3(.21, .070, .040), step(.90, tree)), smoothstep(.62, .80, tree))' : 'mix(vec3(.094, .118, .044), vec3(.19, .105, .04), smoothstep(.7, 1., tree) * .8)'};
        tint *= mix(.75, 1.2, fract(tree * 17.));
        diffuseColor = vec4(tint * mix(.16 + 1.75 * leaf.r * leaf.r, .12 + 1.05 * leaf.r, far), cover);
        open = mix(.10, 1., vOpen * vOpen);
      } else {
        // 껍질: 세로로 갈라진 골. 소나무는 위로 갈수록 붉고 아래는 검은 거북등이다. 넓은 나무 셋 가운데 하나는 얼룩진 플라타너스다
        float h = vNightPosition.y - vRoot.y, turn = dot(vNightPosition.xz - vRoot.xz, vec2(17., 13.));
        bool pine = vLeaf.x < -1.5, plane = ${dusk ? '!pine && fract(tree * 13.) < .33' : 'false'};
        float crack = noise(vec2(turn * (plane ? .45 : 1.), h * (pine ? 5. : 2.4))), fine = noise(vec2(turn * 3.1, h * 11.));
        vec3 wood = pine ? mix(vec3(.10, .076, .064), vec3(.27, .125, .07), smoothstep(1.5, 5.5, h)) : vec3(.15, .13, .108);
        float ridge = plane ? .8 : smoothstep(.2, .65, crack) * .8 + fine * .2;
        diffuseColor.rgb = plane ? mix(vec3(.16, .15, .115), mix(vec3(.36, .35, .27), vec3(.24, .25, .17), step(.5, fine)), smoothstep(.46, .54, crack)) : wood * mix(.28, 1.15, ridge) * mix(.8, 1.15, fine);
${dusk ? '' : `        // 느티나무: 매끈한 회갈색에 가로로 짧은 껍질눈이 박히고, 오래된 줄기는 얇은 조각이 떨어져 붉은 속이 비친다
        ridge = .62 + .38 * noise(vec2(turn * .7, h * 1.3)); float eye_ = smoothstep(.62, .78, noise(vec2(turn * 1.3, h * 26.)) * .6 + fine * .4), flake = smoothstep(.60, .70, noise(vec2(turn * .8 + 9., h * 1.9)) * .7 + fine * .3) * smoothstep(3.4, 1., h);
        diffuseColor.rgb = mix(vec3(.130, .118, .100), vec3(.082, .078, .068), crack) * ridge * (1. - .28 * eye_) * mix(vec3(1.), vec3(1.25, .92, .70), flake) * mix(.55, 1., smoothstep(0., .9, h));
        ridge = ridge * .7 - eye_ * .25 - flake * .4;
`}        // 골의 옆면은 빛을 비스듬히 받는다
        vec3 px = dFdx(vNightPosition), py = dFdy(vNightPosition), slope = (cross(py, nightNormal) * dFdx(ridge) + cross(nightNormal, px) * dFdy(ridge)) / max(abs(dot(px, cross(py, nightNormal))), 1e-6);
        nightNormal = normalize(nightNormal - clamp(slope * .012, -.6, .6));
        nightRoughness = .9;
        open = mix(.75, .3, smoothstep(2.5, 6., h));
      }`,
    light: /* glsl */ `
      reflectedLight.indirectDiffuse *= open * 1.35;${dusk ? '\n      reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.21, .27, .35) * mix(.35, 1., open) * mix(.6, 1.2, nightNormal.y * .5 + .5);' : ''}
      reflectedLight.indirectSpecular *= open * .35;
      {
        float under = mix(1., .45, nightNormal.y * .5 + .5), leafy = step(-.5, vLeaf.x);
        reflectedLight.indirectDiffuse += material.diffuseColor * (vLamp * under * ${dusk ? '.62' : '.78'} + vThrough * vec3(1.05, 1., .5) * ${dusk ? '.62' : '.34'} * leafy) * mix(.45, 1., open);
        // 비쳐 보이는 잎: 겹친 속은 어둡고, 앞의 밝은 잎일수록 얇다
        reflectedLight.indirectDiffuse += material.diffuseColor * vBehind * vec3(1.05, 1., .42) * leafTone * leafTone * 1.5 * open * leafy;
      }
      // 하늘을 등진 수관의 가장자리는 잎이 하늘빛에 비친다
      if (vLeaf.x > -.5) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.9, 1.1, .5) * vSky * ${dusk ? '.8 * (.25 + .75 * vOpen)' : '.55 * vOpen'} * vOpen;
${dusk ? `      // 광화문광장의 나무는 밑에서 투광등이 비춘다(tools/city/seoul/plaza.py).
      if (vRoot.x > -62. && vRoot.x < 6. && vRoot.z > -596. && vRoot.z < -60.) {
        float up = vNightPosition.y - vRoot.y;
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1., .74, .40) * 2.1 * step(.4, fract(tree * 7.)) * exp(-max(up - 1.2, 0.) / 2.3) * (.3 + .7 * saturate(.2 - nightNormal.y));
      }` : `      // 수관 밑은 가게와 노면에서 되비친 호박빛이 훑는다
      {
        float up = vNightPosition.y - vRoot.y;
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1., .60, .28) * .85 * exp(-max(up - 2., 0.) / 4.5) * (.35 + .65 * saturate(.35 - nightNormal.y)) * step(-.5, vLeaf.x);
      }`}`,
  });
}
