import * as THREE from 'three';
import { coursePath, type CourseId } from '../core/course';
import { download } from './download';
import { AIR, duskDefine, mood } from './dusk';
import { night } from './night';

/** 카메라의 먼 절단면(3km) 너머도 앞뒤 순서를 지키며 그 안에 넣는다. */
export const BEYOND_FAR = /* glsl */ `
        float d = gl_Position.w, near = d < 2400. ? d : 2990. - 590. * exp((2400. - d) / 1500.);
        gl_Position.z = (projectionMatrix[3][2] / max(near, 1.) - projectionMatrix[2][2]) * d;`;

/** 원경 타일 너머의 고층부(신주쿠, 아카사카, 롯폰기, 도라노몬). 안개를 받지 않고 하늘빛에 조금 묻힌다. tools/city/skyline.py가 만든다. */
export async function createSkyline(id: CourseId): Promise<THREE.Mesh> {
  const buildings = await (await download(coursePath(id, 'skyline.json'))).json() as number[][];
  const position: number[] = [], wall: number[] = [];
  buildings.forEach(([low, high, ...ring], seed) => {
    let along = 0;
    for (let i = 0; i < ring.length; i += 2) {
      const [x0, z0] = [ring[i], ring[i + 1]], [x1, z1] = [ring[(i + 2) % ring.length], ring[(i + 3) % ring.length]];
      const width = Math.hypot(x1 - x0, z1 - z0);
      for (const [t, y] of [[0, low], [1, low], [1, high], [0, low], [1, high], [0, high]]) {
        position.push(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t);
        wall.push(along + width * t, y - low, high - low, seed);
      }
      along += width;
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('aWall', new THREE.Float32BufferAttribute(wall, 4));
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uAir: night.uAir },
    defines: duskDefine(),
    vertexShader: /* glsl */ `
      attribute vec4 aWall;
      varying vec2 vAt;
      varying vec3 vRay;
      flat varying vec2 vTower;
      void main() {
        vRay = position - cameraPosition; vAt = aWall.xy; vTower = aWall.zw;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
${BEYOND_FAR}
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vRay;
      flat varying vec2 vTower;
      ${AIR}
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        // 멀어서 창 하나는 화소보다 작다. 몇 층, 몇 칸씩 묶은 불빛으로 그린다.
        vec2 cell = vAt / vec2(7., 8.), id = floor(cell), f = fract(cell);
        vec2 fw = fwidth(cell);
        float lit = step(hash(id + vTower.y * 31.), .42) * (.35 + .65 * hash(id.yx + vTower.y * 17.));
        float shape = smoothstep(.0, .25, f.x) * smoothstep(1., .75, f.x) * smoothstep(.15, .35, f.y) * smoothstep(1., .8, f.y);
        float glow = mix(lit * shape, .16, clamp(max(fw.x, fw.y) * 1.3 - .35, 0., 1.));
        vec3 lamp = mix(vec3(1., .74, .45), vec3(.7, .84, 1.), step(.5, hash(vec2(vTower.y, 3.))));
        float haze = airFade(length(vRay));
        vec3 color = mix(${mood.dusk ? 'vec3(.02, .027, .04)' : 'vec3(.012, .012, .018)'}, airFar(vRay), haze) + lamp * glow * ${mood.dusk ? '.34' : '.55'} * (1. - .7 * haze);
        // 꼭대기 모서리의 붉은 항공 장애등
        float top = vTower.x - vAt.y;
        color += vec3(1.6, .08, .03) * step(top, 7.) * step(mod(vAt.x, 45.), 7.);
        gl_FragColor = vec4(color, 1.);
      }`,
  });
  const skyline = new THREE.Mesh(geometry, material);
  skyline.name = 'skyline';
  return skyline;
}
