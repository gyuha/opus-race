import * as THREE from 'three';
import { coursePath, type CourseId } from '../core/course';
import { download } from './download';
import { AIR, duskDefine } from './dusk';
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
    defines: duskDefine(),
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
      ${AIR}
      float cell(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float rough(vec2 p) {
        vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
        return mix(mix(cell(i), cell(i + vec2(1., 0.)), f.x), mix(cell(i + vec2(0., 1.)), cell(i + 1.), f.x), f.y);
      }
      void main() {
        // 도심(원점)을 향한 비탈이 조금 더 밝다.
        float toCity = max(dot(normalize(vNormalAt), normalize(vec3(-vAt.x, 260., -vAt.z))), 0.);
        vec3 forest = vec3(.004, .012, .015) * (.35 + 1.3 * toCity);
        // 봉우리의 가파른 곳에 드러난 화강암과, 나무숲의 얼룩
        float grain = rough(vec2(vAt.x + vAt.z, vAt.y * 1.6) / 34.) * .6 + rough(vec2(vAt.x - vAt.z, vAt.y * 2.) / 13.) * .4;
        // 북악산은 둥근 봉우리 둘레의 숲 사이에 작게, 인왕산(서쪽)은 능선에서 허리까지 큰 덩어리로 화강암이 드러난다
        float west = smoothstep(-700., -1000., vAt.x) * smoothstep(-2600., -2300., vAt.x), slab = rough(vec2(vAt.x + vAt.z, vAt.y * .8) / 95.);
        float bare = smoothstep(mix(150., 70., west), mix(270., 170., west), vAt.y) * smoothstep(.97, .80, normalize(vNormalAt).y) * smoothstep(mix(.55, .38, west), mix(.66, .54, west), mix(grain, slab, .65 * west));
        float crack = smoothstep(.30, .46, rough(vec2(vAt.x * .9 - vAt.z, vAt.y * .35) / 11.));
        forest = mix(forest * mix(.7, 1.3, grain), vec3(.030, .040, .052) * (.45 + toCity) * mix(.55, 1.1, crack), bare);
        // 하늘 아랫단의 빛에 거리만큼 묻힌다. 하늘보다는 늘 어둡다.
        gl_FragColor = vec4(mix(forest, airLight(vAt - cameraPosition) * vec3(.45, .62, .8), 1. - exp(-vFar / 11000.)), 1.);
      }`,
  }));
  mesh.name = 'mountains';
  return mesh;
}
