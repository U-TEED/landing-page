import { LOGO, LOGO_H, LOGO_W } from '../logo';
import { NOTE_PHONE, NOTE_WIDE, type NotePage } from './note';

// 로고의 하이픈(-) 하나가 이 페이지의 활자다. 같은 조각 176개가 자리만 옮겨 가며
// 하이픈 → 로고(벽돌 147개) → 조사에 답한 147명 → 正 자로 센 147획 → NoteOn 필기의 낱말 → 2024·2025·2026 → 이름판 8장 → 로고의 가로획 8개가 된다.
// 세지 못하는 모양은 그리지 않는다. 멈추면 반듯한 평면이고 움직일 때만 깊이가 생긴다. 사람 수와 연도는 src/content/home.ts의 사실과 같아야 한다.

/** 조각 수. 연도는 획 22개 × 8조각, 이름판은 8장 × 22조각이라 남거나 모자라지 않는다 */
export const PIECES = 176;
/** 연도의 획 하나를 이루는 조각 수 */
const SPLIT = 8;

const INK = 0;
/** 한 번에 하나만 도드라지는 색. 바탕이 파랑이면 검정, 아니면 파랑이다(renderer.ts) */
const KEY = 1;
const RED = 2;
const YELLOW = 3;
const SOFT = 4;

/** 조사에 답한 보호자와 의료진. 막대 하나가 한 사람이다 */
const CAREGIVERS = 141;
const CLINICIANS = 6;
const PEOPLE = CAREGIVERS + CLINICIANS;
export const MEMBERS = 8;
/** 팀원 가운데 파란 이름판. 로고의 하이픈이 된다 */
const LEAD = 0;
/** 조각이 이름판에 놓이는 차례에서 위아래(판의 순서)가 차지하는 몫. 나머지는 판 안의 왼쪽부터다 */
export const PLATE_ORDER = 0.6;
/** 로고의 가로를 이만큼으로 놓는다 */
const SIGN_W = 10;

interface Bar {
  p: [number, number, number];
  d: [number, number, number];
  /** 길이, 너비, 두께의 반 */
  len: number;
  thick: number;
  deep: number;
  color: number;
  /** 움직이는 차례 0~1 */
  wait: number;
  /** 모서리 반지름과, 굴릴 귀퉁이(1 왼쪽 위, 2 오른쪽 위, 4 왼쪽 아래, 8 오른쪽 아래). 이어 붙인 조각은 바깥 귀퉁이만 굴린다 */
  round: number;
  corners?: number;
  /** 바닥에 눕지 않고 서서 보는 사람을 마주한다 */
  stand?: boolean;
  /** 옮겨 가는 동안의 높이 차례 0~1. 겹쳐 지나가는 조각끼리 앞뒤가 정해진다. 한 장으로 붙은 조각은 같은 값이어야 이음매가 보이지 않는다 */
  layer?: number;
}

/** 바닥에 놓인 네모 [왼쪽, 오른쪽, 위, 아래] */
export type Rect = [number, number, number, number];

/** 바닥은 y=0이고 z가 클수록 보는 사람에게 가깝다. 위에서 내려다보면(pitch 90도) 바닥이 그대로 종이가 된다 */
export interface Shape {
  id: string;
  /** 페이지의 자리([data-spot])에 꽉 차게 맞출 크기 */
  w: number;
  h: number;
  /** 도는 중심. 자리의 가운데에 온다 */
  mid: [number, number, number];
  yaw: number;
  pitch: number;
  /** 머무는 동안(0~1) 더 도는 각도, 더 멀어지는 정도(0.2면 1.2배 거리), 떠오르는 높이(자리 높이의 몇 배) */
  yawBy?: number;
  pitchBy?: number;
  farBy?: number;
  upBy?: number;
  bars: Bar[];
  /** 떠날 때 쓰는 같은 모양. 보기에는 같고 조각을 나눈 방향만 다르다 */
  out?: Bar[];
  /** 멈추면 두께도 틈도 없는 평면이 되는 벽돌의 틈. 로고 그림(Wordmark.tsx)과 겹친다 */
  gap?: number;
  /** 이름판 여덟 장의 자리. 이름이 판을 따라가는 데 쓴다(FlowStage.tsx) */
  plates?: Rect[];

