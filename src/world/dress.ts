import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import { download } from './download';
// @ts-expect-error @types/three에 이 모듈의 선언이 없다
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { mood } from './dusk';
import { ROOM_GLSL } from './facade';
import { BAND, lightByNight, loadTexture, night, REFLECTED, rest } from './night';
import { createRaceKit } from './raceKit';
import { createTrains } from './trains';
import { INTERIOR_FIRST, INTERIOR_GLSL, INTERIOR_LIGHT } from './interior';
import { streetTree, streetTreeMaterial, TREE_FADE, type Species } from './trees';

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
  /** [x, y(바닥), z, yaw, 폭, 높이, 방, 난수, 종류(0 매장, 1 셔터, 2 현관, 3 통유리 매장, 4 로비, 5 주차장 입구)] */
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
  /** 건물이 물러난 자리의 저층부와 화단. [x, y(바닥), z, yaw, 폭, 높이, 깊이, 재질(0 돌, 1 금속, 2 벽돌, 3 콘크리트, 4 산울타리)] */
  blocks: number[];
  /** 가로수와 오모테산도의 느티나무. [x, y, z, 크기] */
  trees: number[];
  zelkovas: number[];
  /** 광화문 코스의 은행나무 */
  ginkgos?: number[];
  /** 서울의 소나무. 이 줄이 있으면 trees는 느티나무와 플라타너스다. */
  pines?: number[];
  /** 모형에 붙은 투광등이 지면에 주는 빛. Lights와 같은 줄이다. */
  floods?: number[];
}

/** 간판과 매장이 내는 빛. 조명 지도를 만들 때 쓴다. 한 줄: [x, y, z, 법선 x, 법선 z, 양면, 빛 r, g, b(넓이를 곱한 값), 종류(0 면, 1 아래로 비추는 등)] */
export type Lights = number[];

