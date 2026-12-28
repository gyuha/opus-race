import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

/** 잎이 붙은 잔가지 하나. */
function leafTexture(): THREE.Texture {
  const size = 256, next = random(7);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  c.fillStyle = 'rgba(60,72,38,0)';
  c.strokeStyle = '#4a4030';
  for (let i = 0; i < 150; i++) {
    const a = next() * Math.PI * 2, d = Math.sqrt(next()) * 108;
    const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d;
    const shade = 0.55 + next() * 0.6;
    c.save();
    c.translate(x, y);
    c.rotate(next() * Math.PI * 2);
    c.fillStyle = `rgb(${(74 + next() * 34) * shade},${(96 + next() * 22) * shade},${40 * shade})`;
    c.beginPath();
    c.moveTo(-13, 0);
    c.quadraticCurveTo(-2, -8, 14, 0);
    c.quadraticCurveTo(-2, 8, -13, 0);
    c.fill();
    c.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** 느티나무: 위로 벌어지는 가지와 잎 판. detail이 낮으면 판을 줄이고 키운다. */
export function treeGeometry(cards: number, cardSize: number, seed = 3): THREE.BufferGeometry {
  const next = random(seed);
  const parts: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const limb = (from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number) => {
    const d = to.clone().sub(from);
    const g = new THREE.CylinderGeometry(r1, r0, d.length(), 6, 1, true).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())).translate(...from.clone().add(to).multiplyScalar(0.5).toArray());
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, -1, 0);
    parts.push(g);
  };
  const fork = new THREE.Vector3(0, 3.1, 0);
  limb(new THREE.Vector3(0, -0.1, 0), fork, 0.2, 0.15);
  const tips: THREE.Vector3[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + next() * 0.6, spread = i === 6 ? 0.3 : 1.5 + next() * 0.9;
    const elbow = new THREE.Vector3(Math.cos(a) * spread * 0.45, 4.6 + next() * 0.7, Math.sin(a) * spread * 0.45);
    limb(fork, elbow, 0.1, 0.065);
    for (let k = 0; k < 2; k++) {
      const b = a + (next() - 0.5) * 1.5, reach = spread * (0.9 + next() * 0.6);
      const tip = new THREE.Vector3(Math.cos(b) * reach, 6 + next() * 2.4, Math.sin(b) * reach);
      limb(elbow, tip, 0.055, 0.02);
      tips.push(tip);
    }
  }
  const center = new THREE.Vector3(0, 6.2, 0);
  const at = new THREE.Vector3(), outward = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const tip = tips[i % tips.length];
    at.set(next() - 0.5, (next() - 0.5) * 0.8, next() - 0.5).multiplyScalar(2.5).add(tip);
    const size = cardSize * (0.7 + next() * 0.6);
    const g = new THREE.PlaneGeometry(size, size).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(next() * 6.3, next() * 6.3, next() * 6.3))).translate(at.x, at.y, at.z);
    // 잎 판의 법선을 수관 바깥으로 맞춰 덩어리로 음영이 지게 한다.
    outward.copy(at).sub(center).normalize();
    const normal = g.getAttribute('normal');
    for (let v = 0; v < normal.count; v++) normal.setXYZ(v, outward.x, outward.y, outward.z);
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** 서울의 나무. uv의 가로에 2×종류를 더해 잎의 그림을 고르고(seoulTreeMaterial), 소나무의 껍질은 -2다. 세로에는 2×(0~7)로 수관 안쪽일수록 작은 값을 더한다. */
export type Species = 'broad' | 'ginkgo' | 'pine';

