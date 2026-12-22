'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Screen from './Screen';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { newTab, noteon, NOTEON_URL, openNoteOn } from '@/content/home';

// 기능 이름을 고르면 같은 자리의 화면만 바뀐다(WAI-ARIA 탭: 화살표·Home·End로 옮긴다)
export default function NoteOnSection() {
  const { lang } = useThemeLang();
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = noteon.features.length;

  const select = (index: number) => {
    setSelected(index);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: selected + 1,
      ArrowRight: selected + 1,
      ArrowUp: selected - 1,
      ArrowLeft: selected - 1,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select((keys[event.key] + count) % count);
  };

  return (
    <section className="section" id="noteon" aria-labelledby="noteon-title">
      <div className="container">
        <header className="section-head">
          <h2 id="noteon-title" className="section-title"><T t={noteon.title} /></h2>
          <p className="section-lead"><T t={noteon.lead} /></p>
        </header>
        <div className="feature-view">
          <div className="feature-tabs" role="tablist" aria-label={noteon.tabsLabel[lang]} aria-orientation="vertical" onKeyDown={handleKeyDown}>
            {noteon.features.map((feature, index) => (
              <button
                key={feature.id}
                ref={el => { tabRefs.current[index] = el; }}
                type="button"
                role="tab"
                id={`feature-tab-${feature.id}`}
                aria-selected={selected === index}
                aria-controls={`feature-panel-${feature.id}`}
                tabIndex={selected === index ? 0 : -1}
                className="feature-tab"
                onClick={() => setSelected(index)}
              >
                <span className="feature-name"><T t={feature.name} /></span>
                <span className="feature-body"><T t={feature.body} /></span>
              </button>
            ))}
          </div>
          <div className="feature-panels">
            {noteon.features.map((feature, index) => (
              <div
                key={feature.id}
                role="tabpanel"
                id={`feature-panel-${feature.id}`}
                aria-labelledby={`feature-tab-${feature.id}`}
                className="feature-panel"
                data-selected={selected === index}
              >
                <Screen
                  desktop={{ src: `/images/noteon/${feature.id}.png`, width: 1840, height: 1592 }}
                  mobile={{ src: `/images/noteon/${feature.id}-mobile.png`, width: 1044, height: 1305 }}
                  alt={feature.alt[lang]}
                  sizes="(max-width: 900px) 92vw, 760px"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="section-foot">
          <a className="button button-primary" href={NOTEON_URL} target="_blank" rel="noopener">
            <T t={openNoteOn} /><span aria-hidden="true">↗</span>
            <span className="visually-hidden"> <T t={newTab} /></span>
          </a>
          <p className="note"><T t={noteon.sample} /></p>
        </div>
      </div>
    </section>
  );
}