export interface StreetDress {
  root: THREE.Group;
  lights: Lights;
  /** 바닥에 닿는 곳의 그늘. 한 줄: [x, z, 반폭, 반길이, yaw, 짙기]. */
  contacts: number[];
  /** 빗물이 떨어지는 간판 아랫단. 한 줄: [x, y, z, yaw, 폭]. */
  eaves: number[][];
  /** 가로등의 발광면. */
  lamps: THREE.Vector3[];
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
    vertexHead: `${PLACE}\n${mood.dusk ? '' : 'uniform float uTime;\n'}varying vec2 vSignUv;\nvarying vec2 vFace;\nflat varying vec4 vRect;\nflat varying float vGlow;\nflat varying vec2 vExtent;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `
      vec3 cloth = position * iSize.xyz;
${mood.dusk ? '' : `      // 봉에 건 천 깃발은 봉에서 먼 쪽이 바람에 펄럭인다
      if (iSize.z < .02 && iSize.y > 1.4) cloth.z += (position.x + .5) * (.6 - .5 * position.y) * iSize.x * (.22 * sin(uTime * 2.1 + iPlace.x) + .10 * sin(uTime * 5.3 + iPlace.z * 1.7 + position.y * 2.));
`}      transformed = turned(cloth) + iPlace.xyz;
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
        // 창에 붙인 네온 글자는 멀어지면 획이 화소보다 가늘어 깨진다. 글자의 평균 색을 띤 흐린 띠로 바꾼다
        if (vExtent.y < .86 && vExtent.x / vExtent.y > 3.3 && vExtent.x / vExtent.y < 3.5 && fwidth(vSignUv.y) > .055) {
          vec4 mean = textureGrad(uSigns, vRect.xy + vRect.zw * .5, vec2(vRect.z * .6, 0.), vec2(0., vRect.w * .6));
          float bar = step(abs(at.y - .5), .2) * step(abs(at.x - .5), .36);
          art = vec4(mean.rgb / max(mean.a, .15) * .4, bar);
        }
        if (art.a < .5) discard;
        vec2 edge = min(at, 1. - at) * vExtent;
        // 안쪽 형광등이 비추는 상자형 간판: 테두리로 갈수록 어둡고 등의 줄이 옅게 보인다.
        float tube = .8 + .2 * smoothstep(0., .18, min(edge.x, edge.y));
        tube *= .93 + .07 * sin(at.y * vExtent.y * 9.);
        float frame = smoothstep(.018, .03, min(edge.x, edge.y));
        diffuseColor.rgb = art.rgb * frame * .8;
        // 흰 바탕은 글자보다 덜 밝아야 획이 날아가지 않는다
        float pale = smoothstep(.45, .95, min(art.r, min(art.g, art.b)));
        nightGlow = art.rgb * mix(1., .42, pale) * glow * ${SIGN_LIGHT.toFixed(2)} * tube * frame * step(.03, glow);
        nightRoughness = .25;
      } else {
        // 옆판. 돌출 간판은 밝은 금속 상자라 옆에서도 두께가 보인다.
        diffuseColor.rgb = vGlow < 0. ? vec3(.4, .41, .42) : vec3(.05, .052, .056);
        nightGlow = vec3(.05, .052, .056) * step(vGlow, -.3);
      }`,
  });
  return new THREE.Mesh(instanced(new THREE.BoxGeometry(1, 1, 1), list.length, { iPlace: place, iSize: extent, iMore: rect }), material);
}

/**
 * 진열창 안의 명암. 천장의 스포트라이트가 진열대에 웅덩이를 만들고 그 사이와 구석, 발치는 어둡다. 방마다 켠 등의 수도 다르다.
 * at은 유리의 점(m), room은 방의 번호, span과 high는 방의 폭과 높이다.
 */
const DISPLAY_LIGHT = /* glsl */ `
vec3 displayLight(vec3 inside, vec2 at, float room, float span, float high, float seed) {
  vec2 pick = hash32(vec2(room + 3., seed * 91.)).xy;
  float x = mod(at.x, span), step_ = 1.05 + .7 * pick.x, id = floor(x / step_), aim = (id + .5 + (hash12(vec2(id + room * 7., seed * 53.)) - .5) * .5) * step_;
  float y = at.y / high, wide = .26 + .30 * (1. - y), pool = exp(-pow((x - aim) / wide, 2.)) * step(.22, hash12(vec2(id + 11., seed * 17. + room)));
  float shade = mix(.50, 1.30, pool * smoothstep(1.02, .72, y)) * mix(.55, 1., smoothstep(.0, .30, y)) * mix(.62, 1., smoothstep(.0, .5, min(x, span - x)));
  shade = mix(shade, 1.25, smoothstep(.86, .94, y) * .5);
  // 밝은 벽이 판처럼 하얗게 차지 않도록 물건과 그늘의 차이를 벌린다
  float level = dot(inside, vec3(.3, .5, .2));
  return inside * shade * mix(.62, 1.15, smoothstep(.12, .75, level)) * mix(.72, 1.18, pick.y);
}
`;

function createShops(dress: Dress, roomMap: THREE.Texture, lights: Lights, seoul: boolean): THREE.Mesh {
  // 방 그림은 정사각형이다. 서울에서는 방의 폭을 높이에 맞추고 얕게 잡아 그림이 늘어나지 않게 한다.
  const square = seoul ? 'floor(W / H + .5)' : null, shallow = seoul ? '2.6' : null;
  const room = seoul ? '(mod(floor(vShop.x / span), 2.) > .5 ? vKind.y : vRoom.z)' : 'vRoom.z', level = seoul ? ' * vKind.z' : '';
  /** 서울의 20번부터의 방은 그림이 아니라 시선을 따라 그린다. 유리에는 맞은편 하늘이 옅게 비친다. */
  const drawn = seoul ? `if (vRoom.z > ${INTERIOR_FIRST - 0.5}) inside = interior(vRoom.z, vShop, W, H, vec3(dot(view, T), view.y, max(-dot(view, N), .02)), seed, max(fw.x, fw.y));` : '';
  const mirrored = seoul ? 'nightGlow += skyLight(reflect(view, N)) * (.04 + .7 * pow(1. - max(-dot(view, N), 0.), 5.)) * open;' : '';
  const list = rows(dress.shops, 9);
  const place: number[] = [], extent: number[] = [], more: number[] = [];
  for (const [x, y, z, yaw, w, h, code, seed, kind] of list) {
    // 서울은 방 번호에 옆 칸의 방과 밝기를 함께 담는다(tools/city/seoul/street.py의 furnish).
    const room = seoul ? code % 32 : code, level = seoul ? 0.6 + 0.1 * Math.floor(code / 1024) : 1;
    place.push(x, y, z, yaw);
    extent.push(w, h, room, seed);
    more.push(kind, seoul ? Math.floor(code / 32) % 32 : 0, level, 0);
    if (kind === 1) continue;
    const [r, g, b] = seoul && room >= INTERIOR_FIRST ? INTERIOR_LIGHT[room - INTERIOR_FIRST] : dress.atlas.rooms[room];
    const power = w * h * SHOP_LIGHT * level * [1.3, 0, 0.6, 1.1, 0.8, 0.5][kind];
    lights.push(x, y + 1.8, z, Math.sin(yaw), Math.cos(yaw), 0, r * power, g * power, b * power, 0);
  }
  const material = lightByNight(new THREE.MeshStandardMaterial({ roughness: 0.3 }), {
    key: seoul ? 'shop-seoul' : 'shop',
    uniforms: { uRooms: { value: roomMap } },
    vertexHead: `${PLACE}\nvarying vec2 vShop;\nflat varying vec4 vRoom;\nflat varying vec3 vKind;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `
      vShop = vec2(uv.x * iSize.x, uv.y * iSize.y);
      transformed = turned(vec3(position.x * iSize.x, (position.y + .5) * iSize.y, 0.)) + iPlace.xyz;
      vRoom = iSize; vKind = iMore.xyz;`,
    fragmentHead: `varying vec2 vShop;\nflat varying vec4 vRoom;\nflat varying vec3 vKind;\n${ROOM_GLSL}\n${BAND}${seoul ? INTERIOR_GLSL : ''}\n${DISPLAY_LIGHT}`,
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
      } else if (vKind.x > 4.5) {
        // 지하 주차장 입구: 노랑·검정 띠와 어두운 경사로
        vec3 view = normalize(vNightPosition - cameraPosition);
        float open = band(vShop.x, .12, W - .12, fw.x) * band(vShop.y, 0., H - .38, fw.y);
        // 안: 콘크리트 벽과 기둥, 천장에 줄지은 등, 바닥의 노란 유도선. 눈에서 나간 선이 상자의 어느 면에 닿는지 구한다
        vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02)), from = vec3(vShop, 0.);
        vec3 far_ = (vec3(ray.x > 0. ? W : 0., ray.y > 0. ? H : 0., 11.) - from) / ray;
        float go = min(far_.x, min(far_.y, far_.z));
        vec3 hit = from + ray * go;
        float tube_ = smoothstep(.9, .0, abs(fract(hit.z / 2.8) - .5) * 2.8), deep_ = mix(1., .45, hit.z / 11.);
        vec3 garage = go == far_.y ? (ray.y > 0. ? vec3(.16, .17, .17) + vec3(1.6, 1.75, 1.7) * step(abs(fract(hit.z / 2.8) - .5) * 2.8, .10) * step(abs(hit.x - W * .5), W * .22)
            : vec3(.17, .17, .165) * mix(.8, 1.15, noise(hit.xz * 1.7)) + vec3(.40, .28, .03) * step(abs(abs(hit.x - W * .5) - W * .34), .06))
          : go == far_.z ? mix(vec3(.15, .155, .15), vec3(.42, .30, .04), step(abs(hit.y - .9), .12)) : vec3(.24, .25, .245) * mix(1., .45, step(fract(hit.z / 2.8), .12)) * mix(.6, 1., smoothstep(0., .5, hit.y));
        garage *= mix(.75, 1.25, tube_);
        nightGlow = garage * deep_ * .5 * open;
        float stripe = step(.5, fract((vShop.x + vShop.y) / .5)) * clamp(1.5 - fw.x * 4., 0., 1.) + .5 * clamp(fw.x * 4. - .5, 0., 1.);
        diffuseColor.rgb = mix(mix(vec3(.02), vec3(.9, .62, .02), stripe), vec3(.02), open);
        nightRoughness = .5;
      } else if (vKind.x > 2.5) {
        // 통유리 매장과 로비: 얇은 창틀, 낮은 돌 기단, 위쪽의 줄조명. 유리벽 전체가 방 하나다.
        bool lobby = vKind.x > 3.5;
        float panes = max(2., floor(W / (lobby ? 1.5 : 2.3) + .5)), pane = W / panes, px = fract(vShop.x / pane) * pane;
        float line = .025 + fw.x * .3, base = lobby ? .05 : .16;
        float open = band(px, line, pane - line, fw.x) * band(vShop.y, base, H - .3, fw.y) * band(vShop.x, .1, W - .1, fw.x);
        open *= 1. - (lobby ? .9 : .0) * band(vShop.y, 2.42, 2.48, fw.y);
        vec3 view = normalize(vNightPosition - cameraPosition);
        vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
        float rooms = max(1., ${square ?? 'floor(W / (H * 2.2) + .5)'}), span = W / rooms;
        vec2 size = vec2(span, H), at = vec2(mod(vShop.x, span), vShop.y) / size * 2. - 1.;
        if (mod(floor(vShop.x / span) + floor(seed * 2.), 2.) > .5) { at.x = -at.x; ray.x = -ray.x; }
        vec3 inside = roomColor(${room}, at, dFdx(vShop) / size * 2., dFdy(vShop) / size * 2., ray, size, ${shallow ?? '6.5'});
        ${drawn}
        if (!lobby) inside = displayLight(inside, vShop, floor(vShop.x / span), span, H, seed);
        vec3 metal = seed < .35 ? vec3(.3, .21, .12) : seed < .7 ? vec3(.05, .052, .056) : vec3(.55, .53, .49);
        nightGlow = inside * ${SHOP_LIGHT.toFixed(2)} * open * (lobby ? .8 : .78)${level};
        ${mirrored}
        nightGlow += vec3(1., .78, .5) * 2.2 * band(vShop.y, H - .1, H - .05, fw.y) * (lobby ? .4 : 1.);
        diffuseColor.rgb = mix(metal, vec3(.01), open);
        nightRoughness = mix(.28, .04, open);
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
        float rooms = max(1., ${square ?? 'floor(W / 5.6 + .5)'}), span = W / rooms;
        vec2 size = vec2(span, H);
        vec2 at = vec2(mod(vShop.x, span), vShop.y) / size * 2. - 1.;
        if (mod(floor(vShop.x / span), 2.) > .5) { at.x = -at.x; ray.x = -ray.x; }
        vec3 inside = roomColor(${room}, at, dFdx(vShop) / size * 2., dFdy(vShop) / size * 2., ray, size, ${shallow ?? '5.'});
        ${drawn}
        inside = displayLight(inside, vShop, floor(vShop.x / span), span, H, seed);
        nightGlow = inside * ${SHOP_LIGHT.toFixed(2)} * open * (vKind.x > 1.5 ? .55 : .8)${level};
        ${mirrored}
        diffuseColor.rgb = mix(vec3(.22, .22, .23) * mix(.25, 1.3, fract(seed * 5.3)), vec3(.01), open);
        nightRoughness = mix(.35, .05, open);
      }`,
  });
  const quad = new THREE.PlaneGeometry(1, 1);
  return new THREE.Mesh(instanced(quad, list.length, { iPlace: place, iSize: extent, iMore: more }), material);
}

/** 저층부 상자와 산울타리. 앞면의 점포는 shops가 그린다. */
function createBlocks(dress: Dress): THREE.Mesh {
  const list = rows(dress.blocks, 8);
  const material = lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'block',
    vertexHead: `${PLACE}\nvarying vec2 vShop;\nflat varying float vStyle;`,
    vertexNormal: 'objectNormal = turned(normal);',
    vertexMain: `vStyle = iMore.x; vShop = abs(normal.y) > .5 ? position.xz * iSize.xz : vec2(dot(position.xz * iSize.xz, vec2(abs(normal.z), abs(normal.x))), (position.y + .5) * iSize.y);
      transformed = turned(vec3(position.x * iSize.x, (position.y + .5) * iSize.y, position.z * iSize.z)) + iPlace.xyz;`,
    fragmentHead: `varying vec2 vShop;\nflat varying float vStyle;\n${BAND}`,
    surface: /* glsl */ `
      vec2 fw = max(fwidth(vShop), 1e-4);
      float stain = noise(vShop * vec2(1.1, .35) + vStyle * 9.) * .6 + noise(vShop * 4.3) * .4;
      if (vStyle > 3.5) {
        // 잎 덩어리
        float leaf = noise(vShop * 17.) * .55 + noise(vShop * 39.) * .45;
        diffuseColor.rgb = mix(vec3(.012, .022, .008), vec3(.09, .15, .045), smoothstep(.25, .8, leaf));
        nightNormal = normalize(nightNormal + (hash32(floor(vShop * 24.)) - .5) * 1.1);
        nightRoughness = .65;
      } else {
        vec2 size = vStyle < .5 ? vec2(1.2, .6) : vStyle < 1.5 ? vec2(.6, 3.) : vStyle < 2.5 ? vec2(.24, .08) : vec2(1.8, .9);
        vec2 q = vShop / size + vec2(step(1., mod(vShop.y / size.y, 2.)) * .5 * step(1.5, vStyle) * step(vStyle, 2.5), 0.);
        vec2 f = (.5 - abs(fract(q) - .5)) * size;
        float seen = clamp(1.5 - max(fw.x / size.x, fw.y / size.y) * 3., 0., 1.);
        float joint = mix(.93, mix(.55, 1., smoothstep(.0, .014, min(f.x, f.y))), seen);
        vec3 paint = vStyle < .5 ? vec3(.62, .58, .5) : vStyle < 1.5 ? vec3(.12, .125, .135) : vStyle < 2.5 ? vec3(.34, .15, .09) : vec3(.42, .42, .4);
        diffuseColor.rgb = paint * joint * mix(1., .8 + .4 * hash12(floor(q)), seen) * mix(.6, 1.1, stain);
        nightRoughness = vStyle > .5 && vStyle < 1.5 ? .3 : .65;
      }`,
  });
  return new THREE.Mesh(instanced(new THREE.BoxGeometry(1, 1, 1), list.length, {
    iPlace: list.flatMap((b) => b.slice(0, 4)), iSize: list.flatMap((b) => [...b.slice(4, 7), 0]), iMore: list.flatMap((b) => [b[7], 0, 0, 0]),
  }), material);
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
    if (spots[0]?.tint) {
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
    // 가까운 것부터 그려야 뒤에 가린 잎을 칠하지 않는다
    const away = ({ x, z }: Spot) => (x - camera.x) ** 2 + (z - camera.z) ** 2;
    this.nearby.sort((a, b) => away(a) - away(b));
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
  vertexHead: 'attribute vec4 color;\nvarying vec4 vPaint;\nvarying vec2 vFinish;\nvarying vec3 vPole;\nflat varying float vSpot;',
  vertexMain: 'vPaint = color; vFinish = vec2(uv.x, uv.y); vPole = position; vSpot = fract(instanceMatrix[3].x * .37 + instanceMatrix[3].z * .73);',
  fragmentHead: `varying vec4 vPaint;\nvarying vec2 vFinish;\nvarying vec3 vPole;\nflat varying float vSpot;\n${BAND}`,
  surface: `diffuseColor.rgb = vPaint.rgb * mix(1., .75, noise(vNightPosition.xz * 3. + vNightPosition.y * 2.));
    float worn = 0.;
    // 길가의 쇠기둥: 용접선, 점검구, 관리 스티커, 빗물 자국과 아래쪽의 때
    float r = length(vPole.xz), h = vPole.y, fine = fwidth(h) + .002;
    if (abs(vFinish.x - .45) < .02 && r > .06 && r < .32 && h < 7.6) {
      float turn = atan(vPole.x, vPole.z), wide = turn * r, side = (abs(turn) - .95) * r;
      worn = (1. - smoothstep(.05, 1.3, h + .7 * noise(vec2(turn * 3., h * 2. + vSpot * 40.)))) * .6;
      worn += .28 * smoothstep(.45, .8, noise(vec2(turn * 7. + vSpot * 30., h * .5))) * smoothstep(7., 1., h);
      worn += .45 * band(mod(h + vSpot, 2.6), 1.3, 1.315, fine);
      float door = band(wide, -.065, .065, fine) * band(h, .62, 1.02, fine), leaf = band(wide, -.056, .056, fine) * band(h, .632, 1.008, fine);
      worn += .6 * (door - leaf);
      diffuseColor.rgb *= 1. - .75 * min(worn, 1.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .27, .22) * .35, .35 * min(worn, 1.));
      float label = band(side, -.05, .05, fine) * band(h, 1.42, 1.60, fine) * step(.35, vSpot), text = band(mod(h, .04), .008, .022, fine) * band(side, -.038, .03, fine);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .46, .06), vec3(.05), text), label * .85);
    }