/** 작은 가지 하나(1.2m쯤)의 그림: 가운데에서 뻗은 가지마다 곁가지가 어긋나게 나고, 그 끝까지 5cm쯤의 잎이 붙는다. 밉맵마다 알파가 덮는 넓이를 지켜 멀어도 성기어지거나 깜빡이지 않는다. */
function twigTexture(species: Species): THREE.Texture {
  const size = 512, next = random(11 + species.length), canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.lineCap = 'round';
  const leaves: [number, number, number][] = [];
  const stem = (x: number, y: number, a: number, long: number, wide: number, depth: number) => {
    const steps = Math.ceil(long / 13), bend = (next() - 0.5) * 0.09;
    c.strokeStyle = 'rgb(62,62,62)';
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 1; i <= steps; i++) {
      a += bend + (next() - 0.5) * 0.16;
      x += Math.cos(a) * 13;
      y += Math.sin(a) * 13;
      if (Math.hypot(x - 256, y - 256) > 226) break;
      c.lineTo(x, y);
      const side = i % 2 ? 1 : -1;
      if (depth < 2 && i > 1 && next() < (depth ? 0.3 : 0.62)) shoots.push([x, y, a + side * (0.55 + next() * 0.5), long * (0.62 - 0.3 * (i / steps)) * (0.6 + next() * 0.6), wide * 0.6, depth + 1]);
      if (species !== 'pine' && (depth > 0 || i > 3)) leaves.push([x, y, a + side * (0.5 + next() * 0.7)]);
      else if (species === 'pine' && depth > 0 && (i > steps - 2 || next() < 0.3)) leaves.push([x, y, a]);
    }
    c.stroke();
  };
  const shoots: Parameters<typeof stem>[] = [];
  const arms = { broad: 9, ginkgo: 7, pine: 6 }[species];
  for (let i = 0; i < arms; i++) shoots.push([256, 256, ((i + next() * 0.7) / arms) * Math.PI * 2, 110 + next() * 125, 3.5, 0]);
  while (shoots.length) stem(...shoots.shift()!);
  // 뒤의 잎은 어둡고 앞의 잎은 밝다
  const order = leaves.map((leaf) => [next(), leaf] as const).sort((p, q) => p[0] - q[0]);
  order.forEach(([, [x, y, a]], i) => {
    const g = Math.round(205 * (0.34 + 0.66 * (i / order.length)) * (0.72 + next() * 0.5)), k = (species === 'pine' ? 1 : 0.8) * (0.75 + next() * 0.5);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k * (species === 'pine' ? 1 : 0.55 + next() * 0.45));   // 비스듬히 선 잎은 좁아 보인다
    c.fillStyle = c.strokeStyle = `rgb(${g},${g},${g})`;
    c.beginPath();
    if (species === 'pine') {
      // 바늘잎 한 다발: 가지 끝을 향해 부챗살로 선다
      c.lineWidth = 1.5;
      for (let n = 0; n < 20; n++) {
        const b = (n / 19 - 0.5) * 2.5 + (next() - 0.5) * 0.14, r = 20 + next() * 12;
        c.moveTo(0, 0);
        c.lineTo(Math.cos(b) * r, Math.sin(b) * r);
      }
      c.stroke();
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
  // R 밝기, G 알파. 알파는 상자로 줄인 뒤 원래의 덮임에 맞게 키운다.
  const source = c.getImageData(0, 0, size, size).data;
  let tone = new Float32Array(size * size), cover = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) [tone[i], cover[i]] = [source[i * 4] * (source[i * 4 + 3] / 255), source[i * 4 + 3]];
  const CUT = 0.4 * 255, full = cover.reduce((sum, v) => sum + (v > CUT ? 1 : 0), 0) / cover.length;
  const mipmaps: { data: Uint8Array; width: number; height: number }[] = [];
  for (let n = size; ; n /= 2) {
    const many = new Uint32Array(256);
    for (const v of cover) many[Math.round(v)]++;
    let edge = 255;
    for (let seen = many[255]; edge > 1 && seen < full * n * n; seen += many[--edge]);
    const gain = n === size ? 1 : CUT / edge, data = new Uint8Array(n * n * 2);
    for (let i = 0; i < n * n; i++) {
      data[i * 2] = cover[i] > 0 ? Math.min(255, tone[i] / (cover[i] / 255)) : 110;
      data[i * 2 + 1] = Math.min(255, cover[i] * gain);
    }
    mipmaps.push({ data, width: n, height: n });
    if (n === 1) break;
    const half = (from: Float32Array) => Float32Array.from({ length: (n * n) / 4 }, (_, i) => {
      const x = (i % (n / 2)) * 2, y = Math.floor(i / (n / 2)) * 2;
      return (from[y * n + x] + from[y * n + x + 1] + from[(y + 1) * n + x] + from[(y + 1) * n + x + 1]) / 4;
    });
    [tone, cover] = [half(tone), half(cover)];
  }
  const texture = new THREE.DataTexture(mipmaps[0].data, size, size, THREE.RGFormat);
  texture.mipmaps = mipmaps as unknown as THREE.DataTexture['mipmaps'];
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.unpackAlignment = 1;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 잔가지 판을 수관의 윤곽에 흩어 붙인 나무. 수관의 크기는 tools/city/seoul/street.py의 canopy()와 맞춘다.
 * 넓은 나무(느티나무, 플라타너스)는 둥글게 퍼지고, 은행나무는 위로 선 가지마다 고르지 않게 뭉치고, 소나무는 휜 줄기 위에 납작한 층을 얹는다.
 */
export function seoulTree(species: Species, cards: number, cardSize: number): THREE.BufferGeometry {
  const kind = { broad: 0, ginkgo: 1, pine: 2 }[species], next = random(31 + kind * 7);
  const parts: THREE.BufferGeometry[] = [];
  const bark = kind === 2 ? -2 : -1, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  /** 점들을 부드럽게 잇는 가지. 끝으로 갈수록 가늘다. */
  const bough = (points: THREE.Vector3[], r0: number, r1: number, steps: number, sides = 5) => {
    const curve = new THREE.CatmullRomCurve3(points), g = new THREE.TubeGeometry(curve, steps, 1, sides).toNonIndexed();
    const position = g.getAttribute('position'), uv = g.getAttribute('uv'), axis = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < uv.count; i++) {
      const t = uv.getX(i);
      curve.getPointAt(t, axis);
      p.fromBufferAttribute(position, i).sub(axis).multiplyScalar(r0 + (r1 - r0) * t).add(axis);
      position.setXYZ(i, p.x, p.y, p.z);
      uv.setXY(i, bark, 0);
    }
    parts.push(g.setAttribute('aPlate', new THREE.BufferAttribute(new Float32Array(uv.count * 3), 3)));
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
      const at = V(0.3 + Math.cos(a) * r, 5.1 + t * 3.8 + (next() - 0.5) * 0.4, Math.sin(a) * r), root = trunk.getPointAt(Math.min(0.52 + t * 0.44, 0.96));
      clumps.push({ at, wide: 1.2 - 0.35 * t + next() * 0.3, tall: 0.3 });
      bough([root, V((root.x + at.x) / 2, Math.min(root.y, at.y) + 0.05, (root.z + at.z) / 2), at], 0.06, 0.02, 3, 4);
    }
  }
  const at = V(0, 0, 0), out = V(0, 0, 0), core = V(0, species === 'pine' ? 6 : 5.8, 0), reach = species === 'ginkgo' ? 2.3 : 3.3;
  for (let i = 0; i < cards; i++) {
    const { at: middle, wide, tall } = clumps[i % clumps.length];
    const a = next() * Math.PI * 2, y = next() * 2 - 1, r = Math.sqrt(1 - y * y) * Math.cbrt(next());
    at.set(Math.cos(a) * r * wide, y * tall, Math.sin(a) * r * wide).add(middle);
    const size = cardSize * (0.65 + next() * 0.7);
    const g = new THREE.PlaneGeometry(size, size).toNonIndexed(), level = species === 'pine';
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(level ? Math.PI / 2 + (next() - 0.5) * 1.9 : next() * 6.3, level ? (next() - 0.5) * 1.9 : next() * 6.3, next() * 6.3)), plate = V(0, 0, 1).applyQuaternion(turn).toArray();
    g.applyQuaternion(turn).translate(at.x, at.y, at.z);
    // 덩어리마다 위는 밝고 아래는 어둡도록, 덩어리와 수관 양쪽의 바깥을 섞은 법선을 쓴다.
    out.copy(at).sub(middle).normalize().multiplyScalar(0.9).add(at.clone().sub(core).normalize()).normalize();
    // 하늘이 보이는 정도: 수관의 바깥이고 덩어리의 위일수록 크다
    const open = Math.min(1, Math.hypot(at.x, at.z) / reach) * 0.55 + Math.max(0, (at.y - 4.4) / 5) * 0.35 + ((y + 1) / 2) * 0.3;
    const normal = g.getAttribute('normal'), uv = g.getAttribute('uv'), step = Math.round(Math.min(open, 1) * 7);
    for (let v = 0; v < normal.count; v++) {
      normal.setXYZ(v, out.x, out.y, out.z);
      uv.setXY(v, uv.getX(v) + kind * 2, uv.getY(v) + step * 2);
    }
    // 판이 보는 쪽. 옆으로 선 판을 지울 때 쓴다.
    parts.push(g.setAttribute('aPlate', new THREE.BufferAttribute(new Float32Array(normal.count * 3).map((_, v) => plate[v % 3]), 3)));
  }
  return mergeGeometries(parts);
}

