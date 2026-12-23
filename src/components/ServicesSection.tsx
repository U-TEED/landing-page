'use client';

import Screen from './Screen';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { newTab, service } from '@/content/home';

// 막대가 필기 속 낱말 자리에 먼저 놓이고, 그 위로 실제 화면이 내려온다. 기능 설명은 서비스 사이트가 맡는다
export default function ServicesSection() {
  const { lang } = useThemeLang();
  const { noteon } = service;

  return (
    <section className="scene scene-note" id="noteon" data-stage data-tone="base" aria-labelledby="noteon-title">
      <div className="stage-pin">
        <div className="page service">
          <div className="service-text" data-after>
            <h2 id="noteon-title" className="title"><T t={service.title} /></h2>
            <p className="note">
              <T t={noteon.caption} />
              <a className="text-link" href={noteon.href} target="_blank" rel="noopener">
                {noteon.host}<span className="visually-hidden"> <T t={newTab} /></span>
              </a>
            </p>
          </div>
          <div className="note-room">
            <div className="note-page" data-spot>
              <div data-cover>
                <Screen
                  desktop={{ src: '/images/noteon/note.png', width: 1840, height: 1360 }}
                  mobile={{ src: '/images/noteon/note-slide.png', width: 816, height: 1020 }}
                  alt={noteon.alt[lang]}
                  sizes="(max-width: 900px) 92vw, 1440px"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