${mood.dusk ? '' : `    // 난간: 2m마다 이은 소매와 기둥을 무는 고리, 볼트. 밑동과 이음매에서 녹물이 흐르고 겨울마다 덧칠한 도장이 벗겨졌다
    if (abs(vFinish.x - .35) < .02 && abs(vFinish.y - .2) < .02) {
      float x = vPole.x, near_ = clamp(1.5 - fine * 60., 0., 1.), post_ = min(abs(x + .98), abs(x)), patch_ = noise(vec2(vNightPosition.x + vNightPosition.z, h * 1.6) * 2.3);
      float sleeve = band(abs(x), .90, 1.01, fine), clamp_ = band(post_, .04, .075, fine) * step(.3, h), edge_ = band(post_, .070, .080, fine) + band(abs(x), .895, .905, fine);
      float rust = smoothstep(.62, .82, noise(vec2((vNightPosition.x + vNightPosition.z) * 6., h * 9.)) * .55 + patch_ * .45 + .22 * smoothstep(.22, 0., h) + .10 * (sleeve + clamp_));
      float dirt = smoothstep(.55, .0, h) * .45 + .30 * patch_ + .25 * step(vNightNormal.y, -.2);
      diffuseColor.rgb *= vec3(.60, .66, .74) * (1. - .55 * dirt) * mix(1., .72, max(sleeve, clamp_) * near_) * (1. - .6 * min(edge_, 1.) * near_);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .052, .022), rust * .8);
      worn = rust;
    }
    // 전봇대: 거푸집 이음, 발판 못 구멍, 빗물이 흐른 검은 줄, 뜯긴 전단의 자국
    if (vFinish.x > .88 && r > .09 && r < .2 && h < 11.) {
      float turn = atan(vPole.x, vPole.z), streak = noise(vec2(turn * 6. + vSpot * 30., h * .22)), blot = noise(vec2(turn * 2., h * 1.4) + vSpot * 70.);
      diffuseColor.rgb *= mix(.45, 1.1, smoothstep(.2, .7, streak * .6 + blot * .4)) * mix(.55, 1., smoothstep(.0, .8, h)) * (1. - .4 * band(abs(turn), 1.55, 1.59, fwidth(turn) + .002));
      vec2 bill = vec2((abs(turn - vSpot * 2.) - .5) * r, h - 1.55 - .3 * vSpot);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .41, .38), .5 * band(bill.x, -.07, .07, fine) * band(bill.y, -.1, .1, fine) * step(.42, noise(bill * 60. + vSpot * 9.)));
    }
    // 실외기와 함석: 창살, 처마 끝에서 흘러내린 때
    if (abs(vFinish.x - .6) < .02 && abs(vNightNormal.y) < .5) diffuseColor.rgb *= mix(.42, 1.05, smoothstep(.25, .75, noise(vec2((vNightPosition.x + vNightPosition.z) * 4.5, h * .8 + vSpot * 20.)))) * mix(.8, 1., smoothstep(.0, .25, h));
`}    nightRoughness = max(vFinish.x * .85 + .35 * min(worn, 1.), .06); metalnessFactor = 1. - vFinish.y; nightGlow = vPaint.rgb * vPaint.a * (vPaint.a > .99 && vPaint.g > .6 && vPaint.r > .9 ? ${mood.dusk ? '60.' : '30.'} : 14.); // 가로등은 번져 보이게 더 밝다`,
});

/** 비치는 소품. 바닥분수의 물줄기, 지하철 출입구와 버스 승차대의 유리벽, 그리고 계단실 바닥에 그리는 내려가는 계단(땅을 파지 않고 시선을 따라가 그린다). */
const clearMaterial = () => lightByNight(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }), {
  key: 'clear',
  vertexHead: 'attribute vec4 color;\nuniform float uTime;\nvarying vec3 vStair;\nflat varying vec3 vAcross;\nflat varying vec3 vOut;\nflat varying float vJet;',
  vertexMain: `vStair = position; vAcross = instanceMatrix[0].xyz; vOut = instanceMatrix[2].xyz;
    // 정점 색이 검으면 바닥분수의 물줄기다. 물결처럼 차례로 솟는다.
    vJet = color.r < .5 ? .55 + 1.25 * pow(.5 + .5 * sin(uTime * 1.3 + instanceMatrix[3].x * .5 + instanceMatrix[3].z * .33), 1.5) : 0.;
    if (vJet > 0.) transformed.y *= vJet;`,
  fragmentHead: `varying vec3 vStair;\nflat varying vec3 vAcross;\nflat varying vec3 vOut;\nflat varying float vJet;\n${BAND}`,
  surface: /* glsl */ `
    vec3 view = normalize(vNightPosition - cameraPosition);
    diffuseColor.rgb = vec3(.02, .024, .024);
    if (vJet > 0.) {
      float h = vStair.y, r = length(vStair.xz) / .22;
      float drops = noise(vec2(r * 5. + vNightPosition.x * 7., h * vJet * 9. - uTime * 7.)) * .6 + noise(vec2(r * 13., h * vJet * 23. - uTime * 11. + vNightPosition.z)) * .4;
      float wide = mix(.20, .62, h * h), body = smoothstep(wide, wide * .25, r) * smoothstep(1., .8, h + .25 * r);
      diffuseColor = vec4(vec3(.5), body * smoothstep(.12, .75, drops + .30 * (1. - h)) * .8);
      nightGlow = mix(vec3(.62, .84, 1.) * 1.5, vec3(.5, .5, .56) * .5, sqrt(h)) * (.5 + drops);
      nightRoughness = .6;
    } else if (abs(vNightNormal.y) < .5) {
      float facing = abs(dot(view, normalize(vNightNormal)));
      float dots = smoothstep(.022, .016, length(fract(vec2(vStair.x + vStair.z, vStair.y) / .07) * .07 - .035)) * band(vStair.y, 1.42, 1.62, .01); // 부딪히지 않게 붙인 점무늬 띠
      nightGlow = vec3(1., .9, .76) * (.03 + .1 * smoothstep(1.6, 2.66, vStair.y));
      diffuseColor.rgb += dots * .4;
      diffuseColor.a = clamp(.13 + .6 * pow(1. - facing, 4.) + dots * .4, 0., 1.);
      nightRoughness = .05;
    } else {
      // 실제 비례(기울기 32도)로는 눈높이에서 디딤판이 가려진다. 계단을 눕히고 시선을 더 숙여, 멀리서도 디딤판이 읽히게 그린다.
      const float W = 1.52, DEEP = 6.8, TREAD = .55, RISE = .22;
      vec3 r = vec3(dot(view, vAcross), 0., dot(view, vOut)), p = vec3(vStair.x, 0., vStair.z);
      r.y = min(view.y, -1e-3) * 1.15 - .33 * length(r.xz);
      if (abs(r.x) < 1e-4) r.x = 1e-4;
      float side = (sign(r.x) * W - p.x) / r.x, t = 0., slope = max(abs(r.z), 1e-4), hitT = side, kind = 2.;
      float z = -p.z, way = r.z < 0. ? 1. : -1.; // z는 안으로 들어간 거리
      float k = floor(z / TREAD);
      for (int i = 0; i < 26; i++) {
        float floor_ = -(k + 1.) * RISE, down = floor_ / r.y;
        float next = ((k + (way > 0. ? 1. : 0.)) * TREAD - z) * way / slope;
        if (down <= next) { if (down < side) { hitT = down; kind = 0.; } break; }
        t = next;
        k += way;
        if (k * TREAD > DEEP) { if (t < side) { hitT = t; kind = 3.; } break; }
        if (k < 0.) { if (t < side) { hitT = t; kind = 1.; } break; }
        if (way < 0. && r.y * t < -(k + 1.) * RISE) { if (t < side) { hitT = t; kind = 1.; } break; }
        if (t > side) break;
      }
      vec3 h = p + r * hitT;
      float into = -h.z, depth = -h.y, blur = (distance(vNightPosition, cameraPosition) + hitT) * .0011 / max(-r.y, .12);
      vec3 tile = vec3(.62, .6, .55) * (.86 + .14 * band(fract((into + depth * .6) / .6) * .6, .012, .588, .01) * band(fract(depth / .3) * .3, .008, .292, .01));
      vec3 paint = kind > 1.5 ? tile : kind > .5 ? vec3(.2, .195, .185) : vec3(.42, .4, .37) * (.85 + .3 * noise(h.xz * 9.));
      if (kind < .5) {
        // 디딤판: 챌판 밑은 그늘지고 앞코에 노란 미끄럼 방지 띠가 있다
        float at = fract(into / TREAD) * TREAD, clear_ = clamp(1.6 - blur / TREAD * 2., 0., 1.);
        paint *= mix(.62, mix(.12, 1.2, smoothstep(0., .36, at)), clear_);
        paint = mix(paint, vec3(.80, .56, .07), mix(.05, band(at, TREAD - .10, TREAD - .03, blur * .7 + .004), clear_));
        paint *= 1. - .5 * clear_ * smoothstep(TREAD - .022, TREAD - .006, at);
      }
      if (kind > 1.5 && kind < 2.5) { float rail = depth - (into + .3) * RISE / TREAD + .85; paint = mix(paint, vec3(.2, .21, .22), smoothstep(.035, .02, abs(rail))); }
      // 입구의 빛은 내려갈수록 옅어지고, 바닥 가까이에서 통로의 조명이 다시 비친다
      float lit = .95 * exp(-into / 1.7) + .07 + .55 * smoothstep(4.6, 6.8, into) * smoothstep(1.2, 2.5, depth);
      nightGlow = paint * vec3(1., .91, .77) * lit * (1. - .45 * smoothstep(.9, 1.52, abs(h.x)) * step(kind, 1.5));
      if (kind > 2.5) {
        // 맞은편: 어두운 인방 아래로 보이는 통로와 천장의 줄조명
        float hall = band(depth, 1.15, 9., .02) * band(h.x, -1.3, 1.3, .02);
        nightGlow = mix(tile * .10, vec3(.50, .45, .36) * mix(.5, 1., smoothstep(1.2, 2.6, depth)), hall);
        nightGlow += vec3(2.4, 2.2, 1.85) * hall * (band(depth, 1.24, 1.32, .01) * band(abs(h.x), .15, 1.05, .01));
      }
      diffuseColor = vec4(0., 0., 0., 1.);
      nightRoughness = 1.;
    }`,
});

