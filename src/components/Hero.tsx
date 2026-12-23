'use client';

import Screen from './Screen';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { hero, newTab, NOTEON_URL, openNoteOn } from '@/content/home';

// 첫 화면 등장 순서는 globals.css의 .hero 부분. 한 번만 재생되고, 재생 중에도 버튼은 바로 눌린다
export default function Hero() {
  const { lang } = useThemeLang();

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero-copy">
        <h1 id="hero-title" className="hero-title"><T t={hero.title} /></h1>
        <p className="hero-lead"><T t={hero.lead} /></p>
        <div className="hero-actions">
          <a className="button button-primary" href={NOTEON_URL} target="_blank" rel="noopener">
            <T t={openNoteOn} /><span aria-hidden="true">↗</span>
            <span className="visually-hidden"> <T t={newTab} /></span>
          </a>
          <a className="text-link" href="#contact"><T t={hero.contact} /></a>
        </div>
      </div>
      <figure className="container hero-shot">
        <Screen
          desktop={{ src: '/images/noteon/note.png', width: 1840, height: 1360 }}
          mobile={{ src: '/images/noteon/note-mobile.png', width: 1044, height: 1305 }}
          alt={hero.imageAlt[lang]}
          sizes="(max-width: 1200px) 92vw, 1104px"
          priority
        />
        <figcaption><T t={hero.caption} /></figcaption>
      </figure>
    </section>
  );
}
