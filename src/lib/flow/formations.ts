// 로고의 하이픈(-) 막대 하나가 이 페이지의 단위다. 같은 막대들이 스크롤에 따라 자리만 바꿔
// 로고 → 물결 → 조사한 147명 → 네 팀 → 필기 → 연혁 → 팀원 8명 → 다시 로고로 이어진다.
// 숫자(141·6·4·8)는 src/content/home.ts의 사실과 같아야 한다.

/** 막대 하나 = 위치 3, 반길이, 방향 3, 반두께, 색 번호, 떠나는 순서(출발 지연), 예비 2 */
export const FLOATS = 12;

export const INK = 0;
export const BLUE = 1;
export const RED = 2;
export const YELLOW = 3;
export const DIM = 4;

export interface View {
  /** 이 크기가 화면에 다 들어오도록 거리를 맞춘다 */
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  /** 화면 중심에서 옮길 거리(-1~1) */
  x: number;
  y: number;
  /** 머무는 동안(0~1) 더 도는 각도와 앞으로 나아가는 거리 */
  yawBy?: number;
  pitchBy?: number;
  travel?: number;
  wave?: number;
  /** 글이 많은 곳에서 배경 쪽으로 가라앉히는 정도(0~1) */
  dim?: number;
}

export interface Formation {
  id: string;
  wide: View;
  tall: View;
  /** 이 모양으로 넘어올 때 흩날리는 정도. 기본 1이고, 0에 가까우면 흩날리지 않고 곧장 옮겨 간다 */
  loose?: number;
  /** 이 모양으로 넘어올 때 앞 모양의 wait 순서를 지키는 정도. 기본 0.55이고, 나머지는 제각각 떠난다 */
  order?: number;
  /** 앞 모양의 i번 막대가 그대로 이 모양의 i번이 된다 */
  keep?: boolean;
  /** 넘어오는 길 한가운데에서 거쳐 가는 모양. 멈추지 않고 지나간다 */
  via?: (i: number, n: number, bar: Bar) => void;
  put: (i: number, n: number, bar: Bar) => void;
}

interface Bar {
  p: [number, number, number];
  d: [number, number, number];
  len: number;
  thick: number;
  color: number;
  /** 다음 모양으로 떠나는 순서(0~1). 정하지 않으면 왼쪽부터 떠난다 */
  wait?: number;
}

const blank = (): Bar => ({ p: [0, 0, 0], d: [1, 0, 0], len: 0.1, thick: 0.03, color: INK });