/**
 * 사람: 정점 색 r 상의, g 하의, b 피부, 나머지는 a에 따라 머리카락 0, 신발 .5, 가방 1. 옷과 색은 인스턴스마다 고른다.
 * vRest는 자세를 잡기 전의 위치(x, 높이, 앞뒤, 목에서 잰 높이)라 무늬가 몸에 붙어 움직인다. 사람의 앞은 −z다.
 */
const PERSON_VARYINGS = 'flat varying float vHem;\nvarying vec4 vPaint;\nflat varying vec4 vTint;\nvarying vec4 vRest;';
const CLOTHES = /* glsl */ `
  ${PERSON_VARYINGS}
  vec3 pickTop(float t) { float k = floor(t * 13.); return k < 1. ? vec3(.05, .055, .075) : k < 2. ? vec3(.42, .4, .36) : k < 3. ? vec3(.07, .085, .125) : k < 4. ? vec3(.3, .21, .12) : k < 5. ? vec3(.13, .14, .15) : k < 6. ? vec3(.17, .05, .05) : k < 7. ? vec3(.46, .46, .47) : k < 8. ? vec3(.12, .16, .1) : k < 9. ? vec3(.07, .065, .065) : k < 10. ? vec3(.36, .27, .1) : k < 11. ? vec3(.22, .3, .38) : k < 12. ? vec3(.33, .2, .24) : vec3(.2, .19, .17); }
  vec3 pickBottom(float t) { float k = floor(t * 7.); return k < 1. ? vec3(.04, .042, .05) : k < 2. ? vec3(.05, .062, .09) : k < 3. ? vec3(.15, .13, .10) : k < 4. ? vec3(.05) : k < 5. ? vec3(.095, .12, .155) : k < 6. ? vec3(.17, .17, .18) : vec3(.12, .08, .06); }
  /** 가운데가 0이고 반폭이 w인 줄. 화소보다 가늘면 그만큼 옅어진다. */
  float line_(float d, float w) { float f = fwidth(d) + 1e-4; return smoothstep(w + f, w - f * .3, abs(d)) * min(1., w * 2.2 / f); }
`;
const personSurface = () => { const [STRIPED, CHECKED] = mood.dusk ? ['.95', '.90'] : ['.97', '.93']; return /* glsl */ `
  vec3 at = vRest.xyz;
  float neck = vRest.w, ax = abs(at.x);
  float dice = fract(vTint.x * 57.31 + vTint.y * 31.77), dice2 = fract(vTint.y * 91.7 + vTint.z * 17.3);
  float torso = vPaint.r, legs = vPaint.g, bare = vPaint.b, other = max(0., 1. - torso - legs - bare);
  bool ahead = at.z < .01;
  // ── 상의: 여밈, 깃, 주머니, 무늬
  vec3 cloth = pickTop(vTint.x);
  vec3 shirt = dice2 < .4 ? vec3(.45) : dice2 < .7 ? vec3(.06, .065, .08) : vec3(.3, .24, .2);
  if (dice > ${STRIPED}) cloth = mix(cloth, shirt, .35 * step(.5, fract(at.y / .035)) * step(neck, -.05));
  else if (dice > ${CHECKED}) cloth *= 1. - .32 * (step(.5, fract(at.x / .034)) + step(.5, fract(at.y / .034)));
  float mid = step(ax, .13);
  if (ahead && dice < ${CHECKED}) {
    float open = step(neck, .02) * smoothstep(.006, -.006, ax - clamp((neck + .27) * .3, 0., .075));
    cloth = mix(cloth, shirt, open);
    cloth *= 1. - .5 * line_(ax - clamp((neck + .27) * .3, 0., .075), .006) * step(neck, .0) * step(-.27, neck);
    cloth *= 1. - .55 * line_(at.x, .005) * step(neck, -.27);
    vec2 button = vec2(at.x - .022, (fract(neck / .12) - .5) * .12);
    cloth = mix(cloth, cloth * 2.2 + .04, smoothstep(.012, .007, length(button)) * step(neck, -.27) * step(dice, .4));
    cloth *= 1. - .5 * line_(at.y - 1.0 + (ax - .12) * .5, .007) * step(.075, ax) * step(ax, .165);
  }
  if (!ahead) cloth *= 1. - .3 * line_(at.x, .004) * mid - .22 * line_(neck + .13, .006) * step(ax, .17);
  float collar = smoothstep(-.085, -.07, neck) * smoothstep(.03, .0, neck) * mid;
  cloth = mix(cloth, dice < .4 ? cloth * .5 : cloth * 1.35 + .015, collar * .8);
  cloth *= 1. - .6 * line_(at.y - 1.03, .018) * step(.35, dice) * step(dice, .55) * step(ax, .19); // 허리띠
  // ── 하의: 옆선과 주름선
  vec3 trousers = pickBottom(vTint.y);
  // 겨울 거리의 옷: 채도가 낮고, 열에 넷은 어둡고 넷은 중간이고 둘은 베이지나 연회색이다
  float level = dot(cloth, vec3(.3, .5, .2)), pick = fract(dice2 * 13. + dice * 7.), vary = fract(dice2 * 37.);
  cloth = mix(vec3(level), cloth, .8) * (pick < .42 ? mix(.045, .085, vary) : pick < .80 ? mix(.11, .21, vary) : mix(.27, .38, vary)) / max(level, .03);
  // 열에 셋은 패딩이다. 가로로 누빈 칸마다 부풀어 위가 밝고 골이 어둡다
  float padded = step(dice, .3), quilt = fract(at.y / .085 + .05 * sin(at.x * 9.)), puff = padded * torso * (1. - smoothstep(.01, .03, fwidth(at.y)));
  cloth *= 1. - puff * (.36 * smoothstep(.16, .0, min(quilt, 1. - quilt)) - .18 * smoothstep(.45, .8, quilt));
  // 열에 셋은 청바지다. 허벅지와 무릎이 닳아 희끗하고 옆 솔기가 밝다
  bool denim = fract(dice * 5.3 + dice2) < .32;
  if (denim) trousers = mix(vec3(.040, .062, .115), vec3(.10, .15, .235), vary) * (1. + .55 * smoothstep(.16, .0, abs(at.y - .62)) * smoothstep(.12, .02, abs(ax - .10)) * step(at.z, .02) + .35 * line_(ax - .155, .004));
  else trousers *= 1.15;
  // 정점마다 들쭉날쭉한 윗옷의 밑단을 반듯한 높이로 자른다
  if (vHem > .2 && ax < .17 && abs(at.y - vHem) < .07 && torso + legs > .6) {
    float cut = smoothstep(-.004, .004, at.y - vHem - .012 * sin(at.x * 9. + dice * 6.)), sum = torso + legs;
    torso = sum * cut; legs = sum - torso;
  }
  trousers *= 1. - .35 * line_(ax - .11, .004);
  // ── 옷 주름. 늘어진 곳은 세로로, 굽는 곳은 비스듬히 잡힌다.
  float drape = noise(vec2(at.x * 26. + at.z * 19. + dice * 40., at.y * 3.2)), crease = noise(vec2(at.x * 11. + at.y * 9. + dice2 * 30., at.y * 17. - at.z * 9.));
  float hang = smoothstep(1.1, .8, at.y), fold = mix(crease, drape, .3 + .6 * hang), covered = clamp(torso + legs, 0., 1.);
  // ── 살갗과 얼굴
  vec3 skin = mix(vec3(.36, .22, .155), vec3(.50, .34, .26), vTint.z);
  if (neck > .03 && ahead) {
    // 얼굴은 화소 몇 개뿐이다. 눈과 입을 선으로 긋지 않고 눈두덩, 코 밑, 턱 밑의 그늘로만 읽히게 한다
    float close = clamp(1.6 - fwidth(neck) * 150., 0., 1.);
    float socket = smoothstep(.030, .006, length(vec2(ax - .032, (neck - .158) * 1.5))), eye = smoothstep(.016, .006, abs(ax - .032)) * smoothstep(.008, .003, abs(neck - .152)) * close;
    float mouth = smoothstep(.026, .012, ax) * smoothstep(.010, .002, abs(neck - .088)), under = smoothstep(.02, .008, ax) * smoothstep(.012, .002, abs(neck - .115));
    skin *= 1. - vec3(.30, .34, .36) * socket - .30 * smoothstep(.050, .085, ax) - .30 * under - vec3(.15, .30, .28) * mouth - .30 * smoothstep(.075, .050, neck) - .18 * smoothstep(.165, .19, neck);
    skin = mix(skin, vec3(.03, .022, .02), eye * .8);
    skin *= mix(vec3(1.), ${mood.dusk ? 'vec3(1.12, .92, .9)' : 'vec3(1.03, .98, .97)'}, smoothstep(.03, .0, length(vec2(ax - .045, neck - .115))));
  }
  skin *= 1. - .5 * smoothstep(.055, .03, neck) * step(-.1, neck);
  // ── 머리카락, 신발, 가방
  float strand = noise(vec2(atan(at.x, at.z) * 13., neck * 5.)) * .6 + noise(vec2(atan(at.x, at.z) * 37., neck * 9.)) * .4;
  vec3 hair = dice2 < .6 ? vec3(.014, .012, .012) : dice2 < .85 ? vec3(.026, .018, .013) : dice2 < .97 ? vec3(.048, .029, .018) : vec3(.12, .115, .11);
  hair = hair * (.65 + .7 * strand) + vec3(.022, .021, .022) * strand * smoothstep(.05, .0, abs(neck - .215));
  vec3 shoe = dice < .2 ? vec3(.26, .255, .245) : dice < .7 ? vec3(.022, .02, .022) : vec3(.13, .07, .04);
  shoe = mix(shoe, dice < .7 ? vec3(.42) : vec3(.03), smoothstep(.022, .014, at.y));
  vec3 bag = dice2 < .3 ? vec3(.16, .085, .045) : dice2 < .55 ? vec3(.035, .036, .042) : dice2 < .8 ? vec3(.05, .07, .13) : vec3(.36, .3, .22);
  bag *= 1. - .5 * line_(fract(at.y / .15) * .15 - .075, .005);
  float kind = vPaint.a / max(other, .25);
  vec3 rest = kind < .25 ? hair : kind < .75 ? shoe : bag;
  if (other < .5 && kind > .25) rest = vPaint.a > .75 ? bag : shoe;
  diffuseColor.rgb = (cloth * torso + trousers * legs) * mix(.52, 1.24, smoothstep(.18, .82, fold)) + skin * bare + rest * other;
  // 밑단·소매·허리처럼 두 천이 만나는 곳의 그늘
  diffuseColor.rgb *= 1. - .5 * clamp(4. * torso * (1. - torso), 0., 1.) - .25 * clamp(4. * legs * (1. - legs), 0., 1.);
  // 팔 밑, 다리 사이, 외투 자락 밑처럼 천이 마주 보는 곳은 어둡다
  diffuseColor.rgb *= mix(1., .55, legs * smoothstep(.055, .0, ax) * smoothstep(.95, .8, at.y)) * mix(1., .62, torso * smoothstep(.045, .0, abs(ax - .19)) * smoothstep(.85, .95, at.y) * smoothstep(1.3, 1.2, at.y)) * mix(1., .6, legs * smoothstep(.10, .0, vHem - at.y) * step(.2, vHem));
  // 접힌 곳은 법선도 꺾어 빛을 다르게 받게 한다.
  vec3 dx = dFdx(vNightPosition), dy = dFdy(vNightPosition), r1 = cross(dy, nightNormal), r2 = cross(nightNormal, dx);
  float det = dot(dx, r1), relief = (fold * covered + strand * .5 * step(kind, .25) * other) * .034;
  vec3 slope = sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2);
  nightNormal = normalize(nightNormal * abs(det) - clamp(slope, -abs(det), abs(det)));
  nightNormal = normalize(nightNormal + vec3(0., (quilt - .5) * .6 * puff, 0.));
  float fabric = dice < .3 ? .34 : dice < .65 ? .95 : .75; // 나일론, 모직, 면
  if (denim) fabric = mix(fabric, .85, legs);
  nightRoughness = mix(mix(.5, kind < .25 ? .38 : .3, other), fabric, covered);`; };

