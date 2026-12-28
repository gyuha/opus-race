import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { coursePath } from '../core/course';
import { dressStatues } from './bronze';
import { download } from './download';
import { FINISH_GLSL, finishUniforms } from './finish';
import { BAND, lightByNight, REFLECTED } from './night';
import { CITY_GLOW } from './seoulFacade';

/** 청계천의 토막(약 150m) 가운데에서 이보다 멀면 그리지 않는다(m). */
const RIVER_FAR = 330;
/** 1층의 부재와 보도의 시설물 덩어리는 가장자리에서 이보다 멀면 그리지 않는다(m). */
const FRONT_FAR = 300;

/**
 * 광화문과 둘레의 모형(landmarks.glb). 정점 색 a×255/16이 무늬 종류, _flood가 구운 투광이다(tools/city/seoul/kit.py).
 * 두 동상의 청동을 빼고 모두 재질 하나로 그린다.
 */
export async function createLandmarks(): Promise<THREE.Group> {
  const file = await download(coursePath('gwanghwamun', 'landmarks.glb'));
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await file.arrayBuffer(), '');
  const material = lightByNight(new THREE.MeshStandardMaterial(), {
    key: 'landmark',
    uniforms: await finishUniforms(),
    vertexHead: 'attribute vec4 color;\nattribute vec3 _flood;\nvarying vec3 vPaint;\nvarying vec3 vFlood;\nvarying vec2 vAt;\nflat varying float vKind;',
    vertexMain: 'vPaint = color.rgb * color.rgb; vKind = floor(color.a * 255. / 16. + .5); vFlood = _flood * _flood * 16.; vAt = uv / 40.;',
    fragmentHead: `varying vec3 vPaint;\nvarying vec3 vFlood;\nvarying vec2 vAt;\nflat varying float vKind;\n${BAND}\n${CITY_GLOW}\n${FINISH_GLSL}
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
      float air = 1.; // 거리의 빛을 받는 비율. 지붕과 처마 밑은 투광으로만 드러난다
      float grain = noise(vNightPosition.xz * 2.3 + vNightPosition.y * 3.1) * .6 + noise(vNightPosition.xy * 9. + vNightPosition.z * 7.) * .4;
      nightRoughness = .8;
      if (vKind > 14.5) { // 단청과 문. v의 백 자리가 무늬를 고른다(landmarks.py의 MORICHO부터)
        float mode = floor(vAt.y / 100. + .05);
        vec2 q = vec2(vAt.x, vAt.y - mode * 100.);
        const vec3 GOLD = vec3(.44, .34, .13), VERMILION = vec3(.37, .055, .018), INK = vec3(.045, .06, .04), JADE = vec3(.10, .20, .11);
        air = .3;
        if (mode < .5) { // 머리초: 기둥에서 멀어지며 띠, 연꽃, 겹친 휘, 그리고 민 초록 바탕. 단위는 창방의 높이다
          float e = fw.x, seen = clamp(1.5 - max(fw.x, fw.y) * 3., 0., 1.), v = abs(q.y - .5), x = q.x;
          float r = length(vec2(x - .95, q.y - .5)), petal = .34 + .05 * cos(9. * atan(q.y - .5, x - .95 + 1e-5));
          vec3 lotus = r < .1 ? GOLD : r < .2 ? VERMILION : r < petal - .05 ? GOLD * vec3(1.05, .75, .7) : r < petal ? INK : JADE;
          float hem = fract((x - 1.5 - .45 * (.5 - v)) / .3);
          vec3 wave = hem < .2 ? GOLD : hem < .55 ? VERMILION : hem < .7 ? INK : JADE;
          float field = x - .45 * (.5 - v), r2 = length(vec2(x - 2.95, q.y - .5));
          vec3 lotus2 = r2 < .12 ? VERMILION : r2 < .26 ? GOLD : r2 < .33 ? INK : VERMILION * .8;
          vec3 art = x < .1 ? GOLD : x < .22 ? VERMILION : x < .3 ? INK : x < .4 ? GOLD : field < 1.35 ? lotus : field < 2.3 ? wave : field < 2.4 ? GOLD : field < 3.1 ? lotus2 : field < 3.3 ? VERMILION : paint;
          vec3 mean_ = field < 3.3 ? vec3(.24, .15, .06) : paint;
          art *= field < 3.3 ? mix(.55, 1.35, noise(q * vec2(17., 13.))) : 1.;
          paint = mix(mean_, art, seen) * mix(1., .35, smoothstep(.42 - fw.y, .42 + fw.y, v)) + GOLD * .5 * smoothstep(.025 + fw.y, .025, abs(v - .4)) * seen;
        } else if (mode < 1.5) { // 포벽: 공포 사이의 어두운 바탕에 금빛 화반
          vec2 p = vec2(fract(q.x) - .5, q.y);
          float r = length(p * vec2(2.1, 1.25) - vec2(0., .42)), seen = clamp(1.5 - fw.x * 4., 0., 1.);
          float leaf = smoothstep(.34 + fw.y, .34, r + .05 * cos(6. * atan(p.y - .42, p.x + 1e-5)));
          paint = mix(paint, mix(GOLD * 1.1, VERMILION, smoothstep(.16 + fw.y, .16, r)), leaf * mix(.6, 1., seen)) * mix(1., .35, smoothstep(.5, 1., q.y));
        } else if (mode < 2.5) { // 홍예의 문: 널마다의 이음, 가로로 줄지은 못, 가운데의 틈
          float seen = clamp(1.5 - fw.x * 9., 0., 1.), row = fract(q.y / .52) * .52 - .26, x = abs(q.x);
          vec2 stud = vec2(fract(x / .27) * .27 - .135, row);
          float nail = smoothstep(.055 + fw.x * .7, .055 - fw.x * .3, length(stud)), rail = band(row, -.1, .1, fw.y);
          paint *= mix(1., band(fract(x / .27 + .5) * .27, .008, .262, fw.x) * .3 + .7, seen) * (1. + .16 * rail) * mix(.9, 1.06, grain);
          paint = mix(paint, vec3(.16, .05, .03), nail * mix(.45, .85, seen));
          paint *= mix(1., .3, band(x, -.05, .035, fw.x)) * mix(.55, 1., smoothstep(0., .5, q.y));
          nightRoughness = .55;
        } else if (mode < 3.5) { // 창판: 붉은 틀 안의 연두색 판
          vec2 p = vec2(fract(q.x), q.y);
          float w = max(fw.x, .02), pane = band(p.x, .07, .93, fw.x) * band(p.y, .1, .9, fw.y), line = pane - band(p.x, .13, .87, fw.x) * band(p.y, .2, .8, fw.y);
          paint = mix(VERMILION, paint, pane) * mix(1., .55, line);
        } else { // 처마 밑: 둥근 서까래의 결. 바깥 끝은 부연, 그 안쪽에 금빛 평고대가 지난다
          float f = abs(fract(q.x) - .5) * 2., seen = clamp(1.6 - fw.x * 1.7, 0., 1.);
          float rib = sqrt(max(1. - f * f / .5, 0.));
          vec3 wood = q.y > 1. && q.y < 1.22 ? GOLD : q.y > 1.22 && q.y < 1.4 ? VERMILION * .5 : paint;
          paint = mix(paint * .62, mix(paint * vec3(.30, .20, .16), wood * (.45 + .62 * rib), smoothstep(0., .3, rib)), seen);
          paint = mix(paint, GOLD * .8, band(q.y, .84, .96, fw.y));
        }
      } else if (vKind > 13.5) { // 화강석: 희고 검은 잔 알갱이
        float speck = noise(vNightPosition.xy * 46. + vNightPosition.z * 53.), near = clamp(1.5 - length(fwidth(vNightPosition)) * 30., 0., 1.);
        paint *= mix(.86, 1.08, grain) * mix(1., mix(.62, 1.3, speck), near);
        nightRoughness = .62;
      } else if (vKind > 12.5) { // 산울타리와 화단의 잎과 꽃. 바탕색이 꽃의 색이다
        vec3 at = vNightPosition * 17.;
        float leaf = noise(at.xy + at.z * .7) * .55 + noise(at.zy * 2.3 + at.x) * .45, near = clamp(1.5 - length(fwidth(vNightPosition)) * 12., 0., 1.);
        vec3 bloom = paint, side = abs(nightNormal);
        paint = mix(vec3(.012, .022, .008), vec3(.09, .15, .045), smoothstep(.25, .8, leaf));
        if (bloom.r > bloom.g) {
          // 꽃송이: 칸마다 하나씩 자리와 크기가 다른 다섯 잎. 크기가 다른 두 겹을 겹친다
          vec2 bed = side.y > .5 ? vNightPosition.xz : side.x > side.z ? vNightPosition.zy : vNightPosition.xy;
          for (int i = 0; i < 2; i++) {
            float size = i == 0 ? .15 : .095;
            vec2 g = bed / size + float(i) * 7.3, id = floor(g);
            vec3 h = hash32(id + float(i) * 31.);
            vec2 d = fract(g) - .5 - (h.xy - .5) * .36;
            float w = fwidth(g.x) + fwidth(g.y), r = length(d), petal = mix(.20, .31, h.z) * (.80 + .20 * cos(5. * atan(d.y, d.x + 1e-5) + h.x * 6.));
            float seen = clamp(1.6 - w * 1.3, 0., 1.), there = step(h.y * .6 + h.z * .4, .56);
            float flower = mix(.13, there * smoothstep(petal + w * .5 + .02, petal - w * .5, r), seen);
            paint = mix(paint, mix(bloom * mix(.7, 1.35, h.x), vec3(.75, .5, .08), seen * smoothstep(.085, .05, r)), flower);
          }
        }
        nightNormal = normalize(nightNormal + (hash32(floor(vNightPosition.xz * 24. + vNightPosition.y * 31.)) - .5) * 1.1 * near);
        nightRoughness = .65;
      } else if (vKind < .5) {
        paint *= mix(.85, 1.08, grain);
        if (nightNormal.y > .95 && vPaint.b > vPaint.r * 1.9 && vPaint.b < .05) { // 물: 어두운 푸른 수평면
          vec2 at = vNightPosition.xz;
          nightNormal = normalize(vec3(noise(at * 2.6) - .5, 14., noise(at * 2.6 + 31.) - .5));
          nightRoughness = .07;
        }
      } else if (vKind < 1.5) { // 큰 돌을 쌓은 석축
        vec2 s = masonry(vAt, vec2(1.2, .55), .008, fw);
        paint *= mix(.6, 1., s.x) * mix(.9, 1.06, s.y) * mix(.9, 1.06, grain);
        paint = mix(paint, paint * vec3(1.03, .98, .95), hash12(vec2(s.y * 91., 3.)));
        air = .35;
      } else if (vKind < 2.5) { // 기와: 수키와의 줄과 겹친 마디
        float p = .34, f = fract(vAt.x / p), seen = clamp(1.5 - fw.x / p * 2., 0., 1.);
        float round_ = smoothstep(.12, .3, f) * smoothstep(.88, .7, f);
        float lap = mix(1., mix(.7, 1.05, smoothstep(0., .25, fract(vAt.y / .3))), clamp(1.4 - fw.y / .3 * 2., 0., 1.));
        paint *= mix(.8, mix(.35, 1.3, round_) * lap, seen) * mix(.75, 1.15, grain);
        nightNormal = normalize(nightNormal + normalize(vec3(nightNormal.z, 0., -nightNormal.x) + 1e-4) * (.5 - f) * .8 * round_ * seen);
        nightRoughness = .42;
        air = .18;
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
        air = .55;
        paint = mix(vec3(.045), paint, s.x) * mix(.8, 1.15, s.y);
        // 2.5m마다 박힌 흰 문양판. 네 장에 한 장은 살창, 나머지는 둥근 꽃이다
        float id = floor(vAt.x / 2.5 + .5);
        vec2 q = vec2(vAt.x - id * 2.5, vAt.y - .7), a = abs(q);
        float plate = band(q.x, -.56, .56, fw.x) * band(q.y, -.52, .52, fw.y), r = length(q);
        float petal = r - .33 - .05 * cos(8. * atan(q.y, q.x + 1e-5));
        float ink = mod(id, 4.) < .5 ? (1. - band(fract(q.x / .2) * .2, .04, .16, fw.x) * band(fract(q.y / .2) * .2, .04, .16, fw.y)) * step(max(a.x, a.y), .42) * .7
          : max(smoothstep(.05 + fw.x, .05, abs(petal)) * .6, smoothstep(.09 + fw.x, .09, r));
        paint = mix(paint, vec3(.42, .43, .47) * mix(1., .3, ink * clamp(1.5 - fw.x * 5., 0., 1.)), plate);
      } else if (vKind < 6.5) {
        nightGlow = paint * 3.6 * mix(1., .4, smoothstep(20., 110., distance(vNightPosition, cameraPosition))); // 멀어 화소보다 가늘어진 줄조명이 점선으로 끊겨 번쩍이지 않게 한다
      } else if (vKind < 7.5) { // 넓은 판석
        vec2 s = masonry(vAt, vec2(1.5, .95), .01, fw);
        paint *= mix(.35, 1., s.x) * mix(.82, 1.12, s.y) * mix(.85, 1.08, grain);
        nightRoughness = .5;
        air = .6;
      } else if (vKind < 8.5) { // 작은 돌과 새김
        vec2 s = masonry(vAt, vec2(.55, .32), .012, fw);
        paint *= mix(.5, 1., s.x) * mix(.82, 1.12, s.y) * mix(.8, 1.1, grain);
      } else if (vKind < 9.5) { // 단청: 초록 바탕에 되풀이되는 주홍과 금빛 머리초
        float f = fract(vAt.x / .9), e = fw.x / .9, seen = clamp(1.4 - e * 3., 0., 1.);
        vec3 band_ = f < .06 ? vec3(.42, .33, .14) : f < .2 ? vec3(.34, .07, .03) : f < .32 ? vec3(.07, .15, .1) : f < .37 ? vec3(.42, .33, .14) : paint;
        if (vAt.y > 40.) band_ = mix(vec3(.03, .035, .045), vec3(.12, .13, .15), smoothstep(.32, .22, abs(fract(vAt.x / .34) - .5))); // 막새
        paint = mix(paint * .9 + .015, band_, seen);
      } else if (vKind > 11.5 && vAt.x > 200.) { // 신청사의 유리. x가 200을 넘으면 물결 지붕, 400을 넘으면 불룩 나온 덩어리다
        // 유리 너머로 층마다의 천장과 안쪽 벽, 유리를 받치는 세모 트러스가 시선을 따라 보인다. 아래쪽은 여러 층을 튼 홀이다
        vec3 eye_ = normalize(vNightPosition - cameraPosition), away = reflect(eye_, normalize(nightNormal + (hash32(floor(vAt / vec2(1.33, 2.))) - .5) * (vAt.x > 400. ? .006 : .035)));
        bool bulb = vAt.x > 400.;
        float soft = max(fw.x, fw.y), tall = vNightPosition.y < 27. ? 27. : 4.3, foot = tall > 9. ? 0. : 27. + floor((vNightPosition.y - 27.) / tall) * tall;
        float rise = eye_.y > 0. ? (foot + tall - vNightPosition.y) / max(eye_.y, .02) : (foot - vNightPosition.y) / min(eye_.y, -.02), back = 9. / max(-eye_.z, .05), t = min(rise, back);
        vec3 hit = vNightPosition + eye_ * t;
        float room = floor(hit.x / 8.), late = hash12(vec2(room, foot + 3.)), on = tall > 9. ? .55 : late < .55 ? .07 : mix(.22, .75, fract(late * 7.));
        vec3 lamp = mix(vec3(1., .80, .56), vec3(.92, .96, 1.), tall > 9. ? .15 : step(.45, fract(late * 13.)));
        vec3 inside;
        if (rise < back) {
          vec2 q = abs(fract(hit.xz / vec2(2.7, 2.4)) - .5);
          float tube = smoothstep(.09 + soft * .2, .05, q.x) * smoothstep(.40, .34, q.y), fine = clamp(1.5 - soft * 2.2, 0., 1.);
          inside = lamp * (eye_.y > 0. ? .15 + mix(.10, .85 * tube * step(.3, hash12(floor(hit.xz / vec2(2.7, 2.4)))), fine) : .08);
        } else {
          // 안쪽 벽: 흰 난간 띠와 창, 군데군데 심은 벽면 녹화
          float level = fract(hit.y / 4.3), green = smoothstep(.48, .62, noise(hit.xy * vec2(.16, .10) + 7.)) * step(tall, 28.) * step(9., tall);
          inside = lamp * mix(.10, .38, band(level, .0, .26, fwidth(hit.y / 4.3) + .01)) * mix(.8, 1.15, hash12(vec2(floor(hit.x / 2.2), floor(hit.y / 4.3))));
          inside = mix(inside, lamp * vec3(.05, .09, .03) * (.5 + noise(hit.xy * 3.)) * 1.8, green);
        }
        inside *= on * mix(1., .55, smoothstep(6., 27., vNightPosition.y) * step(9., tall));
        if (bulb) inside = lamp * (.035 + .13 * smoothstep(13., 1., vNightPosition.y));
        // 트러스: 유리에서 1.6m 안쪽의 관이 세모를 이룬다
        vec2 g = vAt + vec2(eye_.x, eye_.y) / max(-eye_.z, .25) * 1.2, c = g / vec2(4., 4.);
        float web = min(min(abs(fract(c.y) - .5), abs(fract(c.x + c.y * .5) - .5)), abs(fract(c.x - c.y * .5) - .5)) * 4., pipe = smoothstep(.11 + soft, .11 - soft, web) * clamp(1.4 - soft * 1.2, 0., 1.);
        inside = mix(inside, inside * .25 + lamp * .035, bulb ? 0. : pipe * .85);
        // 멀리언: 폭 1.33m, 높이 2m의 판. 멀어지면 옅어진다
        vec2 f = fract(vAt / vec2(1.33, 2.)) * vec2(1.33, 2.), seen = clamp(1.4 - fw / vec2(1.33, 2.) * 1.8, 0., 1.);
        float line = mix(.95, band(f.x, .035, 1.295, fw.x), seen.x) * mix(.95, band(f.y, .035, 1.965, fw.y), seen.y);
        if (bulb) { // 세모꼴 이음쇠. 면의 가로와 세로, 빗금을 따라 휜다
          vec2 q = (vAt - vec2(500., 0.)) / vec2(60. / 14., 42. / 8.);
          vec3 net = abs(fract(vec3(q, q.x - q.y) + .5) - .5), e = fwidth(vec3(q, q.x - q.y)), rib = clamp((.016 + e * .5 - net) / e, 0., 1.);
          line = 1. - .75 * max(rib.x, max(rib.y, rib.z)) * step(.6, q.y);
        }
        float facing = saturate(-dot(eye_, nightNormal)), roof = smoothstep(.35, .7, nightNormal.y);
        float fresnel = .13 + .87 * pow(1. - facing, 4.);
        vec3 sky = mix(vec3(.030, .032, .038), skyLight(away), smoothstep(-.10, .25, away.y + (noise(away.xz * 9.) - .5) * .12));
        nightGlow = (inside * vec3(.80, 1., .92) * (1. - fresnel) * (1. - roof) * 1.05 + sky * vec3(.72, 1., .94) * fresnel * (bulb ? .55 : 1.) + paint * .05) * line;
        paint = mix(vec3(.20, .23, .23), paint * .10, line);
        nightRoughness = .12;
      } else if (vKind > 11.5) { // 유리 커튼월: 층마다 다른 불빛과 가는 멀리언. y가 300을 넘으면 모두 불 켜진 전망층, 500을 넘으면 불 꺼진 유리다
        vec2 cell = floor(vAt / vec2(3., 4.)), q = fract(vAt / vec2(1.5, 2.)) * vec2(1.5, 2.);
        float line = band(q.x, .05, 1.45, fw.x) * band(q.y, .05, 1.95, fw.y);
        float seen = clamp(1.3 - max(fw.x / 3., fw.y / 4.), 0., 1.);
        float on = mix(.22, step(.66, hash12(vec2(cell.y, floor(cell.x / 6. + hash12(cell.yy) * 3.)))) * mix(.35, 1., hash12(cell)), seen);
        if (vAt.y > 300.) on = vAt.y > 500. ? mix(.03, step(.9, hash12(cell + 7.)) * mix(.12, .42, hash12(cell.yx)), seen) : .8; // 500을 넘으면 불이 거의 꺼진 유리다
        float slab = band(fract(vAt.y / 4.) * 4., .5, 3.95, fw.y);
        vec3 lamp = mix(vec3(1., .82, .6), vec3(.86, .94, 1.), hash12(cell.yy + 3.));
        nightGlow = lamp * (on * slab * mix(.5, 1.1, noise(vAt * vec2(.9, 1.7))) * .55 + .012) * line * vFlood.r + paint * vec3(.15, .17, .19) * line * mix(vAt.y > 500. ? .62 : .55, vAt.y > 500. ? 1.45 : 1.3, hash12(floor(vAt / vec2(1.5, 2.)))) * vFlood.r * .5;
        vec3 eye_ = normalize(vNightPosition - cameraPosition), away = reflect(eye_, normalize(nightNormal + (hash32(floor(vAt / vec2(1.5, 2.))) - .5) * .05));
        // 아래를 보는 유리에는 어두운 광장이, 위를 보는 유리에는 저녁 하늘이 비친다
        nightGlow += mix(vec3(.02, .022, .028), skyLight(away), smoothstep(-.05, .22, away.y)) * mix(vec3(.6, 1., .95), vec3(1.), .4) * (.14 + .86 * pow(1. - saturate(-dot(eye_, nightNormal)), 5.)) * line; // 꺼진 칸도 하늘을 받아 초록빛 유리로 읽힌다
        paint = mix(vec3(.22, .24, .25), paint * .12, line);
        nightRoughness = .12;
      } else if (vKind > 10.5) { // 돌벽에 세로로 긴 창이 줄지은 관청
        // 아래층은 거친 돌에 낮은 창, 그 위 세 층은 벽기둥 사이의 높은 창 하나로 이어지고 층마다 돌판이 가른다
        bool base = vAt.y < 4.8;
        float storey = 4.1, up = vAt.y - 5.4, row = base ? 0. : 1. + floor(up / storey);
        vec2 q = vec2(fract(vAt.x / 3.2) * 3.2 - 1.6, base ? vAt.y : fract(up / storey) * storey);
        float tall = base ? band(q.y, 1.5, 3.9, fw.y) : step(0., up) * step(up, storey * 3.) * band(q.y, .42, storey, fw.y);
        float hole = band(q.x, -.72, .72, fw.x) * tall;
        float spandrel = band(q.x, -.72, .72, fw.x) * step(0., up) * step(up, storey * 3.) * (1. - tall);
        // 유리는 벽에서 .35m 들어가 있다. 비스듬히 보면 옆벽과 윗벽의 돌이 보인다
        vec3 look = normalize(vNightPosition - cameraPosition), T = normalize(vec3(nightNormal.z, 0., -nightNormal.x) + 1e-5);
        float side = dFdx(vAt.x) * dot(dFdx(vNightPosition), T) + dFdy(vAt.x) * dot(dFdy(vNightPosition), T) < 0. ? -1. : 1., into = max(-dot(look, nightNormal), .12);
        vec2 deep = q + vec2(dot(look, T) * side, look.y) / into * .35;
        float low = base ? 1.5 : .42, high = base ? 3.9 : storey, near = clamp(1.6 - fw.x * 5., 0., 1.);
        float pane = mix(1., band(deep.x, -.70, .70, fw.x) * band(deep.y, low, high - .02, fw.y), near);
        q = mix(q, deep, near);
        // 창살: 가운데 기둥과 가로살 셋, 바깥 틀. 짙은 청동색이다
        float bars = band(abs(q.x), .045, .62, fw.x) * band(mod(q.y - low, (high - low) / 3.), .05, (high - low) / 3. - .02, fw.y);
        float pier = band(abs(q.x), 1.0, 1.6, fw.x) * (base ? 0. : 1.);
        vec3 pick = hash32(vec2(floor(vAt.x / 3.2), row + 5.));
        float on = pick.x < .45 ? mix(.02, .10, pick.y) : mix(.35, 1.25, pick.y);
        vec2 s = masonry(vAt, base ? vec2(1.4, .7) : vec2(1.1, .55), base ? .03 : .01, fw);
        paint *= mix(.72, 1., s.x) * mix(.9, 1.06, s.y) * mix(.88, 1.06, grain) * (1. + .22 * pier - .28 * spandrel);
        // 방: 위쪽 천장등이 밝고 아래로 책장이 어둡다. 몇 칸은 블라인드를 내렸다
        float up_ = (q.y - low) / (high - low), blind = step(1. - .55 * pick.z, up_) * step(.55, pick.z);
        vec3 room = mix(vec3(1., .74, .46), vec3(1., .90, .74), pick.z) * mix(mix(.10, .52, smoothstep(.15, .95, up_)) * mix(.7, 1.2, noise(vAt * vec2(2.3, 1.1) + pick.xy * 9.)), .24, blind);
        // 아래에서 비추는 조명: 층띠 위에 놓은 등이 벽기둥마다 위로 벌어지는 빛을 올린다
        float h = vAt.y - (base ? .2 : 4.9), beam = (1.6 - abs(fract(vAt.x / 3.2) * 3.2 - 1.6)) / (.42 + .10 * h);
        vec3 wash = vec3(1., .74, .46) * step(0., h) * exp(-h / (base ? 2.2 : 5.5)) * (.18 + exp(-beam * beam)) * (base ? .55 : 1.15);
        nightGlow = paint * wash * (1. - hole);
        nightGlow = mix(nightGlow, paint * (.10 + .35 * wash), hole * (1. - pane));                 // 창 둘레의 돌
        nightGlow += room * hole * pane * bars * on;
        paint = mix(paint, mix(vec3(.05, .042, .035), vec3(.02, .024, .03), bars), hole * pane);
        paint *= mix(1., .45, hole * (1. - pane));
        nightGlow += skyLight(reflect(look, nightNormal)) * hole * pane * bars * (.05 + .6 * pow(1. - into, 5.));
        nightRoughness = mix(.8, .15, hole * pane);
      } else { // 불 켜진 유리문
        vec2 q = vAt / vec2(1.4, 2.6);
        float line = band(fract(q.x) * 1.4, .05, 1.35, fw.x) * band(fract(q.y) * 2.6, .04, 2.56, fw.y);
        nightGlow = paint * vFlood.r * .45 * line * mix(.7, 1.15, noise(vAt * .7));
        paint = mix(vec3(.05), vec3(.02), line);
        nightRoughness = .1;
      }
      if ((vKind < 1.5 || vKind > 4.5 && vKind < 5.5 || vKind > 6.5 && vKind < 8.5 || vKind > 13.5 && vKind < 14.5) && nightRoughness > .1 && length(fwidth(vNightPosition)) < .12) {
        // 돌과 칠한 벽: 쪼아 낸 결과 알갱이. 선 면의 위쪽에서 빗물이 흘러내려 군데군데 젖어 있다
        vec3 n = nightNormal, side = abs(n), T = side.y > .7 ? vec3(1., 0., 0.) : normalize(vec3(n.z, 0., -n.x)), up = side.y > .7 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
        vec2 at = vec2(dot(vNightPosition, T), dot(vNightPosition, up)), tilt;
        vec4 skin = wallFinish(0., at, vec2(0.), vec2(1.), vec2(length(fwidth(vNightPosition)) * .7), tilt);
        float run = side.y > .7 ? 0. : wetRun(at, 9., 0.) * .7;
        paint *= skin.rgb * clamp(1. + tilt.x * .7 + tilt.y * 1.3, .4, 1.6) * (1. - .30 * run);
        nightRoughness = mix(nightRoughness, .24, run * .8);
        nightNormal = normalize(n + T * tilt.x + up * tilt.y);
      }
      diffuseColor.rgb = paint;`,
    // 투광은 정점에 구웠다. 거리의 빛은 바닥등이 닿지 않는 곳에도 옅게 남는다.
    light: '// 투광한 광화문과 궁담은 비안개 너머 길 끝에서도 가장 밝다\nfloat beacon = 1. + 2.6 * smoothstep(110., 420., distance(vNightPosition, cameraPosition)) * step(-720., vNightPosition.z) * step(vNightPosition.z, -640.) * step(abs(vNightPosition.x + 16.), 240.);\nreflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * ((vKind > 9.5 && vKind < 12.5 && abs(vKind - 11.) > .5 ? vec3(0.) : vFlood * beacon) + cityGlow(vNightPosition, nightNormal) * air) * nightShade;',
  });
  const river: THREE.Mesh[] = [], fronts: THREE.Mesh[] = [];
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.userData.lamps) return;
    object.material = material;
    if (!object.name.startsWith('stream')) object.layers.enable(REFLECTED);
    else river.push(object);
    if (object.name.startsWith('front_')) fronts.push(object);
  });
  // 길보다 낮은 청계천은 노면에 비치지 않고, 멀어지면 둘레의 건물과 난간에 가려 보이지 않는다.
  for (const mesh of river) {
    const near = new THREE.LOD();
    near.position.copy(mesh.position);
    mesh.position.set(0, 0, 0);
    scene.add(near.addLevel(mesh).addLevel(new THREE.Object3D(), RIVER_FAR));
  }
  scene.updateMatrixWorld();
  for (const mesh of fronts) {
    mesh.geometry.computeBoundingSphere();
    const { center, radius } = mesh.geometry.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld), near = new THREE.LOD();
    near.position.copy(center);
    near.layers.enable(REFLECTED); // 반사 카메라도 거리를 재야 반사가 한 프레임 늦지 않는다
    mesh.position.sub(center);
    scene.add(near.addLevel(mesh).addLevel(new THREE.Object3D(), radius + FRONT_FAR));
  }
  await dressStatues(scene);
  scene.name = 'landmarks';
  return scene;
}
