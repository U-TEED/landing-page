'use client';

import { useEffect, useRef } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import { createRenderer, type Spot } from '@/lib/flow/renderer';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => t * t * (3 - 2 * t);
const INTRO = 1900;
/** 스크롤·포인터가 멈추고 이만큼 지나면 그리기를 쉰다(배터리, 계속 움직이는 화면을 피하려고) */
const REST = 4500;

// 페이지 전체가 막대 한 벌로 이어지는 무대. 스크롤은 브라우저 기본 그대로이고, 스크롤 위치가
// 막대의 모양([data-stage] 순서 = lib/flow/formations.ts 순서)과 글의 등장([data-in], [data-at])을 정한다.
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
    let stop = () => {};

    const start = () => {
      const renderer = createRenderer(canvas);
      if (!renderer) { root.classList.add('no-flow'); return; }
      const reduce = calm.matches;
      const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]')).map(el => ({
        el,
        top: 0,
        height: 0,
        over: 0, // 붙여 둔 글이 화면보다 긴 만큼
        parts: Array.from(el.querySelectorAll<HTMLElement>('[data-in], [data-at]')).map(part => ({
          part,
          at: part.dataset.at === undefined ? null : Number(part.dataset.at),
          rise: Number(part.dataset.rise ?? 28),
          solid: part.dataset.solid !== undefined,
          shown: '',
        })),
        words: Array.from(el.querySelectorAll<HTMLElement>('[data-words]')).map(group => Array.from(group.children) as HTMLElement[]),
      }));

      // 마지막 로고가 놓일 자리는 CSS가 정한다(ContactSection의 [data-spot]). 다 펼쳐진 뒤에는 페이지에 놓인 그림처럼 함께 움직인다
      const place = document.querySelector<HTMLElement>('[data-spot]');
      let spot: Spot | undefined;
      const spotNow = () => spot && { ...spot, y: spot.y - window.scrollY, rest: spot.y - bottom };

      let vh = 1;
      let bottom = 1; // 마지막 로고가 정면으로 다 돌아서는 스크롤 위치. 문의 링크가 멈추는 자리이고, 페이지가 먼저 끝나면 그 끝이다
      let narrow = false; // 막대가 위, 글이 아래인 배치
      const measure = () => {
        vh = window.innerHeight;
        narrow = window.matchMedia('(max-width: 900px) and (orientation: portrait), (max-width: 480px)').matches; // globals.css와 같은 조건
        if (place) {
          const box = place.getBoundingClientRect();
          spot = { x: box.left, y: box.top + window.scrollY, w: box.width, h: box.height, rest: 0 };
        }
        for (const stage of stages) {
          const box = stage.el.getBoundingClientRect();
          stage.top = box.top + window.scrollY;
          stage.height = box.height;
          stage.over = Math.max(0, (stage.el.querySelector<HTMLElement>('.stage-pin')?.offsetHeight ?? 0) - vh);
        }
        // 문의 양식을 펼치면 페이지만 길어진다. 그만큼은 빼서 다 돌아선 로고가 되돌아가지 않게 한다
        const form = document.querySelector<HTMLElement>('.outsourcing[open] .request');
        bottom = Math.min(stages[stages.length - 1].top, document.documentElement.scrollHeight - vh - (form?.offsetHeight ?? 0));
      };

      const read = () => {
        const y = window.scrollY;
        const hold: number[] = [0];
        let at = 1; // 0은 흩어진 상태, 1이 로고
        stages.forEach((stage, k) => {
          if (k === stages.length - 1) {
            // 마지막 로고는 팀 글이 떠나기 시작할 때 움직여 문의 글이 자리 잡을 무렵 완성되고, 정면으로 돌아서는 것은 마지막 화면에서 끝난다
            const from = stages[k - 1].top + stages[k - 1].height - vh * 0.98;
            const to = Math.min(stage.top - vh * 0.2, bottom - vh * 0.1); // 휴대폰처럼 페이지가 먼저 끝나는 화면에서도 그 전에 완성된다
            at += clamp((y - from) / (to - from));
            hold.push(clamp((y - from) / Math.max(1, bottom - from)));
            return;
          }
          if (k > 0) at += clamp((y + vh * 0.92 - stage.top) / (vh * 0.86));
          hold.push(clamp((y - stage.top + vh * 0.2) / Math.max(1, stage.height - vh * 0.75)));
        });
        return { at, hold };
      };

      const showText = () => {
        const y = window.scrollY;
        stages.forEach((stage, k) => {
          const top = stage.top - y;
          const foot = top + stage.height;
          if (top > vh * 1.1 || foot < -vh * 0.1) return;
          const enter = (vh - top) / vh;
          const held = clamp(-top / Math.max(1, stage.height - vh));
          // 첫 화면 글은 로고가 흩어지며 내려오기 전에 먼저 비켜난다
          // 좁은 화면은 막대가 글 바로 위에 있어, 글이 올라가 막대에 닿기 전에 제자리에서 먼저 사라진다
          const leave = k === 0 ? 1 - clamp((held - 0.3) / 0.6) : narrow ? clamp(((foot + stage.over) / vh - 0.96) / 0.16) : clamp((foot / vh - 0.42) / 0.42);
          const last = k === stages.length - 1;
          const long = stage.el.dataset.long !== undefined || last;
          for (const item of stage.parts) {
            const arrive = k === 0 ? 1
              : item.at !== null ? clamp((held - item.at) / 0.14)
              : clamp((enter - (last ? 0.3 : 0.5)) / 0.4);
            // 서비스 화면은 비쳐 보이지 않게, 들어올 때만 짧게 나타나고 나갈 때는 그대로 지나간다
            const seen = item.solid ? clamp(arrive * 4) : smooth(arrive) * (long ? 1 : leave);
            const lift = (1 - smooth(arrive)) * item.rise - (long || item.solid ? 0 : (1 - leave) * 40);
            const next = `${seen.toFixed(3)}|${lift.toFixed(1)}`;
            if (next === item.shown) continue;
            item.shown = next;
            item.part.style.opacity = seen.toFixed(3);
            item.part.style.transform = lift ? `translate3d(0, ${lift.toFixed(1)}px, 0)` : '';
          }
          for (const words of stage.words) {
            const lit = clamp((enter - 0.55) / 0.75) * (words.length + 3);
            words.forEach((word, i) => { word.style.opacity = (0.16 + 0.84 * clamp((lit - i) / 3)).toFixed(2); });
          }
        });
      };

      let frame = 0;
      let before = 0;
      let activeUntil = 0;
      let time = 0;
      let pace = 1;
      const begin = performance.now();
      measure();
      const first = read();
      const intro = first.at < 1.02 && !reduce;
      let at = intro ? 0 : first.at;
      let hold = first.hold;
      const pointer: [number, number] = [0, 0];
      const aim: [number, number] = [0, 0];
      let push = 0;
      let pushing = 0;

      const tick = (now: number) => {
        frame = 0;
        const dt = Math.min(0.05, (now - (before || now)) / 1000);
        before = now;
        const target = read();
        if (reduce) {
          // 움직임 줄이기: 넘어가는 과정 없이 가장 가까운 모양을 멈춘 채로 보여 준다. 마지막 로고는 처음부터 제자리에 놓여 페이지와 함께 올라온다
          renderer.draw({ at: target.at > stages.length - 0.9 ? stages.length : Math.round(target.at), hold: target.hold.map((_, i) => (i < stages.length ? 0.35 : 1)), time: 0, pointer: [0, 0], push: 0, spot: spotNow() });
          return;
        }
        const opening = intro ? clamp((now - begin - 150) / INTRO) : 1;
        const goal = opening < 1 ? Math.max(target.at - 1, 0) + (1 - Math.pow(1 - opening, 3)) : target.at;
        // 휠이 뚝뚝 끊겨 들어와도 막대는 부드럽게 따라온다. 글과 스크롤 자체는 늦추지 않는다
        const follow = 1 - Math.exp(-dt * (opening < 1 ? 14 : 6.5));
        at += (goal - at) * follow;
        hold = hold.map((value, i) => value + (target.hold[i] - value) * follow);
        push += (pushing - push) * (1 - Math.exp(-dt * 5));
        pointer[0] += (aim[0] - pointer[0]) * (1 - Math.exp(-dt * 7));
        pointer[1] += (aim[1] - pointer[1]) * (1 - Math.exp(-dt * 7));
        const awake = now < activeUntil || opening < 1;
        pace += ((awake ? 1 : 0) - pace) * (1 - Math.exp(-dt * 2));
        time += dt * pace;
        renderer.draw({ at, hold, time, pointer, push, spot: spotNow() });
        if (awake || pace > 0.02 || Math.abs(goal - at) > 0.0005) frame = requestAnimationFrame(tick);
        else before = 0;
      };
      const wake = () => {
        activeUntil = performance.now() + REST;
        if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
      };

      const onScroll = () => { if (!reduce) showText(); wake(); };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        aim[0] = (event.clientX / window.innerWidth) * 2 - 1;
        aim[1] = 1 - (event.clientY / vh) * 2;
        pushing = 1;
        wake();
      };
      const onLeave = () => { pushing = 0; aim[0] = 0; aim[1] = 0; wake(); };
      const onLost = () => { root.classList.add('no-flow'); stop(); };

      setThemeRef.current = next => { renderer.setTheme(next); wake(); };
      renderer.setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
      root.classList.add('flow-ready');
      const fit = () => { measure(); renderer.resize(); if (!reduce) showText(); wake(); };
      fit();
      const observer = new ResizeObserver(fit);
      observer.observe(document.body);
      observer.observe(canvas);
      if (place?.parentElement) observer.observe(place.parentElement); // 큰 화면에서는 양식을 펼쳐도 페이지 길이가 그대로일 수 있다
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      document.addEventListener('visibilitychange', wake);
      canvas.addEventListener('webglcontextlost', onLost);

      stop = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointer);
        root.removeEventListener('pointerleave', onLeave);
        document.removeEventListener('visibilitychange', wake);
        canvas.removeEventListener('webglcontextlost', onLost);
        setThemeRef.current = null;
        for (const stage of stages) {
          for (const { part } of stage.parts) { part.style.opacity = ''; part.style.transform = ''; }
          for (const word of stage.words.flat()) word.style.opacity = '';
        }
      };
    };

    start();
    // 설정을 바꾸면 그 자리에서 다시 시작한다
    const restart = () => { stop(); start(); };
    calm.addEventListener('change', restart);
    return () => { calm.removeEventListener('change', restart); stop(); };
  }, []);

  return <canvas ref={canvasRef} className="flow-canvas" aria-hidden="true" />;
}
