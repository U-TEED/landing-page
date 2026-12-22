'use client';

import { useState, useEffect, useRef, useId } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import Logo from './Logo';
import { nav, newTab, NOTEON_URL, openNoteOn } from '@/content/home';

function HeaderPreferences({ active = true }: { active?: boolean }) {
  const { theme, lang, toggleTheme, toggleLang } = useThemeLang();
  const [languageOpen, setLanguageOpen] = useState(false);
  const languageRef = useRef<HTMLDivElement>(null);
  const languageButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!active) setLanguageOpen(false);
  }, [active]);

  useEffect(() => {
    if (!languageOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !languageRef.current?.contains(event.target)) {
        setLanguageOpen(false);
      }
    };
    const handleFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !languageRef.current?.contains(event.target)) {
        setLanguageOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLanguageOpen(false);
        languageButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [languageOpen]);

  return (
    <>
      <div className="header-language" ref={languageRef}>
        <span className="preference-label"><T t={{ ko: '언어', en: 'Language' }} /></span>
        <button
          ref={languageButtonRef}
          type="button"
          className="language-trigger"
          aria-label={lang === 'ko' ? '언어 선택' : 'Select language'}
          aria-expanded={languageOpen}
          aria-controls={menuId}
          onClick={() => setLanguageOpen(open => !open)}
        >
          <span><T t={{ ko: '한국어', en: 'English' }} /></span>
          <span className="language-chevron" aria-hidden="true" />
        </button>
        <div
          id={menuId}
          className="language-menu"
          role="group"
          aria-label={lang === 'ko' ? '언어 선택' : 'Select language'}
          hidden={!languageOpen}
        >
          {(['ko', 'en'] as const).map(option => (
            <label key={option} className="language-option">
              <input
                type="radio"
                name={`language-${menuId}`}
                value={option}
                checked={lang === option}
                onChange={() => {
                  if (lang !== option) toggleLang();
                  setLanguageOpen(false);
                  languageButtonRef.current?.focus();
                }}
                onClick={() => {
                  if (lang === option) {
                    setLanguageOpen(false);
                    languageButtonRef.current?.focus();
                  }
                }}
              />
              <span>{option === 'ko' ? '한국어' : 'English'}</span>
              {lang === option && <span className="language-check" aria-hidden="true">✓</span>}
            </label>
          ))}
        </div>
      </div>
      <div className="header-theme">
        <span className="preference-label"><T t={{ ko: '다크 모드', en: 'Dark mode' }} /></span>
        <button
          type="button"
          className="theme-switch"
          role="switch"
          aria-checked={theme === 'dark'}
          aria-label={lang === 'ko' ? '다크 모드' : 'Dark mode'}
          onClick={toggleTheme}
        >
          <span className="theme-switch-thumb" aria-hidden="true">{theme === 'dark' ? '☾' : '☀'}</span>
        </button>
      </div>
    </>
  );
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang } = useThemeLang();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="main-header">
        <div className="header-content">
          <a className="header-logo" href="#top" aria-label={lang === 'ko' ? '유티드 맨 위로' : 'U-TEED, back to top'}>
            <Logo height={17} />
          </a>
          <nav className="header-nav" aria-label={lang === 'ko' ? '주요 메뉴' : 'Main'}>
            {nav.map(item => (
              <a key={item.id} href={`#${item.id}`}><T t={item.label} /></a>
            ))}
          </nav>
          <div className="header-cta">
            <HeaderPreferences />
            <a className="button button-primary button-small" href={NOTEON_URL} target="_blank" rel="noopener">
              <T t={openNoteOn} /><span className="visually-hidden"> <T t={newTab} /></span>
            </a>
          </div>

          <button
            type="button"
            className={`hamburger-btn ${mobileMenuOpen ? 'open' : ''}`}
            onClick={() => setMobileMenuOpen(open => !open)}
            aria-label={mobileMenuOpen ? (lang === 'ko' ? '메뉴 닫기' : 'Close menu') : (lang === 'ko' ? '메뉴 열기' : 'Open menu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <div
        className={`mobile-menu-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <div id="mobile-menu" className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`} inert={!mobileMenuOpen}>
        <div className="mobile-menu-content">
          <nav className="mobile-menu-section" aria-label={lang === 'ko' ? '주요 메뉴' : 'Main'}>
            {nav.map(item => (
              <a key={item.id} href={`#${item.id}`} onClick={() => setMobileMenuOpen(false)}><T t={item.label} /></a>
            ))}
          </nav>
          <div className="mobile-menu-section">
            <a
              className="button button-primary"
              href={NOTEON_URL}
              target="_blank"
              rel="noopener"
              onClick={() => setMobileMenuOpen(false)}
            >
              <T t={openNoteOn} /><span className="visually-hidden"> <T t={newTab} /></span>
            </a>
          </div>
          <div className="mobile-menu-section mobile-menu-toggles">
            <HeaderPreferences active={mobileMenuOpen} />
          </div>
        </div>
      </div>
    </>
  );
}
