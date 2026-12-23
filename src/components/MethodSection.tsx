import T from './T';
import { method } from '@/content/home';

export default function MethodSection() {
  return (
    <section className="stage" id="method" data-stage aria-labelledby="method-title">
      <div className="stage-pin">
        <div className="container stage-copy">
          <h2 id="method-title" className="stage-title" data-in><T t={method.title} /></h2>
          <p className="stage-lead" data-in data-rise="44"><T t={method.body} /></p>
          <dl className="figures" data-at="0.12" data-rise="56">
            {method.figures.map((figure, i) => (
              <div key={figure.value} className="figure" data-key={i ? 'blue' : 'ink'}>
                <dt><T t={figure.label} /></dt>
                <dd>
                  <span className="figure-value">{figure.value}</span>
                  {figure.unit.ko && <span className="figure-unit"><T t={figure.unit} /></span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
