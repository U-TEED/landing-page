import { bake, makeShapes, makeStacks, MEMBERS, penStrokes, PIECES, PLATE_ORDER, STRIDE, TAG, type Rect, type Room, type Shape } from './formations';

/** 막대와 펜이 같은 눈으로 본다 */
const CAMERA = `
uniform float uDist, uFocal, uAspect;
uniform vec2 uShift;
uniform vec3 uMid;
uniform mat3 uRot;
vec4 look(vec3 w) {
  vec3 v = uRot * (w - uMid);
  v.z -= uDist;
  vec4 clip = vec4(v.x * uFocal / uAspect, v.y * uFocal, -v.z * (240.5 / 239.5) - 240. / 239.5, -v.z); // 0.5~240 거리
  clip.xy += uShift * clip.w;
  return clip;
}`;

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aCorner;     // 네모의 어느 귀퉁이인지
layout(location=1) in vec2 aRound;      // 그 귀퉁이를 굴린 방향
layout(location=2) in vec3 aNormal;
layout(location=3) in vec4 a0; layout(location=4) in vec4 a1; layout(location=5) in vec4 a2;
layout(location=6) in vec4 b0; layout(location=7) in vec4 b1; layout(location=8) in vec4 b2;
layout(location=9) in vec2 aTurn;       // 움직이는 차례, 겹칠 때의 높이
uniform float uT, uLift, uFlip, uPush, uCast, uSteady;
uniform vec2 uPace, uOpen, uGap, uPointer;
uniform vec2 uThin;                     // 이름판이 획으로 얇아진 정도(아니면 -1)와 그 전의 너비
uniform vec3 uSun;
uniform vec4 uAxis;
out vec3 vNormal;
out float vWall, vShade, vAlong, vTime;
flat out ivec2 vDye;                    // 떠나는 색과 닿는 색
flat out float vMoves;                  // 자리를 옮기는 조각인지
${CAMERA}
const float PI = 3.14159265;
vec3 turn(vec3 v, vec3 d) {             // x축을 d로 옮기는 가장 짧은 회전
  vec3 c = vec3(0., -d.z, d.y);
  return v + cross(c, v) + cross(c, cross(c, v)) / (1. + max(d.x, -.98));
}
vec3 spin(vec3 v, float a) {            // 막대를 제 축을 따라 굴린다
  float c = cos(a), s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}
