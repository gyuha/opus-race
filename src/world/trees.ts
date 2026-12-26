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

/** 은행나무: 곧은 줄기에서 비스듬히 오르는 짧은 가지. 위로 갈수록 좁아진다. */
export function ginkgoGeometry(cards: number, cardSize: number, seed = 11): THREE.BufferGeometry {
  const next = random(seed);
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.03, 0.17, 9, 7, 1, true).toNonIndexed().translate(0, 4.4, 0);
  parts.push(trunk);
  const up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3();
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, y = 2.7 + i * 0.4, reach = 1.7 - i * 0.09;
    const d = new THREE.Vector3(Math.cos(a) * reach, 1.1, Math.sin(a) * reach);
    const limb = new THREE.CylinderGeometry(0.012, 0.045, d.length(), 5, 1, true).toNonIndexed();
    parts.push(limb.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize())).translate(d.x / 2, y + 0.55, d.z / 2));
  }
  for (const bark of parts) {
    const uv = bark.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, -1, 0);
  }
  for (let i = 0; i < cards; i++) {
    const t = Math.pow((i + next()) / cards, 1.25), a = next() * Math.PI * 2;
    // 층층이 뭉친 잎 덩어리
    const wide = (2.15 * Math.pow(1 - t, 0.75) + 0.2) * (0.86 + 0.22 * Math.sin(t * 21 + a * 2));
    const r = wide * Math.sqrt(0.25 + 0.75 * next());
    at.set(Math.cos(a) * r, 2.9 + t * 6.9, Math.sin(a) * r);
    const size = cardSize * (0.65 + next() * 0.6) * (1 - 0.35 * t);
    const g = new THREE.PlaneGeometry(size, size).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(next() * 6.3, next() * 6.3, next() * 6.3))).translate(at.x, at.y, at.z);
    const out = new THREE.Vector3(at.x, 0.7 + (at.y - 5) * 0.12, at.z).normalize(), normal = g.getAttribute('normal');
    for (let v = 0; v < normal.count; v++) normal.setXYZ(v, out.x, out.y, out.z);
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
        vec4 leaf = texture2D(uLeaf, vLeaf);
        float cover = clamp((leaf.a - .4) / max(fwidth(leaf.a), .001) + .5, 0., 1.);
        if (cover < .05) discard;
        diffuseColor = vec4(leaf.rgb / max(leaf.a, .05) * .85, cover);
        // 아래의 매장과 가로등 빛이 잎을 뚫고 올라온다.
        nightGlow = diffuseColor.rgb * streetIrradiance(vNightPosition, -nightNormal) * .1;
      } else diffuseColor.rgb = vec3(.075, .06, .05) * mix(.6, 1.2, noise(vNightPosition.xz * 9. + vNightPosition.y * 2.));`,
  });
}
