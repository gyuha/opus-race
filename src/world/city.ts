import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { coursePath, type CourseData, type CourseId } from '../core/course';
import { download } from './download';

/** public/data/city.json. tools/city가 만든다. */
export interface CityIndex {
  version: 1;
  tiles: { file: string; kind: 'detail' | 'far'; center: [number, number]; size: number }[];
  landmarks: Landmark[];
  /** 가로수 밑동의 [x, y, z]. */
  trees: [number, number, number][];
}

export interface Landmark {
  key: string;
  name: string;
  nameKo: string;
  /** PLATEAU 건물의 gml_id. 큰 것부터. */
  gmlIds: string[];
  /** gmlIds와 같은 순서의 타일 이름과, 그 타일 메시의 `_feature` 속성 값. */
  tiles: string[];
  features: number[];
  x: number;
  z: number;
  /** 꼭대기의 y(m). */
  top: number;
}

/**
 * 타일 메시의 이름이자 재질 이름. 모든 타일이 이름별로 재질 하나를 함께 쓴다.
 *
 * uv는 미터 단위다.
 * - road: (중심선에서 오른쪽으로 잰 거리, 코스 거리 s)
 * - building_wall, far_wall: (벽면을 따라 잰 거리, 건물 바닥에서의 높이)
 * - barrier: (s, 바닥에서의 높이), bridge와 furniture: (x + z, y), 나머지: (x, z)
 *
 * 건물과 교량에는 지물 번호 속성 `_feature`가 있다. public/data/buildings.json의
 * tiles[타일 이름][번호]가 그 건물의 gml_id와 용도, 높이다.
 */
export type CitySurface =
  | 'road' | 'carriageway' | 'sidewalk' | 'curb' | 'ground' | 'lawn' | 'barrier' | 'marking' | 'marking_yellow'
  | 'building_wall' | 'building_roof' | 'bridge' | 'furniture'
  | 'far_wall' | 'far_roof' | 'far_ground';

export interface City {
  root: THREE.Group;
  index: CityIndex;
  materials: Map<CitySurface, THREE.MeshStandardMaterial>;
  dispose(): void;
}

export async function loadCourse(id: CourseId = 'shibuya'): Promise<CourseData> {
  return (await download(coursePath(id, 'course.json'))).json();
}

/** 도시 전체를 읽는다. */
export async function loadCity(id: CourseId = 'shibuya'): Promise<City> {
  const index = (await (await download(coursePath(id, 'city.json'))).json()) as CityIndex;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const root = new THREE.Group();
  root.name = 'city';
  const materials: City['materials'] = new Map();
  await Promise.all(index.tiles.map(async (tile) => {
    const { scene } = await loader.parseAsync(await (await download(coursePath(id, `city/${tile.file}`))).arrayBuffer(), '');
    scene.name = tile.file.replace('.glb', '');
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const own = object.material as THREE.MeshStandardMaterial;
      const name = own.name as CitySurface;
      const shared = materials.get(name);
      if (shared) {
        object.material = shared;
        own.dispose();
      } else {
        if (name.startsWith('marking')) {
          // 노면 바로 위에 있어 멀리서 깊이가 겹친다.
          own.polygonOffset = true;
          own.polygonOffsetFactor = -2;
          own.polygonOffsetUnits = -8;
        }
        materials.set(name, own);
      }
      object.matrixAutoUpdate = false;
      object.updateMatrix();
    });
    root.add(scene);
  }));
  return {
    root,
    index,
    materials,
    dispose() {
      root.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      for (const material of materials.values()) material.dispose();
      root.removeFromParent();
    },
  };
}
