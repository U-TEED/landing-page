import { LOGO, LOGO_H, LOGO_W } from '../logo';
import { NOTE_PHONE, NOTE_WIDE, type NotePage } from './note';

// 로고의 하이픈(-) 하나가 이 페이지의 활자다. 같은 조각 176개가 자리만 옮겨 가며
// 하이픈 → 로고 → 수화기 → 전화 일곱 통의 답 28개 → NoteOn 필기의 낱말 → 2024·2025·2026 → 이름판 8장 → 로고의 가로획 8개가 된다.
// 처음 온 사람이 무엇인지 모를 모양은 그리지 않는다. 요일과 묻는 것, 연도는 src/content/home.ts의 글과 같아야 한다.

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

/** 로고를 쌓는 벽돌의 수. 남는 조각은 겹쳐 둔다 */
const BRICKS = 147;
/** 한 주의 기록: 날마다 전화 한 통, 한 통에 네 가지를 묻는다 */
const DAYS = 7;
const ASKS = 4;
/** 하루의 막대가 놓이는 차례가 다음 날의 차례에서 차지하는 몫 */
const SPREAD = 0.7;
/** 예시에서 약을 거른 날(월요일이 0). 사흘 이어지면 보호자에게 알린다 */
const MISSED = [3, 4, 5];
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
/** 글의 왼쪽 끝과 가운데 높이, 그리고 그 옆의 막대가 다 놓이는 차례 */
export interface Label { x: number; z: number; wait: number }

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
  /** 막대 옆에 적는 글의 자리. 요일 일곱 개, 묻는 것 네 개, 왼쪽 위 귀퉁이의 차례다(FlowStage.tsx) */
  labels?: Label[];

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

/** 옆에서 본 수화기의 윤곽. 손잡이가 위, 귀와 입이 닿는 양 끝이 아래다 */
const HANDSET = 'M0 20C0 6 20 0 50 0S100 6 100 20V40Q100 47 93 47H73Q66 47 66 40V31C66 24 60 20 50 20S34 24 34 31V40Q34 47 27 47H7Q0 47 0 40Z';
const [HANDSET_W, HANDSET_H, HANDSET_ROWS] = [100, 47, 16];
/** 비스듬히 돌려 놓은 수화기의 너비 */
const PHONE = 10;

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
export interface Stacks { logo: Brick[]; handset: Brick[] }
/** 로고를 쌓는 벽돌의 줄 수. 획의 굵기와 사이가 모두 세 줄씩으로 떨어진다 */
const ROWS = 15;

/** 윤곽을 정해진 수의 벽돌로 쌓는다. 가로줄로 훑어 칠해진 구간을 하이픈 비율로 나누고,
    모자라면 가장 긴 벽돌을 쪼개고 남으면 가장 짧은 벽돌을 합쳐 수를 맞춘다 */
function stack(paths: string[], w: number, h: number, rows: number, count: number): Brick[] {
  const inside = mask(w, h + 1, 6, ctx => paths.forEach(d => ctx.fill(new Path2D(d), 'evenodd')));
  const row = h / rows;
  const spans: { from: number; to: number; y: number; parts: number }[] = [];
  const fine = 0.16;
  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * row;
    let from = -1;
    for (let x = 0; x <= w + fine; x += fine) {
      const on = x <= w && inside(x, y);
      if (on && from < 0) from = x;
      if (!on && from >= 0) {
        if (x - from > row * 0.4) spans.push({ from, to: x, y, parts: Math.max(1, Math.round((x - from) / (row * HYPHEN))) });
        from = -1;
      }
    }
  }
  if (!spans.length) return [];
  const size = ({ from, to, parts }: (typeof spans)[number]) => (to - from) / parts;
  for (let left = count - spans.reduce((sum, { parts }) => sum + parts, 0); left; left -= Math.sign(left)) {
    const pool = left > 0 ? spans : spans.filter(({ parts }) => parts > 1);
    pool.reduce((best, span) => ((size(span) - size(best)) * left > 0 ? span : best)).parts += Math.sign(left);
  }
  return spans.flatMap(span => range(span.parts).map(k => ({ x: span.from + size(span) * (k + 0.5), y: span.y, half: size(span) / 2 })));
}