  // 아래는 이 모양으로 넘어올 때의 움직임이다
  /** 조각이 떠오르는 높이. 자리를 옮기지 않는 조각은 떠오르지 않는다 */
  lift: number;
  /** 조각이 움직이는 빠르기와, 첫 조각과 끝 조각의 시간 차. 1.8과 0.8이면 저마다 전체의 55% 동안 움직인다 */
  pace?: [number, number];
  /** 제 차례 안에서 가로로 움직이는 구간과 세로로 움직이는 구간 [가로 시작, 끝, 세로 시작, 끝]. 어긋나게 두면 ㄱ자로 움직인다 */
  axis?: [number, number, number, number];
  /** 차례를 떠나는 자리가 아니라 닿는 자리에서 읽는다 */
  arrive?: boolean;
  /** 옮겨 가며 제 축을 따라 반 바퀴 뒤집힌다 */
  flip?: boolean;
  /** 넘어오는 한가운데에서 판이 기우는 각도 [yaw, pitch] */
  tilt?: [number, number];
  /** 넘어오는 한가운데에서 물러나는 정도. 0.1이면 1.1배 거리까지 물러난다 */
  back?: number;
  /** 이어 붙인 조각이라 색을 조각마다 통째로 바꾼다. 아니면 막대의 왼쪽 끝부터 칠해 나간다 */
  whole?: boolean;
  /** 앞 모양에 이만큼(0~1) 머물러 있다가 움직이기 시작한다 */
  late?: number;
  /** 이만큼(0~1) 넘어오기 전에는 떠나는 조각의 색을 바꾸지 않는다. 앞 화면의 글이 그 색을 설명하고 있을 때 쓴다 */
  dye?: number;
  /** 제 차례의 이만큼(0~1) 안에 방향을 다 돌리고, 나머지는 닿을 때와 같은 방향으로 간다 */
  steady?: number;
  /** 앞 모양의 i번 조각이 그대로 이 모양의 i번이 된다. 아니면 가까운 자리끼리 짝짓는다 */
  keep?: boolean;
}

/** 로고 하이픈의 가로:세로와 모서리(반두께에 대한 비율). 막대도 이 비율로 자른다 */
const HYPHEN = 19.34 / 7.53;
const ROUND = 0.37;
/** U-TEED의 가로획은 모두 여덟 개다: 하이픈, T의 윗획, E와 E의 세 획씩.
    이름판과 같은 위아래 차례로 적어, 줄어들며 자리를 옮길 때 서로 엇갈리지 않는다 */
const STROKES: Rect[] = [
  [42.33, 61.68, 17.2, 24.73],
  [66.14, 101.4, 0, 8.05], [106.33, 135.34, 0, 8.05], [141.65, 170.67, 0, 8.05],
  [106.33, 133.83, 16.91, 24.96], [141.65, 169.16, 16.91, 24.96],
  [106.33, 135.4, 33.88, 41.93], [141.65, 170.72, 33.88, 41.93],
];

/** 획의 자리에 모인 이름판의 높이(반). 세 줄이 서로 닿지 않을 만큼만 키워, 획으로 얇아지기 전까지 이름이 크게 읽히게 한다 */
export const TAG = ((16.9 * SIGN_W) / LOGO_W) * 0.45;

/** 가로획을 뺀 나머지. 이름판이 가로획으로 자리를 잡고 로고가 화면에 다 들어온 뒤에(renderer.ts의 THIN) 펜이 이 길을 따라 긋는다:
    [글자, 획의 한가운데를 지나는 길, 긋기 시작하는 때, 끝나는 때]. 때는 마지막 장면으로 넘어가는 정도(0~1)다.
    U와 D는 한 번에 긋는다. D는 기둥을 내려온 펜이 그대로 아래에서 돌아 올라간다 */
const PENS: [letter: number, path: string, from: number, to: number][] = [
  [0, 'M4.95 0V27C4.95 34.5 10 37.7 17.7 37.7S30.4 34.5 30.4 27V0', 0.61, 0.85],
  [2, 'M83.8 4V42', 0.61, 0.71],
  [3, 'M111.25 0V42', 0.65, 0.75],
  [4, 'M146.6 0V42', 0.69, 0.79],
  [5, 'M181.9 0V42', 0.61, 0.7],
  [5, 'M181.9 37.8H192C202.5 37.8 208 31.5 208 21S202.5 4.1 192 4.1H181.9', 0.69, 0.86],
];