// public/images/U-TEED.svg와 같은 윤곽(213x43)
const LOGO = [
  'M25.4233 1.38989C25.4233 0.622273 26.0456 0 26.8132 0H33.9364C34.704 0 35.3263 0.622273 35.3263 1.38989V27.0449C35.3263 36.4266 28.2031 42.4784 17.6631 42.5073C7.0363 42.4784 0 36.4266 0 27.0449V1.38989C0 0.622273 0.622273 0 1.38989 0H8.45514C9.22275 0 9.84503 0.622273 9.84503 1.38989V26.2341C9.84503 30.6644 13.0012 33.8785 17.6631 33.8785C22.2961 33.8785 25.4523 30.6644 25.4233 26.2341V1.38989Z',
  'M60.2863 17.1998C61.0539 17.1998 61.6762 17.8221 61.6762 18.5897V23.3385C61.6762 24.1061 61.0539 24.7284 60.2863 24.7284H43.7235C42.9559 24.7284 42.3336 24.1061 42.3336 23.3385V18.5897C42.3336 17.8221 42.9559 17.1998 43.7235 17.1998H60.2863Z',
  'M67.5253 8.04976C66.7577 8.04976 66.1354 7.42748 66.1354 6.65987V1.38989C66.1354 0.622272 66.7577 0 67.5253 0H100.014C100.781 0 101.404 0.622273 101.404 1.38989V6.65987C101.404 7.42748 100.781 8.04976 100.014 8.04976H90.053C89.2854 8.04976 88.6631 8.67203 88.6631 9.43964V40.5383C88.6631 41.3059 88.0409 41.9282 87.2732 41.9282H80.2659C79.4983 41.9282 78.876 41.3059 78.876 40.5383V9.43964C78.876 8.67203 78.2537 8.04976 77.4861 8.04976H67.5253Z',
  'M107.716 41.9282C106.949 41.9282 106.326 41.3059 106.326 40.5383V1.38988C106.326 0.622271 106.949 0 107.716 0H133.95C134.718 0 135.34 0.622273 135.34 1.38989V6.65987C135.34 7.42748 134.718 8.04976 133.95 8.04976H117.561C116.794 8.04976 116.171 8.67203 116.171 9.43964V15.5204C116.171 16.288 116.794 16.9103 117.561 16.9103H132.445C133.212 16.9103 133.834 17.5326 133.834 18.3002V23.5701C133.834 24.3378 133.212 24.96 132.445 24.96H117.561C116.794 24.96 116.171 25.5823 116.171 26.3499V32.4886C116.171 33.2562 116.794 33.8785 117.561 33.8785H134.008C134.776 33.8785 135.398 34.5007 135.398 35.2684V40.5383C135.398 41.306 134.776 41.9282 134.008 41.9282H107.716Z',
  'M143.042 41.9282C142.275 41.9282 141.653 41.3059 141.653 40.5383V1.38988C141.653 0.622271 142.275 0 143.042 0H169.277C170.044 0 170.666 0.622273 170.666 1.38989V6.65987C170.666 7.42748 170.044 8.04976 169.277 8.04976H152.887C152.12 8.04976 151.498 8.67203 151.498 9.43964V15.5204C151.498 16.288 152.12 16.9103 152.887 16.9103H167.771C168.538 16.9103 169.161 17.5326 169.161 18.3002V23.5701C169.161 24.3378 168.538 24.96 167.771 24.96H152.887C152.12 24.96 151.498 25.5823 151.498 26.3499V32.4886C151.498 33.2562 152.12 33.8785 152.887 33.8785H169.334C170.102 33.8785 170.724 34.5007 170.724 35.2684V40.5383C170.724 41.306 170.102 41.9282 169.334 41.9282H143.042Z',
  'M192.325 41.9282H178.369C177.601 41.9282 176.979 41.3059 176.979 40.5383V1.38988C176.979 0.622271 177.601 0 178.369 0H192.325C205.124 0 213 7.84706 213 20.9641C213 34.0522 205.124 41.9282 192.325 41.9282ZM186.824 32.0832C186.824 32.8508 187.446 33.4731 188.214 33.4731H191.978C199.159 33.502 203.097 30.0563 203.097 20.9641C203.097 11.843 199.159 8.42618 191.862 8.39723H188.214C187.446 8.39723 186.824 9.0195 186.824 9.78711V32.0832Z',
];

const TAU = Math.PI * 2;
/** 황금각(라디안). 막대를 둘레에 고르게 흩어 놓는다 */
const GOLDEN = 2.39996;

/** 새로고침해도 같은 모양이 되도록 씨앗을 고정한 난수 */
export function makeRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 로고 윤곽을 가로줄로 훑어, 줄마다 칠해진 구간을 막대로 꼭 맞게 나눈다 */
export function logoBars(rows: number) {
  const S = 6;
  const canvas = document.createElement('canvas');
  canvas.width = 213 * S;
  canvas.height = 43 * S;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.scale(S, S);
  for (const d of LOGO) ctx.fill(new Path2D(d), 'evenodd');
  const { data, width } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const scale = 10 / 213;
  const step = 42.2 / rows;
  const bars: { x: number; y: number; half: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * step;
    const line = Math.round(y * S) * width;
    let start = -1;
    for (let x = 0; x <= width; x++) {
      const on = x < width && data[(line + x) * 4 + 3] > 127;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        const from = start / S;
        const length = (x - start) / S;
        const parts = Math.max(1, Math.round(length / 5));
        for (let k = 0; k < parts; k++) {
          bars.push({
            x: (from + ((k + 0.5) * length) / parts - 106.5) * scale,
            y: (21.1 - y) * scale,
            half: (length / parts / 2) * scale * 0.93,
          });
        }
        start = -1;
      }
    }
  }
  return bars;
}

