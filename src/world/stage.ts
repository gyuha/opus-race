import * as THREE from 'three';
import type { CourseData, CourseId } from '../core/course';
import type { EventSource, GameEvents } from '../core/events';
import { graphics } from '../core/graphics';
import type { RaceState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { LampShadow } from '../effects/lampShadow';
import { createLightCones } from '../effects/lightCones';
import { Post } from '../effects/post';
import { GroundReflection } from '../effects/reflection';
import { createRain } from '../effects/rain';
import { createSkidMarks } from '../effects/skidMarks';
import { createSpray } from '../effects/spray';
import { loadCity, type CitySurface } from './city';
import { trackDownloads } from './download';
import { bakeLightMap, createDress, sidewalkAt } from './dress';
import { airAt, mood } from './dusk';
import { dressCity } from './facade';
import { lightByNight, loadedTextures, MAX_CARS, night, type Patch, REFLECTED, rest } from './night';
import { createMountains } from './mountains';
import { Probes } from './probes';
import { createLandmarks } from './seoul';
import { startLine } from './raceKit';
import { createSky } from './sky';
import { createSkyline } from './skyline';
import { createWetMaterials, walkways } from './wetGround';

export interface StageOptions {
  renderer: THREE.WebGLRenderer;
  /** main이 자세와 시야각을 정한다. 종횡비와 절단면은 stage가 정한다. */
  camera: THREE.PerspectiveCamera;
  courseId: CourseId;
  course: CourseData;
  /** 차량 위치, 시각 등을 읽는 용도. 애니메이션은 재현할 수 있도록 state.time을 쓴다. */
  state: RaceState;
  /** 충돌 불꽃에 쓴다. 화면만 보는 검사 페이지는 주지 않는다. */
  events?: EventSource<GameEvents>;
  /** 0~1. */
  onProgress(ratio: number): void;
}

/** 장면, 조명, 후처리의 전부. main은 차량을 scene에 넣고 매 프레임 render를 부른다. */
export interface Stage {
  scene: THREE.Scene;
  /** dt는 지난 프레임부터 흐른 실제 시간(초). 시각을 고정한 화면(?time=)에서는 0이다. */
  render(dt: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

/** 렌더링하는 화소 수의 상한. Apple M5의 1920×1080에서 네 차종 모두 60fps이고, 수직 동기를 풀면 가장 무거운 ioniq5n이 약 96fps다. */
const MAX_PIXELS = 2_900_000;

/** 노면에 비치는 도시의 면. 옥상과 지면은 비칠 일이 없다. */
const MIRRORED: CitySurface[] = ['building_wall', 'bridge'];

/** 플레이어 둘레의 가로등 [x, y, z, 세기]. 차의 반사가 진짜 등의 자리를 따라 흐른다. */
const lamps = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) };
const LAMPS = /* glsl */ `
  varying vec3 vShell;
  flat varying vec3 vRear;
  uniform vec4 uLamps[8];
  float bead = 0.;
  /** 시선이 튄 쪽(away)에 걸린 등. 굽은 차체에서는 상이 가로로 늘어나므로 길과 직각인 쪽으로 넓고 길을 따라 좁다. */
  vec3 lampBand(vec3 away, float wide, float thin) {
    float sum = 0.;
    for (int i = 0; i < 8; i++) {
      vec3 to = uLamps[i].xyz - vNightPosition;
      float far = length(to);
      vec3 miss = to / far - away;
      float ahead = dot(miss, vRear), rest_ = dot(miss, miss) - ahead * ahead;
      sum += uLamps[i].w * min(110. / (far * far), 1.2) * exp(-ahead * ahead / (thin * thin) - rest_ / (wide * wide));
    }
    return vec3(1., .84, .62) * sum;
  }
`;
/** 물방울: 큰 방울은 드물고 잔 방울은 촘촘하며, 선 면에는 흘러내린 자국이 남는다. 투명한 물이라 위쪽은 조금 어둡고 아래쪽에 빛이 모일 뿐이다. */
const BEADS = /* glsl */ `
  float beads(vec3 p) {
    vec3 side = abs(normalize(cross(dFdx(p), dFdy(p))));
    vec2 at = side.y > .75 ? p.xz * vec2(1., -1.) : side.x > side.z ? p.zy : p.xy;
    float blur = length(fwidth(at)), sum = 0.;
    for (int i = 0; i < 3; i++) {
      // 방울 속의 반짝임이 두 화소보다 작아지면 점 노이즈가 되므로 그 전에 거둔다. 밝고 어두운 쪽이 비겨 평균은 0이다
      float size = i == 0 ? .046 : i == 1 ? .026 : .015, seen = clamp(1.5 - blur / size * 8., 0., 1.);
      if (seen <= 0.) continue;
      vec2 q = at / size + float(i) * 7.7;
      vec3 r = hash32(floor(q) + float(i) * 13.);
      if (fract(r.x * 7. + r.y * 3.) > (i == 0 ? .30 : .62)) continue;
      vec2 off = (fract(q) - .5 - (r.xy - .5) * .45) / (.13 + .15 * r.z), glint = off - vec2(-.25, .4);
      float rim = length(off * vec2(1., .85));
      sum += seen * (smoothstep(1., .75, rim) * (-.30 * off.y - .30 * smoothstep(.55, .95, rim)) + .9 * exp(-dot(glint, glint) * 13.));
    }
    if (side.y < .85) {
      vec2 q = at / vec2(.085, .42);
      vec2 cell = floor(q), f = fract(q);
      vec3 r = hash32(cell + 31.);
      float dx = (f.x - .5 - (r.x - .5) * .6) * .085 + .003 * sin(at.y * 60. + r.y * 6.), low = .1 + .3 * r.y, high = low + .15 + .4 * r.z;
      if (fract(r.x * 11. + r.z) < .55) sum += clamp(1.6 - blur * 200., 0., 1.) * .45 * smoothstep(.005, .001, abs(dx)) * smoothstep(low, low + .04, f.y) * smoothstep(high, low, f.y) * sign(dx + .0008);
    }
    return max(sum * min(uRain * 1.7, 1.), -.85);
  }
`;

/**
 * 젖은 금속성 도장. 하늘의 밝은 지평선과 건물의 윤곽, 간판이 윗면에 또렷하게 비치도록 바탕은 어둡게, 클리어코트는 세게 한다.
 * 환경맵을 그대로 읽으면 평평한 뒤판 전체에 한 점만 비치므로, 거리가 STREET(m) 앞에 있다고 보고 자리마다 다른 방향을 읽는다.
 * 길 양옆 가로등 줄의 빛 띠는 차에 비치는 환경에만 더한다. 지평선 조금 위에 있어 옆면과 보닛의 굽은 곳에 걸리고, 달리면 28m마다 등이 지나간다.
 */
const CAR_PAINT: Patch = {
  key: 'car-paint', street: 0.16, uniforms: { uLamps: lamps },
  vertexHead: 'varying vec3 vBody;\nvarying vec3 vShell;\nflat varying vec3 vRear;',
  vertexMain: 'vBody = mat3(modelMatrix) * transformed; vShell = transformed * length(modelMatrix[0].xyz); vRear = normalize(modelMatrix[2].xyz);',
  fragmentHead: LAMPS + BEADS + /* glsl */ `
    varying vec3 vBody;
    const float STREET = 5.;
    vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness);
    /** 지평선 아래로는 젖은 노면이 되비춘 거리가 보인다. */
    vec3 streetGlow(vec3 d, float roughness) {
      float down = smoothstep(.05, -.08, d.y);
      vec3 v = normalize((viewMatrix * vec4(d.x, abs(d.y) * mix(1., .75, down) + .03 * down, d.z, 0.)).xyz);
      float wide = .13 + .4 * roughness, rise = (abs(d.y) - .2) / wide;
      float lamps = pow(max(.5 + .5 * cos(atan(d.z, d.x + 1e-5) * 6. + (vNightPosition.x + vNightPosition.z) * .2244), 1e-4), mix(5., 1., min(roughness * 2., 1.)));
      vec3 row = vec3(1., .86, .68) * exp(-rise * rise) * (.08 + .2 * lamps) * mix(1., .55, down);
      return row + getIBLRadiance(v, v, mix(roughness, max(roughness, .2), down)) * mix(1., .85 * smoothstep(-1., -.5, d.y), down);
    }`,
  surface: /* glsl */ `
    vec3 film = vec3(noise(vec2(vBody.x + vBody.z, vBody.y * .35) * 11.), noise(vBody.yx * 5. + 9.), noise(vec2(vBody.z - vBody.x, vBody.y * .35) * 11. + 5.)) - .5;
    nightNormal = normalize(nightNormal + film * .035);
    metalnessFactor = .92; nightRoughness = .27;
    float mist = smoothstep(.62, .18, vBody.y) * (.35 + .65 * noise(vec2(vBody.x + vBody.z, vBody.y * 2.) * 6.));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .070, .064), .40 * mist);
    nightRoughness = mix(nightRoughness, .6, mist);
    if (nightNormal.y > -.2) bead = beads(vShell);`,
  light: /* glsl */ `
    {
      vec3 bounce = normalize(vBody * vec3(.6, 1., .6) - vec3(0., 1.9, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * STREET);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      // 이음새의 접힌 모서리는 한 화소보다 좁아, 간판을 그대로 비추면 흰 점으로 깜빡인다. 법선이 급히 꺾이는 곳은 흐리고 어둡게 한다.
      float fold = smoothstep(.08, .5, length(fwidth(vNightNormal)));
      vec3 base = mix(streetGlow(bounce, .2), streetGlow(bounce, .6), .55);
      // 바탕 반사는 도장 색으로 물든다. 거리의 빛깔이 도장 색을 덮지 않도록 밝기 위주로 받는다.
      // 은색과 흰색은 색을 그대로 띠므로 더 줄인다. 누런 가로등 아래에서 탁한 갈색이 된다.
      float pale = smoothstep(.3, .6, min(material.diffuseColor.r, min(material.diffuseColor.g, material.diffuseColor.b)));
      float glow = dot(base, vec3(.3, .5, .2));
      base = mix(vec3(glow), base, mix(.62, .32, pale)) * mix(.95, 1.55, smoothstep(.03, .55, glow));
      // 금속 안료는 마주 보는 면이 밝고 비스듬한 면이 어둡다. 은색이 흰색으로 날아가지 않도록 밝은 무채색은 낮춘다.
      // 아래를 보는 면일수록 하늘이 아니라 어두운 노면이 비친다
      base *= mix(.34, 1., smoothstep(-.45, .55, nightNormal.y + (vBody.y - .75) * .55));
      reflectedLight.indirectSpecular = (base * .84 + .008) * mix(1., 1.95, facing) * mix(1., .72, pale) * material.diffuseColor * nightShade * mix(1., .45, fold);
      reflectedLight.indirectSpecular *= (1. + bead * .85);
      {
        // 머리 위의 등이 지붕에서 뒤판, 범퍼로 넓은 띠가 되어 흘러내린다. 안료 층은 퍼지고 물막은 가늘게 맺는다
        vec3 away = reflect(normalize(vNightPosition - cameraPosition), nightNormal);
        reflectedLight.indirectSpecular += material.diffuseColor * lampBand(away, 1.1, .17) * .8 * nightShade * mix(1., .4, max(fold, mist));
        reflectedLight.indirectSpecular += lampBand(away, .85, .05) * (.12 + .6 * pow(1. - facing, 4.)) * (1. + bead) * nightShade * (1. - fold);
      }
      #ifdef USE_CLEARCOAT
        // 색이 섞이지 않은 반사는 클리어코트만 낸다. 간판처럼 밝은 것만 비치고 나머지는 도장 색에 묻힌다.
        vec3 coat = streetGlow(bounce, mix(.025, .6, max(fold, mist))) * (1. + bead * 1.1);
        clearcoatSpecularIndirect = coat * (.17 + .83 * pow(1. - facing, 4.)) * mix(1.05, 2.7, smoothstep(.15, 1.2, dot(coat, vec3(.3, .5, .2)))) * nightShade * mix(1., .3, fold);
      #endif
    }`,
};

/** 차창. 짙은 유리에 하늘과 길 양옆의 불빛이 굽은 면을 따라 흐른다. */
const CAR_GLASS: Patch = {
  ...CAR_PAINT,
  key: 'car-glass',
  // 뒷유리는 와이퍼가 닦은 부채꼴만 맑고, 그 밖에는 물방울이 남아 뿌옇다
  surface: `nightRoughness = .05;
    vec2 arm = vec2(vShell.x, (vShell.y - uWiper) * 1.5);
    float back = smoothstep(.3, .6, dot(nightNormal, vRear)), turn = abs(atan(arm.x, max(arm.y, 1e-3))), reach_ = length(arm);
    wiped = back * uRain * smoothstep(.10, .13, reach_) * smoothstep(.56, .54, reach_) * smoothstep(1.32, 1.27, turn) * step(0., arm.y);
    bead = beads(vShell) * (1. - wiped);
    // 날이 멈춘 끝에는 밀려난 물이 가는 테로 남는다
    bead += back * uRain * .5 * smoothstep(.012, .0, abs(reach_ - .555)) * step(turn, 1.3) * step(0., arm.y);`,
  fragmentHead: `uniform float uWiper;\nfloat wiped = 0.;\n${CAR_PAINT.fragmentHead}`,
  light: /* glsl */ `
    {
      vec3 bounce = normalize(vBody * vec3(1.5, 1., 1.) - vec3(0., 1.6, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * 3.2);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      vec3 away = reflect(normalize(vNightPosition - cameraPosition), nightNormal);
      float mirror_ = .36 + .64 * pow(1. - facing, 4.), wet = min(uRain * 1.7, 1.) * (1. - wiped);
      reflectedLight.indirectSpecular = (streetGlow(bounce, .035) * mirror_ * (1. + bead * .8) + vec3(.010, .012, .015) * wet + lampBand(away, .85, .055) * mirror_ * 1.1 * (1. + bead)) * nightShade;
    }`,
};

/** 뒷유리 아랫단의 높이(m). 와이퍼의 축이 여기에 있다. */
function rearGlassBase(geometry: THREE.BufferGeometry): number {
  const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
  let base = Infinity;
  for (let i = 0; i < position.count; i++) if (normal.getZ(i) > 0.35 && Math.abs(position.getX(i)) < 0.3 && position.getZ(i) > 0.6) base = Math.min(base, position.getY(i));
  return base;
}

/** 도시를 다 읽고 그릴 준비가 되면 이행된다. */
/** 검은 고무. 젖은 빛은 트레드 홈의 가장자리와 어깨선에만 걸려, 어두운 노면 위에서 둥근 형태가 읽힌다. */
const TIRE: Patch = {
  key: 'car-tire',
  vertexHead: 'varying vec3 vAxle;\nvarying float vAcross;',
  vertexMain: 'vAxle = normalize(modelMatrix[0].xyz); vAcross = dot((modelMatrix * vec4(transformed, 1.)).xyz - modelMatrix[3].xyz, vAxle);',
  fragmentHead: 'varying vec3 vAxle;\nvarying float vAcross;\nfloat tireEdge;',
  surface: /* glsl */ `
    float sideways = abs(dot(nightNormal, normalize(vAxle)));
    float tread = 1. - smoothstep(.35, .6, sideways);
    float groove = abs(fract(vAcross / .052) - .5) * .052, soft = fwidth(vAcross) * .7 + .001;
    tireEdge = tread * smoothstep(.005, .005 + soft, groove) * (1. - smoothstep(.009, .009 + soft, groove)) * .5
      + smoothstep(.3, .5, sideways) * (1. - smoothstep(.55, .8, sideways));
    diffuseColor.rgb *= 1. - .7 * tread * (1. - smoothstep(.005, .005 + soft, groove));
    nightRoughness = .75;`,
  light: /* glsl */ `
    reflectedLight.indirectSpecular *= .35;
    reflectedLight.indirectDiffuse += (material.diffuseColor * .6 + .042 * tireEdge) * (vec3(.62, .58, .62) + streetIrradiance(vNightPosition, nightNormal) * .12);`,
};

export async function createStage({ renderer, camera, courseId, course, state, events, onProgress }: StageOptions): Promise<Stage> {
  renderer.toneMapping = THREE.NoToneMapping; // 톤매핑은 post.ts가 마지막에 한 번 한다
  renderer.info.autoReset = false;
  mood.dusk = courseId === 'gwanghwamun';
  renderer.toneMappingExposure = mood.dusk ? 1.12 : 1.08;
  night.uRain.value = mood.dusk ? 1 : 0.45; // 시부야는 비가 거의 그친 가랑비다
  const scene = new THREE.Scene();
  trackDownloads(courseId, (ratio) => onProgress(ratio * 0.8));
  const [city, wet, skyline, seoul] = await Promise.all([
    loadCity(courseId), createWetMaterials(courseId), createSkyline(courseId), courseId === 'gwanghwamun' ? Promise.all([createMountains(courseId), createLandmarks()]) : null,
  ]);
  const rooms = await dressCity(courseId, city, course);
  const dress = await createDress(courseId, course, wet.lettering, rooms);
  onProgress(0.82);
  await rest(renderer);

  // ── 도시 재질 ──
  const ground: THREE.Object3D[] = [];
  city.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const name = object.material.name as CitySurface;
    if (name === 'sidewalk' && !seoul) object.geometry = walkways(object.geometry, course);
    // 바퀴 자국과 물의 무늬는 코스 거리를 따라 그린다. 한 바퀴의 끝과 처음이 만나는 출발선에서 끊기지 않게 접는다.
    if (name === 'road') {
      const uv = object.geometry.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setY(i, Math.min(uv.getY(i), course.length - uv.getY(i)));
    }
    if (name in wet) object.material = wet[name as keyof typeof wet];
    if (MIRRORED.includes(name)) object.layers.enable(REFLECTED);
    // 막은 길의 벽은 dress의 바리케이드가 대신한다.
    if (name === 'barrier') object.visible = false;
    if (['road', 'carriageway', 'sidewalk', 'ground', 'lawn', 'far_ground'].includes(name)) ground.push(object);
  });

  scene.fog = new THREE.FogExp2('#000', 0.0011); // 켜 두기만 한다. 색과 양은 night.ts가 dusk.ts의 공기로 정한다
  scene.background = null;
  scene.add(city.root, dress.root, createSky(courseId), skyline);
  if (seoul) scene.add(...seoul);
  const start = new THREE.Mesh(startLine(course), wet.finish);
  start.geometry.computeBoundingSphere();
  scene.add(start);

  scene.updateMatrixWorld(true);
  await bakeLightMap(renderer, course, ground, dress.lights, { solid: seoul ? [city.root, seoul[1]] : [city.root], contacts: dress.contacts });

  renderer.setClearColor(seoul ? '#081424' : '#0c0a14', 1);
  for (const [i, texture] of loadedTextures.entries()) {
    renderer.initTexture(texture);
    onProgress(0.82 + (0.06 * (i + 1)) / loadedTextures.length);
    await rest(renderer);
  }
  if (seoul) {
    // 광화문 모형의 정점도 하나씩 GPU에 올린다. 두면 첫 프로브를 그릴 때 한꺼번에 올라가 화면이 멈춘다.
    const target = new THREE.WebGLRenderTarget(1, 1), copy = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial());
    const shapes = new Set<THREE.BufferGeometry>();
    seoul[1].traverse((object) => { if (object instanceof THREE.Mesh) shapes.add(object.geometry); });
    copy.frustumCulled = false;
    for (const shape of shapes) {
      copy.geometry = shape;
      renderer.setRenderTarget(target);
      renderer.render(copy, camera);
      await rest(renderer);
    }
    renderer.setRenderTarget(null);
    target.dispose();
    copy.material.dispose();
  }
  const probes = await Probes.bake(renderer, scene, course, (at, s) => {
    airAt(s, night.uAir.value);
    dress.update(at, 0, null, 1, 90);
  }, (ratio) => onProgress(0.88 + 0.12 * ratio));
  scene.environment = probes.texture;
  scene.environmentIntensity = graphics.ibl ? 1 : 0;

  const reflections = new GroundReflection(course);
  const shadows = new LampShadow();
  const post = new Post();
  await post.prepare(renderer, () => rest(renderer));
  const spray = createSpray(course, state, events);
  if (graphics.particles) scene.add(spray.mesh);
  const skids = createSkidMarks(state, events);
  if (graphics.skidMarks) scene.add(skids.mesh);
  // 시부야의 골목 어귀 몇 곳에서 김이 오른다: [코스 거리, 연석에서의 거리(왼쪽이 음수)]
  const steam = seoul ? [] : [[232, 0.5], [418, -0.6], [596, 2.6], [742, -0.5], [930, 0.6], [1098, -2.4], [1262, 0.5], [1505, -0.5], [2210, 0.6]].map(([s, offset]) => {
    const at = new THREE.Vector3();
    sidewalkAt(course, s, offset, at);
    return at.toArray();
  });
  const rain = createRain(dress.eaves, steam);
  if (graphics.particles) scene.add(rain.mesh);
  if (graphics.volumetricLight) scene.add(createLightCones(dress.lamps));

  /** main이 넣은 차량처럼 나중에 들어온 재질에도 거리의 빛을 입힌다. */
  const seen = new Set<THREE.Object3D>(scene.children);
  const seenMaterials = new Set<THREE.Material>();
  /**
   * 시야를 막아 비치게 그리는 차. 유리, 필러, 램프가 저마다 비치면 무엇인지 읽히지 않으므로, 많이 비칠 때는 모든 부품을 도장 색 한 가지로 그려 바깥 껍질 한 겹만 남긴다.
   */
  const ghosts: { child: THREE.Object3D; parts: { mesh: THREE.Mesh; own: THREE.Material }[]; shell: THREE.MeshStandardMaterial; paint: THREE.MeshStandardMaterial }[] = [];
  const shellOf = (color: THREE.ColorRepresentation) => lightByNight(new THREE.MeshStandardMaterial({ color, roughness: 0.6 }), { key: 'car-shell', street: 0.5,
    // 카메라 코앞의 면은 화면을 넓게 덮으므로 도장 색을 버리고 젖은 노면만큼 어둡게 한다
    surface: 'diffuseColor.rgb = mix(vec3(.02), diffuseColor.rgb, smoothstep(3.5, 9., distance(vNightPosition, cameraPosition)));', light: 'reflectedLight.indirectDiffuse += material.diffuseColor * (.25 + .35 * max(nightNormal.y, 0.));' });
  const shellSample = new THREE.Mesh(new THREE.BoxGeometry(), shellOf('#fff')); // 셰이더를 미리 만들게 한다
  shellSample.visible = false;
  scene.add(shellSample);
  function adopt(): void {
    for (const child of scene.children) {
      if (seen.has(child)) continue;
      seen.add(child);
      if (child instanceof THREE.LOD) shadows.add(child);
      const parts: { mesh: THREE.Mesh; own: THREE.Material }[] = [];
      child.traverse((object) => { if (object instanceof THREE.Mesh) parts.push({ mesh: object, own: object.material }); });
      const paint = parts.find(({ own }) => own.name === 'paint')?.own as THREE.MeshStandardMaterial | undefined;
      if (paint) ghosts.push({ child, parts, paint, shell: shellOf('#fff') });
      child.traverse((object) => {
        object.layers.enable(REFLECTED);
        if (!(object instanceof THREE.Mesh)) return;
        const material = object.material as THREE.Material;
        if (seenMaterials.has(material)) return;
        seenMaterials.add(material);
        if (!(material instanceof THREE.MeshStandardMaterial)) return;
        if (material.name === 'badge') {
          // 알파 컷은 멀리서 얇은 글자의 획을 지워 점만 남긴다.
          material.alphaTest = 0;
          material.transparent = true;
          material.depthWrite = false;
        }
        if (graphics.pbr && material.name === 'paint') lightByNight(material, CAR_PAINT);
        else if (graphics.pbr && material.name === 'glass') lightByNight(material, { ...CAR_GLASS, uniforms: { ...CAR_GLASS.uniforms, uWiper: { value: rearGlassBase(object.geometry) } } });
        else if (graphics.pbr && material.name === 'tire') lightByNight(material, TIRE);
        else lightByNight(material, {
          key: material.name === 'badge' ? 'car-badge' : material.name === 'taillight' ? 'car-taillight' : 'car', street: 0.3,
          // 한 화소보다 얇은 획은 섞이면서 옅어지므로 진하게 한다.
          surface: material.name === 'badge' ? 'diffuseColor.a = min(diffuseColor.a * 2., 1.);' : material.name === 'taillight' ? 'nightGlow = totalEmissiveRadiance * 3.;' : '',
          // 비에 젖은 차체라 간판이 또렷하게 비친다.
          // 범퍼 밑의 검은 부품도 둘레의 매장과 젖은 노면에서 되비친 빛으로 모양이 읽힌다.
          light: `reflectedLight.indirectSpecular *= 2.2;
            {
              vec3 around = streetIrradiance(vNightPosition + nightNormal * 2., nightNormal) * .6 + vec3(.5, .47, .5);
              float turned = 1. - saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
              reflectedLight.indirectDiffuse += (material.diffuseColor * .5 + .012 + .03 * turned * turned) * around * (.55 + .45 * abs(nightNormal.y)) * mix(.5, 1., nightShade);
            }`,
        });
      });
    }
  }

  /** 리타이어했다가 코스로 되돌아온 차. 다시 달릴 때까지 비쳐 보인다. */
  const returned = new Set<number>();
  events?.on('respawn', ({ vehicle }) => {
    if (state.vehicles[vehicle].wreckTime > 0) returned.add(vehicle);
  });
  const tint = new THREE.Color();
  function fadeReturned(): void {
    for (const index of returned) {
      const car = state.vehicles[index];
      if (car.wreckTime === 0) returned.delete(index);
      // 상대의 색은 서로도, 플레이어와도 다르다
      else for (const { child, paint } of ghosts) if (paint.color.equals(tint.set(car.color))) child.userData.coverage = Math.min(child.userData.coverage, 0.65);
    }
  }

  let finishedAt = 0;
  events?.on('phase', ({ phase }) => {
    if (phase === 'finished') finishedAt = state.time;
  });
  /** 얕은 심도의 세기. 메뉴와 결과 화면에서만 0보다 크다. 메뉴 단계에서 추격 카메라로 그리는 캡처(viewAt)는 카메라가 높으므로 가려낸다. */
  function lensBlur(player: { y: number }): number {
    if (!graphics.depthOfField) return 0;
    if (state.phase === 'menu') return camera.position.y - player.y < 1.7 ? 1 : 0;
    return state.phase === 'finished' ? 0.7 * THREE.MathUtils.smoothstep(state.time - finishedAt, 0, 1.5) : 0;
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const forward = new THREE.Vector3();
  const look = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  function followCars(): void {
    for (let i = 0; i < MAX_CARS; i++) {
      const car = state.vehicles[i];
      const position = night.uCarPosition.value[i];
      if (!car) {
        position.y = -1e4;
        continue;
      }
      position.set(car.position.x, car.position.y, car.position.z, 1);
      forward.set(0, 0, -1).applyQuaternion(rotation.copy(car.orientation));
      night.uCarForward.value[i].set(forward.x, forward.y, forward.z, car.brake > 0.01 ? 6 : 1.4);
      const { wheelbase, trackWidth, length, width } = VEHICLE_SPECS[car.model];
      night.uCarBody.value[i].set(wheelbase / 2, trackWidth / 2, length / 2, width / 2);
    }
  }

  return {
    scene,
    render() {
      adopt();
      fadeReturned();
      for (const { child, parts, shell, paint } of ghosts) {
        shell.color.copy(paint.color);
        for (const { mesh, own } of parts) mesh.material = child.userData.coverage < 0.6 ? shell : own;
      }
      renderer.info.reset();
      const player = state.vehicles[state.playerIndex];
      night.uTime.value = state.time;
      airAt(player.progress % course.length, night.uAir.value);
      const { x, z } = player.position, far = (lamp: THREE.Vector3) => Math.hypot(lamp.x - x, lamp.z - z);
      const near = dress.lamps.filter((lamp) => far(lamp) < 70).sort((a, b) => far(a) - far(b));
      lamps.value.forEach((slot, i) => (near[i] ? slot.set(near[i].x, near[i].y, near[i].z, 1 - THREE.MathUtils.smoothstep(far(near[i]), 50, 70)) : slot.set(0, 0, 0, 0)));
      followCars();
      start.visible = camera.position.distanceTo(start.geometry.boundingSphere!.center) < 260; // 더 멀면 한 줄도 안 된다
      dress.update(camera.position, state.time, camera.getWorldDirection(look), camera.aspect, camera.fov);
      // 80km/h부터 220km/h까지 서서히 커지는 속도감
      const rush = calm.matches ? 0 : THREE.MathUtils.smoothstep(Math.hypot(player.velocity.x, player.velocity.z), 22, 61);
      if (graphics.skidMarks) skids.update();
      if (graphics.particles) {
        spray.update(camera, renderer.domElement.height);
        rain.update(camera, player.velocity, renderer.domElement.height, rush);
      }
      probes.update(renderer, player.progress);
      if (graphics.softShadows) shadows.render(renderer, near, player.position);
      if (graphics.planarReflection) reflections.render(renderer, scene, camera);
      renderer.setRenderTarget(post.scene);
      renderer.clear();
      renderer.render(scene, camera);
      post.motion.update(camera, state, ghosts.map(({ child }) => child).filter((child) => child.parent === scene), calm.matches);
      post.render(renderer, camera, lensBlur(player.position), camera.position.distanceTo(player.position as THREE.Vector3));
    },
    resize(width, height) {
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (width * height)));
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      post.setSize(Math.round(width * ratio), Math.round(height * ratio));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    dispose() {
      city.dispose();
      probes.dispose();
      reflections.dispose();
      shadows.dispose();
      post.dispose();
    },
  };
}
