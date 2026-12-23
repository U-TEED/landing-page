'use client';

import { useEffect, useRef } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import { createRenderer } from '@/lib/flow/renderer';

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
        parts: Array.from(el.querySelectorAll<HTMLElement>('[data-in], [data-at]')).map(part => ({
          part,
          at: part.dataset.at === undefined ? null : Number(part.dataset.at),
          rise: Number(part.dataset.rise ?? 28),
          solid: part.dataset.solid !== undefined,
          shown: '',
        })),
        words: Array.from(el.querySelectorAll<HTMLElement>('[data-words]')).map(group => Array.from(group.children) as HTMLElement[]),
      }));

      let vh = 1;
      const measure = () => {
        vh = window.innerHeight;
        for (const stage of stages) {
          const box = stage.el.getBoundingClientRect();
          stage.top = box.top + window.scrollY;
          stage.height = box.height;
        }
        renderer.resize();
        wake();
      };

      const read = () => {
        const y = window.scrollY;
        const hold: number[] = [0];
        let at = 1; // 0은 흩어진 상태, 1이 로고
        stages.forEach((stage, k) => {
          if (k > 0) at += clamp((y + vh * 0.92 - stage.top) / (vh * 0.86));
          hold.push(clamp((y - stage.top + vh * 0.2) / Math.max(1, stage.height - vh * 0.75)));
        });
        return { at, hold };
      };

      const showText = () => {
        const y = window.scrollY;
        stages.forEach((stage, k) => {
          const top = stage.top - y;
          const bottom = top + stage.height;
          if (top > vh * 1.1 || bottom < -vh * 0.1) return;
          const enter = (vh - top) / vh;
          const held = clamp(-top / Math.max(1, stage.height - vh));
          // 첫 화면 글은 로고가 흩어지며 내려오기 전에 먼저 비켜난다
          const leave = k === 0 ? 1 - clamp((held - 0.3) / 0.6) : clamp((bottom / vh - 0.42) / 0.42);
          const long = stage.el.dataset.long !== undefined || k === stages.length - 1;
          for (const item of stage.parts) {
            const arrive = k === 0 ? 1 : item.at === null ? clamp((enter - 0.5) / 0.4) : clamp((held - item.at) / 0.14);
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
          // 움직임 줄이기: 넘어가는 과정 없이 가장 가까운 모양을 멈춘 채로 보여 준다
          renderer.draw({ at: Math.round(target.at), hold: target.hold.map(() => 0.35), time: 0, pointer: [0, 0], push: 0 });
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
        renderer.draw({ at, hold, time, pointer, push });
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
      const onLost = (event: Event) => { event.preventDefault(); root.classList.add('no-flow'); cancelAnimationFrame(frame); };

      setThemeRef.current = next => { renderer.setTheme(next); wake(); };
      renderer.setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
      root.classList.add('flow-ready');
      measure();
      if (!reduce) showText();
      const observer = new ResizeObserver(() => { measure(); if (!reduce) showText(); });
      observer.observe(document.body);
      observer.observe(canvas);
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
