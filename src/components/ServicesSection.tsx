'use client';

import Screen from './Screen';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { newTab, services } from '@/content/home';

function ServiceLink({ href, host }: { href: string; host: string }) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noopener">
      {host}<span aria-hidden="true">↗</span>
      <span className="visually-hidden"> <T t={newTab} /></span>
    </a>
  );
}

// 서비스는 하나에 한 화면씩만. 기능 설명은 각 서비스 사이트가 맡는다
export default function ServicesSection() {
  const { lang } = useThemeLang();
  const { noteon, bessential } = services;

  return (
    <div id="services">
      <section className="stage stage-service" data-stage aria-labelledby="services-title">
        <div className="stage-pin">
          <div className="container service">
            <div className="service-copy">
              <h2 id="services-title" className="stage-title" data-in><T t={services.title} /></h2>
              <div className="service-text" data-in data-rise="44">
                <h3 className="service-name">{noteon.name}</h3>
                <p><T t={noteon.body} /></p>
                <ServiceLink {...noteon} />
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
      <section className="stage stage-service" data-stage aria-labelledby="bessential-title">
        <div className="stage-pin">
          <div className="container service service-flip">
            <div className="service-copy">
              <div className="service-text" data-in>
                <h3 id="bessential-title" className="service-name"><span>{bessential.name}</span></h3>
                <p><T t={bessential.body} /></p>
                <ServiceLink {...bessential} />
              </div>
            </div>
            <figure className="service-shot" data-solid data-at="0.06" data-rise="180">
              <Screen
                desktop={{ src: '/images/projects/bessential.png', width: 2880, height: 1800 }}
                alt={bessential.alt[lang]}
                sizes="(max-width: 900px) 92vw, 640px"
              />
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}
