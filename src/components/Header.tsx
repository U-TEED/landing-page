'use client';

import { useEffect, useRef, useState } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import Logo from './Logo';
import { nav } from '@/content/home';

function LanguageButton() {
  const { lang, toggleLang } = useThemeLang();
  return (
    <button type="button" className="text-button" onClick={toggleLang} aria-label={lang === 'ko' ? 'View in English' : '한국어로 보기'} lang={lang === 'ko' ? 'en' : 'ko'}>
      <T t={{ ko: 'English', en: '한국어' }} />
    </button>
  );
}

// 색(data-tone, header-ground)과 로고를 비우는 때(data-quiet)는 FlowStage가 스크롤 위치에 맞춰 바꾼다
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { lang } = useThemeLang();
  const close = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    // 메뉴가 화면을 덮고 있는 동안에는 뒤의 내용으로 초점이 가지 않게 한다
    const behind = document.querySelectorAll<HTMLElement>('main, footer');
    const wide = window.matchMedia('(min-width: 901px)'); // globals.css에서 메뉴 버튼이 사라지는 너비
    const onWide = () => setMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.documentElement.style.overflowY = 'hidden';
    for (const el of behind) el.inert = true;
    document.addEventListener('keydown', onKeyDown);
    wide.addEventListener('change', onWide);
    return () => {
      document.documentElement.style.overflowY = '';
      for (const el of behind) el.inert = false;
      document.removeEventListener('keydown', onKeyDown);
      wide.removeEventListener('change', onWide);
    };
  }, [menuOpen]);

  return (
    <header className="main-header" data-tone="base" data-menu={menuOpen ? 'open' : undefined}>
      {/* 헤더가 두 섹션에 걸쳐 있을 때의 위쪽과 아래쪽 바탕. FlowStage가 움직인다 */}
      <div className="header-ground" aria-hidden="true"><i data-tone="base" /><i data-tone="base" /></div>
      <div className="page header-row">
        <a className="header-logo" href="#top" onClick={close} aria-label={lang === 'ko' ? '유티드 맨 위로' : 'U-TEED, back to top'}>
          <Logo height={16} />
        </a>
        <nav className="header-nav" aria-label={lang === 'ko' ? '주요 메뉴' : 'Main'}>
          {nav.map(item => <a key={item.id} href={`#${item.id}`}><T t={item.label} /></a>)}
          <LanguageButton />
        </nav>
        <button ref={menuButton} type="button" className="text-button menu-button" onClick={() => setMenuOpen(open => !open)} aria-expanded={menuOpen} aria-controls="mobile-menu">
          <T t={menuOpen ? { ko: '닫기', en: 'Close' } : { ko: '메뉴', en: 'Menu' }} />
        </button>
      </div>
      <div id="mobile-menu" className="mobile-menu" inert={!menuOpen}>
        <nav className="page" aria-label={lang === 'ko' ? '주요 메뉴' : 'Main'}>
          {nav.map(item => <a key={item.id} href={`#${item.id}`} onClick={close}><T t={item.label} /></a>)}
          <LanguageButton />
        </nav>
      </div>
    </header>
  );
}