/** 正의 다섯 획을 쓰는 순서대로. 칸 한 변이 1이고, 값은 가운데 x·y, 길이, 세로획인지 */
const TALLY: [number, number, number, boolean][] = [
  [0.5, 0.2, 0.66, false], [0.5, 0.5, 0.46, true], [0.69, 0.48, 0.24, false], [0.28, 0.6, 0.26, true], [0.5, 0.8, 0.8, false],
];

// 연도 숫자도 막대로만 짠다. 2024년은 20획, 2025년은 21획, 2026년은 22획이다. 획의 굵기가 1이고, 가로획은 로고의 하이픈과 같은 비율이다
const GAP = 0.09;
const DIGIT_W = HYPHEN + 2 + GAP * 2;
const BETWEEN = 0.82;
const YEAR_W = DIGIT_W * 4 + BETWEEN * 3;
/** 높이가 tall인 숫자에서 획의 자리: 위, 가운데, 아래, 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 */
const segments = (tall: number): Rect[] => {
  const [l, r, half] = [1 + GAP, 1 + GAP + HYPHEN, (tall - GAP) / 2];
  return [
    [l, r, 0, 1], [l, r, tall / 2 - 0.5, tall / 2 + 0.5], [l, r, tall - 1, tall],
    [0, 1, 0, half], [DIGIT_W - 1, DIGIT_W, 0, half], [0, 1, tall - half, tall], [DIGIT_W - 1, DIGIT_W, tall - half, tall],
  ];
};
const [TOP, MIDDLE, BOTTOM, UPPER_LEFT, UPPER_RIGHT, LOWER_LEFT, LOWER_RIGHT] = [0, 1, 2, 3, 4, 5, 6];
const TWO = [TOP, UPPER_RIGHT, MIDDLE, LOWER_LEFT, BOTTOM];
const ZERO = [TOP, UPPER_LEFT, UPPER_RIGHT, LOWER_LEFT, LOWER_RIGHT, BOTTOM];
/** 마지막 자리. 같은 칸끼리 이어진다: 4의 오른쪽 위 획이 갈라져 5의 위아래가 되고, 5의 왼쪽 획에서 6의 왼쪽 아래가 갈라져 나온다 */
const LAST_DIGIT: Record<string, number[]> = {
  '4': [UPPER_LEFT, UPPER_LEFT, UPPER_RIGHT, UPPER_RIGHT, MIDDLE, LOWER_RIGHT],
  '5': [UPPER_LEFT, UPPER_LEFT, TOP, BOTTOM, MIDDLE, LOWER_RIGHT],
  '6': [UPPER_LEFT, LOWER_LEFT, TOP, BOTTOM, MIDDLE, LOWER_RIGHT],
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 새로고침해도 같은 모양이 되도록 씨앗을 고정한 난수 */
function makeRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 윤곽을 w×h 칸에 그려 놓고 (x, y)가 안쪽인지 묻는다 */
function mask(w: number, h: number, scale: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return () => false;
  ctx.scale(scale, scale);
  paint(ctx);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x * scale), Math.floor(y * scale)];
    return i >= 0 && j >= 0 && i < width && j < height && data[(j * width + i) * 4 + 3] > 127;
  };
}

export interface Brick { x: number; y: number; half: number }
/** 로고를 쌓는 벽돌의 줄 수. 획의 굵기와 사이가 모두 세 줄씩으로 떨어진다 */
const ROWS = 15;

/** 로고를 사람 수만큼의 벽돌로 쌓는다. 윤곽을 가로줄로 훑어 칠해진 구간을 하이픈 비율로 나누고,
    모자라면 가장 긴 벽돌을 쪼개고 남으면 가장 짧은 벽돌을 합쳐 수를 맞춘다 */
