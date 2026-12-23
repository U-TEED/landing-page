import { bake, FLOATS, logoBars, makeFormations, makeRandom, type View } from './formations';

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aCorner;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 a0; layout(location=3) in vec4 a1; layout(location=4) in vec4 a2;
layout(location=5) in vec4 b0; layout(location=6) in vec4 b1; layout(location=7) in vec4 b2;
layout(location=8) in vec4 aSeed;
layout(location=9) in vec4 c0; layout(location=10) in vec4 c1; layout(location=11) in vec4 c2;
uniform float uT, uTime, uWave, uDist, uFocal, uAspect, uLoose, uOrder, uVia;
uniform vec2 uShift, uPointer;
uniform float uPush;
uniform mat3 uRot;
uniform vec3 uPalette[5];
out vec3 vNormal, vColor, vView;
const float PI = 3.14159265;
vec3 turn(vec3 v, vec3 d) {            // x축을 d로 옮기는 가장 짧은 회전
  vec3 c = vec3(0., -d.z, d.y);
  return v + cross(c, v) + cross(c, cross(c, v)) / (1. + max(d.x, -.98));
}
void main() {
  float wait = mix(aSeed.x, a2.y, uOrder);
  float t = clamp(uT * 1.8 - wait * .8, 0., 1.);
  t = t * t * t * (t * (t * 6. - 15.) + 10.);
  float mid = sin(PI * t) * uLoose;
  vec3 away = aSeed.yzw * 2. - 1.;
  float via = sin(PI * t); via *= via * uVia;   // 길 한가운데에서 거쳐 가는 모양으로 끌리는 정도
  vec3 p = mix(mix(a0.xyz, b0.xyz, t), c0.xyz, via);
  float swirl = mid * 1.15 * (.4 + aSeed.x);
  p.xz = mat2(cos(swirl), -sin(swirl), sin(swirl), cos(swirl)) * p.xz;
  p += mid * away * vec3(1.5, 1.7, 2.1);
  p.y += uWave * sin(p.x * .9 + p.z * .5 + uTime * 1.1);
  vec3 dir = normalize(mix(mix(a1.xyz, b1.xyz, t), c1.xyz, via) + mid * vec3(abs(away.x), away.y, away.z) * 1.3 + vec3(1e-4, 0., 0.));
  float len = mix(mix(a0.w, b0.w, t), c0.w, via);
  float r = mix(mix(a1.w, b1.w, t), c1.w, via);
  vec3 local = aCorner * vec3(max(len - r * .8, 0.), r * .2, r * .2) + aNormal * r * .8;
  vec3 v = uRot * (p + turn(local, dir));
  v.z -= uDist;
  vec3 c = uRot * p; c.z -= uDist;
  vec2 away2 = c.xy - uPointer * -c.z;
  v.xy += normalize(away2 + 1e-4) * exp(-dot(away2, away2) * 1.6) * uPush * .55;
  vView = v;
  vNormal = uRot * turn(aNormal, dir);
  vColor = mix(mix(uPalette[int(a2.x + .5)], uPalette[int(b2.x + .5)], t), uPalette[int(c2.x + .5)], via * .5);
  vec4 clip = vec4(v.x * uFocal / uAspect, v.y * uFocal, -v.z * (80.2 / 79.8) - 32. / 79.8, -v.z); // 0.2~80 거리
  clip.xy += uShift * clip.w;
  gl_Position = clip;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal, vColor, vView;
uniform vec3 uBg;
uniform float uDark, uDim, uFog, uSweep;
out vec4 color;
void main() {
  vec3 n = normalize(vNormal), e = normalize(-vView);
  float key = max(dot(n, normalize(vec3(-.45, .8, .6))), 0.);
  float rim = pow(1. - max(dot(n, e), 0.), 2.5);
  vec3 h = normalize(e + normalize(vec3(sin(uSweep) * 1.4, .7, .9)));
  float spark = pow(max(dot(n, h), 0.), 42.);
  // 스크롤에 맞춰 화면을 가로지르는 빛
  float band = exp(-pow((vView.x + vView.y * .5) * .32 - sin(uSweep) * 2.4, 2.));
  vec3 lit = vColor * (mix(.62, .2, uDark) + key * mix(.5, .82, uDark));
  lit += vec3(.16, .42, 1.) * rim * mix(.18, .75, uDark);
  lit += (spark * .9 + band * key * .22) * mix(.45, 1., uDark);
  float fog = smoothstep(uFog + 1.5, uFog + 15., -vView.z);
  float near = smoothstep(.6, 2.6, -vView.z);
  color = vec4(mix(uBg, lit, (1. - fog) * near * (1. - uDim)), 1.);
}`;

type Rgb = [number, number, number];
const PALETTE: Record<'dark' | 'light', { bg: Rgb; colors: Rgb[] }> = {
  // 바탕은 globals.css의 --bg와 같은 값. 순서: 잉크, 파랑, 빨강, 노랑, 흐림
  dark: { bg: [10, 11, 13], colors: [[232, 235, 240], [38, 112, 255], [240, 74, 70], [250, 200, 60], [70, 76, 88]] },
  light: { bg: [255, 255, 255], colors: [[44, 46, 50], [11, 87, 208], [208, 46, 44], [236, 172, 20], [196, 200, 207]] },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** 큰 쪽을 따르되 갈아타는 곳이 꺾이지 않게 폭 k만큼 둥글게 잇는다 */
const softMax = (a: number, b: number, k: number) => Math.max(a, b) + (Math.max(k - Math.abs(a - b), 0) / k) ** 2 * k * 0.25;

/** 모서리를 굴린 막대. 크기가 달라져도 둥근 끝이 늘어나지 않게 모서리 방향과 법선을 따로 준다 */
function barGeometry() {
  const steps: [number, number][] = [[-1, 1], [-1, 0], [1, 0], [1, 1]];
  const out: number[] = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const side of [-1, 1]) {
      const vertex = ([us, ut]: [number, number], [vs, vt]: [number, number]) => {
        const corner = [0, 0, 0];
        const normal = [0, 0, 0];
        corner[axis] = side; normal[axis] = side;
        corner[(axis + 1) % 3] = us; normal[(axis + 1) % 3] = us * ut;
        corner[(axis + 2) % 3] = vs; normal[(axis + 2) % 3] = vs * vt;
        const l = Math.hypot(...normal);
        return [...corner, ...normal.map(x => x / l)];
      };
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const [a, b, c, d] = [vertex(steps[i], steps[j]), vertex(steps[i + 1], steps[j]), vertex(steps[i + 1], steps[j + 1]), vertex(steps[i], steps[j + 1])];
          out.push(...(side > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat());
        }
      }
    }
  }
  return new Float32Array(out);
}

export interface Frame {
  /** 모양 번호. 2.4 = 2번에서 3번으로 40% 넘어간 상태 */
  at: number;
  /** 모양마다 머문 정도 0~1 */
  hold: number[];
  time: number;
  pointer: [number, number];
  push: number;
  /** 마지막 모양이 놓일 자리(화면 왼쪽 위 기준 CSS px) */
  spot?: Spot;
}

/** 화면에서의 자리(px). rest는 페이지 끝까지 내렸을 때의 y */
export interface Spot { x: number; y: number; w: number; h: number; rest: number }

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const rows = small ? 15 : 20;
  const logo = logoBars(rows);
  if (!logo.length) return null;
  const n = logo.length * (small ? 3 : 4);
  const formations = makeFormations(logo, rows, n);

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const attribute = (location: number, size: number, stride: number, offset: number, each = 0) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(location, each);
  };

  const geometry = barGeometry();
  upload(geometry);
  attribute(0, 3, 24, 0);
  attribute(1, 3, 24, 12);
  const rnd = makeRandom(99);
  upload(Float32Array.from({ length: n * 4 }, rnd));
  attribute(8, 4, 16, 0, 1);
  const shapes = upload(bake(formations, n));
  for (let k = 0; k < 3; k++) attribute(9 + k, 4, FLOATS * 4, (formations.length * n * FLOATS + k * 4) * 4, 1);

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const u = (name: string) => (uniforms[name] ??= gl.getUniformLocation(program, name));
  let bound = -1;
  const bind = (from: number) => {
    if (from === bound) return;
    bound = from;
    gl.bindBuffer(gl.ARRAY_BUFFER, shapes);
    for (let k = 0; k < 6; k++) {
      attribute(2 + k, 4, FLOATS * 4, ((from + (k > 2 ? 1 : 0)) * n * FLOATS + (k % 3) * 4) * 4, 1);
    }
  };

  let bg: Rgb = [0, 0, 0];
  const setTheme = (theme: 'dark' | 'light') => {
    const { bg: ground, colors } = PALETTE[theme];
    bg = ground.map(x => x / 255) as Rgb;
    gl.uniform3fv(u('uBg'), bg);
    gl.uniform3fv(u('uPalette'), colors.flat().map(x => x / 255));
    gl.uniform1f(u('uDark'), theme === 'dark' ? 1 : 0);
  };

  let aspect = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    aspect = w / h;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u('uAspect'), aspect);
  };

  const FOCAL = 1 / Math.tan((36 * Math.PI) / 360);
  gl.uniform1f(u('uFocal'), FOCAL);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  const place = (view: View, hold: number) => ({
    far: Math.max((view.h * FOCAL) / 2, (view.w * FOCAL) / 2 / aspect),
    travel: (view.travel ?? 0) * hold,
    yaw: view.yaw + (view.yawBy ?? 0) * hold,
    pitch: view.pitch + (view.pitchBy ?? 0) * hold,
    x: view.x,
    y: view.y,
    wave: view.wave ?? 0,
    dim: view.dim ?? 0,
  });
  // 자리(spot)가 있는 모양: 그 폭에 맞춰 그리고, 제 높이에서 기다리다 자리가 올라오면 얹혀서 페이지와 함께 움직인다
  const settle = (view: View, hold: number, spot: Spot) => {
    const height = (top: number) => 1 - ((top + spot.h / 2) / canvas.clientHeight) * 2;
    const rise = height(spot.y);
    const wait = Math.min(view.y, height(spot.rest)); // 자리가 거기까지 올라오지 못하는 화면이면 끝에 놓일 높이에서 기다린다
    return {
      ...place(view, hold),
      far: Math.max((view.h * FOCAL * canvas.clientHeight) / 2 / spot.h, (view.w * FOCAL * canvas.clientHeight) / 2 / spot.w),
      x: ((spot.x + spot.w / 2) / canvas.clientWidth) * 2 - 1,
      y: lerp(softMax(wait, rise, 0.24), rise, hold ** 4),
    };
  };

  const draw = ({ at, hold, time, pointer, push, spot }: Frame) => {
    const last = formations.length - 1;
    const clamped = Math.min(last, Math.max(0, at));
    const from = Math.min(last - 1, Math.floor(clamped));
    const t = clamped - from;
    const key = aspect > 1 || canvas.clientWidth > 900 ? 'wide' : 'tall'; // 글과 막대를 위아래로 두는 것은 900px 이하의 세로 화면뿐이다
    const a = place(formations[from][key], hold[from] ?? 0);
    const next = formations[from + 1];
    const b = spot && from + 1 === last ? settle(next[key], hold[last] ?? 0, spot) : place(next[key], hold[from + 1] ?? 0);
    const e = smooth(t);
    const mix = (name: keyof typeof a) => lerp(a[name], b[name], e);

    bind(from);
    const yaw = mix('yaw') + pointer[0] * 0.09;
    const pitch = mix('pitch') - pointer[1] * 0.06;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    gl.uniformMatrix3fv(u('uRot'), false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    const [x, y] = [mix('x'), mix('y')];
    gl.uniform1f(u('uT'), t);
    gl.uniform1f(u('uLoose'), next.loose ?? 1);
    gl.uniform1f(u('uOrder'), next.order ?? 0.55);
    gl.uniform1f(u('uVia'), next.via ? 0.88 : 0);
    gl.uniform1f(u('uTime'), time);
    gl.uniform1f(u('uWave'), mix('wave'));
    gl.uniform1f(u('uDist'), mix('far') - mix('travel'));
    gl.uniform1f(u('uFog'), mix('far'));
    gl.uniform1f(u('uDim'), mix('dim'));
    gl.uniform1f(u('uSweep'), clamped * 2.1 + (hold[from] ?? 0) * (1 - e) * 1.6 + (hold[from + 1] ?? 0) * e * 1.6 + time * 0.12);
    gl.uniform2f(u('uShift'), x, y);
    gl.uniform2f(u('uPointer'), ((pointer[0] - x) * aspect) / FOCAL, (pointer[1] - y) / FOCAL);
    gl.uniform1f(u('uPush'), push);
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, geometry.length / 6, n);
  };

  return { draw, resize, setTheme, count: formations.length, dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}
