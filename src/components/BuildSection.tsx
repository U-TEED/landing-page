import T from './T';
import { build } from '@/content/home';

export default function BuildSection() {
  return (
    <section className="stage" data-stage aria-labelledby="build-title">
      <div className="stage-pin">
        <div className="container stage-copy">
          <h2 id="build-title" className="stage-title" data-in><T t={build.title} /></h2>
          <ul className="team-names">
            {build.teams.map((name, i) => (
              <li key={name.en} data-at={(0.04 + i * 0.13).toFixed(2)} data-rise="40"><T t={name} /></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