export function logoBricks(): Brick[] {
  const inside = mask(LOGO_W, 43, 6, ctx => LOGO.forEach(d => ctx.fill(new Path2D(d), 'evenodd')));
  const row = LOGO_H / ROWS;
  const spans: { from: number; to: number; y: number; parts: number }[] = [];
  const fine = 0.16;
  for (let r = 0; r < ROWS; r++) {
    const y = (r + 0.5) * row;
    let from = -1;
    for (let x = 0; x <= LOGO_W + fine; x += fine) {
      const on = x <= LOGO_W && inside(x, y);
      if (on && from < 0) from = x;
      if (!on && from >= 0) {
        if (x - from > row * 0.4) spans.push({ from, to: x, y, parts: Math.max(1, Math.round((x - from) / (row * HYPHEN))) });
        from = -1;
      }
    }
  }
  if (!spans.length) return [];
  const size = ({ from, to, parts }: (typeof spans)[number]) => (to - from) / parts;
  for (let left = PEOPLE - spans.reduce((sum, { parts }) => sum + parts, 0); left; left -= Math.sign(left)) {
    const pool = left > 0 ? spans : spans.filter(({ parts }) => parts > 1);
    pool.reduce((best, span) => ((size(span) - size(best)) * left > 0 ? span : best)).parts += Math.sign(left);
  }
  return spans.flatMap(span => range(span.parts).map(k => ({ x: span.from + size(span) * (k + 0.5), y: span.y, half: size(span) / 2 })));
}

/** 펜으로 긋는 획을 바닥에 놓인 세모로 나눈다. 길을 따라가며 양옆의 윤곽까지 재므로 다 그으면 로고의 글자와 같다.
    꼭짓점 하나 = 바닥의 x·z, 길에서의 자리 0~1, 긋기 시작하는 때, 끝나는 때 */
export function penStrokes() {
  const ctx = document.createElement('canvas').getContext('2d');
  const out: number[] = [];
  if (!ctx) return new Float32Array(out);
  const scale = SIGN_W / LOGO_W;
  for (const [letter, path, from, to] of PENS) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', path);
    const [outline, length] = [new Path2D(LOGO[letter]), line.getTotalLength()];
    // 획의 양 끝은 귀퉁이가 둥글어 잘게 나눈다
    const steps = [...new Set([...range(9).map(k => k * 0.2), ...range(Math.ceil(length)).slice(2, -2), ...range(9).map(k => length - 1.6 + k * 0.2)])];
    const cross = steps.map(at => {
      const [p, a, b] = [at, Math.max(0, at - 0.1), Math.min(length, at + 0.1)].map(l => line.getPointAtLength(l));
      const [dx, dy] = [(b.x - a.x) / Math.hypot(b.x - a.x, b.y - a.y), (b.y - a.y) / Math.hypot(b.x - a.x, b.y - a.y)];
      return [1, -1].map(side => {
        let [near, far] = [0, 0.1];
        const inside = (d: number) => ctx.isPointInPath(outline, p.x - dy * side * d, p.y + dx * side * d, 'evenodd');
        while (far < 5.2 && inside(far)) { near = far; far += 0.25; }
        for (let k = 0; k < 6 && far < 5.2; k++) { const half = (near + far) / 2; if (inside(half)) near = half; else far = half; }
        return [(p.x - dy * side * near - LOGO_W / 2) * scale, (p.y + dx * side * near - LOGO_H / 2) * scale, at / length, from, to];
      });
    });
    cross.slice(1).forEach(([l, r], k) => { const [pl, pr] = cross[k]; out.push(...pl, ...pr, ...l, ...l, ...pr, ...r); });
  }
  return new Float32Array(out);
}

/** 바닥에 누운 막대 */
const lay = ([l, r, t, b]: Rect, deep: number, color: number, wait: number, round = ((b - t) / 2) * ROUND, corners = 15): Bar =>
  ({ p: [(l + r) / 2, deep, (t + b) / 2], d: [1, 0, 0], len: (r - l) / 2, thick: (b - t) / 2, deep, color, wait, round, corners });

/** 막대 하나를 가로 nx, 세로 nz 조각으로 이어 붙인다. 이음매에 실금이 보이지 않게 조금 겹친다 */
function cut([l, r, t, b]: Rect, nx: number, nz: number, deep: number, color: number, wait: (i: number) => number, round: number): Bar[] {
  const [w, h, lap] = [(r - l) / nx, (b - t) / nz, 0.006];
  return range(nx * nz).map(k => {
    const [i, j] = [k % nx, Math.floor(k / nx)];
    const [left, right, top, bottom] = [i === 0, i === nx - 1, j === 0, j === nz - 1].map(Number);
    const rect: Rect = [l + w * i - lap * (1 - left), l + w * (i + 1) + lap * (1 - right), t + h * j - lap * (1 - top), t + h * (j + 1) + lap * (1 - bottom)];
    return lay(rect, deep, color, wait(k), round, left * top + 2 * right * top + 4 * left * bottom + 8 * right * bottom);
  });
}