export const makeStacks = (): Stacks => ({
  logo: stack(LOGO, LOGO_W, LOGO_H, ROWS, BRICKS),
  handset: stack([HANDSET], HANDSET_W, HANDSET_H, HANDSET_ROWS, PIECES),
});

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
  const lines = page.words.trim().split('\n').sort((a, b) => parseFloat(a) - parseFloat(b));
  return lines.flatMap((line, i) => {
    const [y, h, color, ...words] = line.split(' ');
    const [mid, half] = [(+y - page.h / 2) * scale, (+h / 2) * scale * 0.86];
    return words.map(word => {
      const [l, r] = word.split('-').map(x => (+x - page.w / 2) * scale);
      // 위에서부터 한 줄씩, 줄 안에서는 왼쪽부터 써 내려간다. 두 단이면 나란히 써 내려간다
      return lay([l, r, mid - half, mid + half], half * 0.6, colors[color], (i + (l / scale / page.w + 0.5)) / lines.length);
    });
  });
}

export interface Room {
  /** ratio[f] = f번 모양이 놓일 자리의 가로:세로. 한 주의 기록, 연도, 이름판은 자리에 꽉 차게 짠다 */
  ratio: number[];
  /** 한 주의 기록에서 요일이 쓸 너비와 묻는 것이 쓸 높이. 자리의 너비에 대한 비율이다 */
  margin: [number, number];
  /** 첫 화면에서 글과 로고 사이의 빈 높이가 로고 높이의 몇 배인지. 로고가 떠올라도 글을 가리지 않을 만큼만 띄운다 */
  rise: number;
}

