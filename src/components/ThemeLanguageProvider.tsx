'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
type Lang = 'ko' | 'en';

interface ThemeLanguageContextValue {
  theme: Theme;
  lang: Lang;
  toggleTheme: () => void;
  toggleLang: () => void;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextValue>({
  theme: 'dark',
  lang: 'ko',
  toggleTheme: () => {},
  toggleLang: () => {},
});

export function useThemeLang() {
  return useContext(ThemeLanguageContext);
}

export default function ThemeLanguageProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('ko');

  useEffect(() => {
    // layout.tsx의 인라인 스크립트가 저장된 설정을 html에 먼저 적어 둔다. 저장한 적이 없으면 어두운 화면·한국어
    const root = document.documentElement;
    setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    setLang(root.getAttribute('lang') === 'en' ? 'en' : 'ko');
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('theme', next); } catch {}
      document.documentElement.setAttribute('data-theme', next);
      // 휴대폰 상태 표시줄·주소창 색도 바꾼다(globals.css --bg와 같은 값)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0a0b0d' : '#ffffff');
      return next;
    });
  };

  const toggleLang = () => {
    setLang(prev => {
      const next = prev === 'ko' ? 'en' : 'ko';
      try { localStorage.setItem('lang', next); } catch {}
      document.documentElement.setAttribute('lang', next);
      return next;
    });
  };

  // 설정을 읽기 전에도 내용을 그린다. 검색엔진과 첫 화면이 빈 페이지를 받지 않게
  return (
    <ThemeLanguageContext.Provider value={{ theme, lang, toggleTheme, toggleLang }}>
      {children}
    </ThemeLanguageContext.Provider>
  );
}
