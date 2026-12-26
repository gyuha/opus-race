import * as THREE from 'three';
import { coursePath, type CourseId } from '../core/course';
import { download } from './download';
import { BEYOND_FAR } from './skyline';

/** 높이 격자. 0은 산이 아닌 곳이다. tools/city/seoul/mass.py가 만든다. */
interface Grid { x: number; z: number; dx: number; dz: number; columns: number; heights: number[] }

/** 도심을 둘러싼 산. 숲은 어둡고, 기슭과 능선 둘레의 공기가 도심의 빛에 조금 물든다. */
export async function createMountains(id: CourseId): Promise<THREE.Mesh> {
  const grids = await (await download(coursePath(id, 'mountains.json'))).json() as Grid[];
  const position: number[] = [], index: number[] = [];
  for (const { x, z, dx, dz, columns, heights } of grids) {
    const base = position.length / 3;
    heights.forEach((y, i) => position.push(x + (i % columns) * dx, y, z + Math.floor(i / columns) * dz));
    for (let i = 0; i < heights.length - columns; i++) {
      if (i % columns === columns - 1) continue;
      const [a, b, c, d] = [i, i + 1, i + columns, i + columns + 1];
      if (heights[a] && heights[b] && heights[c] && heights[d]) index.push(base + a, base + c, base + b, base + b, base + c, base + d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormalAt, vAt;
      varying float vFar;
      void main() {
        vNormalAt = normal; vAt = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vFar = gl_Position.w;${BEYOND_FAR}
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vNormalAt, vAt;
      varying float vFar;
      void main() {
        // 도심(원점)을 향한 비탈이 조금 더 밝다.
        float toCity = max(dot(normalize(vNormalAt), normalize(vec3(-vAt.x, 260., -vAt.z))), 0.);
        vec3 forest = vec3(.002, .008, .018) * (.35 + 1.3 * toCity);
        // 하늘 아랫단의 빛에 거리만큼 묻힌다. 하늘보다는 늘 어둡다.
        gl_FragColor = vec4(mix(forest, vec3(.003, .030, .082), 1. - exp(-vFar / 7000.)), 1.);
      }`,
  }));
  mesh.name = 'mountains';
  return mesh;
}
