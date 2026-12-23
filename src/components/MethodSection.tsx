import Lines from './Lines';
import T from './T';
import { method } from '@/content/home';

export default function MethodSection() {
  return (
    <section className="scene scene-survey" id="method" data-stage data-tone="invert" data-shapes="2" data-turn="0.62" aria-labelledby="method-title">
      <div className="stage-pin">
        <div className="page survey">
          <h2 id="method-title" className="title" data-until><Lines lines={method.title} /></h2>
          <div className="survey-text" data-until>
            <p className="lead"><T t={method.key} /></p>
            <p className="lead"><T t={method.body} /></p>
          </div>
          {/* 막대를 그릴 수 없으면 글자로 센다 */}
          <div className="tally" data-spot aria-hidden="true">
            <p>{'正'.repeat(28)}一 <b>正一</b></p>
          </div>
        </div>
      </div>
    </section>
  );
}