float glide(float t) { t = clamp(t, 0., 1.); return t * t * t * (t * (t * 6. - 15.) + 10.); }
float curve(vec4 end, float corner) { return end.z * mod(floor(end.w / (8. * corner)), 2.); }
void main() {
  float raw = clamp(uT * uPace.x - aTurn.x * uPace.y, 0., 1.);
  float t = glide(raw), along = glide((raw - uAxis.x) / (uAxis.y - uAxis.x)), across = glide((raw - uAxis.z) / (uAxis.w - uAxis.z));
  float air = sin(PI * t) * smoothstep(.02, .5, distance(a0.xyz, b0.xyz)); // 떠올라 있는 정도
  vec3 p = vec3(mix(a0.x, b0.x, along), mix(a0.y, b0.y, t) + air * uLift, mix(a0.z, b0.z, across));
  vec3 dir = normalize(mix(a1.xyz, b1.xyz, glide(raw / uSteady)) + vec3(1e-4, 0., 0.));
  float gap = mix(uGap.x, uGap.y, t);
  float len = mix(a0.w, b0.w, along) - gap, r = (uThin.x < 0. ? mix(a1.w, b1.w, across) : mix(mix(mix(a1.w, min(a1.w, uThin.y), along), uThin.y, across), b1.w, uThin.x)) - gap, deep = mix(a2.x * uOpen.x, b2.x * uOpen.y, t);
  float roll = mix(a2.y, b2.y, t) + PI * uFlip * t;
  float corner = exp2(step(0., aCorner.x) + 2. * step(0., aCorner.z));
  float bend = min(mix(curve(a2, corner) * uOpen.x, curve(b2, corner) * uOpen.y, t), min(len, r));

  // 누를 수 있는 이름판에 마우스를 올리면 그 판이 보는 사람 쪽으로 솟는다. 어디를 짚어도 통째로 솟는다
  vec3 toward = vec3(uRot[0].z, uRot[1].z, uRot[2].z);
  vec3 c = uRot * (p - uMid); c.z -= uDist;
  float off = c.y - uPointer.y * -c.z;
  p += toward * exp(-off * off * 9.) * uPush * .22;

  vec3 q = aCorner * vec3(len - bend, deep, r - bend) + vec3(aRound.x, 0., aRound.y) * bend;
  q.y += aTurn.y * .06 * sin(PI * uT);  // 겹쳐 지나가는 조각끼리 앞뒤가 지직거리지 않게 조금씩 어긋나게 둔다
  vec3 w = p + turn(spin(q, roll), dir);
  if (uCast > .5) { w.xz -= uSun.xz / uSun.y * w.y; w.y = 0.; } // 바닥에 지는 그림자. 높이 뜰수록 옅다
  vShade = 1. - .8 * air;
  vNormal = turn(spin(aNormal, roll), dir);
  vWall = 1. - abs(aNormal.y);
  vDye = ivec2(mod(a2.w, 8.) + .5, mod(b2.w, 8.) + .5);
  vAlong = aCorner.x * .5 + .5;
  vMoves = step(.02, distance(a0.xyz, b0.xyz));
  vTime = t;
  gl_Position = look(w);
  gl_Position.z += vWall * 4e-6 * gl_Position.w; // 이어 붙인 조각의 이음매로 옆면이 점처럼 비치지 않게 윗면보다 아주 조금 뒤에 둔다
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in float vWall, vShade, vAlong, vTime;
flat in ivec2 vDye;
flat in float vMoves;
uniform float uT, uEdge, uCast;
uniform vec3 uPaint;                    // 제 색으로 칠하기 시작하는 때, 걸리는 시간, 제 색이 같아도 잉크색을 거치는지
uniform vec2 uLeave;                    // 떠나는 조각이 잉크색이 되는 데 걸리는 시간, 그 전에는 아무도 바뀌지 않는 때
uniform vec3 uInk[10];                  // 앞 다섯은 위쪽 바탕, 뒤 다섯은 아래쪽 바탕에서의 색
uniform vec3 uSun, uShade[2], uFloor[2];
out vec4 color;
void main() {
  int k = gl_FragCoord.y < uEdge ? 1 : 0;   // 페이지의 바탕이 바뀌는 선 아래인지
  if (uCast > .5) { color = vec4(uFloor[k], vShade); return; }
  // 두 색은 섞이지 않는다. 저마다 자리를 떠나면서 왼쪽부터 잉크색이 되고, 제자리에 놓일 때 제 색으로 칠해진다
  bool stays = vDye.x == vDye.y && uPaint.z * vMoves < .5 || uT < uLeave.y || vTime < .015 + uLeave.x * vAlong;
  int dye = stays ? vDye.x : vAlong < (vTime - uPaint.x) / uPaint.y ? vDye.y : 0;
  vec3 ink = uInk[dye + k * 5];
  // 판의 넓은 면은 잉크색 그대로 두고 옆면에만 빛과 그늘을 준다. 검은 판의 옆면은 어두워질 수 없으니 밝게 드러낸다
  float light = smoothstep(-.3, .8, dot(normalize(vNormal), uSun));
  float pale = smoothstep(.12, .3, dot(ink, vec3(.3, .59, .11)));
  vec3 wall = mix(ink + vec3(.13, .14, .17) + .16 * light, ink * mix(uShade[k], vec3(.92), light), pale);
  color = vec4(mix(ink, wall, vWall), 1.);
}`;

// 마지막 로고에서 가로획(이름판 여덟 장)을 뺀 나머지. 길을 따라 그은 데까지만 칠한다
const PEN_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSpot;
layout(location=1) in vec3 aSpan;       // 길에서의 자리, 긋기 시작하는 때, 끝나는 때
uniform float uT;
out float vAhead;
${CAMERA}
void main() {
  vAhead = aSpan.x - mix(-.02, 1.02, smoothstep(aSpan.y, aSpan.z, uT)); // 긋기 전에는 시작점의 점 하나도 남지 않게 양 끝에 여유를 둔다
  gl_Position = look(vec3(aSpot.x, 0., aSpot.y));
}`;

const PEN_FRAGMENT = `#version 300 es
precision highp float;
in float vAhead;
uniform float uEdge;
uniform vec3 uInk[10];
out vec4 color;
void main() {
  if (vAhead >= 0.) discard;
  color = vec4(uInk[gl_FragCoord.y < uEdge ? 5 : 0], 1.);
}`;

type Rgb = [number, number, number];
export type Tone = 'brand' | 'base' | 'invert';
interface Ground { bg: Rgb; /** 바닥에 지는 그림자 */ floor: Rgb; /** 그늘진 면에 곱하는 색 */ shade: Rgb; /** 잉크, 도드라지는 색, 빨강, 노랑, 흐림 */ inks: Rgb[] }

// 바탕은 globals.css의 [data-tone]과 같은 값이어야 글과 막대가 한 장에 놓인 것처럼 보인다
const PAPER: Ground = { bg: [255, 255, 255], floor: [214, 218, 226], shade: [0.42, 0.44, 0.5], inks: [[23, 24, 28], [11, 87, 208], [200, 56, 48], [252, 222, 116], [168, 173, 184]] };
const NIGHT: Ground = { bg: [16, 18, 22], floor: [6, 7, 9], shade: [0.42, 0.46, 0.56], inks: [[240, 242, 246], [47, 116, 255], [240, 84, 74], [255, 205, 70], [120, 126, 138]] };
const BRAND: Ground = { bg: [11, 87, 208], floor: [8, 70, 172], shade: [0.62, 0.74, 0.96], inks: [[255, 255, 255], [16, 18, 22], [255, 255, 255], [255, 210, 74], [170, 198, 246]] };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
/** 셰이더의 glide와 같다 */
const glide = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

/** 막대는 로고의 하이픈처럼 모서리를 굴린 네모를 곧게 잘라 낸 판이다. 크기가 달라져도 모서리가 늘어나지 않게
    귀퉁이와 굴린 방향을 따로 준다. 꼭짓점 하나 = 귀퉁이 3, 굴린 방향 2, 법선 3 */
function barGeometry(cuts: number) {
  const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, z], corner) => Array.from({ length: cuts + 1 }, (_, k) => {
    const angle = ((corner + k / cuts) * Math.PI) / 2;
    return { x, z, dx: Math.cos(angle), dz: Math.sin(angle) };
  }));
  const out: number[] = [];
  const cap = (i: number, y: number) => out.push(ring[i].x, y, ring[i].z, ring[i].dx, ring[i].dz, 0, y, 0);
  const side = (i: number, y: number) => out.push(ring[i].x, y, ring[i].z, ring[i].dx, ring[i].dz, ring[i].dx, 0, ring[i].dz);
  ring.forEach((_, i) => {
    const j = (i + 1) % ring.length;
    side(i, 1); side(j, 1); side(j, -1);
    side(i, 1); side(j, -1); side(i, -1);
    if (i === 0 || j === 0) return;
    cap(0, 1); cap(j, 1); cap(i, 1);
    cap(0, -1); cap(i, -1); cap(j, -1);
  });
  return new Float32Array(out);
}

