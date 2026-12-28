import * as THREE from 'three';
import { coursePath, type CourseId } from '../core/course';
import { graphics } from '../core/graphics';
import { download } from './download';
import { AIR, duskDefine } from './dusk';
import { BEYOND_FAR } from './skyline';

/** 높이 격자. 0은 산이 아닌 곳이다. tools/city/seoul/mass.py가 만든다. */
interface Grid { x: number; z: number; dx: number; dz: number; columns: number; heights: number[] }

const cell = (x: number, z: number) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
function noise(x: number, z: number): number {
  const i = Math.floor(x), k = Math.floor(z), u = THREE.MathUtils.smoothstep(x - i, 0, 1), v = THREE.MathUtils.smoothstep(z - k, 0, 1), { lerp } = THREE.MathUtils;
  return lerp(lerp(cell(i, k), cell(i + 1, k), u), lerp(cell(i, k + 1), cell(i + 1, k + 1), u), v);
}
/** 네 겹의 노이즈를 더한 기복. 대략 −0.5~0.5다. */
function fbm(x: number, z: number): number {
  let sum = 0;
  for (let i = 0, size = 1; i < 4; i++, size *= 0.5) sum += (noise(x / size + i * 17, z / size + i * 31) - 0.5) * size * 0.6;
  return sum;
}

/** 도심을 둘러싼 산. 숲은 어둡고, 기슭과 능선 둘레의 공기가 도심의 빛에 조금 물든다. */
export async function createMountains(id: CourseId): Promise<THREE.Mesh> {
  const grids = await (await download(coursePath(id, 'mountains.json'))).json() as Grid[];
  const position: number[] = [], index: number[] = [];
  for (const { x, z, dx, dz, columns, heights } of grids) {
    const base = position.length / 3;
    heights.forEach((y, i) => {
      const px = x + (i % columns) * dx, pz = z + Math.floor(i / columns) * dz;
      // 실측 격자가 뭉갠 골과 바위 턱을 더한다. 봉우리의 자리와 높이는 거의 그대로다. 도심의 땅은 건물과 노면이 실측 높이에 서 있으므로 건드리지 않는다
      position.push(px, graphics.terrainNoise ? y + fbm(px / 190, pz / 190) * Math.min(y * 0.22, 34) : y, pz);
    });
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
