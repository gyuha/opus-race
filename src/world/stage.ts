import * as THREE from 'three';
import type { CourseData, CourseId } from '../core/course';
import type { RaceState } from '../core/race';
import { VEHICLE_SPECS } from '../core/vehicleSpecs';
import { Post } from '../effects/post';
import { GroundReflection } from '../effects/reflection';
import { createRain } from '../effects/rain';
import { createSpray } from '../effects/spray';
import { loadCity, type CitySurface } from './city';
import { trackDownloads } from './download';
import { bakeLightMap, createDress } from './dress';
import { mood } from './dusk';
import { dressCity } from './facade';
import { lightByNight, loadedTextures, MAX_CARS, night, type Patch, REFLECTED, rest } from './night';
import { createMountains } from './mountains';
import { Probes } from './probes';
import { createLandmarks } from './seoul';
import { createSky } from './sky';
import { createSkyline } from './skyline';
import { createWetMaterials } from './wetGround';

export interface StageOptions {
  renderer: THREE.WebGLRenderer;
  /** main이 자세와 시야각을 정한다. 종횡비와 절단면은 stage가 정한다. */
  camera: THREE.PerspectiveCamera;
  courseId: CourseId;
  course: CourseData;
  /** 차량 위치, 시각 등을 읽는 용도. 애니메이션은 재현할 수 있도록 state.time을 쓴다. */
  state: RaceState;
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

/**
 * 젖은 금속성 도장. 색은 넓게 퍼진 바탕 반사가 내고, 그 위의 얇은 클리어코트에만 간판과 창이 옅게 비친다.
 * 환경맵을 그대로 읽으면 평평한 뒤판 전체에 한 점만 비치므로, 거리가 STREET(m) 앞에 있다고 보고 자리마다 다른 방향을 읽는다.
 */
const CAR_PAINT: Patch = {
  key: 'car-paint', street: 0.16,
  vertexHead: 'varying vec3 vBody;',
  vertexMain: 'vBody = mat3(modelMatrix) * transformed;',
  fragmentHead: /* glsl */ `
    varying vec3 vBody;
    const float STREET = 5.;
    vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness);
    /** 지평선 아래로는 젖은 노면이 되비춘 거리가 보인다. */
    vec3 streetGlow(vec3 d, float roughness) {
      float down = smoothstep(.05, -.08, d.y);
      vec3 v = normalize((viewMatrix * vec4(d.x, abs(d.y) * mix(1., .75, down) + .03 * down, d.z, 0.)).xyz);
      return getIBLRadiance(v, v, mix(roughness, max(roughness, .2), down)) * mix(1., .85 * smoothstep(-1., -.5, d.y), down);
    }`,
  // 얇은 물막이 흘러내리며 비친 상을 조금 일그러뜨린다.
  surface: /* glsl */ `
    vec3 film = vec3(noise(vec2(vBody.x + vBody.z, vBody.y * .35) * 11.), noise(vBody.yx * 5. + 9.), noise(vec2(vBody.z - vBody.x, vBody.y * .35) * 11. + 5.)) - .5;
    nightNormal = normalize(nightNormal + film * .035);
    metalnessFactor = .92; nightRoughness = .27;`,
  light: /* glsl */ `
    {
      vec3 bounce = normalize(vBody * vec3(.6, 1., .6) - vec3(0., 1.9, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * STREET);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      // 이음새의 접힌 모서리는 한 화소보다 좁아, 간판을 그대로 비추면 흰 점으로 깜빡인다. 법선이 급히 꺾이는 곳은 흐리고 어둡게 한다.
      float fold = smoothstep(.08, .5, length(fwidth(vNightNormal)));
      vec3 base = mix(streetGlow(bounce, .36), streetGlow(bounce, .7), .5);
      // 바탕 반사는 도장 색으로 물든다. 거리의 빛깔이 도장 색을 덮지 않도록 밝기 위주로 받는다.
      float glow = dot(base, vec3(.3, .5, .2));
      base = mix(vec3(glow), base, .3) * mix(.95, 2., smoothstep(.02, .5, glow));
      // 금속 안료는 마주 보는 면이 밝고 비스듬한 면이 어둡다. 은색이 흰색으로 날아가지 않도록 밝은 무채색은 낮춘다.
      float pale = smoothstep(.3, .6, min(material.diffuseColor.r, min(material.diffuseColor.g, material.diffuseColor.b)));
      reflectedLight.indirectSpecular = (base + .06) * mix(1., 1.95, facing) * mix(1., .72, pale) * material.diffuseColor * nightShade * mix(1., .45, fold);
      #ifdef USE_CLEARCOAT
        // 색이 섞이지 않은 반사는 클리어코트만 낸다. 간판처럼 밝은 것만 비치고 나머지는 도장 색에 묻힌다.
        vec3 coat = streetGlow(bounce, mix(.06, .6, fold));
        clearcoatSpecularIndirect = coat * (.04 + .96 * pow(1. - facing, 5.)) * mix(1., 3., smoothstep(.15, 1.2, dot(coat, vec3(.3, .5, .2)))) * nightShade * mix(1., .3, fold);
      #endif
    }`,
};

/**
 * 광화문의 도장. 저녁 하늘의 밝은 지평선과 건물의 윤곽이 윗면에 또렷하게 비치도록 바탕은 어둡게, 클리어코트는 세게 한다. 길 양옆 가로등 줄과 불 켜진 문의 빛 띠를
 * 차에 비치는 환경에만 더한다. 띠는 지평선 조금 위에 있어 옆면과 보닛의 굽은 곳에 걸리고, 달리면 28m마다 등이 지나간다.
 */
const SEOUL_PAINT: Patch = {
  ...CAR_PAINT,
  key: 'car-paint-seoul',
  vertexHead: 'varying vec3 vBody;\nvarying vec3 vShell;',
  vertexMain: 'vBody = mat3(modelMatrix) * transformed; vShell = transformed * length(modelMatrix[0].xyz);',
  // 바퀴가 튀긴 흙탕물이 마르다 만 아래쪽은 거칠고 탁하다
  surface: `${CAR_PAINT.surface}
    float mist = smoothstep(.62, .18, vBody.y) * (.35 + .65 * noise(vec2(vBody.x + vBody.z, vBody.y * 2.) * 6.));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .070, .064), .40 * mist);
    nightRoughness = mix(nightRoughness, .6, mist);
    // 빗방울이 맺힌 윗면. 방울마다 둘레의 빛을 볼록하게 모은다. 화소보다 작아지면 사라진다
    float close = clamp(1.6 - length(fwidth(vShell)) * 34., 0., 1.) * uRain * smoothstep(.1, .6, nightNormal.y + .25);
    if (close > 0.) {
      vec3 side = abs(normalize(cross(dFdx(vShell), dFdy(vShell))));
      vec2 at = side.y > .6 ? vShell.xz : side.x > side.z ? vShell.zy : vShell.xy;
      for (int i = 0; i < 2; i++) {
        vec2 q = at / (i == 0 ? .031 : .019) + float(i) * 7.7, cell = floor(q);
        vec3 r = hash32(cell + float(i) * 13.);
        vec2 off = fract(q) - .5 - (r.xy - .5) * .5;
        float wide = .14 + .20 * r.z, rim = length(off) / wide;
        if (rim < 1. && r.x + r.y > .75) nightNormal = normalize(nightNormal + vec3(off.x, 0., off.y) / wide * close * .5);
      }
    }`,
  fragmentHead: 'varying vec3 vShell;\n' + CAR_PAINT.fragmentHead!.replace('return getIBLRadiance', `float wide = .13 + .4 * roughness, rise = (abs(d.y) - .2) / wide;
      float lamps = pow(max(.5 + .5 * cos(atan(d.z, d.x + 1e-5) * 6. + (vNightPosition.x + vNightPosition.z) * .2244), 1e-4), mix(5., 1., min(roughness * 2., 1.)));
      vec3 row = vec3(1., .86, .68) * exp(-rise * rise) * (.08 + .2 * lamps) * mix(1., .55, down);
      return row + getIBLRadiance`),
  light: CAR_PAINT.light!
    .replace('mix(streetGlow(bounce, .36), streetGlow(bounce, .7), .5)', 'mix(streetGlow(bounce, .2), streetGlow(bounce, .6), .55)')
    .replace('mix(vec3(glow), base, .3) * mix(.95, 2., smoothstep(.02, .5, glow))', 'mix(vec3(glow), base, .62) * mix(.95, 1.55, smoothstep(.03, .55, glow))')
    .replace('(base + .06)', '(base * 1.3 + .016)')
    .replace('mix(.06, .6, fold)', 'mix(.06, .6, max(fold, mist))')
    .replace('(.04 + .96 * pow(1. - facing, 5.)) * mix(1., 3., smoothstep(.15, 1.2', '(.075 + .925 * pow(1. - facing, 4.)) * mix(1.15, 2.2, smoothstep(.15, 1.2'),
};

/** 광화문의 차창. 짙은 유리에 하늘과 길 양옆의 불빛이 굽은 면을 따라 흐른다. */
const SEOUL_GLASS: Patch = {
  ...SEOUL_PAINT,
  key: 'car-glass-seoul',
  surface: 'nightRoughness = .05;',
  light: /* glsl */ `
    {
      vec3 bounce = normalize(vBody * vec3(1.5, 1., 1.) - vec3(0., 1.6, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * 3.2);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      reflectedLight.indirectSpecular = streetGlow(bounce, .07) * (.13 + .87 * pow(1. - facing, 4.)) * nightShade;
    }`,
};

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
    reflectedLight.indirectDiffuse += (material.diffuseColor * .4 + .027 * tireEdge) * (vec3(.62, .58, .62) + streetIrradiance(vNightPosition, nightNormal) * .12);`,
};

export async function createStage({ renderer, camera, courseId, course, state, onProgress }: StageOptions): Promise<Stage> {
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;
  mood.dusk = courseId === 'gwanghwamun';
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
    if (name in wet) object.material = wet[name as keyof typeof wet];
    if (MIRRORED.includes(name)) object.layers.enable(REFLECTED);
    // 막은 길의 벽은 dress의 바리케이드가 대신한다.
    if (name === 'barrier') object.visible = false;
    if (['road', 'carriageway', 'sidewalk', 'ground', 'lawn', 'far_ground'].includes(name)) ground.push(object);
  });

  scene.fog = new THREE.FogExp2(seoul ? '#7f8ea0' : '#1a151f', 0.0011);
  scene.background = null;
  scene.add(city.root, dress.root, createSky(courseId), skyline);
  if (seoul) scene.add(...seoul);

  scene.updateMatrixWorld(true);
  await bakeLightMap(renderer, course, ground, dress.lights, seoul && { solid: [city.root, seoul[1]], contacts: dress.contacts });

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
  const probes = await Probes.bake(renderer, scene, course, (at) => dress.update(at, 0, null, 1, 90), (ratio) => onProgress(0.88 + 0.12 * ratio));
  scene.environment = probes.texture;
  scene.environmentIntensity = 1;

  const reflections = new GroundReflection(course);
  const post = new Post();
  if (seoul) await post.prepare(renderer, () => rest(renderer));
  const spray = createSpray();
  scene.add(spray.mesh);
  const rain = seoul && createRain(dress.eaves);
  if (rain) scene.add(rain.mesh);

  /** main이 넣은 차량처럼 나중에 들어온 재질에도 거리의 빛을 입힌다. */
  const seen = new Set<THREE.Object3D>(scene.children);
  const seenMaterials = new Set<THREE.Material>();
  function adopt(): void {
    for (const child of scene.children) {
      if (seen.has(child)) continue;
      seen.add(child);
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
        if (material.name === 'paint') lightByNight(material, courseId === 'gwanghwamun' ? SEOUL_PAINT : CAR_PAINT);
        else if (material.name === 'glass' && courseId === 'gwanghwamun') lightByNight(material, SEOUL_GLASS);
        else if (material.name === 'tire') lightByNight(material, TIRE);
        else lightByNight(material, {
          key: material.name === 'badge' ? 'car-badge' : material.name === 'taillight' && seoul ? 'car-taillight' : 'car', street: 0.3,
          // 한 화소보다 얇은 획은 섞이면서 옅어지므로 진하게 한다.
          surface: material.name === 'badge' ? 'diffuseColor.a = min(diffuseColor.a * 2., 1.);' : material.name === 'taillight' && seoul ? 'nightGlow = totalEmissiveRadiance * 3.;' : '',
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
      renderer.info.reset();
      const player = state.vehicles[state.playerIndex];
      night.uTime.value = state.time;
      followCars();
      dress.update(camera.position, state.time, camera.getWorldDirection(look), camera.aspect, camera.fov);
      spray.update(player, state.time, camera);
      if (rain) rain.update(camera, player.velocity, renderer.domElement.height);
      probes.update(renderer, player.progress);
      reflections.render(renderer, scene, camera);
      renderer.setRenderTarget(post.scene);
      renderer.clear();
      renderer.render(scene, camera);
      post.render(renderer, camera);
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
      post.dispose();
    },
  };
}
