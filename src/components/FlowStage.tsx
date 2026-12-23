'use client';

import { useEffect, useRef } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import { createRenderer, type Box, type Tone, type View } from '@/lib/flow/renderer';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** 첫 화면에서 하이픈 하나가 로고로 갈라지는 시간(ms). 그 전에 하이픈만 잠깐 보여 준다 */
const INTRO = 1400;
const INTRO_WAIT = 300;
/** 페이지를 연 지 이만큼(ms) 지나서야 준비됐으면 갈라지는 장면은 건너뛴다. globals.css .wordmark가 그때 로고를 보인다 */
const LATE = 2000;
/** 멈춘 로고 그림이 나타나는 시간(ms). globals.css .wordmark의 transition보다 조금 길다 */
const FADE = 200;
/** 스크롤·포인터가 멈추고 이만큼 지나면 그리기를 쉰다(배터리를 아끼려고) */
const REST = 1200;
/** 그림을 그리던 장치(GPU)를 빼앗기고 이만큼(ms) 안에 돌려받지 못하면 막대 없는 페이지로 바꾼다 */
const PATIENCE = 1500;

interface Stage {
  el: HTMLElement;
  tone: Tone;
  top: number;
  height: number;
  /** 화면에 붙어 있는 상자(.stage-pin)의 높이. 없으면 섹션 높이 */
  pin: number;
  /** 모양이 놓일 자리([data-spot]). y는 붙어 있는 상자 안에서의 위치 */
  spot: Box;
  /** 이 섹션이 차례로 보여 주는 모양의 수([data-shapes])와, 머무는 거리 가운데 모양이 바뀌는 데 쓰는 비율([data-turn]) */
  shapes: number;
  turn: number;
  /** 이 섹션의 모양으로 넘어오는 일을 화면 높이의 몇 배만큼 일찍 시작할지([data-early]) */
  early: number;
}

/** 이름판의 이름. x는 판의 왼쪽 끝에서, 나머지는 제 크기(px) */
interface Name { el: HTMLElement; x: number; w: number; h: number; font: number; left: number; top: number }