/** 로고에서 하이픈의 가로 가운데와 반너비 */
const DASH = (52 - 106.5) * (10 / 213);
const DASH_HALF = 0.52;

/** 팀원 8명 가운데 파란 막대. 로고의 하이픈과 가장 가까운 자리다 */
const LEAD = 2;

/** 여덟 명이 어깨를 맞댄 긴 막대. 팀 모양의 막대들이 앞뒤를 지킨 채 이웃과 이어지고, 양 끝 사람의 바깥쪽이 둥근 끝이 된다 */
function join(i: number, n: number, b: Bar) {
  const [w, h, r] = [8.4, 2.5, 0.6];
  const j = Math.floor(i / 8);
  const k = Math.sqrt(1712 / n); // 휴대폰은 막대 수가 적은 만큼 굵게 그린다
  // 세로로는 아래 가운데에서 겉면을 타고 위 가운데까지: 높이 y, 두께 중심에서 겉면까지의 거리 q
  const arc = (Math.PI / 2) * r;
  const side = h - r * 2;
  const s = ((j + 0.5) / Math.ceil(n / 8)) * (arc * 2 + side);
  const bend = s < arc ? s / r : s > arc + side ? Math.PI - (s - arc - side) / r : Math.PI / 2;
  const q = r * Math.sin(bend);
  const y = s < arc ? -side / 2 - r * Math.cos(bend) : s > arc + side ? side / 2 - r * Math.cos(bend) : s - arc - side / 2;
  // 가로로는 왼쪽 끝에서 앞면(또는 뒷면)을 따라 오른쪽 끝까지
  const a = (j * GOLDEN) % TAU;
  const front = a < Math.PI ? 1 : -1;
  const across = front > 0 ? 1 - a / Math.PI : a / Math.PI - 1;
  const flat = w - r * 2;
  const along = (((i % 8) + across) / 8 - 0.5) * (flat + arc * 2);
  const over = Math.max(0, Math.abs(along) - flat / 2) / r; // 둥근 끝을 돈 각도(0~π/2)
  const sign = Math.sign(along);
  b.p = [sign * (Math.min(Math.abs(along), flat / 2) + q * Math.sin(over)), y, front * q * Math.cos(over)];
  b.d = [Math.cos(over), 0, -front * sign * Math.sin(over)];
  const round = Math.min(1, over);
  b.len = (0.23 - 0.05 * round) * k;
  b.thick = (0.05 + 0.006 * round) * k;
  b.color = BLUE;
}

/** from의 막대를 to의 가까운 자리와 잇는다: 왼쪽부터 얇게 썰고, 조각마다 아래부터 줄 세운 차례대로 짝짓는다 */
function pair(from: number[], to: number[], at: Bar[], slot: Bar[], slices: number) {
  const rank = (list: number[], bars: Bar[]) => {
    const order = [...list].sort((i, j) => bars[i].p[0] - bars[j].p[0]);
    const slice = new Map(order.map((i, k) => [i, Math.floor((k * slices) / order.length)]));
    return order.sort((i, j) => slice.get(i)! - slice.get(j)! || bars[i].p[1] - bars[j].p[1]);
  };
  const [a, b] = [rank(from, at), rank(to, slot)];
  return a.map((i, k): [number, number] => [i, b[Math.floor((k * b.length) / a.length)]]);
}