export function makeShapes(stacks: Stacks, phone: boolean, { ratio, margin, rise }: Room): Shape[] {
  /** 자리가 조각보다 적으면 같은 자리에 겹쳐 둔다 */
  const fill = (bars: Bar[]) => range(PIECES).map(i => bars[i % bars.length]);
  const top = Math.PI / 2;
  const [, , , callRoom, , yearRoom, , , teamRoom] = ratio;

  // 로고: 바닥에 서 있는 간판
  const scale = SIGN_W / LOGO_W;
  const row = (LOGO_H / ROWS) * scale;
  const X = (x: number) => (x - LOGO_W / 2) * scale;
  const Y = (y: number) => (LOGO_H - y) * scale;
  const [dashL, dashR, dashT, dashB] = STROKES[LEAD];
  const dashX = (dashL + dashR) / 2;
  const isDash = ({ x }: Brick) => x > dashL && x < dashR;
  const wall = fill(stacks.logo.map((brick): Bar => ({
    p: [X(brick.x), Y(brick.y), 0], d: [1, 0, 0], len: brick.half * scale, thick: row / 2, deep: row * 1.7,
    color: isDash(brick) ? KEY : INK, wait: brick.x / LOGO_W, round: (row / 2) * ROUND, stand: true,
  })));
  const far = Math.max(...stacks.logo.map(({ x }) => Math.abs(x - dashX)));
  const seed = fill(stacks.logo.map(({ x }): Bar => ({
    p: [X(dashX), Y((dashT + dashB) / 2), 0], d: [1, 0, 0], len: ((dashR - dashL) / 2) * scale, thick: ((dashB - dashT) / 2) * scale, deep: 0,
    color: KEY, wait: Math.abs(x - dashX) / far, round: ((dashB - dashT) / 2) * scale * ROUND, stand: true,
  })));
  const logoView = { w: SIGN_W, h: LOGO_H * scale, yaw: 0 };
  const signpost = { ...logoView, mid: [0, (LOGO_H * scale) / 2, 0] as Shape['mid'], pitch: 0 };

  // MCI Link의 전화: 로고의 벽돌이 자리를 옮겨 바닥에 내려놓은 수화기가 된다. 손잡이와 나란히 놓고 통째로 비스듬히 돌린다
  const tip = Math.SQRT1_2;
  const phoneS = PHONE / ((HANDSET_W + HANDSET_H) * tip);
  const phoneRow = (HANDSET_H / HANDSET_ROWS / 2) * phoneS;
  const seam = phoneRow * 0.1;
  const handset = stacks.handset.map(({ x, y, half }): Bar => {
    const [u, v] = [(x - HANDSET_W / 2) * phoneS, (y - HANDSET_H / 2) * phoneS];
    const deep = 0.5 + 0.42 * Math.min(1, Math.max(0, Math.abs(u) - 1.5)); // 귀와 입이 닿는 양 끝은 손잡이보다 두껍다
    return { p: [(u + v) * tip, deep, (u - v) * tip], d: [tip, 0, tip], len: half * phoneS - seam, thick: phoneRow - seam, deep, color: INK, wait: 0, round: phoneRow * ROUND };
  });

  // 전화가 남기는 한 주의 기록: 한 줄이 그날의 전화 한 통이고, 막대 하나가 답 하나다. 월요일부터 한 줄씩 놓인다
  const weekH = 12 / callRoom;
  const [daysW, asksH] = margin.map(share => share * 12);
  const [cellW, cellH] = [(12 - daysW) / ASKS, Math.max(0.1, weekH - asksH) / DAYS];
  const answerH = Math.min(cellH * 0.66, (cellW * 0.9) / HYPHEN);
  const X0 = (ask: number) => daysW - 6 + cellW * ask;
  const Z0 = (day: number) => asksH - weekH / 2 + cellH * (day + 0.5);
  const answers = range(DAYS).map(day => range(ASKS).flatMap(ask => {
    const missed = ask === 0 && MISSED.includes(day);
    const rect: Rect = [X0(ask), X0(ask) + cellW * 0.9, Z0(day) - answerH / 2, Z0(day) + answerH / 2];
    // 묻는 차례대로 왼쪽부터 놓인다
    return cut(rect, 3, 2, answerH * (missed ? 0.2 : 0.1), missed ? KEY : INK, i => (day + ((ask + (i % 3) / 3) / ASKS) * SPREAD) / DAYS, (answerH / 2) * ROUND)
      .map(bar => ({ ...bar, layer: (day + ask / ASKS) / DAYS }));
  }));
  // 수화기의 위쪽 조각부터 월요일이 된다. 답 28개는 여섯 조각씩이고, 남는 여덟 조각은 겹쳐 둔다
  const week: Bar[] = Array(PIECES);
  const high = range(PIECES).sort((i, j) => handset[i].p[2] - handset[j].p[2]);
  answers.forEach((answer, day) => {
    const ours = high.slice(Math.floor((day * PIECES) / DAYS), Math.floor(((day + 1) * PIECES) / DAYS)).sort((i, j) => handset[i].p[0] - handset[j].p[0]);
    answer.sort((a, b) => a.p[0] - b.p[0]);
    ours.forEach((i, k) => { week[i] = answer[Math.floor((k * answer.length) / ours.length)]; });
  });
  const labels: Label[] = [
    ...range(DAYS).map(day => ({ x: -6, z: Z0(day), wait: (day + SPREAD) / DAYS })),
    ...[...range(ASKS).map(X0), -6].map(x => ({ x, z: (asksH * 0.7 - weekH) / 2, wait: SPREAD / DAYS })),
  ];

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
    { id: 'handset', w: 12, h: 12, mid: [0, 0.6, 0], yaw: 0.16, pitch: 1, yawBy: -0.32, pitchBy: 0.28, bars: handset, lift: 1.4, tilt: [-0.2, 0.36] },
    { id: 'week', w: 12, h: weekH, mid: [0, 0.1, 0], yaw: 0, pitch: top, yawBy: 0.06, pitchBy: -0.2, bars: week, labels, lift: 0.6, arrive: true, pace: [3, 2], keep: true },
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
      data.set([...pack(from[k]), ...pack(to, next.flip), (next.arrive ? to : from[k]).wait, to.layer ?? from[k].layer ?? k / PIECES], (f * PIECES + k) * STRIDE);
    });
  });
  return data;
}