/** 세로획의 조각을 세로로 누운 막대로 고쳐 적는다. 보기에는 같고, 통째로 돌 때 성냥개비처럼 돈다 */
const upright = (bar: Bar): Bar =>
  ({ ...bar, d: [0, 0, 1], len: bar.thick, thick: bar.len, corners: [4, 1, 8, 2].reduce((sum, to, k) => sum + (((bar.corners ?? 15) >> k) & 1) * to, 0) });

const above = (bar: Bar) => bar.p[1] - bar.p[2];

/** 두 모양을 가까운 자리끼리 잇는다: 왼쪽부터 얇게 썰고, 썬 것마다 아래부터 줄 세운 차례대로 짝짓는다 */
function pair(from: Bar[], to: Bar[], slices: number, a = range(from.length), b = range(to.length)) {
  const rank = (list: number[], bars: Bar[]) => {
    const order = [...list].sort((i, j) => bars[i].p[0] - bars[j].p[0]);
    const slice = new Map(order.map((i, k) => [i, Math.floor((k * slices) / order.length)]));
    return order.sort((i, j) => slice.get(i)! - slice.get(j)! || above(bars[i]) - above(bars[j]));
  };
  const [now, next] = [rank(a, from), rank(b, to)];
  return new Map(now.map((i, k) => [i, next[k]]));
}

function noteBars(page: NotePage, scale: number): Bar[] {
  const colors: Record<string, number> = { K: INK, B: KEY, R: RED, Y: YELLOW, D: SOFT };
  const lines = page.words.trim().split('\n');
  return lines.flatMap((line, i) => {
    const [y, h, color, ...words] = line.split(' ');
    const [mid, half] = [(+y - page.h / 2) * scale, (+h / 2) * scale * 0.86];
    return words.map(word => {
      const [l, r] = word.split('-').map(x => (+x - page.w / 2) * scale);
      // 위에서부터 한 줄씩, 줄 안에서는 왼쪽부터 써 내려간다
      return lay([l, r, mid - half, mid + half], half * 0.6, colors[color], (i + (l / scale / page.w + 0.5)) / lines.length);
    });
  });
}

export interface Room {
  /** ratio[f] = f번 모양이 놓일 자리의 가로:세로. 사람들, 正 자, 연도, 이름판은 자리에 꽉 차게 짠다 */
  ratio: number[];
  /** 첫 화면에서 글과 로고 사이의 빈 높이가 로고 높이의 몇 배인지. 로고가 떠올라도 글을 가리지 않을 만큼만 띄운다 */
  rise: number;
}