/** 화면 아래로 더 그려 두는 높이(px). 브라우저가 캔버스를 페이지와 함께 먼저 올려도(FlowStage.tsx의 slideWithPage) 아래가 비지 않는다. globals.css .flow-canvas와 같다 */
export const SPARE = 96;

/** 화면에서의 자리(왼쪽 위 기준 CSS px) */
export interface Box { x: number; y: number; w: number; h: number }
/** rest는 섹션이 화면에 붙어 서 있을 때의 y */
export interface Seat extends Box { rest: number }

export interface Frame {
  /** 모양 번호. 2.4 = 2번에서 3번으로 40% 넘어간 상태 */
  at: number;
  /** 모양마다 머문 정도 0~1 */
  hold: number[];
  /** 모양 번호를 받아 그 모양이 놓일 자리를 돌려준다 */
  box: (shape: number) => Seat;
  /** 바탕이 바뀌는 선의 y(px)와 그 위아래의 바탕 */
  edge: number;
  tones: [Tone, Tone];
  /** 마우스가 가리키는 곳(-1~1)과, 그 자리의 막대가 솟는 정도 0~1 */
  pointer: [number, number];
  push: number;
  /** 페이지를 얼마나 내려왔는지 0~1. 해가 그만큼 넘어가 그림자가 돈다 */
  day: number;
  /** false면 바탕만 칠한다. 멈춘 로고는 그림(Wordmark.tsx)이 대신 보인다 */
  bars: boolean;
}