/** 거리의 빛이 오는 쪽을 조명 지도의 기울기에서 구한다. 매장을 향한 면은 밝고 등진 면은 어두우며, 매장에서 멀수록 약하다. */
const personLight = () => `{
  vec2 at = vNightPosition.xz;
  #define LIT(x, z) dot(textureLod(uLightMap, (at + vec2(x, z) - uLightRect.xy) * uLightRect.zw, 0.).rgb, vec3(.3, .5, .2))
  vec2 slope = vec2(LIT(2.5, 0.) - LIT(-2.5, 0.), LIT(0., 2.5) - LIT(0., -2.5));
  vec3 toward = normalize(vec3(slope.x, LIT(0., 0.) * .22 + .001, slope.y));
  vec3 key = streetIrradiance(vNightPosition + vec3(toward.x, 0., toward.z) * 1.5, vec3(0., 1., 0.));
  key /= 1. + dot(key, vec3(.3, .5, .2)) * .12;
  vec3 eye = normalize(cameraPosition - vNightPosition);
  float lit = saturate(dot(nightNormal, toward) * .85 + .15), up = saturate(nightNormal.y * .5 + .5), rim = 1. - saturate(dot(nightNormal, eye));
  // 발과 종아리로 갈수록 하늘과 거리가 몸에 가린다
  float low = mix(.35, 1., smoothstep(.0, .9, vRest.y));
  // 면마다 제가 보는 쪽 4m의 거리에서 빛을 받는다. 가게를 등진 면도 맞은편 가게, 가로등, 차도의 빛을 받아 옷의 색이 읽힌다
  vec3 around = streetIrradiance(vNightPosition + vec3(nightNormal.x, 0., nightNormal.z) * 4., vec3(0., 1., 0.));
  around /= 1. + dot(around, vec3(.3, .5, .2)) * .18;
  // 젖은 바닥이 되비친 빛은 아래를 보는 면과 다리에 닿는다
  vec3 wet = (around + key) * .5 * (1. - up) * mix(1., .35, smoothstep(.2, 1.5, vRest.y));
  reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * ((key * (lit * lit * 1.35 + .20 * up * up) + around * .62) * low + wet * .55) + material.diffuseColor * ${mood.dusk ? 'vec3(.20, .24, .31)' : 'vec3(.07, .066, .085)'} * up * low;
  reflectedLight.indirectDiffuse += key * rim * rim * rim * saturate(dot(-eye, toward) * .6 + .5) * .022 * low;
}`;

function personMaterial(): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'person', street: 0,
    vertexHead: `attribute vec4 color;\nattribute vec4 aTint;\nattribute vec2 uv1;\nattribute float aHem;\n${PERSON_VARYINGS}`,
    vertexMain: 'vPaint = color; vTint = aTint; vRest = vec4(uv, uv1); vHem = aHem;',
    fragmentHead: CLOTHES,
    surface: personSurface(),
    light: personLight(),
  });
}

/** 걷는 사람. 프레임별 정점 위치와 법선을 텍스처에 담아 정점 셰이더에서 섞는다. */
function walkerMaterial(clip: THREE.Texture, frames: number): THREE.MeshStandardMaterial {
  return lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'walker', street: 0,
    uniforms: { uClip: { value: clip }, uFrames: { value: frames } },
    vertexHead: /* glsl */ `
      attribute vec4 color;
      attribute vec4 aTint;
      attribute vec2 uv1;
      attribute float aHem;
      ${PERSON_VARYINGS}
      uniform highp sampler2D uClip;
      uniform float uFrames;
      uniform float uTime;
      vec4 clip(float frame, int row) { return texelFetch(uClip, ivec2(gl_VertexID, int(mod(frame, uFrames)) * 2 + row), 0); }`,
    vertexNormal: `
      float step_ = (uTime * aTint.w * .72 + aTint.x * 7.) * uFrames;
      float whole = floor(step_), part = step_ - whole;
      // 법선이 0인 정점이 있다. 그대로 정규화하면 NaN이 화면에 번진다.
      objectNormal = normalize(mix(clip(whole, 1).xyz, clip(whole + 1., 1).xyz, part) + vec3(0., 1e-5, 0.));`,
    vertexMain: 'transformed = mix(clip(whole, 0).xyz, clip(whole + 1., 0).xyz, part); vPaint = color; vTint = aTint; vRest = vec4(uv, uv1); vHem = aHem;',
    fragmentHead: CLOTHES,
    surface: personSurface(),
    light: personLight(),
  });
}

/** 윗옷과 아래옷이 만나는 높이(m)를 정점마다 같은 값으로 적는다. 밑단을 반듯하게 자르는 데 쓴다. */
function hemmed(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const color = geometry.getAttribute('color'), rest = geometry.getAttribute('uv'), index = geometry.index!, found: number[] = [];
  for (let i = 0; i < index.count; i += 3) for (let k = 0; k < 3; k++) {
    const a = index.getX(i + k), b = index.getX(i + ((k + 1) % 3));
    if (color.getX(a) > 0.6 && color.getY(b) > 0.6 && Math.abs(rest.getX(a)) < 0.17) found.push((rest.getY(a) + rest.getY(b)) / 2);
  }
  found.sort((a, b) => a - b);
  return geometry.setAttribute('aHem', new THREE.BufferAttribute(new Float32Array(color.count).fill(found[found.length >> 1] ?? 0), 1));
}

/** 정점은 그대로 두고 면만 triangles개쯤으로 줄인 모형. */
function simpler(geometry: THREE.BufferGeometry, triangles: number): THREE.BufferGeometry {
  const position = geometry.getAttribute('position'), points = new Float32Array(position.count * 3), slim = geometry.clone();
  for (let i = 0; i < position.count; i++) points.set([position.getX(i), position.getY(i), position.getZ(i)], i * 3);
  const [index] = MeshoptSimplifier.simplify(Uint32Array.from(geometry.index!.array), points, 3, triangles * 3, 0.08, ['Permissive']);
  return slim.setIndex(new THREE.BufferAttribute(index, 1));
}

interface WalkerIndex { [name: string]: { vertices: number; indices: number; frames: number; offset: number } }

/** 코스 거리와 옆 거리에서 보도의 위치를 구한다. */
export function sidewalkAt(course: CourseData, s: number, offset: number, out: THREE.Vector3): number {
  const list = course.centerline;
  const i = Math.min(Math.floor((s / course.length) * list.length), list.length - 1);
  const a = list[i], b = list[(i + 1) % list.length];
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length;
  const along = s - a.s, side = Math.sign(offset) * (Math.abs(offset) + a.widthLeft);
  out.set(a.x + dx * along - dz * side, a.y + ((b.y - a.y) * along) / length + 0.15, a.z + dz * along + dx * side);
  return Math.atan2(dx, dz);
}