export function makeShapes(bricks: Brick[], phone: boolean, { ratio, rise }: Room): Shape[] {
  const rnd = makeRandom(20260501);
  /** 자리가 조각보다 적으면 같은 자리에 겹쳐 둔다 */
  const fill = (bars: Bar[]) => range(PIECES).map(i => bars[i % bars.length]);
  const top = Math.PI / 2;
  const [, , , countRoom, , yearRoom, , , teamRoom] = ratio;

  // 로고: 바닥에 서 있는 간판. 벽돌 하나가 조사에 답한 한 사람이 된다
  const scale = SIGN_W / LOGO_W;
  const row = (LOGO_H / ROWS) * scale;
  const X = (x: number) => (x - LOGO_W / 2) * scale;
  const Y = (y: number) => (LOGO_H - y) * scale;
  const [dashL, dashR, dashT, dashB] = STROKES[LEAD];
  const dashX = (dashL + dashR) / 2;
  const isDash = ({ x }: Brick) => x > dashL && x < dashR;
  const wall = fill(bricks.map((brick): Bar => ({
    p: [X(brick.x), Y(brick.y), 0], d: [1, 0, 0], len: brick.half * scale, thick: row / 2, deep: row * 1.7,
    color: isDash(brick) ? KEY : INK, wait: brick.x / LOGO_W, round: (row / 2) * ROUND, stand: true,
  })));
  const far = Math.max(...bricks.map(({ x }) => Math.abs(x - dashX)));
  const seed = fill(bricks.map(({ x }): Bar => ({
    p: [X(dashX), Y((dashT + dashB) / 2), 0], d: [1, 0, 0], len: ((dashR - dashL) / 2) * scale, thick: ((dashB - dashT) / 2) * scale, deep: 0,
    color: KEY, wait: Math.abs(x - dashX) / far, round: ((dashB - dashT) / 2) * scale * ROUND, stand: true,
  })));
  const logoView = { w: SIGN_W, h: LOGO_H * scale, yaw: 0 };
  const signpost = { ...logoView, mid: [0, (LOGO_H * scale) / 2, 0] as Shape['mid'], pitch: 0 };

  // 조사: 막대 하나가 한 사람. 서 있던 사람이 차례로 누워 正 자의 한 획이 된다.
  // 보호자 28×5+1 = 141명이 29칸, 빈칸 하나, 의료진 6명이 마지막 두 칸(파란 획). 칸이 가장 커지는 줄 수를 고른다
  const cells = Math.ceil(CAREGIVERS / 5) + 1 + Math.ceil(CLINICIANS / 5);
  const fits = (cols: number) => Math.min(countRoom / cols, 1 / Math.ceil(cells / cols)) * (1 - (Math.ceil(cells / cols) * cols - cells) * 0.02);
  const cols = range(9).map(k => k + 4).reduce((best, k) => (fits(k) > fits(best) ? k : best));
  const rows = Math.ceil(cells / cols);
  const cell = 12 / cols;
  const strokes = range(PEOPLE).map((i): Bar => {
    const doctor = i >= CAREGIVERS;
    const k = doctor ? i - CAREGIVERS : i;
    const box = Math.floor(k / TALLY.length) + (doctor ? cols * rows - 2 : 0);
    const [x, y, long, tall] = TALLY[k % TALLY.length];
    const slip = () => (rnd() - 0.5) * 0.024; // 손으로 그은 획처럼 조금씩 어긋난다
    const slant = (rnd() - 0.5) * 0.07;
    const [thick, deep] = [0.055 * cell, 0.04 * cell];
    return {
      p: [((box % cols) + x + slip()) * cell - 6, deep, (Math.floor(box / cols) + y + slip() - rows / 2) * cell],
      d: tall ? [slant, 0, Math.sqrt(1 - slant * slant)] : [Math.sqrt(1 - slant * slant), 0, slant],
      len: (long / 2) * cell * (0.97 + rnd() * 0.06), thick, deep, color: doctor ? KEY : INK, wait: i / PEOPLE, round: thick * ROUND,
    };
  });
  // 처음에는 둥글게 모여 서 있다. 비스듬히 내려다본 둥근 무리가 자리를 채우도록 앞뒤로 늘인다. 서로 겹치지 않게 자리를 고른다
  const look = 0.52;
  const crowdW = (0.62 * countRoom + Math.sqrt((0.62 * countRoom) ** 2 + 352 * Math.sin(look) * countRoom)) / 4;
  const crowdD = 22 / crowdW;
  const places: [number, number][] = [];
  for (let tries = 0; places.length < PEOPLE && tries < 30000; tries++) {
    const [r, angle] = [Math.sqrt(rnd()), rnd() * Math.PI * 2];
    const [x, z] = [Math.cos(angle) * r * crowdW, Math.sin(angle) * r * crowdD];
    const space = 0.62 - tries * 0.000014;
    if (places.every(([a, b]) => (a - x) ** 2 + (b - z) ** 2 > space * space)) places.push([x, z]);
  }
  const person = ([x, z]: [number, number], half: number, { color, wait }: Pick<Bar, 'color' | 'wait'>): Bar =>
    ({ p: [x, half, z], d: [0, 1, 0], len: half, thick: 0.12, deep: 0.12, color, wait, round: 0.12 * ROUND, stand: true });
  const standing = places.map(at => person(at, 0, strokes[0]));
  // 의료진은 앞줄 오른쪽에 모여 서 있다
  const near = (i: number) => Math.hypot(places[i][0] - crowdW * 0.42, places[i][1] - crowdD * 0.62);
  const front = range(PEOPLE).sort((i, j) => near(i) - near(j)).slice(0, CLINICIANS);
  const seat = new Map([
    ...pair(strokes, standing, 12, range(CAREGIVERS), range(PEOPLE).filter(i => !front.includes(i))),
    ...pair(strokes, standing, 3, range(PEOPLE).slice(CAREGIVERS), front),
  ]);
  const crowd = strokes.map((who, i) => person(places[seat.get(i)!], 0.34 * (0.86 + rnd() * 0.3), who));

  // NoteOn 필기: 캡처 속 낱말과 같은 자리. 스크롤하면 그 위로 실제 화면이 내려온다
  const page = phone ? NOTE_PHONE : NOTE_WIDE;
  const note = noteBars(page, 12 / page.w);

  // 연도: 앞의 세 자리는 가만히 있고 마지막 자리의 획만 옮겨 간다. 획은 여덟 조각을 이어 붙인 것이다
  const D = 12 / YEAR_W;
  const seats = segments(YEAR_W / yearRoom);
  const yearView = { w: 12, h: 12 / yearRoom, mid: [0, 0.1, 0] as Shape['mid'], yaw: 0, pitch: top, pitchBy: -0.1 };
  /** whole이면 획의 길이를 따라 나눠 통째로 돌게 하고, 아니면 낱말만 한 조각으로 나눈다 */
  const year = (last: string, whole: boolean) => {
    const digit = (place: number, parts: number[], color: number) => parts.flatMap(part => {
      const [l, r, t, b] = seats[part];
      const left = place * (DIGIT_W + BETWEEN);
      const rect: Rect = [(left + l) * D - 6, (left + r) * D - 6, t * D - yearView.h / 2, b * D - yearView.h / 2];
      const tall = part >= UPPER_LEFT;
      const [nx, nz] = tall ? [1, SPLIT] : whole ? [SPLIT, 1] : [SPLIT / 2, 2];
      // 왼쪽 획부터, 획 하나는 글씨를 쓰는 방향으로 한 조각씩 놓인다
      const wait = (i: number) => ((left + l) / YEAR_W) * 0.62 + (tall ? i / (nz - 1) : (i % nx) / (nx - 1)) * 0.38;
      const bars = cut(rect, nx, nz, 0.25 * D, color, i => (whole ? 0.5 : wait(i)), 0.5 * D * ROUND);
      return whole && tall ? bars.map(upright) : bars;
    });
    return [...digit(0, TWO, INK), ...digit(1, ZERO, INK), ...digit(2, TWO, INK), ...digit(3, LAST_DIGIT[last], KEY)];
  };

  // 이름판: 숫자의 조각이 위에서부터 22개씩 한 줄로 내려앉고, 옆으로 늘어나 한 장으로 붙는다.
  // 마지막에는 여덟 장이 그대로 로고의 가로획 여덟 개가 된다. 파란 판은 하이픈이다. 나머지 획은 펜으로 긋는다(PENS)
  const plateH = 12 / teamRoom;
  const line = plateH / MEMBERS;
  const Z = (y: number) => (y - LOGO_H / 2) * scale;
  const boards = range(MEMBERS).map((k): Rect => [-6, 6, line * (k + 0.04) - plateH / 2, line * (k + 0.96) - plateH / 2]);
  const letters = STROKES.map(([l, r, t, b]): Rect => [X(l), X(r), Z(t), Z(b)]);
  const latest = year('6', false);
  const each = PIECES / MEMBERS;
  const [team, sign]: Bar[][] = [Array(PIECES), Array(PIECES)];
  const down = range(PIECES).sort((i, j) => latest[i].p[2] - latest[j].p[2]);
  boards.forEach((board, k) => {
    const color = k === LEAD ? KEY : INK;
    const plate = cut(board, each, 1, line * 0.055, color, c => (k / (MEMBERS - 1)) * PLATE_ORDER + (c / each) * (1 - PLATE_ORDER), line * 0.46 * ROUND);
    const stroke = cut(letters[k], each, 1, 0, color, () => k / (MEMBERS - 1), 1.39 * scale);
    down.slice(k * each, (k + 1) * each).sort((i, j) => latest[i].p[0] - latest[j].p[0]).forEach((i, c) => { team[i] = plate[c]; sign[i] = { ...stroke[c], layer: k / MEMBERS }; });
  });

  return [
    // 페이지를 열 때 한 번: 하이픈 하나가 양옆으로 갈라지며 이름을 쌓는다
    { id: 'hyphen', ...signpost, bars: seed, lift: 0 },
    { id: 'logo', ...signpost, bars: wall, gap: row * 0.05, yawBy: 0.62, pitchBy: 0.36, farBy: (phone ? -0.1 : 0.12) + Math.min(0.6, Math.max(0, 1 - rise) * 0.65), upBy: Math.max(0, Math.min(phone ? 1.4 : 0.42, (rise - 0.15) * 0.9)), lift: 0, keep: true },
    { id: 'crowd', w: crowdW * 2.5, h: (crowdW * 2.5) / countRoom, mid: [0, 0.3, crowdD * 0.14], yaw: 0.3 * Math.min(1, countRoom), pitch: look, yawBy: -0.3 * Math.min(1, countRoom), pitchBy: 0.14, bars: fill(crowd), lift: 0.9 },
    { id: 'count', w: 12, h: rows * cell, mid: [0, 0.1, 0], yaw: 0, pitch: top, yawBy: 0.06, pitchBy: -0.2, bars: fill(strokes), lift: 0.6, keep: true },
    { id: 'note', w: 12, h: (12 * page.h) / page.w, mid: [0, 0.08, 0], yaw: 0, pitch: top, bars: fill(note), lift: 0.5, arrive: true, pace: [3, 2], steady: 0.35, tilt: [0.12, -0.6], dye: 0.24 },
    { id: '2024', ...yearView, bars: year('4', false), out: year('4', true), lift: 0.9, arrive: true, flip: true, tilt: [-0.12, -0.6], whole: true },
    // 해가 바뀔 때는 성냥개비를 옮기듯 마지막 자리의 획만 통째로 옮겨 간다
    { id: '2025', ...yearView, bars: year('5', true), lift: 0.6, tilt: [0.06, -0.5], back: 0.16, keep: true },
    { id: '2026', ...yearView, bars: year('6', true), out: latest, lift: 0.6, tilt: [-0.06, -0.5], back: 0.16, keep: true },
    { id: 'team', w: 12, h: plateH, mid: [0, 0.1, 0], yaw: 0, pitch: top, bars: team, plates: boards, lift: 0, arrive: true, axis: [0.4, 1, 0, 0.6], tilt: [0.12, -0.6], back: 0.1, whole: true, keep: true },
    // 획 여덟 개만 있을 때 화면에 꽉 차도록 다가갔다가 물러나는 카메라는 renderer.ts에 있다
    { id: 'sign', ...logoView, mid: [0, 0, 0], pitch: top, bars: sign, plates: letters, lift: 0, arrive: true, pace: [2.6, 0.35], axis: teamRoom < 1 ? [0, 0.55, 0.2, 1] : [0, 0.6, 0.4, 1], tilt: [0.06, -0.45], keep: true },
  ];
}

