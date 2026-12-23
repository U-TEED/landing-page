'use client';

import Screen from './Screen';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { newTab, services } from '@/content/home';

// 서비스는 한 화면만. 기능 설명은 서비스 사이트가 맡는다
export default function ServicesSection() {
  const { lang } = useThemeLang();
  const { noteon } = services;

  return (
    <section className="stage" id="services" data-stage aria-labelledby="services-title">
      <div className="stage-pin">
        <div className="container service">
          <div>
            <h2 id="services-title" className="stage-title" data-in><T t={services.title} /></h2>
            <div className="service-text" data-in data-rise="44">
              <p><T t={noteon.body} /></p>
              <a className="text-link" href={noteon.href} target="_blank" rel="noopener">
                {noteon.host}<span aria-hidden="true">↗</span>
                <span className="visually-hidden"> <T t={newTab} /></span>
              </a>
              <p className="note"><T t={noteon.caption} /></p>
            </div>
          </div>
          <figure className="service-shot" data-solid data-at="0.06" data-rise="180">
            <Screen
              desktop={{ src: '/images/noteon/note.png', width: 1840, height: 1360 }}
              mobile={{ src: '/images/noteon/note-mobile.png', width: 1044, height: 1305 }}
              alt={noteon.alt[lang]}
              sizes="(max-width: 900px) 92vw, 640px"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
