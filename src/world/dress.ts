import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CourseData } from '../core/course';
import { download } from './download';
import { BAND, ROOM_GLSL } from './facade';
import { lightByNight, loadTexture, night, REFLECTED } from './night';
import { createTrains } from './trains';
import { treeGeometry, treeMaterial } from './trees';

/** public/data/dress.json. tools/city/dress.py가 만든다. 배열은 모두 한 줄로 편 것이고 yaw는 앞(+Z)이 (sin, cos)을 향하는 각도다. */
interface Dress {
  atlas: {
    size: number;
    /** [x, y, w, h, 평균 빛 r, g, b] */
    sprites: number[][];
    screens: number[][];
    rooms: number[][];
  };
  /** [그림, x, y, z(가운데), yaw, 폭, 높이, 두께, 밝기, 양면] */
  signs: number[];
  /** [x, y(바닥), z, yaw, 폭, 높이, 방, 난수, 종류(0 매장, 1 셔터, 2 현관)] */
  shops: number[];
  /** [x, y, z, yaw, 폭, 높이, 첫 그림] */
  screens: number[];
  /** [그림, x, y, z, yaw, 폭, 길이] */
  paint: number[];
  /** 이름 → [x, y, z, yaw, 크기] */
  props: Record<string, number[]>;
  /** [x0, y0, z0, x1, y1, z1] */
  wires: number[];
  /** [x, y, z, yaw, 모습, 난수] */
  people: number[];
  /** [시작 s, 끝 s, 중심선에서 오른쪽 거리, 속력, 위상, 모습] */
  walkers: number[];
}

/** 간판과 매장이 내는 빛. 조명 지도를 만들 때 쓴다. 한 줄: [x, y, z, 법선 x, 법선 z, 양면, 빛 r, g, b(넓이를 곱한 값), 종류(0 면, 1 아래로 비추는 등)] */
export type Lights = number[];

export interface StreetDress {
  root: THREE.Group;
  lights: Lights;
  /** 카메라에 보이는 소품과 사람을 고르고 움직이는 것을 움직인다. look은 카메라의 시선이고 null이면 모든 방향을 고른다. */
  update(camera: THREE.Vector3, time: number, look: THREE.Vector3 | null, aspect: number, fov: number): void;
}

const SIGN_LIGHT = 3.2;
const SHOP_LIGHT = 2.8;
const SCREEN_LIGHT = 3.4;

const rows = (list: number[], size: number) => Array.from({ length: list.length / size }, (_, i) => list.slice(i * size, (i + 1) * size));

/** 인스턴스마다 vec4 속성을 가진 지오메트리. */
function instanced(base: THREE.BufferGeometry, count: number, attributes: Record<string, number[]>): THREE.InstancedBufferGeometry {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = base.index;
  for (const [name, value] of Object.entries(base.attributes)) geometry.setAttribute(name, value);
  geometry.instanceCount = count;
  for (const [name, data] of Object.entries(attributes)) geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), 4));
  return geometry;
}

/** iPlace = (x, y, z, yaw)만큼 옮긴다. */
const PLACE = /* glsl */ `
attribute vec4 iPlace;
attribute vec4 iSize;
attribute vec4 iMore;
vec3 turned(vec3 p) { float s = sin(iPlace.w), c = cos(iPlace.w); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
`;

function add(root: THREE.Object3D, object: THREE.Object3D, name: string, reflected = true): void {
  object.name = name;
  object.frustumCulled = false;
  if (reflected) object.layers.enable(REFLECTED);
  root.add(object);
}