export function makeFormations(logo: { x: number; y: number; half: number }[], rows: number, n: number): Formation[] {
  const rnd = makeRandom(20260501);
  const around = () => (rnd() - 0.5) * 2;
  const row = (42.2 / rows) * (10 / 213);
  const putLogo: Formation['put'] = (i, _, b) => {
    const bar = logo[i % logo.length];
    const layers = n / logo.length;
    const layer = Math.floor(i / logo.length);
    b.p = [bar.x, bar.y, (layers / 2 - 0.5 - layer) * row * 1.5];
    b.len = bar.half;
    b.thick = row * 0.43;
    b.color = layer === layers - 1 ? BLUE : INK;
  };
  // 마지막 로고: 파란 한 명은 하이픈이, 나머지 일곱 명은 글자가 된다
  const all = (put: Formation['put']) => Array.from({ length: n }, (_, i) => { const b = blank(); put(i, n, b); return b; });
  const slots = all(putLogo);
  const ids = slots.map((_, i) => i);
  const isDash = (i: number) => Math.abs(slots[i].p[0] - DASH) < DASH_HALF;
  const white = ids.filter(i => i % 8 !== LEAD);
  // 글자 자리가 흰 막대보다 조금 많다. 모자란 만큼은 보이지 않는 안쪽 겹에서 고르게 비운다
  const letters = ids.filter(i => !isDash(i));
  const inner = letters.filter(i => i >= logo.length && i < n - logo.length);
  const spare = Math.max(0, letters.length - white.length);
  const empty = new Set(inner.filter((_, k) => Math.floor(((k + 1) * spare) / inner.length) > Math.floor((k * spare) / inner.length)));
  const joined = all(join);
  const home = new Map([
    ...pair(ids.filter(i => i % 8 === LEAD), ids.filter(isDash), joined, slots, 6),
    ...pair(white, letters.filter(i => !empty.has(i)), joined, slots, 42),
  ]);

  return [
    {
      // 페이지를 열 때 한 번: 흩어진 막대가 로고로 모인다
      id: 'scatter',
      wide: { w: 13, h: 7, yaw: -0.9, pitch: 0.3, x: 0, y: 0.2 },
      tall: { w: 10.6, h: 7, yaw: -0.9, pitch: 0.3, x: 0, y: 0.3 },
      put: (_, __, b) => {
        b.p = [around() * 11, around() * 6, around() * 7];
        b.d = [rnd() + 0.2, around(), around()];
        b.len = 0.09;
        b.thick = 0.02;
      },
    },
    {
      id: 'logo',
      wide: { w: 11.6, h: 5.4, yaw: -0.2, pitch: 0.1, x: 0, y: 0.26, yawBy: 0.75, pitchBy: 0.2 },
      tall: { w: 10.9, h: 5, yaw: -0.24, pitch: 0.12, x: 0, y: 0.3, yawBy: 0.75, pitchBy: 0.2 },
      put: putLogo,
    },
    {
      id: 'wave',
      wide: { w: 12, h: 6, yaw: 0.35, pitch: 0.42, x: 0, y: -0.64, yawBy: 0.35, wave: 0.32, travel: 1.5 },
      tall: { w: 7.5, h: 7, yaw: 0.35, pitch: 0.42, x: 0, y: -0.45, yawBy: 0.35, wave: 0.32, travel: 1.5 },
      put: (i, n, b) => {
        const lanes = 26;
        const lane = i % lanes;
        const u = Math.floor(i / lanes) / (n / lanes);
        const x = (u - 0.5) * 22 + rnd() * 0.2;
        const z = (lane - lanes / 2) * 0.34;
        const k = x * 0.55 + lane * 0.16;
        b.p = [x, Math.sin(k) * 0.7 + Math.cos(z * 0.5) * 0.3, z];
        b.d = [1, Math.cos(k) * 0.385, 0];
        b.len = 0.11;
        b.thick = 0.028;
        b.color = lane % 9 === 4 ? BLUE : INK;
      },
    },
    {
      // 보호자 141명과 의료진 6명. 서 있는 막대 하나가 한 사람
      id: 'people',
      wide: { w: 16, h: 6.6, yaw: 0.2, pitch: 0.62, x: 0.42, y: -0.04, yawBy: 0.9 },
      tall: { w: 9.4, h: 6, yaw: 0.2, pitch: 0.66, x: 0, y: 0.45, yawBy: 0.9 },
      put: (i, n, b) => {
        if (i < 147) {
          const r = Math.sqrt(i + 0.6) * 0.355;
          const a = i * 2.39996;
          b.p = [Math.cos(a) * r, 0.3, Math.sin(a) * r];
          b.d = [0, 1, 0];
          b.len = 0.3;
          b.thick = 0.085;
          b.color = i < 6 ? BLUE : INK;
          return;
        }
        const ring = Math.floor(rnd() * 11);
        const r = 0.7 + ring * 0.42;
        const a = rnd() * TAU;
        b.p = [Math.cos(a) * r, -0.06, Math.sin(a) * r];
        b.d = [-Math.sin(a), 0, Math.cos(a)];
        b.len = 0.05;
        b.thick = 0.009;
        b.color = DIM;
      },
    },
    {
      // 네 팀이 한 줄로 꼬인다
      id: 'teams',
      wide: { w: 17.5, h: 6.4, yaw: -0.5, pitch: 0.1, x: 0.46, y: 0, yawBy: 0.3, pitchBy: 1.7 },
      tall: { w: 7.6, h: 5.4, yaw: -0.5, pitch: 0.1, x: 0, y: 0.36, yawBy: 0.55, pitchBy: 1.7 },
      put: (i, n, b) => {
        const strand = i % 4;
        const u = Math.floor(i / 4) / (n / 4);
        const open = Math.pow(1 - u, 1.4);
        const spread = 0.3 + open * 1.75;
        const a = strand * (TAU / 4) + u * u * 9;
        const jr = Math.sqrt(rnd()) * (0.1 + open * 0.16);
        const ja = rnd() * TAU;
        b.p = [(u - 0.5) * 11, Math.cos(a) * spread + Math.cos(ja) * jr, Math.sin(a) * spread + Math.sin(ja) * jr];
        const turn = 18 * u * spread * 0.09;
        b.d = [1, -Math.sin(a) * turn, Math.cos(a) * turn];
        b.len = 0.13;
        b.thick = 0.034;
        b.color = strand === 1 ? BLUE : strand === 3 ? DIM : INK;
      },
    },
    {
      // NoteOn: 왼쪽은 강의안 줄, 오른쪽은 빨강·파랑·노랑 필기
      id: 'notes',
      wide: { w: 15, h: 7.6, yaw: -0.5, pitch: 0.16, x: 0.46, y: 0, yawBy: 0.55 },
      tall: { w: 7.8, h: 6.5, yaw: -0.42, pitch: 0.16, x: 0, y: 0.52, yawBy: 0.4 },
      put: (i, n, b) => {
        const sheets = 3;
        const sheet = i % sheets;
        const k = Math.floor(i / sheets);
        const per = Math.ceil(n / sheets);
        const lines = 30;
        const line = k % lines;
        const slots = Math.ceil(per / lines);
        const slot = Math.floor(k / lines);
        const x = ((slot + 0.5) / slots - 0.5) * 9.4;
        const gap = line % 6 === 5;
        b.p = [x, (lines / 2 - line - 0.5) * 0.23, -sheet * 1.5];
        b.len = (9.4 / slots / 2) * (gap ? 0.15 : 0.62 + rnd() * 0.26);
        b.thick = gap ? 0.008 : 0.034;
        b.color = x > 0.6 ? [RED, BLUE, YELLOW, BLUE, RED][Math.floor(line / 6)] : sheet === 0 ? INK : DIM;
      },
    },
    {
      // 연혁: 해마다 문 하나. 스크롤하면 2024·2025·2026의 문을 지난다
      id: 'years',
      wide: { w: 8, h: 6.6, yaw: 0, pitch: 0, x: 0, y: 0, yawBy: 0.12, travel: 26, dim: 0.6 },
      tall: { w: 5.6, h: 8.4, yaw: 0, pitch: 0, x: 0, y: 0, yawBy: 0.1, travel: 26, dim: 0.78 },
      put: (i, n, b) => {
        const gate = i % 3 === 0;
        const a = rnd() * TAU;
        const z = gate ? -3 - (i % 9 / 3) * 12 : 5 - rnd() * 42;
        const r = gate ? 4.1 + rnd() * 0.5 : 4.4 + rnd() * 1.8;
        b.p = [Math.cos(a) * r * 1.25, Math.sin(a) * r, z];
        b.d = gate ? [-Math.sin(a) * 1.25, Math.cos(a), 0] : [0, 0, 1];
        b.len = gate ? 0.2 : 0.34;
        b.thick = gate ? 0.05 : 0.018;
        b.color = gate ? BLUE : INK;
      },
    },
    {
      // 팀원 8명. 147명과 같은 모양의 서 있는 막대
      id: 'team',
      wide: { w: 16.6, h: 6.6, yaw: 0.5, pitch: 0.2, x: 0.4, y: 0.02, yawBy: -0.8 },
      tall: { w: 8.8, h: 6, yaw: 0.45, pitch: 0.22, x: 0, y: 0.38, yawBy: -0.7 },
      put: (i, n, b) => {
        const who = i % 8;
        const u = Math.floor(i / 8) / (n / 8);
        const y = (u - 0.5) * 3.2;
        const end = Math.max(0, Math.abs(y) - 1.22);
        const r = Math.sqrt(Math.max(0.004, 0.38 * 0.38 - end * end));
        const a = Math.floor(i / 8) * GOLDEN;
        b.p = [(who - 3.5) * 1.06 + Math.cos(a) * r, y + (who % 2) * 0.42 - 0.2, Math.sin(a) * r + (who % 2) * -0.7];
        b.d = [Math.abs(Math.sin(a)) + 0.05, 0, (Math.sin(a) > 0 ? -1 : 1) * Math.cos(a)];
        b.len = 0.16;
        b.thick = 0.062;
        b.color = who === LEAD ? BLUE : INK;
        b.wait = Math.abs(who - LEAD) / (7 - LEAD);
      },
    },
    {
      // 마지막: 파란 한 명이 먼저 움직이고, 이웃이 차례로 어깨를 맞대며 이어져 로고가 된다.
      // 자리는 문의 글 옆(세로 화면은 위)의 [data-spot]. y는 그 자리가 올라올 때까지 기다리는 높이(renderer.ts의 settle)
      id: 'sign',
      wide: { w: 10.3, h: 3.4, yaw: -0.95, pitch: 0.28, x: 0, y: 0.02, yawBy: 0.92, pitchBy: -0.08 },
      tall: { w: 10.4, h: 2.5, yaw: -0.85, pitch: 0.28, x: 0, y: 0.38, yawBy: 0.82, pitchBy: -0.08 },
      loose: 0.08,
      order: 0.85,
      keep: true,
      via: join,
      put: (i, _, b) => {
        Object.assign(b, slots[home.get(i)!]);
        if (i % 8 === LEAD) b.color = BLUE;
      },
    },
  ];
}