// 페이지 전체가 막대 한 벌로 이어지는 무대. 스크롤은 브라우저 기본 그대로이고, 글은 섹션과 함께 그냥 움직인다.
// 스크롤 위치가 막대의 모양(섹션의 data-shapes 순서 = lib/flow/formations.ts 순서)과 바탕색이 바뀌는 선을 정한다.
// 바탕은 섹션의 위 모서리를 따라 칼로 자른 듯 바뀌고, 그 선을 넘는 막대는 색이 바뀐다.
// 매 프레임 React 상태를 바꾸지 않고 캔버스와 style에 바로 쓴다
export default function FlowStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useThemeLang();
  const setThemeRef = useRef<((theme: 'dark' | 'light') => void) | null>(null);

  useEffect(() => { setThemeRef.current?.(theme); }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const root = document.documentElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia('(max-width: 600px)'); // Screen.tsx가 휴대폰용 캡처를 쓰는 조건과 같다
    const forced = window.matchMedia('(forced-colors: active)'); // 고대비 모드는 글자색만 바꾸고 막대는 그대로라 글이 묻힌다
    /** 읽던 자리: 섹션과 그 안에서 지나온 비율, 그때의 화면 크기 */
    let place = { k: 0, share: 0, size: '' };
    let stop = () => {};

    const start = () => {
      const plain = () => { root.classList.add('no-flow'); };
      if (forced.matches) { plain(); return; }
      root.classList.remove('no-flow');
      const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]')).map((el): Stage => ({
        el, tone: el.dataset.tone as Tone, top: 0, height: 0, pin: 0, spot: { x: 0, y: 0, w: 1, h: 1 },
        shapes: Number(el.dataset.shapes ?? 1), turn: Number(el.dataset.turn ?? 0), early: Number(el.dataset.early ?? 0),
      }));
      /** 모양 번호 → 섹션. 0번은 페이지를 열 때의 하이픈으로, 첫 화면 로고와 같은 자리다 */
      const owner = [0, ...stages.flatMap((stage, k) => Array<number>(stage.shapes).fill(k))];
      const end = owner.length - 1;
      /** 표시가 붙은 요소와, 그 요소가 있는 섹션의 첫 모양 번호 */
      const mark = (name: string) => {
        const el = document.querySelector<HTMLElement>(`[data-${name}]`);
        return { el, at: owner.indexOf(stages.findIndex(stage => el && stage.el.contains(el))) };
      };
      /** 조각이 지나가는 길목에 놓인 글. [data-after]는 조각이 다 지나간 뒤에 나타나고, [data-until]은 조각이 떠날 때 먼저 비켜 준다 */
      const passing = stages.flatMap(({ el }, k) => Array.from(el.querySelectorAll<HTMLElement>('[data-after], [data-until]')).map(text => {
        const leaves = text.hasAttribute('data-until');
        return { el: text, leaves, at: leaves ? owner.lastIndexOf(k) : owner.indexOf(k) };
      }));
      const roll = mark('roll');
      const cover = mark('cover');
      const plates = mark('names');
      const names = Array.from(plates.el?.querySelectorAll<HTMLElement>('.plate-name') ?? []).map((el): Name => ({ el, x: 0, w: 1, h: 1, font: 1, left: 0, top: 0 }));
      const closing = stages[stages.length - 1].el;
      const header = document.querySelector<HTMLElement>('.main-header');
      const themeColor = document.querySelector('meta[name="theme-color"]');

      let vh = 1;
      let bottom = 1;
      const measure = () => {
        for (const { el } of names) el.style.transform = '';
        vh = window.innerHeight;
        bottom = root.scrollHeight - vh;
        for (const stage of stages) {
          const box = stage.el.getBoundingClientRect();
          const pin = stage.el.querySelector<HTMLElement>('.stage-pin')?.getBoundingClientRect() ?? box;
          const spot = stage.el.querySelector<HTMLElement>('[data-spot]')!.getBoundingClientRect();
          stage.top = box.top + window.scrollY;
          stage.height = box.height;
          stage.pin = pin.height;
          stage.spot = { x: spot.left, y: spot.top - pin.top, w: spot.width, h: spot.height };
        }
        const board = plates.el?.getBoundingClientRect();
        for (const name of names) {
          const box = name.el.getBoundingClientRect();
          Object.assign(name, { x: box.left - board!.left, w: box.width, h: box.height, font: parseFloat(getComputedStyle(name.el).fontSize), left: box.left, top: box.top - board!.top });
        }
        // 첫 화면의 글과 로고 사이가 얼마나 비었는지. 떠오른 로고가 글을 가리지 않게 하려고 잰다
        const logo = stages[0].el.querySelector('[data-spot]')!;
        const texts = Array.from(logo.parentElement!.children).filter(el => el !== logo).map(el => el.getBoundingClientRect().bottom);
        const { top, height } = logo.getBoundingClientRect();
        return { ratio: owner.map(k => stages[k].spot.w / Math.max(1, stages[k].spot.h)), rise: (top - Math.max(...texts)) / Math.max(1, height) };
      };
      /** 글자를 크게 키웠거나 창이 아주 납작해서, 화면에 붙여 두면 글이 잘리는지 */
      const cramped = () => stages.some(({ el }) => {
        const pin = el.querySelector('.stage-pin');
        const texts = Array.from(pin?.querySelectorAll(':is(h1, h2, p):not(.years-roll *), .years-roll') ?? []).map(text => text.getBoundingClientRect());
        return pin && texts.some(({ height, bottom: low }) => height && low > pin.getBoundingClientRect().bottom + 1);
      });
      /** 막대 없는 페이지로 두고, 창 크기가 바뀌면 다시 해 본다 */
      const retreat = () => {
        plain();
        const width = window.innerWidth;
        const height = window.innerHeight;
        const again = () => { if (window.innerWidth !== width || Math.abs(window.innerHeight - height) > 120) { stop(); start(); } };
        window.addEventListener('resize', again);
        stop = () => window.removeEventListener('resize', again);
      };

      const room = measure();
      if (cramped()) { retreat(); return; }
      const renderer = createRenderer(canvas, phone.matches, room);
      if (!renderer) { plain(); return; }
      const reduce = calm.matches;

      const box = (shape: number): Box => {
        const { top, height, pin, spot } = stages[owner[shape]];
        const y = window.scrollY;
        return { ...spot, y: top + Math.min(Math.max(0, height - pin), Math.max(0, y - top)) + spot.y - y };
      };

      /** 스크롤 위치에서 지금 모양(at)과 모양마다 머문 정도(hold), 바탕이 바뀌는 선 */
      const read = () => {
        const y = window.scrollY;
        const hold: number[] = [0];
        let at = 1;
        let edge = canvas.clientHeight;
        let tones: [Tone, Tone] = [stages[0].tone, stages[0].tone];
        const enter = (stage: Stage) => stage.top - vh * (0.96 + stage.early);
        stages.forEach((stage, k) => {
          const next = stages[k + 1];
          // 마지막 화면은 붙어 있지 않다. 휴대폰 주소창이 접혀 화면이 길어진 만큼 일찍 끝에 닿는다
          const settle = next ? stage.top + vh * 0.02 : Math.min(stage.top - (canvas.clientHeight - stages[0].pin), bottom) - vh * 0.04;
          if (k) at += clamp((y - enter(stage)) / (settle - enter(stage)));
          const from = k ? settle : 0;
          const to = next ? enter(next) : bottom;
          // 머물기, 바뀌기, 머물기, ... 의 차례로 거리를 나눈다
          const rest = ((to - from) * (1 - stage.turn)) / stage.shapes;
          const turn = ((to - from) * stage.turn) / Math.max(1, stage.shapes - 1);
          for (let j = 0; j < stage.shapes; j++) {
            const a = from + (rest + turn) * j;
            if (j) at += clamp((y - (a - turn)) / turn);
            hold.push(clamp((y - a) / Math.max(1, rest)));
          }
          const line = stage.top - y;
          if (line <= 0) tones = [stage.tone, stage.tone];
          else if (line < canvas.clientHeight && k) { edge = line; tones = [stages[k - 1].tone, stage.tone]; }
        });
        return { at, hold, edge, tones, day: clamp(y / Math.max(1, bottom)) };
      };
      type State = ReturnType<typeof read>;

      /** 헤더는 자기 뒤에 깔린 바탕의 색을 따른다. 큰 로고가 화면에 있는 동안에는 작은 로고를 비운다 */
      const dress = ({ at, edge, tones }: State) => {
        if (!header) return;
        const tone = tones[edge < header.offsetHeight / 2 ? 1 : 0];
        if (header.dataset.tone !== tone) {
          header.dataset.tone = tone;
          themeColor?.setAttribute('content', getComputedStyle(header).getPropertyValue('--bg').trim());
        }
        const last = box(end);
        header.toggleAttribute('data-quiet', at < 1.35 || (at > end - 0.25 && last.y + last.h / 2 > header.offsetHeight));
      };

      let frame = 0;
      let before = 0;
      let activeUntil = 0;
      const begin = performance.now();
      const first = read();
      const intro = first.at < 1.01 && first.hold[1] < 0.05 && !reduce && begin < LATE;
      let { at, hold, day } = first;
      if (intro) at = 0;
      const pointer: [number, number] = [0, 0];
      const aim: [number, number] = [0, 0];
      let push = 0;
      let pushing = 0;
      let solidAt = 0;

      /** 이름은 이름판이 한 장씩 다 놓이는 대로 나타나고, 판이 로고의 가로획이 될 때까지 판을 타고 간다 */
      const ride = (view: View) => {
        const gone = at - plates.at;
        plates.el?.toggleAttribute('data-on', Math.abs(gone) < 0.03);
        const { w, y: top } = box(plates.at);
        names.forEach(({ el, x, w: width, h, font, left, top: down }, k) => {
          const plate = Math.abs(gone) < 1 ? view.plate(k) : null;
          const shown = plate ? (gone < 0 ? clamp((plate.set - 0.8) / 0.2) : 1 - clamp((gone - 0.72) / 0.12)) : 0;
          el.style.opacity = String(+shown.toFixed(3));
          if (!plate || !shown || Math.abs(gone) < 0.0005) { el.style.transform = ''; return; }
          const { rect: [l, r, t, b], y, along, across } = plate;
          const unit = 12 / w;
          // 획이 되면 글자는 획 높이의 0.6배로, 획보다 길면 그 안에 들어가게 줄인다
          const fit = Math.min(((b - t) * 0.6) / (font * unit), ((r - l) * 0.88) / (width * unit));
          const size = unit * (1 + (Math.min(1, fit) - 1) * Math.max(along, across));
          const inset = unit * x * (1 - along) + (r - l) * 0.06 * along;
          el.style.transform = view.lay(l + inset, y, (t + b - h * size) / 2, size, left, top + down);
        });
      };

      const paint = (state: State) => {
        // 멈춘 로고는 그림이 또렷하게 보이고, 움직이기 시작하면 막대가 이어받는다. 그림이 다 나타난 뒤에 막대를 거둔다
        const [opened, closed] = [at > 0.999 && at < 1.001 && hold[1] < 0.002, at > end - 0.004];
        stages[0].el.toggleAttribute('data-solid', opened);
        closing.toggleAttribute('data-solid', closed);
        if (!opened && !closed) solidAt = 0;
        else solidAt ||= performance.now();
        const view = renderer.draw({ at, hold, box, edge: state.edge, tones: state.tones, pointer, push, day, bars: !solidAt || (!reduce && performance.now() - solidAt < FADE) });
        // 글과 조각이 같은 자리를 동시에 쓰지 않는다. 막대가 글 뒤로 지나가며 잘려 보이지 않는다
        for (const { el, leaves, at: own } of passing) {
          const shown = leaves ? 1 - clamp((at - own - 0.1) / 0.14) : clamp((at - own + 0.18) / 0.14);
          el.style.opacity = String(+shown.toFixed(3));
          el.style.pointerEvents = shown ? '' : 'none';
        }
        // 연도 숫자가 바뀌는 만큼 글도 한 칸씩 굴러간다. 숫자가 다 모일 때 들어오고, 숫자가 흩어지기 시작하면 먼저 비켜 준다
        if (roll.el) {
          const turn = rolled(at - roll.at, roll.el.children.length - 1);
          Array.from(roll.el.children as HTMLCollectionOf<HTMLElement>).forEach((panel, k) => { panel.style.transform = `translate3d(0, calc(${(k - turn).toFixed(4)} * (100% + 48px)), 0)`; });
        }
        // 막대가 필기 자리에 다 놓이면 위에서부터 실제 화면이 덮고, 떠날 때는 아래부터 걷히며 다시 막대가 된다
        if (cover.el) {
          const { pin, spot } = stages[owner[cover.at]];
          const leaving = smooth(clamp((at - cover.at) * 3.2));
          const shown = Math.min(clamp((hold[cover.at] - 0.06) / 0.6), leaving ? clamp((pin - spot.y) / spot.h) * (1 - leaving) : 1);
          cover.el.style.clipPath = `inset(0 0 ${(100 - 100 * shown).toFixed(2)}% 0)`;
        }
        ride(view);
        dress(state);
      };

      const tick = (now: number) => {
        frame = 0;
        const dt = Math.min(0.05, Math.max(0, now - (before || now)) / 1000);
        before = now;
        const state = read();
        if (reduce) {
          // 움직임 줄이기: 넘어가는 과정 없이 가장 가까운 모양을 멈춘 채로 보여 준다
          at = Math.round(state.at);
          hold = state.hold.map((value, i) => (i === 1 ? 0 : i === end || i === cover.at ? 1 : value > 0.5 ? 1 : 0));
          day = at / end;
          paint(state);
          return;
        }
        const opening = intro ? clamp((now - begin - INTRO_WAIT) / INTRO) : 1;
        const goal = opening < 1 ? Math.max(state.at - 1, 0) + opening : state.at;
        // 휠이 뚝뚝 끊겨 들어와도 막대는 부드럽게 따라온다. 글과 스크롤 자체는 늦추지 않는다.
        // 메뉴나 뒤로 가기로 멀리 건너뛰면 사이의 모양을 훑지 않고 바로 그 자리에서 시작한다
        const follow = Math.abs(goal - at) > 1.5 ? 1 : 1 - Math.exp(-dt * (opening < 1 ? 18 : 9));
        at += (goal - at) * follow;
        hold = hold.map((value, i) => value + (state.hold[i] - value) * follow);
        day += (state.day - day) * follow;
        push += (pushing - push) * (1 - Math.exp(-dt * 12));
        pointer[0] += (aim[0] - pointer[0]) * (1 - Math.exp(-dt * 20));
        pointer[1] += (aim[1] - pointer[1]) * (1 - Math.exp(-dt * 20));
        paint(state);
        const settled = Math.abs(goal - at) < 0.0005 && hold.every((value, i) => Math.abs(value - state.hold[i]) < 0.0005);
        const fading = solidAt > 0 && now - solidAt < FADE * 2;
        if (now < activeUntil || opening < 1 || !settled || fading) frame = requestAnimationFrame(tick);
        else before = 0;
      };
      const wake = () => {
        activeUntil = performance.now() + REST;
        if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
      };

      const size = () => `${canvas.clientWidth}x${canvas.clientHeight}`;
      let fitted = '';
      const onScroll = () => {
        // 화면을 돌리는 중에 브라우저가 옮긴 스크롤은 읽던 자리로 치지 않는다
        if (size() === fitted) {
          const y = window.scrollY;
          const k = stages.reduce((now, stage, i) => (stage.top <= y + 1 ? i : now), 0);
          place = { k, share: (y - stages[k].top) / stages[k].height, size: fitted };
        }
        wake();
      };
      // 누를 수 있는 이름판만 마우스에 반응한다
      const onPointer = (event: PointerEvent) => {
        const over = event.pointerType === 'mouse' && plates.el && (event.target as Element).closest?.('button') && plates.el.contains(event.target as Element) ? 1 : 0;
        if (over) {
          aim[0] = (event.clientX / window.innerWidth) * 2 - 1;
          aim[1] = 1 - (event.clientY / canvas.clientHeight) * 2;
          if (!pushing && push < 0.05) { pointer[0] = aim[0]; pointer[1] = aim[1]; }
        }
        if (over || pushing) wake();
        pushing = over;
      };
      const onLeave = () => { if (pushing) wake(); pushing = 0; };
      // 키보드로 이름판이나 아직 나타나지 않은 글에 들어오면, 막대가 다 모여 글이 보이는 자리까지 페이지를 맞춘다
      const onFocus = (event: FocusEvent) => {
        const text = (event.target as Element).closest('[data-after], [data-names]');
        const k = stages.findIndex(({ el }) => text && el.contains(text));
        if (k < 0) return;
        const gone = read().at - owner.indexOf(k);
        if (gone < -0.02 || (gone > 0.02 && text === plates.el)) window.scrollTo({ top: stages[k].top + vh * 0.04, behavior: 'instant' });
      };
      // 다른 앱이 GPU를 빼앗아도 곧 돌려받는 일이 많다. 잠깐 기다렸다가 돌아오면 그 자리에서 다시 시작한다
      const onLost = (event: Event) => {
        event.preventDefault();
        stop();
        const timer = setTimeout(plain, PATIENCE);
        const back = () => { stop(); start(); };
        canvas.addEventListener('webglcontextrestored', back, { once: true });
        stop = () => { clearTimeout(timer); canvas.removeEventListener('webglcontextrestored', back); };
      };

      stages[0].el.toggleAttribute('data-ready', true);
      setThemeRef.current = next => { renderer.setTheme(next); if (header) header.dataset.tone = ''; wake(); };
      renderer.setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
      // 캔버스 크기를 바꾸면 그림이 지워지므로 그 자리에서 바로 다시 그린다
      const fit = () => {
        const now = measure();
        if (cramped()) { stop(); retreat(); return; }
        // 화면을 돌리거나 창 크기를 바꾸면 섹션의 높이가 달라진다. 읽던 자리로 되돌린다
        if (place.size && place.size !== size()) window.scrollTo({ top: stages[place.k].top + stages[place.k].height * place.share, behavior: 'instant' });
        fitted = size();
        place.size &&= fitted;
        renderer.resize(now);
        cancelAnimationFrame(frame);
        activeUntil = performance.now() + REST;
        tick(performance.now());
      };
      const observer = new ResizeObserver(fit);
      stop = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointer);
        root.removeEventListener('pointerleave', onLeave);
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('visibilitychange', wake);
        canvas.removeEventListener('webglcontextlost', onLost);
        setThemeRef.current = null;
        for (const panel of Array.from((roll.el?.children ?? []) as HTMLCollectionOf<HTMLElement>)) panel.style.transform = '';
        for (const { el } of names) { el.style.transform = ''; el.style.opacity = ''; }
        for (const { el } of passing) { el.style.opacity = ''; el.style.pointerEvents = ''; }
        if (cover.el) cover.el.style.clipPath = '';
        if (header) {
          header.removeAttribute('data-quiet');
          header.dataset.tone = 'base';
          themeColor?.setAttribute('content', getComputedStyle(header).getPropertyValue('--bg').trim());
        }
      };
      fit();
      observer.observe(document.body);
      observer.observe(canvas);
      for (const { el } of stages) observer.observe(el.querySelector('[data-spot]')!);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      document.addEventListener('focusin', onFocus);
      document.addEventListener('visibilitychange', wake);
      canvas.addEventListener('webglcontextlost', onLost);
    };

    start();
    // 설정이나 휴대폰·PC 배치가 바뀌면 그 자리에서 다시 시작한다
    const restart = () => { stop(); start(); };
    const queries = [calm, phone, forced];
    for (const query of queries) query.addEventListener('change', restart);
    return () => { for (const query of queries) query.removeEventListener('change', restart); stop(); };
  }, []);

  return <canvas ref={canvasRef} className="flow-canvas" aria-hidden="true" />;
}

/** 숫자가 넘어가는 동안만 글이 굴러가게, 칸과 칸 사이를 완만하게 잇는다. -1은 첫 칸이 들어오기 전, last + 1은 마지막 칸이 나간 뒤다 */
function rolled(position: number, last: number) {
  const x = position < 0 ? Math.max(-1, position / 0.3) : position > last ? last + Math.min(1, (position - last) / 0.3) : position;
  const whole = Math.floor(x);
  return whole + smooth(x - whole);
}