function createSigns(dress: Dress, map: THREE.Texture, lights: Lights): THREE.Mesh {
  const list = rows(dress.signs, 10);
  const { size, sprites } = dress.atlas;
  const place: number[] = [], extent: number[] = [], rect: number[] = [];
  for (const [sprite, x, y, z, yaw, w, h, depth, glow, both] of list) {
    const [sx, sy, sw, sh, r, g, b] = sprites[sprite];
    place.push(x, y, z, yaw);
    extent.push(w, h, depth, both ? -glow - 0.001 : glow);
    rect.push(sx / size, 1 - (sy + sh) / size, sw / size, sh / size);
    const power = w * h * glow * SIGN_LIGHT;
    if (glow > 0.3) lights.push(x, y, z, Math.sin(yaw), Math.cos(yaw), both, r * power, g * power, b * power, 0);
  }
  const material = lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.35 }), {
    key: 'sign',
    uniforms: { uSigns: { value: map } },
    vertexHead: `${PLACE}\nvarying vec2 vSignUv;\nvarying vec2 vFace;\nflat varying vec4 vRect;\nflat varying float vGlow;\nflat varying vec2 vExtent;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `
      transformed = turned(position * iSize.xyz) + iPlace.xyz;
      vFace = vec2(normal.z, 0.);
      vSignUv = uv; vRect = iMore; vGlow = iSize.w; vExtent = iSize.xy;`,
    fragmentHead: 'uniform sampler2D uSigns;\nvarying vec2 vSignUv;\nvarying vec2 vFace;\nflat varying vec4 vRect;\nflat varying float vGlow;\nflat varying vec2 vExtent;',
    surface: /* glsl */ `
      float glow = abs(vGlow);
      bool lit = vFace.x > .5 || vFace.x < -.5 && vGlow < 0.;
      if (lit) {
        vec2 at = vSignUv;
        vec2 uv = vRect.xy + vRect.zw * clamp(at, .004, .996);
        vec4 art = textureGrad(uSigns, uv, dFdx(at) * vRect.zw, dFdy(at) * vRect.zw);
        if (art.a < .5) discard;
        vec2 edge = min(at, 1. - at) * vExtent;
        // 안쪽 형광등이 비추는 상자형 간판: 테두리로 갈수록 어둡고 등의 줄이 옅게 보인다.
        float tube = .8 + .2 * smoothstep(0., .18, min(edge.x, edge.y));
        tube *= .93 + .07 * sin(at.y * vExtent.y * 9.);
        float frame = smoothstep(.018, .03, min(edge.x, edge.y));
        diffuseColor.rgb = art.rgb * frame * .8;
        nightGlow = art.rgb * glow * ${SIGN_LIGHT.toFixed(2)} * tube * frame * step(.03, glow);
        nightRoughness = .25;
      } else diffuseColor.rgb = vec3(.05, .052, .056);`,
  });
  return new THREE.Mesh(instanced(new THREE.BoxGeometry(1, 1, 1), list.length, { iPlace: place, iSize: extent, iMore: rect }), material);
}

function createShops(dress: Dress, roomMap: THREE.Texture, lights: Lights): THREE.Mesh {
  const list = rows(dress.shops, 9);
  const place: number[] = [], extent: number[] = [], more: number[] = [];
  for (const [x, y, z, yaw, w, h, room, seed, kind] of list) {
    place.push(x, y, z, yaw);
    extent.push(w, h, room, seed);
    more.push(kind, 0, 0, 0);
    if (kind === 1) continue;
    const [r, g, b] = dress.atlas.rooms[room];
    const power = w * h * SHOP_LIGHT * (kind === 2 ? 0.6 : 1.3);
    lights.push(x, y + 1.8, z, Math.sin(yaw), Math.cos(yaw), 0, r * power, g * power, b * power, 0);
  }
  const material = lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.3 }), {
    key: 'shop',
    uniforms: { uRooms: { value: roomMap } },
    vertexHead: `${PLACE}\nvarying vec2 vShop;\nflat varying vec4 vRoom;\nflat varying vec2 vKind;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `
      vShop = vec2(uv.x * iSize.x, uv.y * iSize.y);
      transformed = turned(vec3(position.x * iSize.x, (position.y + .5) * iSize.y, 0.)) + iPlace.xyz;
      vRoom = iSize; vKind = iMore.xy;`,
    fragmentHead: `varying vec2 vShop;\nflat varying vec4 vRoom;\nflat varying vec2 vKind;\n${ROOM_GLSL}\n${BAND}`,
    surface: /* glsl */ `
      vec2 fw = max(fwidth(vShop), 1e-4);
      float W = vRoom.x, H = vRoom.y, seed = vRoom.w;
      vec3 N = normalize(vNightNormal), T = normalize(vec3(N.z, 0., -N.x));
      if (vKind.x > .5 && vKind.x < 1.5) {
        // 내린 셔터
        float slat = fract(vShop.y / .085);
        diffuseColor.rgb = mix(vec3(.42, .43, .42), vec3(.5, .47, .4), seed) * mix(.72, 1., smoothstep(0., .35, slat)) * mix(.6, 1.05, noise(vShop * vec2(2., .6) + seed * 50.));
        nightNormal = normalize(N + vec3(0., (slat - .5) * .5, 0.));
        nightRoughness = .45;
        diffuseColor.rgb *= mix(.35, 1., band(vShop.x, .06, W - .06, fw.x));
      } else {
        float panes = max(2., floor(W / 1.35 + .5)), pane = W / panes;
        float px = fract(vShop.x / pane) * pane;
        float door = floor(seed * 7.13 * panes / 7.13) ;
        bool isDoor = abs(floor(vShop.x / pane) - door) < .5;
        float base = isDoor ? .04 : mix(.12, .5, step(.55, fract(seed * 13.7)));
        float open = band(px, .035, pane - .035, fw.x) * band(vShop.y, base, H - .42, fw.y) + band(vShop.x, .05, W - .05, fw.x) * band(vShop.y, H - .36, H - .06, fw.y);
        open = clamp(open, 0., 1.);
        vec3 view = normalize(vNightPosition - cameraPosition);
        vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
        float rooms = max(1., floor(W / 5.6 + .5)), span = W / rooms;
        vec2 size = vec2(span, H);
        vec2 at = vec2(mod(vShop.x, span), vShop.y) / size * 2. - 1.;
        if (mod(floor(vShop.x / span), 2.) > .5) { at.x = -at.x; ray.x = -ray.x; }
        vec3 inside = roomColor(vRoom.z, at, dFdx(vShop) / size * 2., dFdy(vShop) / size * 2., ray, size, 5.);
        nightGlow = inside * ${SHOP_LIGHT.toFixed(2)} * open * (vKind.x > 1.5 ? .55 : .8);
        diffuseColor.rgb = mix(vec3(.22, .22, .23) * mix(.25, 1.3, fract(seed * 5.3)), vec3(.01), open);
        nightRoughness = mix(.35, .05, open);
      }`,
  });
  const quad = new THREE.PlaneGeometry(1, 1);
  return new THREE.Mesh(instanced(quad, list.length, { iPlace: place, iSize: extent, iMore: more }), material);
}