/** 모든 모양을 한 버퍼에 담는다. 맨 뒤 한 벌은 거쳐 가는 모양(via)이다 */
export function bake(formations: Formation[], n: number) {
  const out = new Float32Array((formations.length + 1) * n * FLOATS);
  // 막대 번호와 자리를 섞어, 모양이 바뀔 때 옆 막대끼리 뭉쳐 다니지 않게 한다
  const rnd = makeRandom(7);
  let order: number[] = [];
  const write = (put: Formation['put'], f: number) => {
    for (let i = 0; i < n; i++) {
      const bar = blank();
      put(i, n, bar);
      const l = Math.hypot(...bar.d) || 1;
      const flip = bar.d[0] < 0 ? -1 : 1; // 막대는 앞뒤가 같으니 항상 +x 쪽을 보게 해 반 바퀴 튀는 회전을 막는다
      out.set(
        [...bar.p, bar.len, (bar.d[0] / l) * flip, (bar.d[1] / l) * flip, (bar.d[2] / l) * flip, bar.thick, bar.color, Math.min(1, Math.max(0, bar.wait ?? bar.p[0] / 12 + 0.5)), 0, 0],
        (f * n + order[i]) * FLOATS,
      );
    }
  };
  formations.forEach((formation, f) => {
    if (!formation.keep) {
      order = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    write(formation.put, f);
    if (formation.via) write(formation.via, formations.length);
  });
  return out;
}
