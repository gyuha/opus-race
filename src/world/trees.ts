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

/** 서울의 나무. uv의 가로에 2×종류를 더해 잎의 색을 고르고(treeMaterial), 소나무의 껍질은 -2다. */
export type Species = 'broad' | 'ginkgo' | 'pine';

/**
 * 잎 덩어리를 수관의 윤곽에 흩어 붙인 나무. 수관의 크기는 tools/city/seoul/street.py의 canopy()와 맞춘다.
 * 넓은 나무(느티나무, 플라타너스)는 둥글게 퍼지고, 은행나무는 달걀꼴로 서고, 소나무는 휜 붉은 줄기 위에 납작한 층을 얹는다.
 */
export function seoulTree(species: Species, cards: number, cardSize: number): THREE.BufferGeometry {
  const kind = { broad: 0, ginkgo: 1, pine: 2 }[species], next = random(31 + kind * 7);
  const parts: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0), bark = kind === 2 ? -2 : -1;
  const limb = (from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number) => {
    const d = to.clone().sub(from);
    const g = new THREE.CylinderGeometry(r1, r0, d.length(), 6, 1, true).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())).translate(...from.clone().add(to).multiplyScalar(0.5).toArray());
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, bark, 0);
    parts.push(g);
  };
  const clumps: { at: THREE.Vector3; wide: number; tall: number }[] = [];
  if (species === 'broad') {
    const fork = new THREE.Vector3(0.1, 2.7, 0);
    limb(new THREE.Vector3(0, -0.1, 0), fork, 0.24, 0.18);
    for (const [x, z] of [[-0.9, 0.5], [0.8, 0.9]]) limb(new THREE.Vector3(x * 0.15, 0.3, z * 0.15), new THREE.Vector3(x, 4.6, z), 0.13, 0.07);   // 여러 갈래의 줄기
    for (let i = 0; i < 17; i++) {
      const y = 1 - (2 * (i + 0.5)) / 17, r = Math.sqrt(1 - y * y) * (0.8 + next() * 0.35), a = i * 2.4 + next() * 0.5;
      const at = new THREE.Vector3(Math.cos(a) * r * 2.7, 6.5 + y * 2.1 + (next() - 0.5) * 0.5, Math.sin(a) * r * 2.7);
      clumps.push({ at, wide: 1.15 + next() * 0.4, tall: 0.85 });
      if (i % 3 === 1) limb(fork, at, 0.1, 0.03);
    }
  } else if (species === 'ginkgo') {
    // 곧은 줄기에 위로 갈수록 좁아지는 원뿔형
    limb(new THREE.Vector3(0, -0.1, 0), new THREE.Vector3(0.1, 10.4, 0), 0.19, 0.03);
    for (let i = 0; i < 24; i++) {
      const t = Math.pow((i + 0.5) / 24, 1.15), a = i * 2.4 + next() * 0.6, r = 2.05 * Math.pow(1 - t, 0.75) * (0.7 + next() * 0.45);
      const at = new THREE.Vector3(Math.cos(a) * r, 3.0 + t * 8, Math.sin(a) * r);
      clumps.push({ at, wide: 0.9 - 0.45 * t, tall: 0.7 });
      limb(new THREE.Vector3(0, at.y - 1.1, 0), at, 0.05, 0.015);
    }
  } else {
    const spine = [[0, -0.1, 0], [0.35, 2.2, 0.1], [0.05, 4.3, 0.3], [0.5, 6.3, 0.05], [0.3, 8.2, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number])));
    for (let i = 0; i < 4; i++) limb(spine[i], spine[i + 1], 0.19 - i * 0.04, 0.15 - i * 0.04);
    for (let i = 0; i < 11; i++) {
      const t = i / 10, a = i * 2.4 + next() * 0.7, r = i === 10 ? 0.2 : (2.2 - 1.2 * t) * (0.7 + next() * 0.45);
      const at = new THREE.Vector3(0.3 + Math.cos(a) * r, 5.0 + t * 4 + (next() - 0.5) * 0.3, Math.sin(a) * r);
      clumps.push({ at, wide: 1.45 - 0.3 * t, tall: 0.42 });
      limb(spine[at.y > 6.8 ? 3 : 2], at, 0.06, 0.02);
    }
  }
  const at = new THREE.Vector3(), out = new THREE.Vector3(), core = new THREE.Vector3(0, species === 'pine' ? 6 : 5.8, 0);
  for (let i = 0; i < cards; i++) {
    const { at: middle, wide, tall } = clumps[i % clumps.length];
    const a = next() * Math.PI * 2, y = next() * 2 - 1, r = Math.sqrt(1 - y * y) * Math.cbrt(next());
    at.set(Math.cos(a) * r * wide, y * tall, Math.sin(a) * r * wide).add(middle);
    const size = cardSize * (0.7 + next() * 0.6), tilt = species === 'pine' ? 0.8 : 6.3;
    const g = new THREE.PlaneGeometry(size, size).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(species === 'pine' ? Math.PI / 2 + (next() - 0.5) * tilt : next() * tilt, (species === 'pine' ? 0.5 : 1) * next() * tilt, next() * 6.3))).translate(at.x, at.y, at.z);
    // 덩어리마다 위는 밝고 아래는 어둡도록, 덩어리와 수관 양쪽의 바깥을 섞은 법선을 쓴다.
    out.copy(at).sub(middle).normalize().multiplyScalar(0.9).add(at.clone().sub(core).normalize()).normalize();
    const normal = g.getAttribute('normal'), uv = g.getAttribute('uv');
    for (let v = 0; v < normal.count; v++) {
      normal.setXYZ(v, out.x, out.y, out.z);
      uv.setX(v, uv.getX(v) + kind * 2);
    }
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** uv.x가 음수면 나무껍질이다. */
/** glow는 도심의 하늘에서 온 옅은 빛이다. */
export function treeMaterial(glow = 0): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, alphaToCoverage: true }), {
    key: glow ? 'tree-lit' : 'tree',
    // 광화문광장의 나무는 밑에서 투광등이 비춘다(tools/city/seoul/plaza.py).
    light: glow ? `reflectedLight.indirectDiffuse += material.diffuseColor * ${glow.toFixed(2)};
      if (vRoot.x > -62. && vRoot.x < 6. && vRoot.z > -596. && vRoot.z < -60.) {
        float up = vNightPosition.y - vRoot.y;
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1., .78, .46) * 1.5 * exp(-max(up - 1.5, 0.) / 3.6) * (.45 + .55 * saturate(.3 - nightNormal.y));
      }` : '',
    uniforms: { uLeaf: { value: leafTexture() } },
    vertexHead: `varying vec2 vLeaf;${glow ? '\nflat varying vec3 vRoot;' : ''}`,
    vertexMain: `vLeaf = uv;${glow ? ' vRoot = instanceMatrix[3].xyz;' : ''}`,
    fragmentHead: `uniform sampler2D uLeaf;\nvarying vec2 vLeaf;${glow ? '\nflat varying vec3 vRoot;' : ''}`,
    surface: /* glsl */ `
      nightNormal = normalize(vNightNormal);
      if (vLeaf.x > -.5) {
        vec4 leaf = texture2D(uLeaf, ${glow ? 'vec2(mod(vLeaf.x, 2.), vLeaf.y)' : 'vLeaf'});
        float cover = clamp((leaf.a - .4) / max(fwidth(leaf.a), .001) + .5, 0., 1.);
        if (cover < .05) discard;
        diffuseColor = vec4(leaf.rgb / max(leaf.a, .05) * .85, cover);
        ${glow ? `// 종류와 그루마다 다른 잎의 색: 느티나무와 플라타너스, 노르스름한 은행나무, 푸르고 어두운 소나무
        diffuseColor.rgb *= (vLeaf.x < 1.5 ? vec3(.92, 1.02, .95) : vLeaf.x < 3.5 ? vec3(1.42, 1.4, .70) : vec3(.5, .72, .78)) * mix(.8, 1.18, hash12(vRoot.xz));` : ''}
        // 아래의 매장과 가로등 빛이 잎을 뚫고 올라온다.
        nightGlow = diffuseColor.rgb * streetIrradiance(vNightPosition, -nightNormal) * .1;
      } else diffuseColor.rgb = vec3(.075, .06, .05) * mix(.6, 1.2, noise(vNightPosition.xz * 9. + vNightPosition.y * 2.))${glow ? ' * (vLeaf.x < -1.5 ? vec3(2.6, 1.5, 1.05) : vec3(1.3))' : ''};`,
  });
}