export async function createDress(id: CourseId, course: CourseData, lettering: THREE.MeshStandardMaterial, roomMap: THREE.Texture): Promise<StreetDress> {
  const loadModel = async (name: string) => new GLTFLoader().parseAsync(await (await download(name)).arrayBuffer(), '');
  const seoul = id === 'gwanghwamun';
  const [dress, signMap, screenMap, propFile, peopleFile, walkerIndex, walkerData, seoulFile] = await Promise.all([
    download(coursePath(id, 'dress.json')).then((r) => r.json() as Promise<Dress>),
    loadTexture('signs.webp', { srgb: true, ...(seoul && { folder: 'data/gwanghwamun' }) }), seoul ? null : loadTexture('screens.webp', { srgb: true }),
    loadModel('models/street/props.glb'), loadModel('models/street/people.glb'),
    download('models/street/walkers.json').then((r) => r.json() as Promise<WalkerIndex>),
    download('models/street/walkers.bin').then((r) => r.arrayBuffer()),
    seoul ? loadModel(coursePath(id, 'props.glb')) : null,
  ]);
  const root = new THREE.Group(), contacts: number[] = [];
  root.name = 'dress';
  const lights: Lights = [...(dress.floods ?? [])];
  add(root, createSigns(dress, signMap, lights), 'signs');
  add(root, createShops(dress, roomMap, lights, seoul), 'shops');
  if (screenMap) add(root, createScreens(dress, screenMap, lights), 'screens');
  add(root, createBlocks(dress), 'blocks');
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
  if (seoulFile) for (const [name, shape] of shapes(seoulFile.scene)) props.set(name, shape);
  const material = propMaterial(), clear = clearMaterial();
  const reach: Record<string, number> = { guardpipe: 130, bollard: 90, barricade: 140, post: 120, ac_unit: 110, taxi: 260, lamp: 420, utility_pole: 220, conduit: 160, downpipe: 160, nameplate: 250, car_light: 190, car_dark: 190, cab: 190, bus: 260 };
  const mirrored = new Set(['taxi', 'barricade', 'signal_go', 'gantry', 'tube', 'hoarding', 'mast', 'barrier_orange', 'barrier_white', 'warning', 'subway']);
  for (const [name, list] of Object.entries(dress.props)) {
    if (name === 'skybeam') continue; // 하늘로 쏘는 빛기둥은 아직 밝은 저녁 하늘에서 화면의 흠처럼 보인다
    const spots = rows(list, 5).map(([x, y, z, yaw, scale]) => ({ x, y, z, matrix: matrixAt(x, y, z, yaw, scale) }));
    scatter(new Scatter(props.get(name)!, name === 'subway_glass' || name === 'shelter_glass' || name === 'jet' ? clear : material, spots, 0, reach[name] ?? 420), name, mirrored.has(name) && !(seoul && name === 'warning'));
    if (name === 'tube') {
      for (const [x, y, z] of rows(list, 5)) lights.push(x, y + 4.4, z, 0, 0, 0, 70, 74, 76, 1);
    }
    if (name === 'lamp' || name === 'lamp_arm') {
      for (const [x, y, z, yaw] of rows(list, 5)) lights.push(x + Math.sin(yaw) * 2.2, y + 8.6, z + Math.cos(yaw) * 2.2, 0, 0, 0, ...(seoul ? [620, 440, 262] : [340, 282, 208]), 1);
    }
  }

  /** 소품이 바닥에 드리우는 그늘의 [반폭, 반길이, 짙기, 앞으로 옮긴 거리]. */
  const FEET: Record<string, [number, number, number, number]> = {
    lamp: [1, 1, 0.8, 0], lamp_arm: [1, 1, 0.8, 0], signal_go: [1.1, 1.1, 0.8, 0], signal_stop: [1.1, 1.1, 0.8, 0], mast: [1.2, 1.2, 0.8, 0], nameplate: [0.45, 0.45, 0.45, 0],
    barrier_orange: [1.05, 1, 0.85, 0], barrier_white: [1.05, 1, 0.85, 0], stand: [0.95, 0.9, 0.4, 0], subway: [2.6, 4.4, 0.6, -3.45],
    car_light: [1.5, 2.9, 0.9, 0], car_dark: [1.5, 2.9, 0.9, 0], cab: [1.5, 2.9, 0.9, 0], bus: [1.9, 6.1, 0.9, 0],
  };
  for (const [name, [wide, deep, dark, ahead]] of Object.entries(FEET)) {
    for (const [x, , z, yaw] of rows(dress.props[name] ?? [], 5)) contacts.push(x + Math.sin(yaw) * ahead, z + Math.cos(yaw) * ahead, wide, deep, yaw, dark);
  }
  // ── 선 사람의 자리 ──
  const people = rows(dress.people, 6);
  const chance = (seed: number, k: number) => Math.abs(Math.sin(seed * 91.7 + k * 47.3) * 43758.5453) % 1;
  // 비가 오니 선 사람 열에 일곱은 우산을 쓴다
  for (const p of people) if (p[4] % 2 === 1 && chance(p[5], 11) < 0.35 && !seoul) p[4] -= 1;
  // 같은 간격으로 줄 선 것을 깬다. 열에 여섯은 가까운 사람 곁에 붙어 마주 보거나 나란히 서고, 남은 사람은 저마다 어긋난 자리에서 다른 쪽을 본다
  const settled = new Set<number[]>();
  const clear_ = (x: number, z: number, but: number[]) => people.every((q) => q === but || Math.abs(q[0] - x) > 0.52 || Math.hypot(q[0] - x, q[2] - z) > 0.52);
  for (const p of people) {
    if (settled.has(p)) continue;
    settled.add(p);
    const seed = p[5], gap = (q: number[]) => Math.hypot(q[0] - p[0], q[2] - p[2]);
    let mate: number[] | null = null;
    if (chance(seed, 15) < 0.45) for (const q of people) if (Math.abs(q[0] - p[0]) < 2.4 && !settled.has(q) && gap(q) < (mate ? gap(mate) : 2.4)) mate = q;
    if (mate) {
      const toward = Math.atan2(mate[0] - p[0], mate[2] - p[2]), near = 0.62 + chance(seed, 16) * 0.2, x = p[0] + Math.sin(toward) * near, z = p[2] + Math.cos(toward) * near;
      if (clear_(x, z, mate)) [mate[0], mate[2]] = [x, z];
      settled.add(mate);
      if (chance(seed, 17) < 0.6) [p[3], mate[3]] = [toward + (chance(seed, 9) - 0.5) * 1.3, toward + Math.PI + (chance(seed, 10) - 0.5) * 1.3];
      else mate[3] = p[3] + (chance(seed, 10) - 0.5) * 0.5;
    } else {
      const wide = seoul ? 0.5 : 0.7, x = p[0] + (chance(seed, 7) - 0.5) * wide, z = p[2] + (chance(seed, 8) - 0.5) * wide;
      if (clear_(x, z, p)) [p[0], p[2]] = [x, z];
      p[3] += (chance(seed, 9) - 0.5) * (seoul ? 1 : 1.7);
    }
  }
  for (const [x, , z] of people) contacts.push(x, z, 0.95, 0.95, 0, 0.7);
  // 나무는 줄기 밑동의 짙은 그늘과 수관이 하늘을 가린 넓고 옅은 그늘
  for (const [list, crown] of [[dress.trees, 4.2], [dress.ginkgos ?? [], 2.7], [dress.pines ?? [], 3]] as const) {
    for (const [x, , z, scale] of rows(list, 4)) contacts.push(x, z, 1.5 * scale, 1.5 * scale, 0, 0.8, x, z, crown * scale, crown * scale, 0, 0.45);
  }

  // ── 출발 아치와 코너의 화살표 판 ──
  const kit = createRaceKit(course, id);
  const kitMesh = new THREE.InstancedMesh(kit.geometry, material, 1);
  kitMesh.setMatrixAt(0, new THREE.Matrix4());
  add(root, kitMesh, 'race_kit');
  for (const { x, y, z } of kit.lamps) lights.push(x, y, z, 0, 0, 0, 46, 50, 58, 1);
  contacts.push(...kit.contacts);

  // ── 가로수 ──
  const leafy = streetTreeMaterial(seoul);
  const planted = (list: number[]) => rows(list, 4).map(([x, y, z, scale]) => ({ x, y, z, matrix: leaning(x, y, z, scale) }));
  /** 나무는 그루마다 키와 폭이 다르고 조금씩 기운다. */
  const leaning = (x: number, y: number, z: number, scale: number) => {
    const pick = (k: number) => Math.abs(Math.sin(x * 12.9898 + z * 78.233 + k * 37.7) * 43758.5453) % 1, wide = scale * (0.86 + 0.3 * pick(1));
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((pick(2) - 0.5) * 0.13, pick(0) * Math.PI * 2, (pick(3) - 0.5) * 0.13));
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), turn, new THREE.Vector3(wide * (0.92 + 0.16 * pick(4)), scale * (0.86 + 0.26 * pick(5)), wide));
  };
  // 가까운 것의 노면 반사에는 단순한 모양을 쓴다.
  const plant = (name: string, list: number[], species: Species, cards: number, size: number, keep: number) => {
    const spots = planted(list), simple = streetTree(species, keep, size);
    scatter(new Scatter(streetTree(species, cards, size, keep), leafy, spots, 0, TREE_FADE.far), name, false).renderOrder = -3;
    scatter(new Scatter(simple, leafy, spots, 0, TREE_FADE.far), `${name}_mirrored`).layers.set(REFLECTED);
    scatter(new Scatter(simple, leafy, spots, TREE_FADE.far, 450), `${name}_far`).renderOrder = -2;
  };
  if (dress.pines) {
    // 연석에서 3m 안의 가로수는 보호판 위에 서고, 어린 나무에는 지지대가 있다
    const line = course.centerline;
    const street = rows([...dress.trees, ...dress.ginkgos!], 4).flatMap(([x, y, z, scale]) => {
      let i = 0;
      line.forEach((p, k) => { if (Math.hypot(p.x - x, p.z - z) < Math.hypot(line[i].x - x, line[i].z - z)) i = k; });
      const here = line[i], next = line[(i + 1) % line.length], away = Math.hypot(here.x - x, here.z - z) - Math.max(here.widthLeft, here.widthRight);
      return away < 3 ? [{ x, y, z, scale, matrix: matrixAt(x, y, z, Math.atan2(next.x - here.x, next.z - here.z), 1) }] : [];
    });
    scatter(new Scatter(props.get('grate')!, material, street, 0, 70), 'grates', false);
    scatter(new Scatter(props.get('stakes')!, material, street.filter((t) => t.scale < 0.86), 0, 110), 'stakes', false);
    plant('broad', dress.trees, 'broad', 520, 1.32, 150);
    plant('ginkgos', dress.ginkgos!, 'ginkgo', 460, 1.16, 130);
    plant('pines', dress.pines, 'pine', 360, 1.0, 110);
  } else {
    plant('trees', dress.trees, 'broad', 520, 1.32, 150);
    // 느티나무는 1.5배 넘게 키우므로 잎 판을 잘게 나눈다.
    plant('zelkovas', dress.zelkovas, 'broad', 900, 1.0, 230);
  }

  const trains = id === 'shibuya' ? createTrains(props.get('train')!, material) : null;
  if (trains) root.add(trains.mesh);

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
  const names = ['man_jacket', 'man_coat', 'man_hood', 'woman_coat', 'woman_skirt', 'woman_jacket'].flatMap((n) => [`${n}_umbrella`, `${n}_idle`]);
  const skin = personMaterial();
  /** 사람의 키. */
  const standing = (seed: number) => 0.91 + chance(seed, 4) * 0.16;
  /** 체격. 키는 두고 몸의 폭만 바꾼다. */
  const build = (seed: number) => new THREE.Matrix4().makeScale(0.91 + chance(seed, 5) * 0.19, 1, 0.91 + chance(seed, 6) * 0.27);
  /** 자세한 몸을 쓰는 거리(m). 시부야의 군중은 한 자리에 백 명이 넘는다. */
  const closeUp = seoul ? 24 : 15;
  await MeshoptSimplifier.ready;
  names.forEach((name, variant) => {
    const spots = people.filter((p) => p[4] === variant).map(([x, y, z, yaw, , seed]) => ({
      x, y, z, matrix: matrixAt(x, y, z, yaw, standing(seed)).multiply(build(seed)), tint: [chance(seed, 1), chance(seed, 2), chance(seed, 3), 0],
    }));
    if (!spots.length) return;
    for (const key of [name, `${name}_lod`]) hemmed(bodies.get(key)!);
    const far = bodies.get(`${name}_lod`)!;
    scatter(new Scatter(bodies.get(name)!, skin, spots, 0, closeUp), name, false);
    if (seoul) {
      scatter(new Scatter(far, skin, spots, 0, closeUp), `${name}_mirrored`).layers.set(REFLECTED);
      scatter(new Scatter(far, skin, spots, closeUp, 130), `${name}_far`);
      return;
    }
    // 젖은 노면에 번져 비치는 몸과 40m 밖의 몸은 면이 셋에 하나면 충분하다
    const plain = simpler(far, 260);
    scatter(new Scatter(plain, skin, spots, 0, 130), `${name}_mirrored`).layers.set(REFLECTED);
    scatter(new Scatter(far, skin, spots, closeUp, 40), `${name}_far`, false);
    scatter(new Scatter(plain, skin, spots, 40, 130), `${name}_farther`, false);
  });
  // ── 발밑의 그늘 ──
  const footprint = new THREE.PlaneGeometry(1.1, 0.95).rotateX(-Math.PI / 2).translate(0, 0.012, 0);
  const shade = lightByNight(new THREE.MeshStandardMaterial({ color: '#000', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), {
    key: 'footprint',
    vertexHead: 'varying vec2 vFoot;\nvarying float vHalo;', fragmentHead: 'varying vec2 vFoot;\nvarying float vHalo;',
    // 크게 키운 것은 가로등의 빛무리다. 늘 카메라를 본다.
    vertexMain: 'vFoot = uv * 2. - 1.; vHalo = step(1.5, instanceMatrix[1].y); if (vHalo > .5) transformed = transpose(mat3(viewMatrix)) * vec3(vFoot, 0.);',
    surface: `float near = length(vFoot * vec2(1.25, 1.)); diffuseColor.a = .42 * smoothstep(1., .0, length(vFoot)) + .5 * smoothstep(.55, .12, near);
      // 발광면은 소품에 있고 여기서는 그 둘레의 눈부심(거리의 제곱으로 준다)과, 비에 젖은 공기에 아래로 번지는 옅은 빛 원뿔만 더한다.
      // 노면에 비칠 때(카메라가 노면 아래에 있다)는 등 자체의 밝기까지 대신한다.
      if (vHalo > .5) {
        vec2 p = vFoot * vec2(3.02, 2.61);
        float r = length(p), w = fwidth(p.x), edge = max(1. - length(vFoot), 0.), down = max(-p.y, 0.), wide = .3 + down * .8;
        float glare = .010 / (r * r + .012 + w * w) + .020 * exp(-r * 1.3);
        float cone = .030 * smoothstep(0., .4, down) * exp(-down * .75) * exp(-p.x * p.x / (wide * wide) * 2.);
        float far = r / 1.25, mirrored = smoothstep(8.9, 10.2, vNightPosition.y - cameraPosition.y);
        diffuseColor.a = .02 * edge;
        nightGlow = vec3(${seoul ? '1., .74, .43' : '1., .82, .60'}) * mix((glare + cone) * ${seoul ? '50.' : '26.'}, 6. * max(1. - far, 0.) * (110. * exp(-far * far * 105.) + 11. * exp(-far * 6.5)), mirrored);
      }`,
    light: 'reflectedLight.indirectDiffuse *= 0.; reflectedLight.indirectSpecular *= 0.;',
  });
  scatter(new Scatter(footprint, shade, people.map(([x, y, z, yaw]) => ({ x, y, z, matrix: matrixAt(x, y, z, yaw) })), 0, 70), 'shades', false);
  const vinyl = lightByNight(new THREE.MeshStandardMaterial({ color: '#dfe9ee', roughness: 0.12, transparent: true, side: THREE.DoubleSide, depthWrite: false }), {
    key: 'vinyl',
    vertexHead: 'attribute float aSolid;\nattribute vec4 color;\nvarying vec3 vRib;\nvarying vec3 vPaint;\nflat varying float vCloth;',
    vertexMain: 'vRib = vec3(position.xz, aSolid); vPaint = color.rgb; vCloth = fract(length(instanceMatrix[0].xyz) * 97.);', // 사람의 키로 고르므로 걸어도 바뀌지 않는다
    fragmentHead: 'varying vec3 vRib;\nvarying vec3 vPaint;\nflat varying float vCloth;',
    surface: /* glsl */ `
      if (vRib.z < .5) {
        // 옅은 우윳빛 비닐이 갓의 모양을 채우고 테두리와 비스듬한 면이 밝다. 살은 비닐보다 약하게 비친다.
        vec3 n = normalize(vNightNormal), eye = normalize(cameraPosition - vNightPosition);
        n *= sign(dot(n, eye));
        float edge = pow(1. - dot(n, eye), 3.), out_ = length(vRib.xy);
        float turn = atan(vRib.y, vRib.x) / .785398, rib = abs(turn - floor(turn + .5)) * .785398 * out_;
        float w = fwidth(out_) + fwidth(rib) * .5 + .001;
        float hem = smoothstep(.488 - w, .5, out_) * min(1., .03 / w), spoke = clamp((.007 + w * .6 - rib) / w, 0., 1.) * min(1., .02 / w);
        diffuseColor.rgb = mix(vec3(.62, .66, .69), vec3(.85, .88, .9), max(hem, edge));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.3, .32, .34), spoke * .6);
        diffuseColor.a = max(max(.4 + .35 * edge, hem * .85), spoke * .5);
        // 열에 여섯은 검정, 남색, 회색 천 우산이다
        if (vCloth < .62) {
          diffuseColor.rgb = (vCloth < .28 ? vec3(.022, .023, .027) : vCloth < .44 ? vec3(.022, .035, .075) : vCloth < .54 ? vec3(.13, .135, .14) : vec3(.17, .025, .03)) * mix(1., .6, spoke) * mix(.9, 1.6, hem);
          diffuseColor.a = 1.;
          nightRoughness = .45;
        }
        // 젖은 비닐에 비친 거리의 빛
        vec3 bounce = reflect(-eye, n);
        nightGlow = streetIrradiance(vNightPosition + vec3(bounce.x, 0., bounce.z) * 5., vec3(0., 1., 0.)) * (.025 + .06 * hem) * smoothstep(.25, .8, noise(vRib.xy * 7. + vNightPosition.xz)) * (1. + 3. * edge);
      } else diffuseColor.rgb = vPaint;`,
  });
  // 우산을 쥔 주먹의 위치(people.glb에서 잰 값, 남자와 여자). 갓이 머리 위에 오도록 대를 기울인다. 사람의 앞은 +Z다.
  const [manGrip, womanGrip] = [[-0.204, 1.42, 0.152], [-0.232, 1.36, 0.145]].map(([x, y, z]) => {
    // 갓은 손에서 0.9m 위에 있다.
    const tilt = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(-x, 0.86, 0.02 - z).normalize());
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), tilt, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, 0.09, 0));
  });
  // 우산은 사람마다 조금씩 다르게 기운다
  const slant = (seed: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((chance(seed, 12) - 0.35) * 0.34, chance(seed, 14) * 6.3, (chance(seed, 13) - 0.5) * 0.3));
  const covered = people.filter((p) => p[4] % 2 === 0).map(([x, y, z, yaw, variant, seed]) => ({
    x, y, z, matrix: matrixAt(x, y, z, yaw, standing(seed)).multiply(variant < 6 ? manGrip : womanGrip).multiply(slant(seed)),
  }));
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
  scatter(new Scatter(farUmbrella, vinyl, covered, UMBRELLA_DETAIL, 130), 'umbrellas_far', !seoul); // 광화문은 드로우콜을 아끼려고 먼 우산을 노면에 비추지 않는다

  // ── 걷는 사람 ──
  const strolling = rows(dress.walkers, 6);
  // 비가 거의 그친 시부야에서는 반쯤만 우산을 쓴다
  for (const walker of strolling) if (chance(walker[4], 7) < (seoul ? 0.8 : 0.5)) walker[5] = walker[5] === 0 ? 1 : 2;
  const crowds = Object.entries(walkerIndex).map(([name, { vertices, indices, frames, offset }], variant) => {
    const color = new Uint8Array(walkerData, offset, vertices * 4);
    const rest = Float32Array.from(new Int16Array(walkerData, offset + vertices * 4, vertices * 4), (v) => v / 1000);
    const index = new Uint16Array(walkerData, offset + vertices * 12, indices);
    let cursor = offset + vertices * 12 + Math.ceil((indices * 2) / 4) * 4;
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
    const restBuffer = new THREE.InterleavedBuffer(rest, 4);
    geometry.setAttribute('uv', new THREE.InterleavedBufferAttribute(restBuffer, 2, 0));
    geometry.setAttribute('uv1', new THREE.InterleavedBufferAttribute(restBuffer, 2, 2));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    hemmed(geometry);
    const list = strolling.filter((w) => w[5] === variant);
    const mesh = new THREE.InstancedMesh(geometry, walkerMaterial(clip, frames), Math.min(list.length, 90));
    const tint = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 4), 4);
    geometry.setAttribute('aTint', tint);
    add(root, mesh, name, false);
    return { mesh, list, tint, grip: name === 'walk_woman_coat' ? womanGrip : name === 'walk_man_coat' ? manGrip : null };
  });
  const strolls = crowds.reduce((sum, c) => sum + c.mesh.instanceMatrix.count, 0);
  const walkUmbrellas = [nearUmbrella, farUmbrella].map((shape) => new THREE.InstancedMesh(shape, vinyl, strolls));
  walkUmbrellas.forEach((mesh, i) => add(root, mesh, `walking_umbrellas${i}`, !seoul || i === 0));
  const lamps = rows([...dress.props.lamp, ...(dress.props.lamp_arm ?? [])], 5);
  const shades = new THREE.InstancedMesh(footprint, shade, strolls);
  // 빛무리는 젖은 노면에도 비치므로 그늘과 따로 그린다.
  const halos = new THREE.InstancedMesh(footprint, shade, lamps.length);
  add(root, halos, 'halos');
  lamps.forEach(([x, y, z, yaw], i) => halos.setMatrixAt(i, new THREE.Matrix4().makeScale(5.5, 5.5, 5.5).setPosition(x + Math.sin(yaw) * 2.2, y + 8.6, z + Math.cos(yaw) * 2.2)));
  add(root, shades, 'walking_shades', false);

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
    lamps: lamps.map(([x, y, z, yaw]) => new THREE.Vector3(x + Math.sin(yaw) * 2.2, y + 8.6, z + Math.cos(yaw) * 2.2)),
    lights,
    contacts,
    eaves: rows(dress.shops, 9).filter((shop) => shop[8] !== 1).map(([x, y, z, yaw, w, h]) => [x, y + h, z, yaw, w]),
    update(camera, time, look, aspect, fov) {
      trains?.update(time);
      const flat = look && look.clone().setY(0).normalize();
      const reach = Math.cos(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect) + 0.08);
      if (last.distanceToSquared(camera) > REGATHER) {
        last.copy(camera);
        for (const item of scatters) item.gather(camera);
      }
      for (const item of scatters) item.cull(camera, flat, reach);
      // 아치와 화살표 판은 코스 전체가 한 덩어리다. 앞쪽 가까이에 하나도 없으면 그리지 않는다
      kitMesh.visible = false;
      for (let i = 0; i < kit.contacts.length && !kitMesh.visible; i += 6) {
        const dx = kit.contacts[i] - camera.x, dz = kit.contacts[i + 1] - camera.z;
        kitMesh.visible = Math.hypot(dx, dz) < 420 && (!flat || dx * flat.x + dz * flat.z > -14);
      }
      const umbrellas = [0, 0];
      let shaded = 0;
      for (const { mesh, list, tint, grip } of crowds) {
        let count = 0;
        for (const walker of list) {
          const { x, z } = position.get(walker)!;
          const dx = x - camera.x, dz = z - camera.z, distance = Math.hypot(dx, dz);
          // 40m 구간을 오가므로 구간의 가운데로 고르되 여유를 둔다. 구간 안에 들어와 있으면 가운데가 뒤에 있어도 앞에 사람이 있을 수 있다.
          if (count >= mesh.instanceMatrix.count || distance > 95 || (flat && distance > 22 && dx * flat.x + dz * flat.z < distance * reach - 26)) continue;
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
          shades.setMatrixAt(shaded++, matrix);
          if (!grip) continue;
          const far = spot.distanceTo(camera) < UMBRELLA_DETAIL ? 0 : 1;
          walkUmbrellas[far].setMatrixAt(umbrellas[far]++, matrix.multiply(grip).multiply(slant(phase)));
        }
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = tint.needsUpdate = true;
      }
      shades.count = shaded;
      shades.instanceMatrix.needsUpdate = true;
      walkUmbrellas.forEach((mesh, i) => {
        mesh.count = umbrellas[i];
        mesh.instanceMatrix.needsUpdate = true;
      });
    },
  };
}