/** 저녁의 나무. 하늘의 푸른 빛은 수관의 겉에만 닿고, 가로등에 가까운 쪽의 잎만 노르스름하게 비쳐 보인다. */
export function seoulTreeMaterial(): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, alphaToCoverage: true }), {
    key: 'tree-seoul', street: 0,
    uniforms: { uBroad: { value: twigTexture('broad') }, uGinkgo: { value: twigTexture('ginkgo') }, uPine: { value: twigTexture('pine') } },
    vertexHead: 'attribute vec3 aPlate;\nvarying float vFacing;\nvarying vec2 vLeaf;\nflat varying vec3 vRoot;\nflat varying float vOpen;\nfloat treeHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    // 그루마다 수관을 다르게 부풀리고 잎 판을 조금씩 덜어, 한 모형으로 저마다 다른 나무를 만든다.
    vertexMain: /* glsl */ `
      vRoot = instanceMatrix[3].xyz;
      vOpen = floor(uv.y / 2.) / 7.;
      vLeaf = vec2(uv.x, uv.y - 2. * floor(uv.y / 2.));
      float one = treeHash(vRoot.xz), two = treeHash(vRoot.zx + 7.), turn = atan(position.z, position.x + 1e-4), high = smoothstep(2.5, 6., position.y);
      transformed.xz *= 1. + high * (.2 * sin(turn * 2. + one * 6.3) + .13 * sin(turn * 3. + position.y * .9 + two * 6.3) + .24 * (two - .5) * sin(position.y * .75 + one * 6.3));
      if (uv.x > -.5) {
        vLeaf.x = mod(uv.x, 2.) + 2. * floor(uv.x / 2.);
        transformed.y += high * .5 * (one - .5) * sin(turn + two * 6.3);
        if (treeHash(normal.xz * 91. + vRoot.xz) > mix(.72, 1.02, two)) transformed = vec3(0., 4., 0.);
        vFacing = abs(dot(normalize(mat3(instanceMatrix) * aPlate), normalize(cameraPosition - (instanceMatrix * vec4(transformed, 1.)).xyz)));
      }`,
    fragmentHead: 'uniform sampler2D uBroad, uGinkgo, uPine;\nvarying float vFacing;\nvarying vec2 vLeaf;\nflat varying vec3 vRoot;\nflat varying float vOpen;',
    surface: /* glsl */ `
      nightNormal = normalize(vNightNormal);
      float open = 1., tree = hash12(vRoot.xz);
      if (vLeaf.x > -.5) {
        vec2 at = vec2(mod(vLeaf.x, 2.), vLeaf.y), dx = dFdx(at) * 2., dy = dFdy(at) * 2.;
        bool ginkgo = vLeaf.x > 1.5 && vLeaf.x < 3.5, pine = vLeaf.x > 3.5;
        vec2 leaf = pine ? textureGrad(uPine, at, dx, dy).rg : ginkgo ? textureGrad(uGinkgo, at, dx, dy).rg : textureGrad(uBroad, at, dx, dy).rg;
        // 옆으로 선 판은 선으로 보이므로 잎을 성기게 하다가 지운다. 덮임은 MSAA의 표본 넷에 맞춰 끊는다. 그 사이의 값은 GPU가 망점으로 흩뿌린다.
        float cut = mix(1.3, .36, smoothstep(.12, .42, vFacing) * smoothstep(.5, .46, length(at - .5)));
        float cover = floor(clamp((leaf.g - cut) / max(fwidth(leaf.g), .22) + .5, 0., 1.) * 4. + .5) * .25;
        if (cover < .1) discard;
        // 10월: 느티나무는 묵은 초록에 드문드문 갈색이 돌고, 은행나무 몇 그루는 노랗게 물들었다
        vec3 tint = pine ? vec3(.062, .098, .058) : ginkgo ? mix(vec3(.14, .165, .045), vec3(.46, .30, .04), smoothstep(.55, .85, tree)) : mix(vec3(.094, .118, .044), vec3(.19, .105, .04), smoothstep(.7, 1., tree) * .8);
        tint *= mix(.75, 1.2, fract(tree * 17.));
        diffuseColor = vec4(tint * (.25 + 1.5 * leaf.r * leaf.r), cover);
        open = mix(.10, 1., vOpen * vOpen);
      } else {
        // 껍질: 세로로 갈라진 골. 소나무는 위로 갈수록 붉고 아래는 검은 거북등이다. 넓은 나무 셋 가운데 하나는 얼룩진 플라타너스다
        float h = vNightPosition.y - vRoot.y, turn = dot(vNightPosition.xz - vRoot.xz, vec2(17., 13.));
        bool pine = vLeaf.x < -1.5, plane = !pine && fract(tree * 13.) < .33;
        float crack = noise(vec2(turn * (plane ? .45 : 1.), h * (pine ? 5. : 2.4))), fine = noise(vec2(turn * 3.1, h * 11.));
        vec3 wood = pine ? mix(vec3(.10, .076, .064), vec3(.27, .125, .07), smoothstep(1.5, 5.5, h)) : vec3(.15, .13, .108);
        float ridge = plane ? .8 : smoothstep(.2, .65, crack) * .8 + fine * .2;
        diffuseColor.rgb = plane ? mix(vec3(.16, .15, .115), mix(vec3(.36, .35, .27), vec3(.24, .25, .17), step(.5, fine)), smoothstep(.46, .54, crack)) : wood * mix(.28, 1.15, ridge) * mix(.8, 1.15, fine);
        // 골의 옆면은 빛을 비스듬히 받는다
        vec3 px = dFdx(vNightPosition), py = dFdy(vNightPosition), slope = (cross(py, nightNormal) * dFdx(ridge) + cross(nightNormal, px) * dFdy(ridge)) / max(abs(dot(px, cross(py, nightNormal))), 1e-6);
        nightNormal = normalize(nightNormal - clamp(slope * .012, -.6, .6));
        nightRoughness = .9;
        open = mix(.75, .3, smoothstep(2.5, 6., h));
      }`,
    light: /* glsl */ `
      reflectedLight.indirectDiffuse *= open * 1.35;
      reflectedLight.indirectSpecular *= open * .35;
      {
        // 가로등은 8.6m에 있다. 그 둘레의 잎은 등을 향한 쪽이 밝고, 등진 쪽도 잎을 뚫고 온 빛으로 노르스름하다.
        vec2 here = (vNightPosition.xz - uLightRect.xy) * uLightRect.zw, aside = nightNormal.xz * 2.2 * uLightRect.zw;
        vec4 near_ = textureLod(uLightMap, here + aside, 0.);
        vec3 lamp = near_.rgb, through = textureLod(uLightMap, here - aside, 0.).rgb;
        float h = vNightPosition.y - near_.a, reach = exp(-max(h - 3.2, 0.) / 3.);
        lamp /= 1. + dot(lamp, vec3(.3, .5, .2)) * .22; through /= 1. + dot(through, vec3(.3, .5, .2)) * .22;
        float under = mix(1., .45, nightNormal.y * .5 + .5);
        reflectedLight.indirectDiffuse += material.diffuseColor * (lamp * under * .62 + through * vec3(1.05, 1., .5) * .34 * step(-.5, vLeaf.x)) * reach * mix(.45, 1., open);
      }
      // 하늘을 등진 수관의 가장자리는 잎이 하늘빛에 비친다
      if (vLeaf.x > -.5) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.9, 1.1, .5) * duskSky(normalize(vNightPosition - cameraPosition)) * .55 * vOpen * vOpen;
      // 광화문광장의 나무는 밑에서 투광등이 비춘다(tools/city/seoul/plaza.py).
      if (vRoot.x > -62. && vRoot.x < 6. && vRoot.z > -596. && vRoot.z < -60.) {
        float up = vNightPosition.y - vRoot.y;
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1., .74, .40) * 2.1 * step(.4, fract(tree * 7.)) * exp(-max(up - 1.2, 0.) / 2.3) * (.3 + .7 * saturate(.2 - nightNormal.y));
      }`,
  });
}

/** uv.x가 음수면 나무껍질이다. */
export function treeMaterial(): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, alphaToCoverage: true }), {
    key: 'tree',
    uniforms: { uLeaf: { value: leafTexture() } },
    vertexHead: 'varying vec2 vLeaf;',
    vertexMain: 'vLeaf = uv;',
    fragmentHead: 'uniform sampler2D uLeaf;\nvarying vec2 vLeaf;',
    surface: /* glsl */ `
      nightNormal = normalize(vNightNormal);
      if (vLeaf.x > -.5) {
        vec4 leaf = texture2D(uLeaf, vLeaf);
        float cover = clamp((leaf.a - .4) / max(fwidth(leaf.a), .001) + .5, 0., 1.);
        if (cover < .05) discard;
        diffuseColor = vec4(leaf.rgb / max(leaf.a, .05) * .85, cover);
        // 아래의 매장과 가로등 빛이 잎을 뚫고 올라온다.
        nightGlow = diffuseColor.rgb * streetIrradiance(vNightPosition, -nightNormal) * .1;
      } else diffuseColor.rgb = vec3(.075, .06, .05) * mix(.6, 1.2, noise(vNightPosition.xz * 9. + vNightPosition.y * 2.));`,
  });
}
