/** 1층 유리 너머의 방 번호. tools/city/seoul/street.py의 furnish가 쓴다. 20보다 작은 번호는 그림(rooms.webp)이다. */
export const INTERIOR_FIRST = 20;

/** 방마다 거리로 새는 빛의 색. 번호는 INTERIOR_FIRST부터다. 돌벽 로비, 카페, 은행, 편의점, 빈 점포, 나무벽 로비, 라운지, 커튼 */
export const INTERIOR_LIGHT = [[0.3, 0.26, 0.2], [0.26, 0.18, 0.1], [0.32, 0.31, 0.29], [0.42, 0.44, 0.45], [0.02, 0.02, 0.022], [0.28, 0.2, 0.12], [0.25, 0.2, 0.14], [0.12, 0.1, 0.08]];

/**
 * 유리 너머를 시선을 따라 그린다. at은 유리의 점(m, 바닥에서 높이), ray는 (벽을 따라, 위, 안쪽) 방향, W와 H는 칸의 폭과 천장 높이다.
 * 방의 껍데기와 상자, 공, 사람의 윤곽 가운데 가장 가까운 것을 남긴다. 로비는 옆으로 이어져 옆벽이 없다.
 */
export const INTERIOR_GLSL = /* glsl */ `
float inT; vec3 inC;
void slab(vec3 o, vec3 r, vec3 lo, vec3 hi, vec3 color) {
  vec3 a = (lo - o) / r, b = (hi - o) / r, n = min(a, b), f = max(a, b);
  float t = max(max(n.x, n.y), n.z);
  if (t > min(min(f.x, f.y), f.z) || t < .01 || t > inT) return;
  float y = o.y + r.y * t;
  inT = t;
  inC = color * (t == n.y ? 1.25 : t == n.x ? .55 : .85) * mix(.7, 1., smoothstep(0., .5, y));
}
void globe(vec3 o, vec3 r, vec3 c, float radius, vec3 color) {
  vec3 d = o - c;
  float b = dot(d, r), k = b * b - dot(d, d) + radius * radius;
  if (k > 0. && -b - sqrt(k) < inT && b < 0.) { inT = -b - sqrt(k); inC = color; }
}
/** 서 있거나(1) 앉은(.7) 사람의 윤곽 */
void figure(vec3 o, vec3 r, vec3 feet, float tall, float pick) {
  float t = (feet.z - o.z) / r.z;
  if (t > inT || t < .01) return;
  vec2 q = o.xy + r.xy * t - feet.xy;
  float h = q.y / tall, x = abs(q.x), lean = .03 * sin(pick * 40.);
  float legs = h < .47 ? step(x, .13 - .05 * h) * step(.018 * (1. - h), x) : 0.;
  float body = h >= .45 && h < .83 ? step(x, mix(.17, .215, smoothstep(.45, .75, h)) * smoothstep(.86, .78, h)) : 0.;
  float head = step(length((q - vec2(lean, tall * .915)) / vec2(.085, .115)), 1.);
  if (legs + body + head < .5) return;
  vec3 coat = pick < .25 ? vec3(.10, .12, .17) : pick < .5 ? vec3(.34, .30, .25) : pick < .7 ? vec3(.30, .10, .09) : pick < .85 ? vec3(.55, .54, .5) : vec3(.09, .15, .13);
  inT = t;
  inC = (head > .5 ? (q.y > tall * .925 ? vec3(.05, .04, .035) : vec3(.5, .34, .25)) : body > .5 ? coat : vec3(.055, .06, .08)) * (.75 + .5 * smoothstep(.2, -.2, q.x));
}
/** 진열된 물건: 가로 폭 w의 칸마다 색과 높이가 다르다. */
vec3 goods(vec2 p, float w, float shelf, float soft) {
  vec2 c = floor(p / vec2(w, shelf)), f = fract(p / vec2(w, shelf));
  vec3 k = hash32(c + 7.);
  vec3 hue = .55 + .45 * cos(6.283 * (floor(k.x * 6.) / 6. + vec3(0., .33, .67)));
  hue = mix(mix(vec3(dot(hue, vec3(.33))), hue, .55), vec3(.8, .78, .74), step(.5, k.y));
  vec3 item = mix(vec3(.10), hue * .62, step(f.y, .45 + .4 * k.z) * step(.08, f.x) * step(.08, f.y));
  return mix(item, vec3(.33, .32, .30), clamp(soft / w * .9 - .3, 0., 1.));
}
/** 안쪽 벽. 0 돌, 1 카페, 2 은행, 3 편의점, 4 빈 점포, 5 나무, 6 라운지 */
vec3 backWall(int kind, vec2 p, float H, float seed, float soft) {
  float wash = .42 + .9 * exp(-(H - p.y) * .55), fine = clamp(1.4 - soft * 9., 0., 1.);
  if (kind == 0 || kind == 5) {
    vec3 stone = seed < .4 ? vec3(.62, .55, .45) : seed < .7 ? vec3(.40, .39, .38) : vec3(.66, .64, .60);
    vec2 q = p / vec2(1.5, .9);
    float joint = step(.008, fract(q.x)) * step(.014, fract(q.y));
    vec3 c = stone * (.86 + .22 * hash12(floor(q) + seed * 9.) + .16 * (noise(p * vec2(1.3, 4.)) - .5)) * mix(1., mix(.6, 1., joint), fine);
    if (kind == 5) { float s = fract(p.x / .16); c = vec3(.50, .29, .15) * (.8 + .4 * hash12(vec2(floor(p.x / .16), 3.))) * mix(.8, mix(.35, 1.05, smoothstep(.0, .3, s)), fine); }
    // 벽을 따라 내려오는 등의 부채꼴
    wash *= .72 + .5 * pow(.5 + .5 * cos(p.x * 2.6), 3.) * smoothstep(0., H, p.y);
    c *= wash;
    // 승강기 홀: 들어간 자리의 문 두 짝과 층 표시등
    float bay = mod(p.x + seed * 9., 9.) - 4.5;
    if (abs(bay) < 2.3 && p.y < 2.75) {
      float lift = abs(abs(bay) - 1.15);
      c = lift < .55 && p.y < 2.2 ? vec3(.36, .35, .33) * (.55 + .5 * smoothstep(0., 2.2, p.y)) * (lift < .012 ? .3 : 1.) : c * .5;
      if (lift < .10 && abs(p.y - 2.42) < .05) c = vec3(1.8, .6, .2);
    }
    // 벽에 건 큰 그림
    vec2 art = vec2(mod(p.x + seed * 9. + 4.5, 9.) - 4.5, p.y - 2.3);
    if (abs(art.x) < 1.1 && abs(art.y) < .75) c = mix(vec3(.50, .44, .36), seed < .5 ? vec3(.10, .15, .22) : vec3(.34, .12, .07), smoothstep(.42, .55, noise(art * 1.6 + seed * 30.))) * wash * step(.04, min(1.1 - abs(art.x), .75 - abs(art.y)));
    return c;
  }
  if (kind == 1) {
    vec2 q = p / vec2(.24, .075); q.x += .5 * mod(floor(q.y), 2.);
    vec3 c = seed < .5 ? vec3(.10, .17, .14) : vec3(.44, .24, .15) * (.8 + .4 * hash12(floor(q))) * mix(1., mix(.6, 1., step(.05, fract(q.x)) * step(.12, fract(q.y))), clamp(1.3 - soft * 25., 0., 1.));
    c *= wash;
    float x = mod(p.x, 4.2);
    if (x > .3 && x < 3.4 && p.y > 2.15 && p.y < 2.85) c = vec3(.03) + vec3(1.1, 1., .85) * step(.62, hash12(floor(p * vec2(14., 13.)))) * step(.35, fract(p.y * 6.5)) * fine * .8;    // 글자처럼 보이는 차림표
    else if (p.y > 1.1 && p.y < 2.05) c = goods(p - vec2(0., 1.1), .12, .47, soft) * vec3(1., .8, .6) * .8 * step(.05, fract((p.y - 1.1) / .47)) + vec3(.25, .15, .07) * step(fract((p.y - 1.1) / .47), .05);
    return c;
  }
  if (kind == 2) {
    vec3 brand = seed < .33 ? vec3(.06, .20, .42) : seed < .66 ? vec3(.08, .32, .26) : vec3(.42, .30, .10);
    vec3 c = vec3(.62, .61, .58) * wash;
    if (p.y > 1.9 && p.y < 2.75) c = brand * 1.3 * wash;
    float x = mod(p.x, 2.4) - 1.2;
    if (abs(x) < .36 && abs(p.y - 2.32) < .17) c = vec3(.02) + vec3(1.6, .35, .12) * step(.45, hash12(floor(vec2(x * 13., p.y * 11.)) + floor(p.x / 2.4))) * fine;                    // 번호 표시기
    return c;
  }
  if (kind == 3) {
    // 냉장 진열장: 밝은 문짝과 음료
    float door = fract(p.x / .8);
    if (p.y > .3 && p.y < 2.15) return goods(p - vec2(0., .3), .085, .37, soft) * 1.35 * vec3(.92, 1., 1.06) * mix(1., .25, step(door, .05)) + .06;
    return p.y > 2.15 && p.y < 2.6 ? vec3(.25, .5, .42) * 1.2 : vec3(.62) * wash;
  }
  if (kind == 8) return (p.y < 1.9 && hash12(vec2(floor(p.x / 1.8), 5. + floor(seed * 90.))) < .5 ? goods(p, .06, .38, soft) * vec3(.7, .66, .6) : vec3(.50, .49, .46)) * wash * .75;
  if (kind == 4) return vec3(.05, .048, .045) * (.6 + .6 * noise(p * 1.4 + seed * 20.));
  // 라운지: 책장과 녹색 식물 벽
  float third = mod(p.x + seed * 11., 7.5);
  if (third < 2.4) return mix(vec3(.01, .02, .008), vec3(.09, .13, .045), noise(p * 9.) * .6 + noise(p * 21.) * .4) * (wash + .3);
  vec2 f = fract(p / vec2(.9, .42));
  if (p.y < 2.95) return f.x < .04 || f.y < .08 ? vec3(.40, .26, .15) * wash : goods(p, .055, .42, soft) * vec3(.75, .62, .5) * wash;
  return vec3(.55, .48, .40) * wash;
}
vec3 interior(float style, vec2 at, float W, float H, vec3 ray, float seed, float soft) {
  int kind = int(style + .5) - ${INTERIOR_FIRST};
  vec3 o = vec3(at, 0.), r = normalize(vec3(ray.xy, max(ray.z, .02)) + 1e-5);
  bool wide = kind == 0 || kind == 5 || kind == 6;
  float D = wide ? 8.5 : kind == 7 ? 1.2 : 6., top = min(H, kind == 0 || kind == 5 ? 9. : kind == 3 || kind == 2 ? 3.4 : 4.);
  vec3 lamp = kind == 2 || kind == 3 || kind == 8 ? vec3(1., .99, .93) : seed < .5 ? vec3(1.08, .82, .55) : vec3(1.05, .90, .70);
  // 천장보다 높은 유리의 뒤는 바닥판과 그 위층의 사무실이다
  if (at.y > top) {
    if (at.y < top + .5) return vec3(.05, .046, .042);
    o.y -= top + .5; top = max(H - top - .5, 2.4); kind = 8; wide = true; D = 7.;
  }
  if (kind == 7) {
    // 커튼: 주름은 유리 바로 뒤에서 접히고 한쪽이 걷혀 안이 보인다
    vec2 p = at + r.xy / max(r.z, .1) * .25;
    float fold = sin(p.x * 21. + 2.2 * sin(p.x * 5.3 + seed * 20.)), gap = smoothstep(.04, .0, abs(p.x / W - .3 - .4 * seed) - .09);
    return .5 * mix(vec3(.34, .29, .22) * (.62 + .3 * fold * clamp(1.3 - soft * 6., 0., 1.)) * mix(.6, 1., p.y / H), vec3(.5, .4, .27), gap);
  }
  // 껍데기: 바닥, 천장, 안쪽 벽, 옆벽
  float down = -o.y / min(r.y, -1e-4), up = (top - o.y) / max(r.y, 1e-4), back = D / r.z, side = wide ? 1e3 : ((r.x > 0. ? W : 0.) - o.x) / r.x;
  inT = min(min(r.y < 0. ? down : 1e3, r.y > 0. ? max(up, 0.) : 1e3), min(back, side));
  vec3 p = o + r * inT;
  float far = soft * (1. + inT * .25);
  if (inT == back) inC = backWall(kind, p.xy, top, seed, far) * lamp * 1.25;
  else if (inT == side) inC = (kind == 1 ? vec3(.34, .24, .16) : kind == 3 ? vec3(.58) : kind == 4 ? vec3(.05) : vec3(.55, .54, .51)) * (.45 + .6 * exp(-(top - p.y) * .6)) * lamp;
  else if (r.y > 0.) {
    // 천장: 로비는 작은 매입등, 가게는 줄등
    vec2 cell = kind == 2 || kind == 3 || kind == 8 ? vec2(1.5, 2.) : vec2(1.8, 1.7), q = (fract(p.xz / cell) - .5) * cell;
    float lit = kind == 2 || kind == 3 || kind == 8 ? step(abs(q.x), .09) * step(abs(q.y), .75) : smoothstep(.12 + far, .07, length(q));
    inC = (kind == 1 ? vec3(.05, .045, .04) : kind == 4 ? vec3(.02) : vec3(.40, .38, .35)) * lamp + (kind == 4 ? 0. : 3.4) * lit * lamp * clamp(1.6 - far * 3., .25, 1.);
  } else {
    // 바닥은 안쪽 벽과 등을 비춘다
    vec3 tile = kind == 1 || kind == 6 ? vec3(.24, .15, .09) * (.8 + .4 * hash12(vec2(floor(p.x / .14), floor(p.z / 1.2 + hash12(vec2(floor(p.x / .14), 1.)) * 3.)))) : kind == 4 ? vec3(.04) : vec3(.36, .35, .33) * (.94 + .1 * hash12(floor(p.xz / .9)));
    vec2 q = fract(p.xz / .9);
    tile *= mix(1., mix(.7, 1., step(.012, q.x) * step(.012, q.y)), clamp(1.3 - far * 10., 0., 1.));
    float rise = p.y + (D - p.z) * -r.y / r.z;
    inC = tile * lamp * .8 + backWall(kind, vec2(p.x + (D - p.z) * r.x / r.z, min(rise, top)), top, seed, far + .1) * (kind == 1 || kind == 6 ? .10 : .26);
  }
  float a = fract(seed * 7.13), b = fract(seed * 13.7), c = fract(seed * 29.3);
  if (kind == 0 || kind == 5) {
    vec3 stone = kind == 0 ? vec3(.30, .28, .25) : vec3(.52, .50, .46);
    float x = W * (.28 + .44 * a);
    for (int i = -1; i < 3; i++) slab(o, r, vec3(float(i) * 6. + b * 3., 0., 4.4), vec3(float(i) * 6. + b * 3. + .8, top, 5.2), stone * 1.3);
    slab(o, r, vec3(x - 1.7, 0., 5.9), vec3(x + 1.7, 1.08, 6.6), stone);
    slab(o, r, vec3(x - 1.75, 1.08, 5.8), vec3(x + 1.75, 1.13, 6.7), lamp * 1.1);
    figure(o, r, vec3(x + .4, 0., 7.), 1.66, c);
    figure(o, r, vec3(W * b, 0., 2.6 + 2. * c), 1.72, fract(c + .37));
    figure(o, r, vec3(W * c, 0., 3.6), 1.63, fract(a + .61));
    slab(o, r, vec3(W * c + 1.3, 0., 1.), vec3(W * c + 1.75, .5, 1.45), vec3(.16, .155, .15));                       // 화분
    globe(o, r, vec3(W * c + 1.52, 1.05, 1.22), .48, mix(vec3(.01, .02, .008), vec3(.09, .13, .045), noise((o + r * 1.5).xy * 14.)));
    for (int i = 0; i < 4; i++) slab(o, r, vec3(W * .5 - 1.5 + float(i) * .95, 0., 3.4), vec3(W * .5 - 1.5 + float(i) * .95 + .22, 1., 4.6), vec3(.20, .21, .22));          // 출입 게이트
  } else if (kind == 1) {
    slab(o, r, vec3(W * .3, 0., 4.2), vec3(W - .2, 1.1, 4.9), vec3(.34, .20, .11));
    slab(o, r, vec3(W * .62, 1.1, 4.3), vec3(W * .62 + .9, 1.55, 4.8), vec3(.9, .8, .6));
    figure(o, r, vec3(W * .5, 0., 5.3), 1.68, a);
    for (int i = 0; i < 3; i++) {
      float x = W * (.2 + .3 * float(i)), z = 1.3 + 1.1 * fract(b + float(i) * .4);
      slab(o, r, vec3(x - .35, .70, z - .3), vec3(x + .35, .74, z + .3), vec3(.42, .27, .15));
      slab(o, r, vec3(x - .03, 0., z - .03), vec3(x + .03, .70, z + .03), vec3(.04));
      slab(o, r, vec3(x + .5, 0., z - .2), vec3(x + .9, .45, z + .2), vec3(.12, .08, .05));
      slab(o, r, vec3(x + .84, .45, z - .2), vec3(x + .9, .85, z + .2), vec3(.12, .08, .05));
      if (fract(c + float(i) * .37) < .7) figure(o, r, vec3(x + .68, -.42, z), 1.66, fract(a + float(i) * .31));
      globe(o, r, vec3(x, 2.25, z), .15, vec3(2.4, 1.75, 1.0));
      slab(o, r, vec3(x - .008, 2.38, z - .008), vec3(x + .008, top, z + .008), vec3(.02));
    }
  } else if (kind == 2) {
    slab(o, r, vec3(.2, 0., 4.), vec3(W - .2, 1.12, 4.6), vec3(.52, .46, .38));
    for (int i = 0; i < 3; i++) {
      float x = W * (.2 + .3 * float(i));
      slab(o, r, vec3(x - .02, 1.12, 3.95), vec3(x + .02, 1.7, 4.6), vec3(.5, .6, .6));
      slab(o, r, vec3(x + .3, 1.12, 4.7), vec3(x + .8, 1.5, 4.75), vec3(.05, .06, .07));
      figure(o, r, vec3(x + .55, -.25, 5.), 1.66, fract(a + float(i) * .27));
      slab(o, r, vec3(x - .5, .40, 1.7), vec3(x + .6, .48, 2.2), vec3(.10, .16, .26));                                // 기다리는 의자
      slab(o, r, vec3(x - .5, .48, 1.7), vec3(x + .6, .85, 1.76), vec3(.10, .16, .26));
    }
    figure(o, r, vec3(W * b, 0., 3.2), 1.7, c);
  } else if (kind == 3) {
    for (int i = 0; i < 3; i++) {
      // 낮은 진열대 셋: 앞면에 물건이 보인다
      float z = 1.2 + 1.3 * float(i), t = inT;
      slab(o, r, vec3(W * .08, 0., z), vec3(W * .70, 1.45, z + .5), vec3(.7));
      if (inT < t) { vec3 q = o + r * inT; inC = q.y > 1.44 ? vec3(.7) : goods(q.xy, .10, .29, far) * (.8 + .3 * q.y); }
    }
    slab(o, r, vec3(W * .78, 0., 2.), vec3(W * .97, 1.05, 3.8), vec3(.55, .53, .48));
    figure(o, r, vec3(W * .9, 0., 4.1), 1.7, a);
    figure(o, r, vec3(W * (.2 + .5 * b), 0., 2.2), 1.68, c);
  } else if (kind == 8) {
    for (int i = 0; i < 4; i++) slab(o, r, vec3(float(i) * 2.3 + a, 0., 2.6), vec3(float(i) * 2.3 + a + 1.7, 1.15, 2.7), vec3(.30, .31, .32));
    figure(o, r, vec3(W * b, 0., 2.2), 1.7, c);
  } else if (kind == 4) {
    slab(o, r, vec3(W * a, 0., 3.), vec3(W * a + 1.1, .8, 3.8), vec3(.07, .06, .045));
    slab(o, r, vec3(W * b, 0., 4.4), vec3(W * b + .06, 2., 4.5), vec3(.08));
  } else {
    for (int i = 0; i < 3; i++) {
      float x = W * (.15 + .32 * float(i)) , z = 2. + 1.6 * fract(b + float(i) * .43);
      vec3 cloth = i == 1 ? vec3(.36, .17, .09) : vec3(.17, .19, .20);
      slab(o, r, vec3(x - .8, .12, z), vec3(x + .8, .44, z + .8), cloth);
      slab(o, r, vec3(x - .8, .44, z + .62), vec3(x + .8, .84, z + .8), cloth);
      slab(o, r, vec3(x - .4, .28, z - .9), vec3(x + .4, .34, z - .4), vec3(.45, .30, .18));
      if (fract(c + float(i) * .41) < .6) figure(o, r, vec3(x + .25, -.36, z + .5), 1.66, fract(a + float(i) * .23));
      globe(o, r, vec3(x, 2.5, z), .24, vec3(1.9, 1.45, .95));
    }
    figure(o, r, vec3(W * c, 0., 4.8), 1.72, b);
  }
  // 안으로 갈수록 등이 겹쳐 보여 살짝 뿌예진다
  inC = kind == 4 ? inC : mix(inC, vec3(.42, .33, .22), clamp(soft * 1.4 - .2, 0., .5));
  // 거리의 노출에서 방은 그늘까지 읽히고 등만 하얗게 넘친다
  inC *= mix(.45, 1.35, smoothstep(.02, .55, dot(inC, vec3(.33))));
  return inC * (.42 + .3 * smoothstep(.8, 2.5, max(inC.r, inC.g)));
}
`;