/** 간판과 매장, 가로등이 지면에 주는 조도와 지면의 높이를 위에서 내려다본 지도로 굽는다. */
export async function bakeLightMap(renderer: THREE.WebGLRenderer, course: CourseData, ground: THREE.Object3D[], lights: Lights, shade: { solid: THREE.Object3D[]; contacts: number[] } | null): Promise<void> {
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
  // 셰이더를 만드는 시간이 한 번에 몰려 화면이 멈추지 않게 나눈다.
  await rest(renderer);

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
        if (vFacing.w > .5) e = pow(l.y / d, ${mood.dusk ? '4.' : '3.'}) * (l.y / d) / d2;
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
  if (shade) {
    await rest(renderer);
    bakeShade(renderer, camera, heights, box, shade.solid, shade.contacts);
  }
  heights.dispose();
  target.texture.minFilter = target.texture.magFilter = THREE.LinearFilter;
  night.uLightMap.value = target.texture;
}

/** 닿는 곳의 그늘을 굽는다. 건물과 큰 구조물은 위에서 본 자리를 번지게 하고, 나무와 소품은 둥근 그늘을 겹쳐 곱한다. */
function bakeShade(renderer: THREE.WebGLRenderer, camera: THREE.Camera, heights: THREE.WebGLRenderTarget, box: { x: number; z: number; w: number; h: number }, solid: THREE.Object3D[], contacts: number[]): void {
  const scale = 4096 / Math.max(box.w, box.h), options = { format: THREE.RedFormat, generateMipmaps: false };
  const [width, height] = [Math.round(box.w * scale), Math.round(box.h * scale)];
  const mask = new THREE.WebGLRenderTarget(width, height, options), target = new THREE.WebGLRenderTarget(width, height, { ...options, depthBuffer: false });
  const rect = { value: night.uLightRect.value };
  const stamp = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uHeights: { value: heights.texture }, uRect: rect },
    vertexShader: 'varying vec3 vAt; void main() { vec4 p = modelMatrix * vec4(position, 1.); vAt = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vAt; uniform sampler2D uHeights; uniform vec4 uRect; void main() { gl_FragColor = vec4(smoothstep(.3, 1.2, vAt.y - texture2D(uHeights, (vAt.xz - uRect.xy) * uRect.zw).a)); }',
  });
  const plan = new THREE.Scene();
  for (const root of solid) {
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || ['road', 'carriageway', 'sidewalk', 'ground', 'lawn', 'far_ground', 'far_wall', 'far_roof', 'barrier'].includes(object.material.name) || object.material.name.startsWith('wet-')) return;
      const copy = new THREE.Mesh(object.geometry, stamp);
      copy.matrixAutoUpdate = copy.frustumCulled = false;
      copy.matrix.copy(object.matrixWorld);
      plan.add(copy);
    });
  }
  renderer.setRenderTarget(mask);
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.render(plan, camera);

  const quad = new THREE.PlaneGeometry(2, 2);
  const blur = new THREE.Mesh(quad, new THREE.ShaderMaterial({
    uniforms: { uMask: { value: mask.texture }, uMetre: { value: new THREE.Vector2(1 / box.w, 1 / box.h) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMask; uniform vec2 uMetre;
      void main() {
        float near = 0., wide = 0.;
        for (int i = 0; i < 40; i++) {
          float r = sqrt((float(i) + .5) / 40.), a = float(i) * 2.39996;
          vec2 at = vec2(cos(a), sin(a)) * r * uMetre;
          near += texture2D(uMask, vUv + at * 1.1).r / 40.; wide += texture2D(uMask, vUv + at * 5.).r / 40.;
        }
        gl_FragColor = vec4((1. - .55 * near) * (1. - .55 * wide));
      }`,
    blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  }));
  const list = rows(contacts, 6);
  const spots = new THREE.Mesh(instanced(quad, list.length, { iSpot: list.flatMap(([x, z, a, b]) => [x, z, a, b]), iTurn: list.flatMap(([, , , , yaw, dark]) => [Math.sin(yaw), Math.cos(yaw), dark, 0]) }), new THREE.ShaderMaterial({
    uniforms: { uRect: rect },
    vertexShader: /* glsl */ `
      attribute vec4 iSpot, iTurn; uniform vec4 uRect; varying vec2 vAt; flat varying float vDark;
      void main() {
        vAt = position.xy; vDark = iTurn.z;
        vec2 p = position.xy * iSpot.zw, at = iSpot.xy + vec2(p.x * iTurn.y + p.y * iTurn.x, -p.x * iTurn.x + p.y * iTurn.y);
        gl_Position = vec4((at - uRect.xy) * uRect.zw * 2. - 1., 0., 1.);
      }`,
    fragmentShader: 'varying vec2 vAt; flat varying float vDark; void main() { float r = max(1. - dot(vAt, vAt), 0.); gl_FragColor = vec4(1. - vDark * r * r); }',
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, depthTest: false, depthWrite: false,
  }));
  spots.renderOrder = 1;
  blur.frustumCulled = spots.frustumCulled = false;
  const bake = new THREE.Scene();
  bake.add(blur, spots);
  renderer.setRenderTarget(target);
  renderer.render(bake, camera);
  renderer.setRenderTarget(null);
  mask.dispose();
  night.uShadeMap.value = target.texture;
}
