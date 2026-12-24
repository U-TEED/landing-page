'use client';

import { useEffect, useRef } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import { mciLink } from '@/content/home';
import { members } from '@/content/team';
import { createRenderer, SPARE, type Box, type Seat, type Tone, type View } from '@/lib/flow/renderer';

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
/** 스크롤에 묶은 움직임(slide)이 맡는 거리(px). 페이지보다 길기만 하면 된다 */
const REACH = 100000;
/** 다음 모양이 다 놓이기 전에 조각이 다시 글과 함께 움직이는 구간. 넘어오는 거리에 대한 비율이다 */
const LANDING = 0.07;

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

/** 이름판의 이름과, 움직이는 동안 그 이름을 대신하는 글(rider). x는 판의 왼쪽 끝에서, y는 판의 가운데 높이에서 잰 자리, 나머지는 제 크기(px) */
interface Name { el: HTMLElement; rider: HTMLElement; x: number; y: number; w: number; h: number; font: number }

/** 한 주의 기록에서 막대 옆에 적는 글: 요일, 묻는 것, 그리고 귀퉁이의 '예시' */
const WEEK = [...mciLink.week.days, ...mciLink.week.asks, mciLink.week.sample];

// 페이지 전체가 막대 한 벌로 이어지는 무대. 스크롤은 브라우저 기본 그대로이고, 글은 섹션과 함께 그냥 움직인다.
// 스크롤 위치가 막대의 모양(섹션의 data-shapes 순서 = lib/flow/formations.ts 순서)과 바탕색이 바뀌는 선을 정한다.
// 바탕은 섹션의 위 모서리를 따라 칼로 자른 듯 바뀌고, 그 선을 넘는 막대는 색이 바뀐다.
// 매 프레임 React 상태를 바꾸지 않고 캔버스와 style에 바로 쓴다
export default function FlowStage() {
  const carrierRef = useRef<HTMLDivElement>(null);
  const { theme } = useThemeLang();
  const setThemeRef = useRef<((theme: 'dark' | 'light') => void) | null>(null);

  useEffect(() => { setThemeRef.current?.(theme); }, [theme]);

  useEffect(() => {
    const carrier = carrierRef.current;
    if (!carrier) return;
    const floor = carrier.firstElementChild as HTMLElement;
    const [canvas, riders, board] = [floor.querySelector('canvas')!, floor.querySelector('.flow-names')!, floor.querySelector('.flow-week')!];
    const spills = floor.querySelectorAll<HTMLElement>('.flow-spill');
    const root = document.documentElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia('(max-width: 600px)'); // Screen.tsx가 휴대폰용 캡처를 쓰는 조건과 같다
    const forced = window.matchMedia('(forced-colors: active)'); // 고대비 모드는 글자색만 바꾸고 막대는 그대로라 글이 묻힌다
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'));
    /** 읽던 자리: 섹션과 그 안에서 지나온 비율, 그때의 화면 크기(막대 없는 페이지에서는 'plain') */
    let place = { k: 0, share: 0, size: '' };
    const note = (size: string) => {
      const boxes = sections.map(el => el.getBoundingClientRect());
      const k = boxes.reduce((now, { top }, i) => (top <= 1 ? i : now), 0);
      place = { k, share: -boxes[k].top / Math.max(1, boxes[k].height), size };
    };
    /** 섹션의 높이가 달라졌을 때 읽던 자리로 되돌린다 */
    const recall = () => {
      const { top, height } = sections[place.k].getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + top + height * place.share, behavior: 'instant' });
    };
    const plain = () => { root.classList.add('no-flow'); };
    let stop = () => {};
    /** 막대는 장식이다. 준비하다 잘못되어도 페이지는 막대 없이 그대로 읽힌다 */
    const run = () => { try { start(); } catch (error) { console.error(error); stop(); plain(); } };

    const start = () => {
      if (forced.matches) { plain(); return; }
      root.classList.remove('no-flow');
      const stages = sections.map((el): Stage => ({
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
      /** 조각이 지나가는 길목에 놓인 글. [data-after]는 조각이 다 지나간 뒤에(값이 있으면 섹션의 그다음 모양이 놓일 때) 나타나고, [data-until]은 조각이 떠날 때 먼저 비켜 준다 */
      const passing = stages.flatMap(({ el }, k) => Array.from(el.querySelectorAll<HTMLElement>('[data-after], [data-until]')).map(text => {
        const leaves = text.hasAttribute('data-until');
        return { el: text, leaves, at: leaves ? owner.lastIndexOf(k) : owner.indexOf(k) + Number(text.dataset.after) };
      }));
      const roll = mark('roll');
      const cover = mark('cover');
      const plates = mark('names');
      const names = Array.from(plates.el?.querySelectorAll<HTMLElement>('.plate-name') ?? []).map((el, k): Name => ({ el, rider: riders.children[k] as HTMLElement, x: 0, y: 0, w: 1, h: 1, font: 1 }));
      const week = mark('week');
      const labels = Array.from(board.children as HTMLCollectionOf<HTMLElement>);
      const days = mciLink.week.days.length;
      /** 한 주의 기록에 적는 글의 한 줄 높이(px)와, 자리가 좁을 때 서로 겹치지 않게 줄이는 비율 */
      const writing = { line: 1, size: 1 };
      const closing = stages[stages.length - 1].el;
      const header = document.querySelector<HTMLElement>('.main-header');

      let vh = 1;
      let bottom = 1;
      const slide = slideWithPage(carrier);
      /** k번 섹션의 모양으로 넘어오기 시작하는 스크롤 자리. 앞 섹션이 화면에서 떨어지는 순간이거나 그보다 이르다 */
      const enter = (k: number) => stages[k].top - vh * (1 + stages[k].early);
      /** 다 넘어온 자리. 마지막 화면은 붙어 있지 않고, 휴대폰 주소창이 접혀 화면이 길어진 만큼 일찍 끝에 닿는다 */
      const settle = (k: number) => k < stages.length - 1 ? stages[k].top + vh * 0.02
        : Math.min(stages[k].top - (canvas.clientHeight - SPARE - stages[0].pin), bottom) - vh * 0.04;
      let below: boolean[] = [];
      const measure = () => {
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
        slide?.follow(stages.flatMap(({ top }, k) => {
          const landed = settle(k);
          const near = landed - (landed - enter(k)) * LANDING;
          return k ? [[near, k < stages.length - 1 ? top : REACH] as [number, number]] : [];
        }));
        below = stages.map(({ el }) => {
          const text = el.querySelector('[data-until]');
          return !!text && text.getBoundingClientRect().top + parseFloat(getComputedStyle(text).paddingTop) >= el.querySelector('[data-spot]')!.getBoundingClientRect().bottom - 1;
        });
        const wall = plates.el?.getBoundingClientRect();
        for (const name of names) {
          const box = name.el.getBoundingClientRect();
          const plate = name.el.closest('.plate')!.getBoundingClientRect();
          Object.assign(name, { x: box.left - wall!.left, y: (box.top + box.bottom - plate.top - plate.bottom) / 2, w: Math.max(1, ...Array.from(name.el.children, text => text.getBoundingClientRect().width)), h: box.height, font: parseFloat(getComputedStyle(name.el).fontSize) });
          name.rider.style.fontSize = `${name.font}px`;
        }
        // 한 주의 기록에서 요일의 너비와 묻는 것의 높이만큼 막대의 자리를 비운다
        const { w: across, h: down } = stages[owner[week.at]].spot;
        const wide = (list: HTMLElement[]) => Math.max(...list.map(el => el.offsetWidth));
        const line = labels[0].offsetHeight;
        const beside = wide([...labels.slice(0, days), labels[labels.length - 1]]) + line * 1.1;
        const size = Math.min(1, down / (line * (days + 1.7)), across / (beside + wide(labels.slice(days, -1)) * 4.2));
        Object.assign(writing, { line, size });
        const margin: [number, number] = [(beside * size) / across, (line * 1.7 * size) / across];
        // 첫 화면의 글과 로고 사이가 얼마나 비었는지. 떠오른 로고가 글을 가리지 않게 하려고 잰다
        const logo = stages[0].el.querySelector('[data-spot]')!;
        const texts = Array.from(logo.parentElement!.children).filter(el => el !== logo).map(el => el.getBoundingClientRect().bottom);
        const { top, height } = logo.getBoundingClientRect();
        return { ratio: owner.map(k => stages[k].spot.w / Math.max(1, stages[k].spot.h)), margin, rise: (top - Math.max(...texts)) / Math.max(1, height) };
      };
      /** 글자를 크게 키웠거나 창이 아주 납작해서, 화면에 붙여 두면 글이 잘리는지 */
      const cramped = () => stages.some(({ el }) => {
        const pin = el.querySelector('.stage-pin');
        const texts = Array.from(pin?.querySelectorAll(':is(h1, h2, p):not(.years-roll *), .years-roll') ?? []).map(text => ({ height: text.clientHeight, low: text.getBoundingClientRect().bottom - parseFloat(getComputedStyle(text).paddingBottom) }));
        return pin && texts.some(({ height, low }) => height && low > pin.getBoundingClientRect().bottom + 1);
      });
      /** 막대 없는 페이지로 두고, 창 크기가 바뀌면 다시 해 본다. 두 페이지는 길이가 달라 읽던 자리를 지켜 준다 */
      const retreat = (undo = () => {}) => {
        plain();
        slide?.end();
        if (place.size) recall();
        const width = window.innerWidth;
        const height = window.innerHeight;
        const again = () => { if (window.innerWidth !== width || Math.abs(window.innerHeight - height) > 120) { stop(); run(); } };
        const follow = () => note('plain');
        window.addEventListener('resize', again);
        window.addEventListener('scroll', follow, { passive: true });
        stop = () => { undo(); window.removeEventListener('resize', again); window.removeEventListener('scroll', follow); };
      };

      const room = measure();
      if (cramped()) { retreat(); return; }
      const renderer = createRenderer(canvas, phone.matches, room);
      if (!renderer) { plain(); slide?.end(); return; }
      const reduce = calm.matches;

      /** 모양이 놓일 자리. y는 스크롤을 따라 지금 있는 높이, rest는 섹션이 화면에 붙어 있을 때의 높이다 */
      const box = (shape: number): Seat => {
        const { top, height, pin, spot } = stages[owner[shape]];
        const y = window.scrollY;
        return {
          ...spot,
          y: top + Math.min(Math.max(0, height - pin), Math.max(0, y - top)) + spot.y - y,
          rest: shape === end ? top + spot.y - settle(stages.length - 1) : spot.y,
        };
      };

      /** 스크롤 위치에서 지금 모양(at)과 모양마다 머문 정도(hold), 바탕이 바뀌는 선 */
      const read = () => {
        const y = window.scrollY;
        const hold: number[] = [0];
        let at = 1;
        let edge = canvas.clientHeight;
        let tones: [Tone, Tone] = [stages[0].tone, stages[0].tone];
        stages.forEach((stage, k) => {
          const landed = settle(k);
          if (k) at += clamp((y - enter(k)) / (landed - enter(k)));
          const from = k ? landed : 0;
          const to = k < stages.length - 1 ? enter(k + 1) : bottom;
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
      let bar = '';
      const strips = Array.from(header?.querySelectorAll<HTMLElement>('.header-ground > i') ?? []);
      const dress = (edge: number, tones: [Tone, Tone]) => {
        if (!header?.isConnected) return;
        // 바탕이 바뀌는 선은 헤더 안에서도 끊기지 않고 지나간다. 글자는 선이 한가운데를 지날 때 바꾼다
        const deep = header.offsetHeight;
        strips.forEach((strip, k) => { if (strip.dataset.tone !== tones[k]) strip.dataset.tone = tones[k]; });
        if (strips[1]) strips[1].style.transform = `translateY(${Math.min(deep, Math.max(0, edge))}px)`;
        const tone = tones[edge < deep / 2 ? 1 : 0];
        if (header.dataset.tone !== tone || !bar) {
          header.dataset.tone = tone;
          bar = getComputedStyle(header).getPropertyValue('--bg').trim();
        }
        // 다른 페이지에 다녀오면 이 태그가 새로 만들어지므로 쓸 때마다 찾는다
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor && themeColor.getAttribute('content') !== bar) themeColor.setAttribute('content', bar);
        const last = box(end);
        header.toggleAttribute('data-quiet', at < 1.35 || (at > end - 0.12 && last.y + last.h / 2 > deep));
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

      /** 이름은 이름판이 한 장씩 다 놓이는 대로 나타나고, 판이 로고의 가로획이 될 때까지 판을 타고 간다.
          스크롤되는 글은 빨리 넘기면 막대보다 한 박자 먼저 움직여 판에서 미끄러진다. 움직이는 동안에는 캔버스처럼 화면에 붙은 글이 대신한다 */
      const ride = (view: View) => {
        const gone = at - plates.at;
        const still = Math.abs(gone) < 0.0005;
        plates.el?.toggleAttribute('data-on', gone > -0.03 && gone < 0.01);
        const { w } = box(plates.at);
        names.forEach(({ el, rider, x, y: off, w: width, h, font }, k) => {
          const plate = !still && Math.abs(gone) < 1 ? view.plate(k) : null;
          const shown = plate ? (gone < 0 ? clamp((plate.set - 0.8) / 0.2) : 1 - clamp((gone - 0.87) / 0.09)) : 0;
          el.style.opacity = still ? '' : '0';
          rider.style.opacity = String(+shown.toFixed(3));
          if (!plate || !shown) return;
          const { rect: [l, r, t, b], y, along, across } = plate;
          const unit = 12 / w;
          // 획이 되면 글자는 획 높이의 0.6배로, 획보다 길면 그 안에 들어가게 줄인다
          const fit = Math.min(((b - t) * 0.6) / (font * unit), ((r - l) * 0.88) / (width * unit));
          const size = unit * (1 + (Math.min(1, fit) - 1) * Math.max(along, across));
          const inset = unit * x * (1 - along) + (r - l) * 0.06 * along;
          rider.style.transform = view.lay(l + inset, y, (t + b - h * size) / 2 + unit * off * (1 - across), size);
        });
      };

      /** 요일은 그날의 막대가 다 놓일 때 하나씩 나타나고, 막대와 같은 바닥에 누워 함께 기운다. 막대가 떠나면 바로 사라진다 */
      const caption = (view: View, state: State) => {
        const gone = at - (week.at + 1);
        const unit = (12 / box(week.at).w) * writing.size;
        const stays = 1 - clamp((Math.max(at, state.at) - (week.at + 1) - 0.01) / 0.05);
        labels.forEach((el, k) => {
          const label = Math.abs(gone) < 1 ? view.label(k) : null;
          const shown = label ? Math.min(stays, clamp((label.set - 0.8) / 0.2)) : 0;
          el.style.opacity = String(+shown.toFixed(3));
          if (label && shown) el.style.transform = view.lay(label.x, 0, label.z - (writing.line / 2) * unit, unit);
        });
      };

      const paint = (state: State) => {
        // 브라우저가 페이지와 함께 미리 옮겨 둔 만큼 되돌리고 그 자리에서 새로 그린다(slideWithPage)
        floor.style.transform = `translate3d(0, ${-(slide?.moved(window.scrollY) ?? 0)}px, 0)`;
        spills.forEach((spill, k) => { if (spill.dataset.tone !== state.tones[k]) spill.dataset.tone = state.tones[k]; });
        // 멈춘 로고는 그림이 또렷하게 보이고, 움직이기 시작하면 막대가 이어받는다. 그림이 다 나타난 뒤에 막대를 거둔다
        const [opened, closed] = [at > 0.999 && at < 1.001 && hold[1] < 0.002, at > end - 0.004];
        stages[0].el.toggleAttribute('data-solid', opened);
        closing.toggleAttribute('data-solid', closed);
        if (!opened && !closed) solidAt = 0;
        else solidAt ||= performance.now();
        const view = renderer.draw({ at, hold, box, edge: state.edge, tones: state.tones, pointer, push, day, bars: !solidAt || (!reduce && performance.now() - solidAt < FADE) });
        // 글과 조각이 같은 자리를 동시에 쓰지 않는다. 막대가 글 뒤로 지나가며 잘려 보이지 않는다
        // 빨리 넘기면 글이 막대보다 앞서 움직이므로, 막대의 자리(at)와 스크롤의 자리 가운데 글이 덜 보이는 쪽을 따른다
        for (const { el, leaves, at: own } of passing) {
          const under = below[owner[own]]; // 막대 아래에 있는 글은 올라가며 막대와 겹치므로 먼저 비운다
          const shown = Math.min(...[at, state.at].map(now => leaves ? 1 - clamp((now - own - (under ? 0.01 : 0.1)) / (under ? 0.05 : 0.14)) : clamp((now - own + 0.18) / 0.14)));
          el.style.opacity = String(+shown.toFixed(3));
          el.style.pointerEvents = shown ? '' : 'none';
        }
        // 연도 숫자가 바뀌는 만큼 글도 한 칸씩 굴러간다. 숫자가 다 모일 때 들어오고, 숫자가 흩어지기 시작하면 먼저 비켜 준다
        if (roll.el) {
          const turn = rolled(at - roll.at, roll.el.children.length - 1);
          Array.from(roll.el.children as HTMLCollectionOf<HTMLElement>).forEach((panel, k) => { panel.style.transform = `translate3d(0, calc(${(k - turn).toFixed(4)} * (100% + 48px)), 0)`; });
        }
        // 막대가 필기 자리에 다 놓이면 위에서부터 실제 화면이 덮고, 섹션이 떠나기 전에 아래부터 걷히며 다시 막대가 된다
        if (cover.el) {
          const { pin, spot } = stages[owner[cover.at]];
          const seen = clamp((pin - spot.y) / spot.h); // 화면 아래로 이어지는 부분은 다음 섹션의 자리다
          const shown = seen * Math.min(clamp((hold[cover.at] - 0.05) / 0.45), 1 - smooth(clamp((hold[cover.at] - 0.84) / 0.16)));
          cover.el.style.clipPath = `inset(0 0 ${(100 - 100 * shown).toFixed(2)}% 0)`;
        }
        caption(view, state);
        ride(view);
        dress(state.edge, state.tones);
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
          paint({ ...state, at });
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
        if (size() === fitted) note(fitted);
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
        const back = () => { stop(); run(); };
        const off = () => canvas.removeEventListener('webglcontextrestored', back);
        const timer = setTimeout(() => retreat(off), PATIENCE);
        canvas.addEventListener('webglcontextrestored', back, { once: true });
        stop = () => { clearTimeout(timer); off(); };
      };

      stages[0].el.toggleAttribute('data-ready', true);
      setThemeRef.current = next => { renderer.setTheme(next); if (header) header.dataset.tone = ''; wake(); };
      renderer.setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
      // 캔버스 크기를 바꾸면 그림이 지워지므로 그 자리에서 바로 다시 그린다
      const fit = () => {
        if (!canvas.isConnected) return; // 다른 페이지로 떠나는 중에 한 번 더 불릴 수 있다
        const now = measure();
        if (cramped()) { stop(); retreat(); return; }
        if (place.size && place.size !== size()) recall();
        fitted = size();
        if (place.size) place.size = fitted;
        else note(fitted);
        renderer.resize(now);
        cancelAnimationFrame(frame);
        activeUntil = performance.now() + REST;
        tick(performance.now());
        // 첫 그림이 놓인 뒤에야 섹션의 바탕을 걷어 뒤의 캔버스를 보인다(globals.css의 [data-flow])
        root.toggleAttribute('data-flow', true);
      };
      const observer = new ResizeObserver(fit);
      stop = () => {
        cancelAnimationFrame(frame);
        slide?.end();
        root.removeAttribute('data-flow');
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointer);
        root.removeEventListener('pointerleave', onLeave);
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('visibilitychange', wake);
        canvas.removeEventListener('webglcontextlost', onLost);
        setThemeRef.current = null;
        for (const panel of Array.from((roll.el?.children ?? []) as HTMLCollectionOf<HTMLElement>)) panel.style.transform = '';
        for (const { el, rider } of names) { el.style.opacity = ''; rider.style.opacity = ''; }
        for (const { el } of passing) { el.style.opacity = ''; el.style.pointerEvents = ''; }
        if (cover.el) cover.el.style.clipPath = '';
        dress(0, ['base', 'base']);
        header?.removeAttribute('data-quiet');
      };
      fit();
      observer.observe(document.body);
      observer.observe(canvas);
      for (const { el } of stages) observer.observe(el.querySelector('[data-spot]')!);
      for (const el of [...names.map(name => name.el), ...labels]) observer.observe(el); // 언어를 바꾸면 글의 너비가 달라진다
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      document.addEventListener('focusin', onFocus);
      document.addEventListener('visibilitychange', wake);
      canvas.addEventListener('webglcontextlost', onLost);
    };

    run();
    // 설정이나 휴대폰·PC 배치가 바뀌면 그 자리에서 다시 시작한다
    const restart = () => { stop(); run(); };
    const queries = [calm, phone, forced];
    for (const query of queries) query.addEventListener('change', restart);
    return () => { for (const query of queries) query.removeEventListener('change', restart); stop(); };
  }, []);

  return (
    <div ref={carrierRef} className="flow-carrier" aria-hidden="true">
      <div>
        <canvas className="flow-canvas" />
        <i className="flow-spill" data-tone="base" />
        <i className="flow-spill" data-tone="base" />
        <div className="flow-week" data-tone="invert">
          {WEEK.map(({ ko, en }) => <span key={en} data-ko={ko} data-en={en} />)}
        </div>
        <div className="flow-names" data-tone="base">
          {members.map(({ name }) => <span key={name.en} className="plate-name" data-ko={name.ko} data-en={name.en} />)}
        </div>
      </div>
    </div>
  );
}

/** 브라우저는 글을 먼저 스크롤하고 스크립트에는 한 박자 늦게 알린다. 캔버스를 화면에 고정만 해 두면 빨리 넘길 때 글이 막대에서 수십 px씩 미끄러진다.
    그래서 캔버스를 담은 상자를 스크롤에 묶어, 막대가 글과 나란히 놓이는 구간([시작, 끝] px)에서는 글과 같은 박자로 움직이게 한다.
    스크립트는 그릴 때마다 옮겨진 만큼(moved) 되돌린다(paint). 이 기능이 없는 브라우저에서는 늘 고정된 채로 있다 */
function slideWithPage(carrier: HTMLElement) {
  const { ScrollTimeline } = window as { ScrollTimeline?: new (options: { source: Element }) => AnimationTimeline };
  if (!ScrollTimeline || !('rangeEnd' in Animation.prototype)) return null;
  const effect = new KeyframeEffect(carrier, null, { fill: 'both' });
  const animation = new Animation(effect, new ScrollTimeline({ source: document.documentElement }));
  Object.assign(animation, { rangeStart: '0px', rangeEnd: `${REACH}px` });
  animation.play();
  let ranges: [number, number][] = [];
  const moved = (y: number) => -ranges.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(y, to) - from), 0);
  return {
    moved,
    follow(next: [number, number][]) {
      ranges = next;
      const turns = [...new Set([0, ...next.flat(), REACH].map(y => clamp(y / REACH)))].sort((a, b) => a - b);
      effect.setKeyframes(turns.map(offset => ({ offset, transform: `translate3d(0, ${moved(offset * REACH)}px, 0)` })));
    },
    end() { animation.cancel(); ranges = []; },
  };
}

/** 숫자가 넘어가는 동안만 글이 굴러가게, 칸과 칸 사이를 완만하게 잇는다. -1은 첫 칸이 들어오기 전, last + 1은 마지막 칸이 나간 뒤다 */
function rolled(position: number, last: number) {
  const x = position < 0 ? Math.max(-1, position / 0.3) : position > last ? last + Math.min(1, (position - last) / 0.3) : position;
  const whole = Math.floor(x);
  return whole + smooth(x - whole);
}
