import * as THREE from 'three';
import type { CourseData } from '../core/course';
import type { RaceState } from '../core/race';
import { Post } from '../effects/post';
import { GroundReflection } from '../effects/reflection';
import { createSpray } from '../effects/spray';
import { loadCity, type CitySurface } from './city';
import { trackDownloads } from './download';
import { bakeLightMap, createDress } from './dress';
import { dressCity } from './facade';
import { lightByNight, MAX_CARS, night, type Patch, REFLECTED } from './night';
import { Probes } from './probes';
import { createSky } from './sky';
import { createWetMaterials } from './wetGround';

export interface StageOptions {
  renderer: THREE.WebGLRenderer;
  /** main이 자세와 시야각을 정한다. 종횡비와 절단면은 stage가 정한다. */
  camera: THREE.PerspectiveCamera;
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

/** 렌더링하는 화소 수의 상한. Apple M5에서 6대가 함께 스크램블을 지날 때 60fps를 지키는 가장 큰 값이다(넥쏘 기준, 3.2M이면 58.7fps). */
const MAX_PIXELS = 2_900_000;

/** 노면에 비치는 도시의 면. 옥상과 지면은 비칠 일이 없다. */
const MIRRORED: CitySurface[] = ['building_wall', 'bridge'];

/**
 * 젖은 금속 도장. 바탕은 넓게 퍼진 금속 반사, 그 위의 클리어코트에는 간판과 창이 또렷하게 비친다.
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
      vec3 base = mix(streetGlow(bounce, .12), streetGlow(bounce, .45), .4);
      // 바탕 반사는 도장 색으로 물든다. 거리의 빛깔이 도장 색을 덮지 않도록 밝기 위주로 받는다.
      float glow = dot(base, vec3(.3, .5, .2));
      // 어두운 곳은 더 어둡게, 간판이 비친 곳은 더 밝게 해서 금속의 굴곡이 드러나게 한다.
      base = mix(vec3(glow), base, .35) * mix(.5, 2.8, smoothstep(.02, .5, glow));
      reflectedLight.indirectSpecular = (base + .025) * material.diffuseColor * nightShade;
      #ifdef USE_CLEARCOAT
        // 색이 섞이지 않은 반사는 클리어코트만 낸다. 간판처럼 밝은 것만 또렷하게 비치고 나머지는 도장 색에 묻힌다.
        vec3 coat = streetGlow(bounce, .03);
        clearcoatSpecularIndirect = coat * (.04 + .96 * pow(1. - saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition))), 5.)) * mix(1., 4., smoothstep(.15, 1.2, dot(coat, vec3(.3, .5, .2)))) * nightShade;
      #endif
    }`,
};

/** 도시를 다 읽고 그릴 준비가 되면 이행된다. */
export async function createStage({ renderer, camera, course, state, onProgress }: StageOptions): Promise<Stage> {
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;
  const scene = new THREE.Scene();
  trackDownloads((ratio) => onProgress(ratio * 0.9));
  const [city, wet] = await Promise.all([loadCity(), createWetMaterials()]);
  const rooms = await dressCity(city);
  const dress = await createDress(course, wet.lettering, city.index.trees, rooms);
  onProgress(0.92);

  // ── 도시 재질 ──
  const ground: THREE.Object3D[] = [];
  city.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const name = object.material.name as CitySurface;
    if (name in wet) object.material = wet[name as keyof typeof wet];
    if (MIRRORED.includes(name)) object.layers.enable(REFLECTED);
    // 막은 길의 벽은 dress의 바리케이드가 대신한다.
    if (name === 'barrier') object.visible = false;
    if (['road', 'carriageway', 'sidewalk', 'ground', 'far_ground'].includes(name)) ground.push(object);
  });

  scene.fog = new THREE.FogExp2('#1a151f', 0.0011);
  scene.background = null;
  scene.add(city.root, dress.root, createSky());
  scene.updateMatrixWorld(true);
  bakeLightMap(renderer, course, ground, dress.lights);

  renderer.setClearColor('#0c0a14', 1);
  const probes = new Probes(renderer, scene, course, (at) => dress.update(at, 0, null, 1, 90));
  scene.environment = probes.texture;
  scene.environmentIntensity = 1;
  onProgress(0.95);

  const reflections = new GroundReflection(course);
  const post = new Post();
  const spray = createSpray();
  scene.add(spray.mesh);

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
        if (material.name === 'paint') lightByNight(material, CAR_PAINT);
        else lightByNight(material, {
          key: 'car', street: 0.3,
          // 비에 젖은 차체라 간판이 또렷하게 비친다.
          light: 'reflectedLight.indirectSpecular *= 2.2;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= 2.6;\n#endif',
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
      night.uCarForward.value[i].set(forward.x, forward.y, forward.z, car.brake > 0.01 ? 3.2 : 1);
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
      probes.update(renderer, player.progress);
      reflections.render(renderer, scene, camera);
      renderer.setRenderTarget(post.scene);
      renderer.clear();
      renderer.render(scene, camera);
      post.render(renderer);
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
