import Logo from './Logo';
import T from './T';
import { contactUs, hero } from '@/content/home';

// 로고는 뒤의 캔버스(FlowStage)가 막대로 그린다. 캔버스를 쓸 수 없을 때만 .hero-logo가 보인다
export default function Hero() {
  return (
    <section className="stage stage-hero" id="top" data-stage aria-labelledby="hero-title">
      <div className="stage-pin">
        <div className="container hero-copy">
          <div className="hero-logo"><Logo height={120} /></div>
          <h1 id="hero-title" className="hero-title" data-in>
            {hero.title.map(line => <span key={line.en} className="hero-line"><T t={line} /> </span>)}
          </h1>
          <div className="hero-side" data-in>
            <p className="hero-lead"><T t={hero.lead} /></p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact"><T t={contactUs} /></a>
              <a className="text-link" href="#services"><T t={hero.services} /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