/** 방금 그린 장면. 페이지의 글과 그림을 막대와 같은 바닥에 눕히는 데 쓴다(FlowStage.tsx) */
export interface View {
  /** 캔버스 왼쪽 위 귀퉁이에 놓인 요소를 바닥의 (x, z), 높이 y로 옮기고 1px을 size만큼으로 놓는 CSS transform */
  lay: (x: number, y: number, z: number, size: number) => string;
  /** 이름판 k가 지금 놓인 자리와 윗면의 높이, 판이 다 놓인 정도, 로고의 획으로 바뀐 정도(가로, 세로). 정도는 0~1 */
  plate: (k: number) => { rect: Rect; y: number; set: number; along: number; across: number };
  /** 한 주의 기록 옆에 적는 글 k의 자리(왼쪽 끝과 가운데 높이)와, 그 옆의 막대가 다 놓인 정도 0~1 */
  label: (k: number) => { x: number; z: number; set: number };
}

/** 보는 자리: 화면에서의 중심(-1~1), 거리, 바라보는 점 */
interface Lens { x: number; y: number; dist: number; mx: number; my: number; mz: number }

/** 마지막 장면에서 이름판이 획의 굵기로 얇아지며 카메라가 물러나는 구간. 그 뒤에 펜이 나머지 획을 긋는다(formations.ts의 PENS) */
const THIN = [0.5, 0.62];