function createScreens(dress: Dress, map: THREE.Texture, lights: Lights): THREE.Mesh {
  const list = rows(dress.screens, 7);
  const place: number[] = [], extent: number[] = [], more: number[] = [];
  for (const [x, y, z, yaw, w, h, first] of list) {
    place.push(x, y, z, yaw);
    extent.push(w, h, 0.5, 1);
    more.push(first, 0, 0, 0);
    const [r, g, b] = dress.atlas.screens[first % 8];
    const power = w * h * SCREEN_LIGHT;
    // 화면이 바뀌므로 색은 평균 쪽으로 옅게 한다.
    const mean = (r + g + b) / 3;
    lights.push(x, y, z, Math.sin(yaw), Math.cos(yaw), 0, ((r + mean) / 2) * power, ((g + mean) / 2) * power, ((b + mean) / 2) * power, 0);
  }
  const material = lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.6 }), {
    key: 'screen',
    uniforms: { uScreens: { value: map } },
    vertexHead: `${PLACE}\nvarying vec2 vShop;\nflat varying vec3 vScreen;\nvarying float vFront;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `vShop = uv; vFront = normal.z; vScreen = vec3(iSize.xy, iMore.x);
      transformed = turned(position * iSize.xyz) + iPlace.xyz;`,
    fragmentHead: /* glsl */ `
      uniform sampler2D uScreens;
      varying vec2 vShop;
      flat varying vec3 vScreen;
      varying float vFront;
      /** 가로로 넓은 화면은 16:9 그림, 나머지는 2:3 그림을 비율에 맞게 잘라 쓴다. 자리는 tools/city/look/signs.ts와 같다. */
      vec3 advert(float number, vec2 uv, float zoom, float aspect) {
        bool wide = aspect > 1.15;
        float shape = wide ? 16. / 9. : 2. / 3., n = mod(number, 8.);
        vec2 q = (uv - .5) / zoom * (aspect > shape ? vec2(1., shape / aspect) : vec2(aspect / shape, 1.));
        q = clamp(q + .5, .004, .996);
        vec2 size = wide ? vec2(1024., 576.) : vec2(512., 768.);
        vec2 cell = wide ? vec2(mod(n, 2.), floor(n / 2.)) : vec2(mod(n, 4.), floor(n / 4.));
        vec2 pixel = cell * size + vec2(q.x, 1. - q.y) * size + vec2(0., wide ? 0. : 2304.);
        return textureLod(uScreens, vec2(pixel.x / 2048., 1. - pixel.y / 3904.), max(0., log2(max(length(dFdx(uv)), length(dFdy(uv))) * size.x) - .3)).rgb;
      }`,
    surface: /* glsl */ `
      diffuseColor.rgb = vec3(.02);
      if (vFront > .5) {
        float aspect = vScreen.x / vScreen.y;
        float clock = uTime / 7. + vScreen.z * .37, turn = floor(clock), t = fract(clock);
        float next = smoothstep(.93, 1., t);
        vec3 now = advert(vScreen.z + turn, vShop, 1. + t * .07, aspect);
        vec3 then = advert(vScreen.z + turn + 1., vShop, 1., aspect);
        float wipe = step(vShop.x + noise(vec2(floor(vShop.y * 12.), turn)) * .2, next * 1.2);
        vec3 image = mix(now, then, wipe);
        // 가로 화면 아래쪽에 흐르는 자막
        float strip = vScreen.y * .11;
        if (aspect > 1.15 && vShop.y * vScreen.y < strip) {
          vec2 q = vec2(vShop.x * vScreen.x / (strip * 32.) + uTime * .035 + vScreen.z * .21, vShop.y * vScreen.y / strip);
          image = textureGrad(uScreens, vec2(fract(q.x), (q.y * 62. + 1.) / 3904.), dFdx(q) * vec2(1., .016), dFdy(q) * vec2(1., .016)).rgb;
        }
        // LED 화소. 멀어지면 평균 밝기만 남는다.
        vec2 dot_ = vShop * vScreen.xy / .045;
        float fine = clamp(1.3 - max(fwidth(dot_.x), fwidth(dot_.y)) * 1.4, 0., 1.);
        vec2 f = fract(dot_) - .5;
        image *= mix(1., 1.7 * smoothstep(.55, .2, length(f)), fine);
        // 모듈마다 조금 다른 밝기와 이음매
        vec2 cabinet = vShop * vScreen.xy / .96;
        image *= .94 + .1 * hash12(floor(cabinet) + vScreen.z);
        vec2 seam = min(fract(cabinet), 1. - fract(cabinet)) * .96;
        image *= mix(1., smoothstep(0., .012, min(seam.x, seam.y)), .35 * fine);
        vec2 edge = min(vShop, 1. - vShop) * vScreen.xy;
        nightGlow = image * ${SCREEN_LIGHT.toFixed(2)} * smoothstep(.1, .14, min(edge.x, edge.y));
      }`,
  });
  return new THREE.Mesh(instanced(new THREE.BoxGeometry(1, 1, 1), list.length, { iPlace: place, iSize: extent, iMore: more }), material);
}

/** 노면의 글자. 노면 경사를 따르도록 앞뒤 끝의 높이를 코스에서 읽는다. */
function createPaint(dress: Dress, course: CourseData, map: THREE.Texture, material: THREE.MeshStandardMaterial): THREE.Mesh {
  const positions: number[] = [], uvs: number[] = [], normals: number[] = [];
  const { size, sprites } = dress.atlas;
  for (const [sprite, x, y, z, yaw, w, h] of rows(dress.paint, 7)) {
    const [sx, sy, sw, sh] = sprites[sprite];
    const f = [Math.sin(yaw), Math.cos(yaw)], r = [f[1], -f[0]];
    const list = course.centerline;
    let near = 0, best = Infinity;
    list.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < best) [best, near] = [d, i];
    });
    /** 가운데보다 b·h/2만큼 뒤(yaw는 진행 방향의 반대를 향한다)에서 노면이 얼마나 높은가. 중심선의 점은 2m 간격이다. */
    const height = (back: number) => {
      const at = near - back / 2, i = Math.floor(at), p = list[(i + list.length) % list.length], q = list[(i + 1 + list.length) % list.length];
      return p.y + (q.y - p.y) * (at - i);
    };
    const lift = (b: number) => height((b * h) / 2) - height(0);
    const corner = (a: number, b: number) => {
      positions.push(x + (r[0] * a * w) / 2 + (f[0] * b * h) / 2, y + 0.05 + lift(b), z + (r[1] * a * w) / 2 + (f[1] * b * h) / 2);
      uvs.push((sx + ((a + 1) / 2) * sw) / size, 1 - (sy + ((b + 1) / 2) * sh) / size);
      normals.push(0, 1, 0);
    };
    // 1m마다 잘라 노면의 굴곡을 따른다.
    const steps = Math.ceil(h);
    for (let k = 0; k < steps; k++) {
      const b0 = 1 - (2 * k) / steps, b1 = 1 - (2 * (k + 1)) / steps;
      for (const [a, b] of [[-1, b0], [1, b0], [1, b1], [-1, b0], [1, b1], [-1, b1]]) corner(a, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  material.map = map;
  return new THREE.Mesh(geometry, material);
}

interface Spot { x: number; y: number; z: number; matrix: THREE.Matrix4; tint?: number[] }

/** 카메라에서 near 이상 far 미만으로 떨어지고 시야 안에 있는 인스턴스만 골라 그리는 묶음. */
class Scatter {
  readonly mesh: THREE.InstancedMesh;
  private readonly spots: Spot[];
  private readonly near: number;
  private readonly far: number;
  private readonly matrices: Float32Array;
  private readonly tints: Float32Array | null = null;
  private nearby: Spot[] = [];

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, spots: Spot[], near: number, far: number) {
    this.spots = spots;
    this.near = near;
    this.far = far;
    this.mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    this.matrices = this.mesh.instanceMatrix.array as Float32Array;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (spots[0].tint) {
      this.mesh.geometry = geometry.clone();
      this.tints = new Float32Array(spots.length * 4);
      this.mesh.geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(this.tints, 4));
    }
  }

  /** 카메라가 REGATHER 이상 움직였을 때만 부른다. */
  gather(camera: THREE.Vector3): void {
    const { near, far } = this;
    this.nearby = this.spots.filter(({ x, z }) => {
      const distance = (x - camera.x) ** 2 + (z - camera.z) ** 2;
      return distance >= near * near && distance < far * far;
    });
  }

  /** look은 수평 시선, reach는 시야의 절반 각도의 코사인. */
  cull(camera: THREE.Vector3, look: THREE.Vector3 | null, reach: number): void {
    let count = 0;
    for (const { x, z, matrix, tint } of this.nearby) {
      if (look) {
        const dx = x - camera.x, dz = z - camera.z;
        if (dx * look.x + dz * look.z < Math.hypot(dx, dz) * reach - 6) continue;
      }
      matrix.toArray(this.matrices, count * 16);
      if (tint) this.tints!.set(tint, count * 4);
      count++;
    }
    this.mesh.count = count;
    this.mesh.visible = count > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.tints) this.mesh.geometry.getAttribute('aTint').needsUpdate = true;
  }
}

/** 이만큼(m의 제곱) 움직이면 가까운 것을 다시 고른다. */
const REGATHER = 9;
/** 이보다 가까운 우산은 살까지 모델로 그린다(m). */
const UMBRELLA_DETAIL = 40;

const UP = new THREE.Vector3(0, 1, 0);
const matrixAt = (x: number, y: number, z: number, yaw: number, scale = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(scale, scale, scale));

/** 소품: 정점 색 a는 발광, uv는 (거칠기, 1 − 금속성)이다(tools/city/look/props.py). */
const propMaterial = () => lightByNight(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), {
  key: 'prop',
  vertexHead: 'attribute vec4 color;\nvarying vec4 vPaint;\nvarying vec2 vFinish;',
  vertexMain: 'vPaint = color; vFinish = vec2(uv.x, uv.y);',
  fragmentHead: 'varying vec4 vPaint;\nvarying vec2 vFinish;',
  surface: `diffuseColor.rgb = vPaint.rgb * mix(1., .75, noise(vNightPosition.xz * 3. + vNightPosition.y * 2.));
    nightRoughness = max(vFinish.x * .85, .06); metalnessFactor = 1. - vFinish.y; nightGlow = vPaint.rgb * vPaint.a * 14.;`,
});

/** 사람: 정점 색 r 상의, g 하의, b 피부, 나머지는 머리·신발·가방. 인스턴스마다 색을 고른다. */
const CLOTHES = /* glsl */ `
  vec3 pickTop(float t) { float k = floor(t * 9.); return k < 1. ? vec3(.02, .022, .03) : k < 2. ? vec3(.55, .53, .48) : k < 3. ? vec3(.05, .07, .13) : k < 4. ? vec3(.3, .21, .12) : k < 5. ? vec3(.12, .13, .14) : k < 6. ? vec3(.36, .05, .05) : k < 7. ? vec3(.7, .7, .7) : k < 8. ? vec3(.12, .16, .1) : vec3(.03); }
  vec3 pickBottom(float t) { float k = floor(t * 4.); return k < 1. ? vec3(.02, .022, .028) : k < 2. ? vec3(.05, .075, .14) : k < 3. ? vec3(.2, .17, .13) : vec3(.07); }
`;
const personSurface = `
  vec3 cloth = pickTop(vTint.x) * vPaint.r + pickBottom(vTint.y) * vPaint.g + mix(vec3(.5, .29, .19), vec3(.68, .43, .31), vTint.z) * vPaint.b;
  float other = max(0., 1. - vPaint.r - vPaint.g - vPaint.b);
  diffuseColor.rgb = cloth + vec3(.022, .017, .014) * other;
  nightRoughness = mix(.85, .5, max(other, vPaint.b));`;

function personMaterial(): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'person',
    vertexHead: 'attribute vec4 color;\nattribute vec4 aTint;\nvarying vec4 vPaint;\nflat varying vec4 vTint;',
    vertexMain: 'vPaint = color; vTint = aTint;',
    fragmentHead: `varying vec4 vPaint;\nflat varying vec4 vTint;\n${CLOTHES}`,
    surface: personSurface,
  });
}

/** 걷는 사람. 프레임별 정점 위치와 법선을 텍스처에 담아 정점 셰이더에서 섞는다. */
function walkerMaterial(clip: THREE.Texture, frames: number): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'walker',
    uniforms: { uClip: { value: clip }, uFrames: { value: frames } },
    vertexHead: /* glsl */ `
      attribute vec4 color;
      attribute vec4 aTint;
      varying vec4 vPaint;
      flat varying vec4 vTint;
      uniform highp sampler2D uClip;
      uniform float uFrames;
      uniform float uTime;
      vec4 clip(float frame, int row) { return texelFetch(uClip, ivec2(gl_VertexID, int(mod(frame, uFrames)) * 2 + row), 0); }`,
    vertexNormal: `
      float step_ = (uTime * aTint.w * .72 + aTint.x * 7.) * uFrames;
      float whole = floor(step_), part = step_ - whole;
      objectNormal = normalize(mix(clip(whole, 1).xyz, clip(whole + 1., 1).xyz, part));`,
    vertexMain: 'transformed = mix(clip(whole, 0).xyz, clip(whole + 1., 0).xyz, part); vPaint = color; vTint = aTint;',
    fragmentHead: `varying vec4 vPaint;\nflat varying vec4 vTint;\n${CLOTHES}`,
    surface: personSurface,
  });
}

interface WalkerIndex { [name: string]: { vertices: number; indices: number; frames: number; offset: number } }

/** 코스 거리와 옆 거리에서 보도의 위치를 구한다. */
function sidewalkAt(course: CourseData, s: number, offset: number, out: THREE.Vector3): number {
  const list = course.centerline;
  const i = Math.min(Math.floor((s / course.length) * list.length), list.length - 1);
  const a = list[i], b = list[(i + 1) % list.length];
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length;
  const along = s - a.s, side = Math.sign(offset) * (Math.abs(offset) + a.widthLeft);
  out.set(a.x + dx * along - dz * side, a.y + ((b.y - a.y) * along) / length + 0.15, a.z + dz * along + dx * side);
  return Math.atan2(dx, dz);
}

export async function createDress(course: CourseData, lettering: THREE.MeshStandardMaterial, trees: [number, number, number][], roomMap: THREE.Texture): Promise<StreetDress> {
  const loadModel = async (name: string) => new GLTFLoader().parseAsync(await (await download(`models/street/${name}`)).arrayBuffer(), '');
  const [dress, signMap, screenMap, propFile, peopleFile, walkerIndex, walkerData] = await Promise.all([
    download('data/dress.json').then((r) => r.json() as Promise<Dress>),
    loadTexture('signs.webp', { srgb: true }), loadTexture('screens.webp', { srgb: true }),
    loadModel('props.glb'), loadModel('people.glb'),
    download('models/street/walkers.json').then((r) => r.json() as Promise<WalkerIndex>),
    download('models/street/walkers.bin').then((r) => r.arrayBuffer()),
  ]);
  const root = new THREE.Group();
  root.name = 'dress';
  const lights: Lights = [];
  add(root, createSigns(dress, signMap, lights), 'signs');
  add(root, createShops(dress, roomMap, lights), 'shops');
  add(root, createScreens(dress, screenMap, lights), 'screens');
  add(root, createPaint(dress, course, signMap, lettering), 'paint', false);

  const shapes = (scene: THREE.Group) => {
    const found = new Map<string, THREE.BufferGeometry>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) found.set(object.name, object.geometry);
    });
    return found;
  };
  const scatters: Scatter[] = [];
  const scatter = (item: Scatter, name: string, reflected = true) => {
    scatters.push(item);
    add(root, item.mesh, name, reflected);
    return item.mesh;
  };

  // ── 소품 ──
  const props = shapes(propFile.scene);
  const material = propMaterial();
  const reach: Record<string, number> = { guardpipe: 130, bollard: 90, barricade: 140, post: 120, ac_unit: 110, taxi: 260, lamp: 420, utility_pole: 220, conduit: 160, downpipe: 160 };
  const mirrored = new Set(['lamp', 'taxi', 'barricade', 'signal_go', 'antenna', 'gantry', 'tube', 'hoarding']);
  for (const [name, list] of Object.entries(dress.props)) {
    const spots = rows(list, 5).map(([x, y, z, yaw, scale]) => ({ x, y, z, matrix: matrixAt(x, y, z, yaw, scale) }));
    scatter(new Scatter(props.get(name)!, material, spots, 0, reach[name] ?? 420), name, mirrored.has(name));
    if (name === 'tube') {
      for (const [x, y, z] of rows(list, 5)) lights.push(x, y + 4.4, z, 0, 0, 0, 70, 74, 76, 1);
    }
    if (name === 'lamp') {
      for (const [x, y, z, yaw] of rows(list, 5)) lights.push(x + Math.sin(yaw) * 2.2, y + 8.6, z + Math.cos(yaw) * 2.2, 0, 0, 0, 230, 190, 140, 1);
    }
  }

  // ── 가로수 ──
  const leafy = treeMaterial();
  const planted = trees.map(([x, y, z]) => {
    const variety = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
    return { x, y, z, matrix: matrixAt(x, y, z, variety * Math.PI * 2, 0.85 + variety * 0.35) };
  });
  // 가까운 것의 노면 반사에는 단순한 모양을 쓴다.
  const simple = treeGeometry(80, 2.4);
  scatter(new Scatter(treeGeometry(270, 1.4), leafy, planted, 0, 60), 'trees', false);
  scatter(new Scatter(simple, leafy, planted, 0, 60), 'trees_mirrored').layers.set(REFLECTED);
  scatter(new Scatter(simple, leafy, planted, 60, 450), 'trees_far');

  const trains = createTrains(props.get('train')!, material);
  root.add(trains.mesh);

  // ── 전선 ──
  const wire: number[] = [];
  for (const [x0, y0, z0, x1, y1, z1] of rows(dress.wires, 6)) {
    const point = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 0.45, z0 + (z1 - z0) * t];
    for (let k = 0; k < 6; k++) wire.push(...point(k / 6), ...point((k + 1) / 6));
  }
  const wires = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  add(root, new THREE.LineSegments(wires, new THREE.LineBasicMaterial({ color: '#07080a' })), 'wires', false);

  // ── 서 있는 사람과 우산 ──
  const bodies = shapes(peopleFile.scene);
  const names = ['man_jacket', 'man_coat', 'man_hood', 'woman_coat', 'woman_skirt', 'woman_jacket'].flatMap((n) => [`${n}_umbrella`, `${n}_phone`]);
  const people = rows(dress.people, 6);
  const skin = personMaterial();
  const chance = (seed: number, k: number) => Math.abs(Math.sin(seed * 91.7 + k * 47.3) * 43758.5453) % 1;
  names.forEach((name, variant) => {
    const spots = people.filter((p) => p[4] === variant).map(([x, y, z, yaw, , seed]) => ({
      x, y, z, matrix: matrixAt(x, y, z, yaw, 0.94 + chance(seed, 4) * 0.1), tint: [chance(seed, 1), chance(seed, 2), chance(seed, 3), 0],
    }));
    if (!spots.length) return;
    const far = bodies.get(`${name}_lod`)!;
    scatter(new Scatter(bodies.get(name)!, skin, spots, 0, 24), name, false);
    scatter(new Scatter(far, skin, spots, 0, 24), `${name}_mirrored`).layers.set(REFLECTED);
    scatter(new Scatter(far, skin, spots, 24, 130), `${name}_far`);
  });
  const vinyl = lightByNight(new THREE.MeshStandardMaterial({ color: '#dfe9ee', roughness: 0.12, transparent: true, side: THREE.DoubleSide, depthWrite: false }), {
    key: 'vinyl',
    vertexHead: 'attribute float aSolid;\nvarying vec3 vRib;',
    vertexMain: 'vRib = vec3(position.xz, aSolid);',
    fragmentHead: 'varying vec3 vRib;',
    surface: /* glsl */ `
      if (vRib.z < .5) {
        // 비스듬히 보이는 가장자리와 살이 있는 여덟 줄은 더 불투명하다.
        float edge = pow(1. - abs(dot(normalize(vNightNormal), normalize(cameraPosition - vNightPosition))), 2.);
        float w = max(fwidth(length(vRib.xy)) * 1.5, .008);
        float turn = atan(vRib.y, vRib.x) / .785398, rib = abs(turn - floor(turn + .5)) * .785398 * length(vRib.xy);
        diffuseColor.a = mix(.2, .5, edge) + .4 * clamp(1.5 - rib / w, 0., 1.) * .008 / w;
      }`,
  });
  // 우산을 든 손의 위치(tools/city/look/people.py의 자세). 사람의 앞은 +Z다.
  const hand = new THREE.Matrix4().makeTranslation(-0.17, 1.17, 0.3);
  const covered = people.filter((p) => p[4] % 2 === 0).map(([x, y, z, yaw]) => ({ x, y, z, matrix: matrixAt(x, y, z, yaw).multiply(hand) }));
  // 천, 살, 대를 한 덩어리로 묶어 언제나 함께 나타나게 한다. 먼 것의 살은 천의 셰이더가 그린다.
  const umbrella = (...parts: string[]) => {
    const pieces = parts.map((part, i) => {
      const piece = props.get(part)!.clone();
      return piece.setAttribute('aSolid', new THREE.BufferAttribute(new Float32Array(piece.getAttribute('position').count).fill(i ? 1 : 0), 1));
    });
    return mergeGeometries(pieces)!;
  };
  const nearUmbrella = umbrella('umbrella', 'umbrella_shaft', 'umbrella_ribs'), farUmbrella = umbrella('umbrella', 'umbrella_shaft');
  scatter(new Scatter(nearUmbrella, vinyl, covered, 0, UMBRELLA_DETAIL), 'umbrellas');
  scatter(new Scatter(farUmbrella, vinyl, covered, UMBRELLA_DETAIL, 130), 'umbrellas_far');

  // ── 걷는 사람 ──
  const strolling = rows(dress.walkers, 6);
  const crowds = Object.entries(walkerIndex).map(([name, { vertices, indices, frames, offset }], variant) => {
    const color = new Uint8Array(walkerData, offset, vertices * 4);
    const index = new Uint16Array(walkerData, offset + vertices * 4, indices);
    let cursor = offset + vertices * 4 + Math.ceil((indices * 2) / 4) * 4;
    const data = new Float32Array(vertices * frames * 2 * 4);
    for (let f = 0; f < frames; f++) {
      const position = new Int16Array(walkerData, cursor, vertices * 4);
      cursor += vertices * 8;
      const normal = new Int8Array(walkerData, cursor, vertices * 4);
      cursor += vertices * 4;
      for (let i = 0; i < vertices * 4; i++) {
        data[f * 2 * vertices * 4 + i] = position[i] / 1000;
        data[(f * 2 + 1) * vertices * 4 + i] = normal[i] / 127;
      }
    }
    const clip = new THREE.DataTexture(data, vertices, frames * 2, THREE.RGBAFormat, THREE.FloatType);
    clip.needsUpdate = true;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices * 3), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(vertices * 3), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(color, 4, true));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    const list = strolling.filter((w) => w[5] === variant);
    const mesh = new THREE.InstancedMesh(geometry, walkerMaterial(clip, frames), Math.min(list.length, 90));
    const tint = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 4), 4);
    geometry.setAttribute('aTint', tint);
    add(root, mesh, name, false);
    return { mesh, list, tint };
  });
  const strolls = crowds.reduce((sum, c) => sum + c.mesh.instanceMatrix.count, 0);
  const walkUmbrellas = [nearUmbrella, farUmbrella].map((shape) => new THREE.InstancedMesh(shape, vinyl, strolls));
  walkUmbrellas.forEach((mesh, i) => add(root, mesh, `walking_umbrellas${i}`));

  const spot = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const last = new THREE.Vector3(Infinity, 0, 0);
  const middle = strolling.map(([a, b, offset]) => {
    sidewalkAt(course, (a + b) / 2, offset, spot);
    return { x: spot.x, z: spot.z };
  });
  const position = new Map(strolling.map((w, i) => [w, middle[i]]));

  return {
    root,
    lights,
    update(camera, time, look, aspect, fov) {
      trains.update(time);
      const flat = look && look.clone().setY(0).normalize();
      const reach = Math.cos(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect) + 0.08);
      if (last.distanceToSquared(camera) > REGATHER) {
        last.copy(camera);
        for (const item of scatters) item.gather(camera);
      }
      for (const item of scatters) item.cull(camera, flat, reach);
      const umbrellas = [0, 0];
      for (const { mesh, list, tint } of crowds) {
        let count = 0;
        for (const walker of list) {
          const { x, z } = position.get(walker)!;
          const dx = x - camera.x, dz = z - camera.z, distance = Math.hypot(dx, dz);
          // 40m 구간을 오가므로 구간의 가운데로 고르되 여유를 둔다.
          if (count >= mesh.instanceMatrix.count || distance > 95 || (flat && dx * flat.x + dz * flat.z < distance * reach - 26)) continue;
          const [from, to, offset, speed, phase] = walker;
          // 구간의 끝에서 돌아선다.
          const span = to - from;
          const lap = (time * speed + phase * span * 2) % (span * 2);
          const forward = lap < span;
          const yaw = sidewalkAt(course, from + (forward ? lap : span * 2 - lap), offset, spot);
          matrix.copy(matrixAt(spot.x, spot.y, spot.z, forward ? yaw : yaw + Math.PI, 0.95 + chance(phase, 4) * 0.09));
          mesh.setMatrixAt(count, matrix);
          tint.setXYZW(count, chance(phase, 1), chance(phase, 2), chance(phase, 3), speed);
          count++;
          const far = spot.distanceTo(camera) < UMBRELLA_DETAIL ? 0 : 1;
          walkUmbrellas[far].setMatrixAt(umbrellas[far]++, matrix.multiply(hand));
        }
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = tint.needsUpdate = true;
      }
      walkUmbrellas.forEach((mesh, i) => {
        mesh.count = umbrellas[i];
        mesh.instanceMatrix.needsUpdate = true;
      });
    },
  };
}

/** 간판과 매장, 가로등이 지면에 주는 조도와 지면의 높이를 위에서 내려다본 지도로 굽는다. */
export function bakeLightMap(renderer: THREE.WebGLRenderer, course: CourseData, ground: THREE.Object3D[], lights: Lights): void {
  const xs = course.centerline.map((p) => p.x), zs = course.centerline.map((p) => p.z);
  const margin = 90;
  const box = { x: Math.min(...xs) - margin, z: Math.min(...zs) - margin, w: Math.max(...xs) - Math.min(...xs) + margin * 2, h: Math.max(...zs) - Math.min(...zs) + margin * 2 };
  night.uLightRect.value.set(box.x, box.z, 1 / box.w, 1 / box.h);
  const scale = 2560 / Math.max(box.w, box.h);
  const options = { type: THREE.HalfFloatType, depthBuffer: true, generateMipmaps: false } as const;
  const width = Math.round(box.w * scale), height = Math.round(box.h * scale);
  const heights = new THREE.WebGLRenderTarget(width, height, options);
  const target = new THREE.WebGLRenderTarget(width, height, { ...options, depthBuffer: false });

  // 위에서 본다. 지도의 위쪽(v 증가)이 +z가 되도록 정사영을 직접 만든다.
  const camera = new THREE.OrthographicCamera();
  camera.matrixWorldAutoUpdate = false;
  camera.projectionMatrix.set(
    2 / box.w, 0, 0, -1 - (2 * box.x) / box.w,
    0, 0, 2 / box.h, -1 - (2 * box.z) / box.h,
    0, -1 / 400, 0, 0,
    0, 0, 0, 1,
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.matrixWorldInverse.identity();
  const plan = new THREE.Scene();
  plan.overrideMaterial = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: 'varying float vY; void main() { vec4 p = modelMatrix * vec4(position, 1.); vY = p.y; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float vY; void main() { gl_FragColor = vec4(0., 0., 0., vY); }',
    blending: THREE.NoBlending,
  });
  const parents = ground.map((object) => object.parent);
  plan.add(...ground);
  plan.updateMatrixWorld(true);
  for (const object of ground) object.frustumCulled = false;
  const before = renderer.getClearColor(new THREE.Color());
  const beforeAlpha = renderer.getClearAlpha();
  renderer.setClearColor(0, 0);
  renderer.setRenderTarget(heights);
  renderer.clear();
  renderer.render(plan, camera);
  ground.forEach((object, i) => {
    object.frustumCulled = true;
    parents[i]!.add(object);
  });

  const count = lights.length / 10;
  const quad = new THREE.PlaneGeometry(2, 2);
  const place: number[] = [], facing: number[] = [], color: number[] = [];
  for (let i = 0; i < count; i++) {
    const [x, y, z, nx, nz, both, r, g, b, kind] = lights.slice(i * 10, i * 10 + 10);
    const reachable = kind === 1 ? 26 : THREE.MathUtils.clamp(Math.sqrt(Math.max(r, g, b) / 0.012), 5, 70);
    place.push(x, y, z, reachable);
    facing.push(nx, nz, both, kind);
    color.push(r, g, b, 0);
  }
  const sum = new THREE.Mesh(instanced(quad, count, { iPlace: place, iFace: facing, iColor: color }), new THREE.ShaderMaterial({
    uniforms: { uHeights: { value: heights.texture }, uRect: { value: night.uLightRect.value } },
    vertexShader: /* glsl */ `
      attribute vec4 iPlace, iFace, iColor;
      flat varying vec4 vPlace, vFacing, vColor;
      varying vec2 vAt;
      uniform vec4 uRect;
      void main() {
        vPlace = iPlace; vFacing = iFace; vColor = iColor;
        vAt = iPlace.xz + position.xy * iPlace.w;
        gl_Position = vec4((vAt - uRect.xy) * uRect.zw * 2. - 1., 0., 1.);
      }`,
    fragmentShader: /* glsl */ `
      flat varying vec4 vPlace, vFacing, vColor;
      varying vec2 vAt;
      uniform sampler2D uHeights;
      uniform vec4 uRect;
      void main() {
        float ground = texture2D(uHeights, (vAt - uRect.xy) * uRect.zw).a;
        vec3 l = vec3(vPlace.x - vAt.x, max(vPlace.y - ground, .6), vPlace.z - vAt.y);
        float d2 = dot(l, l), d = sqrt(d2);
        float area = dot(vColor.rgb, vec3(.33)) / 2.;
        float e;
        if (vFacing.w > .5) e = pow(l.y / d, 3.) * (l.y / d) / d2;
        else {
          float front = -(l.x * vFacing.x + l.z * vFacing.y) / d;
          front = vFacing.z > .5 ? abs(front) : max(front, 0.);
          // 간판 밑으로도 빛이 새어 나온다.
          e = (front * .85 + .15 * step(0., front)) * (l.y / d) / (d2 + area * .2 + .8);
        }
        float edge = smoothstep(1., .55, length(vAt - vPlace.xz) / vPlace.w);
        gl_FragColor = vec4(vColor.rgb * e * edge, 0.);
      }`,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false,
  }));
  sum.frustumCulled = false;
  const copy = new THREE.Mesh(quad, new THREE.ShaderMaterial({
    uniforms: { uHeights: { value: heights.texture } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform sampler2D uHeights; void main() { gl_FragColor = vec4(0., 0., 0., texture2D(uHeights, vUv).a); }',
    blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  }));
  copy.frustumCulled = false;
  copy.renderOrder = -1;
  const bake = new THREE.Scene();
  bake.add(copy, sum);
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(bake, camera);
  renderer.setRenderTarget(null);
  renderer.setClearColor(before, beforeAlpha);
  heights.dispose();
  target.texture.minFilter = target.texture.magFilter = THREE.LinearFilter;
  night.uLightMap.value = target.texture;
}
