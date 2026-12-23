import T from './T';
import { method } from '@/content/home';

export default function MethodSection() {
  return (
    <section className="section section-method" id="method" aria-labelledby="method-title">
      <div className="container method">
        <div className="method-copy">
          <h2 id="method-title" className="section-title"><T t={method.title} /></h2>
          <p className="section-lead"><T t={method.body} /></p>
        </div>
        <figure className="method-figures">
          <dl>
            {method.figures.map(figure => (
              <div key={figure.value} className="figure">
                <dt><T t={figure.label} /></dt>
                <dd>
                  <span className="figure-value">{figure.value}</span>
                  {figure.unit.ko && <span className="figure-unit"><T t={figure.unit} /></span>}
                </dd>
              </div>
            ))}
          </dl>
          <figcaption><T t={method.source} /></figcaption>
        </figure>
      </div>
    </section>
  );
}