/** 조각 하나 = 떠나는 자리와 닿는 자리(위치 3, 길이, 방향 3, 너비, 두께, 구른 각도, 모서리, 색과 귀퉁이), 차례, 겹칠 때의 높이 */
export const STRIDE = 26;

/** 한 모양에서 다음 모양으로 넘어가는 장면마다 조각을 한 벌씩 담는다 */
export function bake(shapes: Shape[]) {
  const data = new Float32Array((shapes.length - 1) * PIECES * STRIDE);
  let slot = range(PIECES); // slot[k] = k번 조각이 지금 모양에서 맡은 자리
  shapes.slice(1).forEach((next, f) => {
    const now = shapes[f];
    const from = slot.map(i => (now.out ?? now.bars)[i]);
    if (!next.keep) {
      const match = pair(now.bars, next.bars, 28);
      slot = slot.map(i => match.get(i)!);
    }
    slot.forEach((i, k) => {
      const to = next.bars[i];
      const pack = ({ p, d, len, thick, deep, color, round, corners = 15, stand }: Bar, flipped = false) => {
        // 반 바퀴 뒤집혀 닿는 조각은 위아래 귀퉁이가 바뀐다
        const bits = flipped ? ((corners & 3) << 2) | (corners >> 2) : corners;
        return [...p, len, ...d, thick, deep, stand ? Math.PI / 2 : 0, round, color + bits * 8];
      };
      data.set([...pack(from[k]), ...pack(to, next.flip), (next.arrive ? to : from[k]).wait, to.layer ?? k / PIECES], (f * PIECES + k) * STRIDE);
    });
  });
  return data;
}
