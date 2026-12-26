import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { coursePath } from '../core/course';
import { download } from './download';
import { BAND, lightByNight, REFLECTED } from './night';
import { CITY_GLOW } from './seoulFacade';

/**
 * 광화문과 둘레의 모형(landmarks.glb). 정점 색 a×255/16이 무늬 종류, _flood가 구운 투광이다(tools/city/seoul/kit.py).
 * 모두 재질 하나로 그린다.
 */
export async function createLandmarks(): Promise<THREE.Group> {
  const file = await download(coursePath('gwanghwamun', 'landmarks.glb'));
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await file.arrayBuffer(), '');
  const material = lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'landmark',
    vertexHead: 'attribute vec4 color;\nattribute vec3 _flood;\nvarying vec3 vPaint;\nvarying vec3 vFlood;\nvarying vec2 vAt;\nflat varying float vKind;',
    vertexMain: 'vPaint = color.rgb * color.rgb; vKind = floor(color.a * 255. / 16. + .5); vFlood = _flood * _flood * 16.; vAt = uv / 40.;',
    fragmentHead: `varying vec3 vPaint;\nvarying vec3 vFlood;\nvarying vec2 vAt;\nflat varying float vKind;\n${BAND}\n${CITY_GLOW}
      /** 크기 size의 돌을 어긋나게 쌓은 줄눈. x = 줄눈이 아닌 비율, y = 돌마다의 난수. */
      vec2 masonry(vec2 p, vec2 size, float gap, vec2 fw) {
        vec2 q = p / size;
        q.x += .5 * mod(floor(q.y), 2.) + .23 * hash12(vec2(floor(q.y), 7.));
        vec2 f = fract(q) * size, w = fw;
        float open = band(f.x, gap, size.x - gap, w.x) * band(f.y, gap, size.y - gap, w.y);
        float seen = clamp(1.4 - max(w.x / size.x, w.y / size.y) * 1.6, 0., 1.);
        return vec2(mix(1. - 2. * gap / size.y, open, seen), mix(.5, hash12(floor(q)), seen));
      }`,
    surface: /* glsl */ `
      vec2 fw = max(fwidth(vAt), 1e-4);
      vec3 paint = vPaint;
      float grain = noise(vNightPosition.xz * 2.3 + vNightPosition.y * 3.1) * .6 + noise(vNightPosition.xy * 9. + vNightPosition.z * 7.) * .4;
      nightRoughness = .8;
      if (vKind < .5) {
        paint *= mix(.85, 1.08, grain);
      } else if (vKind < 1.5) { // 큰 돌을 쌓은 석축
        vec2 s = masonry(vAt, vec2(1.35, .62), .012, fw);
        paint *= mix(.3, 1., s.x) * mix(.78, 1.14, s.y) * mix(.82, 1.1, grain);
        paint = mix(paint, paint * vec3(1.06, .97, .86), hash12(vec2(s.y * 91., 3.)));
      } else if (vKind < 2.5) { // 기와: 수키와의 줄과 겹친 마디
        float p = .34, f = fract(vAt.x / p), seen = clamp(1.5 - fw.x / p * 2., 0., 1.);
        float round_ = smoothstep(.12, .3, f) * smoothstep(.88, .7, f);
        float lap = mix(1., mix(.7, 1.05, smoothstep(0., .25, fract(vAt.y / .3))), clamp(1.4 - fw.y / .3 * 2., 0., 1.));
        paint *= mix(.8, mix(.35, 1.3, round_) * lap, seen) * mix(.75, 1.15, grain);
        nightNormal = normalize(nightNormal + normalize(vec3(nightNormal.z, 0., -nightNormal.x) + 1e-4) * (.5 - f) * .8 * round_ * seen);
        nightRoughness = .42;
      } else if (vKind < 3.5) { // 널과 살이 있는 나무 문과 벽
        vec2 q = vAt / vec2(.62, 1.35), f = abs(fract(q) - .5), w = fw / vec2(.62, 1.35);
        float seen = clamp(1.5 - max(w.x, w.y) * 2.5, 0., 1.);
        float frame = max(smoothstep(.40 - w.x, .40 + w.x, f.x), smoothstep(.45 - w.y, .45 + w.y, f.y));
        paint *= mix(.85, mix(.66, 1.18, frame) * mix(1., .72, band(fract(vAt.x / .155) * .155, 0., .018, fw.x)), seen);
      } else if (vKind < 4.5) { // 청동: 볼록한 곳은 닳아 밝고 오목한 곳은 어둡다
        paint *= mix(.8, 1.12, grain);
        nightRoughness = .38;
      } else if (vKind < 5.5) { // 여장: 검은 전돌에 흰 줄눈과 꽃담 무늬
        vec2 s = masonry(vAt, vec2(.36, .12), .012, fw);
        paint = mix(vec3(.5, .47, .4), paint, s.x) * mix(.8, 1.15, s.y);
        vec2 q = vec2(fract(vAt.x / 1.7) * 1.7 - .85, fract(vAt.y / 1.15 + .3) * 1.15 - .57);
        float ring = abs(max(abs(q.x) * .8, abs(q.y)) - .27), cross_ = min(abs(q.x + q.y), abs(q.x - q.y));
        float line = max(1. - smoothstep(.035, .035 + fw.x, ring), (1. - smoothstep(.03, .03 + fw.x, cross_)) * step(max(abs(q.x) * .8, abs(q.y)), .27));
        paint = mix(paint, vec3(.62, .57, .48), line * clamp(1.4 - fw.x * 4., 0., 1.));
      } else if (vKind < 6.5) {
        nightGlow = paint * 3.6;
      } else if (vKind < 7.5) { // 넓은 판석
        vec2 s = masonry(vAt, vec2(1.5, .95), .01, fw);
        paint *= mix(.35, 1., s.x) * mix(.82, 1.12, s.y) * mix(.85, 1.08, grain);
        nightRoughness = .5;
      } else if (vKind < 8.5) { // 작은 돌과 새김
        vec2 s = masonry(vAt, vec2(.55, .32), .012, fw);
        paint *= mix(.5, 1., s.x) * mix(.82, 1.12, s.y) * mix(.8, 1.1, grain);
      } else if (vKind < 9.5) { // 단청: 초록 바탕에 되풀이되는 붉고 흰 머리초
        float f = fract(vAt.x / .9), e = fw.x / .9, seen = clamp(1.4 - e * 3., 0., 1.);
        vec3 band_ = f < .12 ? vec3(.7, .62, .45) : f < .24 ? vec3(.5, .09, .04) : f < .32 ? vec3(.06, .14, .33) : f < .4 ? vec3(.7, .62, .45) : paint;
        if (vAt.y > 40.) band_ = mix(vec3(.09, .1, .11), vec3(.34, .35, .36), smoothstep(.32, .22, abs(fract(vAt.x / .34) - .5))); // 막새
        paint = mix(paint * .9 + .015, band_, seen);
      } else if (vKind > 11.5) { // 유리 커튼월: 층마다 다른 불빛과 가는 멀리언. y가 300을 넘으면 모두 불 켜진 전망층이다
        vec2 cell = floor(vAt / vec2(3., 4.)), q = fract(vAt / vec2(1.5, 2.)) * vec2(1.5, 2.);
        float line = band(q.x, .05, 1.45, fw.x) * band(q.y, .05, 1.95, fw.y);
        float seen = clamp(1.3 - max(fw.x / 3., fw.y / 4.), 0., 1.);
        float on = mix(.3, step(.5, hash12(vec2(cell.y, floor(cell.x / 6. + hash12(cell.yy) * 3.)))) * mix(.35, 1., hash12(cell)), seen);
        if (vAt.y > 300.) on = .8;
        float slab = band(fract(vAt.y / 4.) * 4., .5, 3.95, fw.y);
        vec3 lamp = mix(vec3(1., .82, .6), vec3(.86, .94, 1.), hash12(cell.yy + 3.));
        nightGlow = lamp * (on * slab * mix(.5, 1.1, noise(vAt * vec2(.9, 1.7))) * .55 + .012) * line * vFlood.r;
        paint = mix(vec3(.16, .18, .19), paint * .12, line);
        nightRoughness = .12;
      } else if (vKind > 10.5) { // 돌벽에 세로로 긴 창이 줄지은 관청
        float storey = 4.4, row = floor(vAt.y / storey);
        vec2 q = vec2(fract(vAt.x / 3.2) * 3.2 - 1.6, fract(vAt.y / storey) * storey);
        float hole = band(q.x, -.78, .78, fw.x) * band(q.y, 1.1, 3.75, fw.y);
        float trim = band(q.x, -1., 1., fw.x) * band(q.y, .85, 3.98, fw.y);
        float bars = band(abs(q.x), .05, .72, fw.x) * band(abs(q.y - 2.7), .05, 2., fw.y);
        float pier = band(abs(q.x), 1.28, 1.6, fw.x);
        float on = step(.52, hash12(vec2(floor(vAt.x / 3.2), row + 5.)));
        vec2 s = masonry(vAt, vec2(1.1, .55), .01, fw);
        paint *= mix(.72, 1., s.x) * mix(.9, 1.06, s.y) * mix(.88, 1.06, grain) * (1. + .16 * max(trim, pier) - .25 * band(q.y, 0., .16, fw.y));
        nightGlow = vec3(1., .74, .42) * hole * bars * on * mix(.25, .6, noise(vAt * vec2(1.3, .8)));
        paint = mix(paint, vec3(.03, .035, .04), hole * mix(.6, 1., bars));
        nightRoughness = mix(.8, .15, hole);
      } else { // 불 켜진 유리문
        vec2 q = vAt / vec2(1.4, 2.6);
        float line = band(fract(q.x) * 1.4, .05, 1.35, fw.x) * band(fract(q.y) * 2.6, .04, 2.56, fw.y);
        nightGlow = paint * vFlood.r * .45 * line * mix(.7, 1.15, noise(vAt * .7));
        paint = mix(vec3(.05), vec3(.02), line);
        nightRoughness = .1;
      }
      diffuseColor.rgb = paint;`,
    // 투광은 정점에 구웠다. 거리의 빛은 바닥등이 닿지 않는 곳에도 옅게 남는다.
    light: 'reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * ((vKind > 9.5 && abs(vKind - 11.) > .5 ? vec3(0.) : vFlood) + cityGlow(vNightPosition, nightNormal)) * nightShade;',
  });
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.material = material;
    object.layers.enable(REFLECTED);
  });
  scene.name = 'landmarks';
  return scene;
}
