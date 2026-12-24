import Lines from './Lines';
import T from './T';
import Wordmark from './Wordmark';
import { hero, newTab, NOTEON_URL } from '@/content/home';

export default function Hero() {
  return (
    <section className="scene scene-hero" id="top" data-stage data-tone="base" aria-labelledby="hero-title">
      <div className="stage-pin">
        <div className="page hero">
          <h1 id="hero-title" className="hero-title"><Lines lines={hero.title} /></h1>
          <p className="lead hero-lead">
            <T t={hero.lead[0]} />
            <a href={NOTEON_URL} target="_blank" rel="noopener">NoteOn<span className="visually-hidden"> <T t={newTab} /></span></a>
            <T t={hero.lead[1]} />
          </p>
          <div className="sign" data-spot><Wordmark /></div>
        </div>
      </div>
    </section>
  );
}
