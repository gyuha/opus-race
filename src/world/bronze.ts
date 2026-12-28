import * as THREE from 'three';
import { lightByNight, loadTexture, REFLECTED } from './night';
import { CITY_GLOW } from './seoulFacade';

/** tools/city/seoul/statue/lamps.json의 투광등 하나. 자리는 세계 좌표, cos는 빛줄기의 가장자리다. */
interface Floodlight {
  at: [number, number, number];
  to: [number, number, number];
  color: [number, number, number];
  cos: number;
}

/** 이보다 멀면 삼각형이 적은 모델로 바꾼다(m). */
const FAR = 70;

/** 색, 노멀, (AO, 거칠기, 금속). */
function loadMaps(name: string): Promise<THREE.Texture[]> {
  return Promise.all(['c', 'n', 'm'].map((kind) => loadTexture(`${name}_${kind}.webp`, { srgb: kind === 'c', folder: 'data/gwanghwamun' })));
}

function createBronze([map, normalMap, surface]: THREE.Texture[], lamps: Floodlight[], color = 0xffffff): THREE.MeshStandardMaterial {
  const at = lamps.map((lamp) => new THREE.Vector3(...lamp.at));
  return lightByNight(new THREE.MeshStandardMaterial({ color, map, normalMap, aoMap: surface, roughnessMap: surface, metalnessMap: surface, roughness: 0.78, metalness: 1 }), {
    key: 'bronze',
    street: 0.4,
    uniforms: {
      uLampAt: { value: at },
      uLampAim: { value: lamps.map((lamp, i) => new THREE.Vector3(...lamp.to).sub(at[i]).normalize()) },
      uLampColor: { value: lamps.map((lamp) => new THREE.Vector4(...lamp.color, lamp.cos)) },
    },
    vertexHead: 'attribute vec4 _seen;\nvarying vec4 vSeen;',
    vertexMain: 'vSeen = _seen;',
    fragmentHead: `varying vec4 vSeen;\nuniform vec3 uLampAt[4];\nuniform vec3 uLampAim[4];\nuniform vec4 uLampColor[4];\n${CITY_GLOW}`,
    // 투광등마다 하이라이트를 따로 계산해야 금속으로 보인다. 그늘은 정점에 구워 두었다.
    light: /* glsl */ `
      reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal) * .4;
      float cavity = mix(1., texture2D(aoMap, vAoMapUv).r, .5);
      for (int i = 0; i < 4; i++) {
        vec3 toLamp = uLampAt[i] - vNightPosition;
        float far = dot(toLamp, toLamp);
        toLamp *= inversesqrt(far);
        float beam = smoothstep(uLampColor[i].w, mix(uLampColor[i].w, 1., .6), -dot(toLamp, uLampAim[i]));
        vec3 light = uLampColor[i].rgb * (beam * vSeen[i] * saturate(dot(nightNormal, toLamp)) / far);
        vec3 lampView = normalize((viewMatrix * vec4(toLamp, 0.)).xyz);
        reflectedLight.directDiffuse += light * cavity * BRDF_Lambert(material.diffuseColor);
        reflectedLight.directSpecular += light * cavity * BRDF_GGX(lampView, geometryViewDir, normal, material);
      }`,
  });
}

/** landmarks.glb에서 동상, 부조판, 해태(node.extras.lamps가 있는 것)에 구운 텍스처와 투광등을 입힌다. 해태는 돌이라 금속 값이 0이다. */
export async function dressStatues(scene: THREE.Object3D): Promise<void> {
  const [admiral, king, relief, stone] = await Promise.all(['admiral', 'king', 'plates', 'haetae'].map(loadMaps));
  for (const name of ['haetae_west', 'haetae_east']) {
    const mesh = scene.getObjectByName(name) as THREE.Mesh;
    mesh.material = createBronze(stone, mesh.userData.lamps);
    mesh.layers.enable(REFLECTED);
  }
  for (const [name, maps] of Object.entries({ admiral, king })) {
    const tone = name === 'admiral' ? 0xb4c8d8 : 0xffeec8; // 이순신상은 짙은 청동, 세종대왕상은 밝은 황금빛 갈색 청동이다
    const [near, far, plates] = ['near', 'far', 'plates'].map((part) => scene.getObjectByName(`${name}_${part}`) as THREE.Mesh);
    near.material = far.material = createBronze(maps, near.userData.lamps, tone);
    plates.material = createBronze(relief, plates.userData.lamps, tone);
    for (const mesh of [near, far, plates]) mesh.layers.enable(REFLECTED);
    const statue = new THREE.LOD();
    statue.position.copy(near.position);
    statue.layers.enable(REFLECTED);
    far.position.sub(near.position);
    near.position.set(0, 0, 0);
    scene.add(statue.addLevel(near).addLevel(far, FAR));
  }
}