/** phone이면 휴대폰용 NoteOn 캡처를 쓴다 */
export function createRenderer(canvas: HTMLCanvasElement, phone: boolean, room: Room) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const stacks = makeStacks();
  if (!stacks.logo.length || !stacks.handset.length) return null;
  let shapes = makeShapes(stacks, phone, room);

  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const places: Record<string, WebGLUniformLocation | null> = {};
    return { program, shape: gl.createVertexArray(), u: (name: string) => (places[name] ??= gl.getUniformLocation(program, name)) };
  };
  const [tiles, pens] = [link(VERTEX, FRAGMENT), link(PEN_VERTEX, PEN_FRAGMENT)];
  for (const { program } of [tiles, pens]) {
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) continue;
    if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program)!.map(s => gl.getShaderInfoLog(s)));
    return null;
  }
  const { u } = tiles;

  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const attribute = (location: number, size: number, stride: number, offset: number, each = 0) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(location, each);
  };

  const strokes = penStrokes();
  gl.bindVertexArray(pens.shape);
  upload(strokes);
  attribute(0, 2, 5, 0);
  attribute(1, 3, 5, 2);

  const geometry = barGeometry(6);
  gl.bindVertexArray(tiles.shape);
  upload(geometry);
  attribute(0, 3, 8, 0);
  attribute(1, 2, 8, 3);
  attribute(2, 3, 8, 5);
  const buffer = upload(bake(shapes));

  let bound = -1;
  const bind = (from: number) => {
    if (from === bound) return;
    bound = from;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let k = 0; k * 4 < STRIDE; k++) attribute(3 + k, Math.min(4, STRIDE - k * 4), STRIDE, from * PIECES * STRIDE + k * 4, 1);
  };

  let grounds: Record<Tone, Ground> = { brand: BRAND, base: NIGHT, invert: PAPER };
  const setTheme = (theme: 'dark' | 'light') => {
    grounds = theme === 'dark' ? { brand: BRAND, base: NIGHT, invert: PAPER } : { brand: BRAND, base: PAPER, invert: NIGHT };
  };

  const key = ({ ratio: list, margin, rise }: Room) => [...list, rise, ...margin.map(share => share * 10)].map(value => Math.round(value * 40)).join();
  let made = key(room);
  let aspect = 1;
  let ratio = 1;
  let focal = 1;
  /** 창 크기가 바뀌면 캔버스를 맞추고, 자리의 비율이 달라졌으면 모양도 새로 짠다 */
  const resize = (now: Room) => {
    if (key(now) !== made) {
      made = key(now);
      shapes = makeShapes(stacks, phone, now);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, bake(shapes), gl.STATIC_DRAW);
      bound = -1;
    }
    const { clientWidth: w, clientHeight: h } = canvas;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    const [across, down] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== across) canvas.width = across;
    if (canvas.height !== down) canvas.height = down;
    aspect = w / h;
    focal = (h - SPARE) / h / Math.tan((26 * Math.PI) / 360); // 망원에 가깝게 잡아 간판과 활자가 비뚤어지지 않게 한다
  };

  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  /** 모양을 페이지의 자리에 꽉 차게 맞춘다. 자리가 움직이면 모양도 함께 움직인다 */
  const place = (shape: Shape, hold: number, box: Box) => ({
    dist: ((focal * canvas.clientHeight) / 2) * Math.max(shape.w / Math.max(1, box.w), shape.h / Math.max(1, box.h)) * (1 + (shape.farBy ?? 0) * hold),
    yaw: shape.yaw + (shape.yawBy ?? 0) * hold,
    pitch: shape.pitch + (shape.pitchBy ?? 0) * hold,
    x: ((box.x + box.w / 2) / canvas.clientWidth) * 2 - 1,
    y: 1 - ((box.y + box.h * (0.5 - (shape.upBy ?? 0) * hold)) / canvas.clientHeight) * 2,
    mx: shape.mid[0],
    my: shape.mid[1],
    mz: shape.mid[2],
  });

  const draw = ({ at, hold, box, edge, tones, pointer, push, day, bars }: Frame): View => {
    const last = shapes.length - 1;
    const clamped = Math.min(last, Math.max(0, at));
    const from = Math.min(last - 1, Math.floor(clamped));
    const [now, next] = [shapes[from], shapes[from + 1]];
    const t = clamp((clamped - from - (next.late ?? 0)) / (1 - (next.late ?? 0)));
    // 섹션과 섹션 사이에서 조각은 페이지를 따라 올라가지 않고 화면에 머문 채 다음 모양으로 옮겨 간다.
    // 바탕과 글만 그 뒤로 지나가고, 다 놓일 무렵에야 다음 섹션의 글과 함께 움직인다
    const [seat, spot] = [box(from), box(from + 1)];
    const drift = Math.max(-0.12, Math.min(0.12, (spot.y - spot.rest) / canvas.clientHeight)) * canvas.clientHeight;
    const a = place(now, hold[from] ?? 0, { ...seat, y: seat.rest });
    const b = place(next, hold[from + 1] ?? 0, { ...spot, y: spot.rest + drift * smooth((clamped - from - 0.9) / 0.09) });
    // 자리는 가운데에서 빨리 옮긴다. 두 섹션의 글 뒤를 지나는 동안이 짧아진다
    const e = smooth((t - 0.12) / 0.76);
    const mix = (name: keyof typeof a) => lerp(a[name], b[name], e);

    bind(from);
    const [pace, axis] = [next.pace ?? [1.8, 0.8], next.axis ?? [0, 1, 0, 1]];
    /** 이름판이 로고의 가로획이 되는 장면인지. 카메라가 여덟 장을 따라가며 화면에 채우다가, 글자를 긋기 전에 로고가 다 보이는 데까지 물러난다 */
    const signing = !!now.plates && !!next.plates;
    const thin = signing ? glide((t - THIN[0]) / (THIN[1] - THIN[0])) : -1;
    const plate = (k: number) => {
      const [p, q] = [now.plates ?? next.plates!, next.plates ?? now.plates!].map(list => list[k]);
      const order = now.plates ? k / (MEMBERS - 1) : (k / (MEMBERS - 1)) * PLATE_ORDER + 1 - PLATE_ORDER; // 판에서 가장 늦게 놓이는 조각의 차례
      const raw = clamp(t * pace[0] - order * pace[1]);
      const [along, across] = signing ? [glide((raw - axis[0]) / (axis[1] - axis[0])), glide((raw - axis[2]) / (axis[3] - axis[2]))] : [0, 0];
      const deep = signing ? lerp(now.bars[0].deep, next.bars[0].deep, glide(raw)) : (now.plates ? now : next).bars[0].deep;
      const tall = (p[3] - p[2]) / 2;
      const tag = lerp(lerp(tall, Math.min(tall, TAG), along), TAG, across); // 휴대폰의 높은 판은 좁아지면서 이름표 높이로 낮아진다
      const [z, half] = [lerp((p[2] + p[3]) / 2, (q[2] + q[3]) / 2, across), lerp(tag, (q[3] - q[2]) / 2, Math.max(0, thin))];
      return { rect: [lerp(p[0], q[0], along), lerp(p[1], q[1], along), z - half, z + half] as Rect, y: deep * 2, set: glide(raw), along, across };
    };

    // 멈춘 모양은 반듯하게 두고, 넘어가는 동안에만 판을 기울여 깊이를 보인다
    const swing = Math.sin(Math.PI * (signing ? clamp(t / THIN[0]) : t)) ** 2;
    const yaw = mix('yaw') + (next.tilt?.[0] ?? 0) * swing;
    const pitch = mix('pitch') + (next.tilt?.[1] ?? 0) * swing;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const rot = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
    /** 바닥 위의 점을 셰이더와 같은 식으로 돌리고 민다. 마지막 값은 보는 사람까지의 거리(음수)다 */
    const turned = (cam: Lens, [px, py, pz]: number[]) => {
      const [dx, dy, dz] = [px - cam.mx, py - cam.my, pz - cam.mz];
      return [0, 1, 2].map(i => rot[i] * dx + rot[3 + i] * dy + rot[6 + i] * dz - (i === 2 ? cam.dist : 0));
    };
    let lens: Lens = { x: mix('x'), y: mix('y'), dist: mix('dist') * (1 + (next.back ?? 0) * swing), mx: mix('mx'), my: mix('my'), mz: mix('mz') };
    if (signing) {
      const { clientWidth: w, clientHeight: h } = canvas;
      const frame: Lens = { ...a };
      const corners = Array.from({ length: MEMBERS }, (_, k) => plate(k)).flatMap(({ rect: [l, r, top, low], y }) => [[l, y, top], [r, y, top], [l, y, low], [r, y, low]]);
      for (let k = 0; k < 4; k++) {
        const seen = corners.map(corner => { const [vx, vy, vz] = turned(frame, corner); return [((vx * focal) / aspect / -vz + frame.x + 1) * (w / 2), (1 - frame.y - (vy * focal) / -vz) * (h / 2)]; });
        const [xs, ys] = [0, 1].map(i => seen.map(point => point[i]));
        const [left, right, top, low] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const [wide, tall] = [(right - left) / seat.w, (low - top) / seat.h];
        frame.dist *= (wide + tall + Math.hypot(wide - tall, 0.12)) / 2; // 둘 중 큰 쪽에 맞추되, 바뀌는 순간이 꺾여 보이지 않게 둥글린다
        frame.x += (seat.x + seat.w / 2 - (left + right) / 2) / (w / 2);
        frame.y -= (seat.rest + seat.h / 2 - (top + low) / 2) / (h / 2);
      }
      const between = (from: Lens, to: Lens, amount: number) => Object.fromEntries((['x', 'y', 'dist', 'mx', 'my', 'mz'] as const).map(name =>
        [name, name === 'dist' ? from.dist * (to.dist / from.dist) ** amount : lerp(from[name], to[name], amount)])) as unknown as Lens;
      lens = between(between(a, frame, smooth(t / 0.12)), b, smooth((t - THIN[0]) / (THIN[1] - THIN[0])));
    }
    const { x, y, dist } = lens;
    const mid = [lens.mx, lens.my, lens.mz];
    // 해는 스크롤하는 동안 왼쪽에서 오른쪽으로 넘어가고, 그림자가 그만큼 돈다. 서 있는 막대는 앞에서, 위에서 본 판은 화면 위쪽에서 비춘다
    const noon = -0.95 + day * 1.9;
    const sun = [Math.sin(noon) * 0.75, 0.66, lerp(0.55, -0.3, smooth(pitch / (Math.PI / 2)))];
    const length = Math.hypot(...sun);
    // 멈춘 로고는 두께도 틈도 없는 평면이고, 스크롤을 시작하면 두께가 생긴다
    const open = [from, from + 1].map(k => (shapes[k].gap ? smooth((hold[k] ?? 0) * 2) : 1));

    const pair = tones.map(tone => grounds[tone]);
    const line = Math.round(Math.min(canvas.height, Math.max(0, canvas.height - edge * ratio)));
    const inks = pair.flatMap(g => g.inks.flat()).map(v => v / 255);
    for (const { program, u } of signing ? [pens, tiles] : [tiles]) {
      gl.useProgram(program);
      gl.uniformMatrix3fv(u('uRot'), false, rot);
      gl.uniform3f(u('uMid'), mid[0], mid[1], mid[2]);
      gl.uniform2f(u('uShift'), x, y);
      gl.uniform1f(u('uDist'), dist);
      gl.uniform1f(u('uFocal'), focal);
      gl.uniform1f(u('uAspect'), aspect);
      gl.uniform1f(u('uT'), t);
      gl.uniform1f(u('uEdge'), line);
      gl.uniform3fv(u('uInk'), inks);
    }
    gl.uniform1f(u('uLift'), next.lift);
    gl.uniform3f(u('uPaint'), next.whole ? 0.95 : 0.86, next.whole ? 0.001 : 0.13, next.whole ? 1 : 0);
    gl.uniform2f(u('uLeave'), next.whole ? 0 : 0.4, next.dye ?? 0);
    gl.uniform2f(u('uThin'), thin, TAG);
    gl.uniform1f(u('uSteady'), next.steady ?? 1);
    gl.uniform1f(u('uFlip'), next.flip ? 1 : 0);
    gl.uniform2f(u('uPace'), pace[0], pace[1]);
    gl.uniform4f(u('uAxis'), axis[0], axis[1], axis[2], axis[3]);
    gl.uniform2f(u('uOpen'), open[0], open[1]);
    gl.uniform2f(u('uGap'), (now.gap ?? 0) * open[0], (next.gap ?? 0) * open[1]);
    gl.uniform3f(u('uSun'), sun[0] / length, sun[1] / length, sun[2] / length);
    gl.uniform2f(u('uPointer'), ((pointer[0] - x) * aspect) / focal, (pointer[1] - y) / focal);
    gl.uniform1f(u('uPush'), push);

    gl.uniform3fv(u('uShade'), pair.flatMap(g => g.shade));
    gl.uniform3fv(u('uFloor'), pair.flatMap(g => g.floor).map(v => v / 255));

    // 바탕 두 장을 먼저 칠하고, 그 위에 그림자와 막대를 얹는다
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.SCISSOR_TEST);
    pair.forEach(({ bg }, k) => {
      gl.scissor(0, k ? 0 : line, canvas.width, k ? line : canvas.height - line);
      gl.clearColor(bg[0] / 255, bg[1] / 255, bg[2] / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    });
    gl.disable(gl.SCISSOR_TEST);
    if (bars) {
      for (const cast of [1, 0]) {
        gl.uniform1f(u('uCast'), cast);
        for (const [mode, on] of [[gl.BLEND, cast], [gl.DEPTH_TEST, !cast], [gl.CULL_FACE, !cast]] as const) { if (on) gl.enable(mode); else gl.disable(mode); }
        gl.drawArraysInstanced(gl.TRIANGLES, 0, geometry.length / 8, PIECES);
      }
      if (signing) {
        gl.disable(gl.CULL_FACE);
        gl.useProgram(pens.program);
        gl.bindVertexArray(pens.shape);
        gl.drawArrays(gl.TRIANGLES, 0, strokes.length / 5);
        gl.bindVertexArray(tiles.shape);
      }
    }

    return {
      lay(px, py, pz, size) {
        // 1px 오른쪽, 1px 아래, 왼쪽 위 귀퉁이의 차례로 화면에 옮긴다
        const corner = turned(lens, [px, py, pz]);
        const [[a1, a2, a3], [b1, b2, b3], [c1, c2, c3]] = [rot.slice(0, 3).map(v => v * size), rot.slice(6).map(v => v * size), corner].map(([vx, vy, vz]) => [
          (((vx * focal) / aspect - (x + 1) * vz) * canvas.clientWidth) / 2,
          ((-(1 - y) * vz - vy * focal) * canvas.clientHeight) / 2,
          -vz,
        ]);
        return `matrix3d(${[a1, a2, 0, a3, b1, b2, 0, b3, 0, 0, c3, 0, c1, c2, 0, c3].map(v => +(v / c3).toFixed(9)).join()})`;
      },
      plate,
      label(k) {
        const { x: px, z: pz, wait } = (now.labels ?? next.labels!)[k];
        return { x: px, z: pz, set: now.labels ? 1 : glide(t * pace[0] - wait * pace[1]) };
      },
    };
  };

  return { draw, resize, setTheme };
}
