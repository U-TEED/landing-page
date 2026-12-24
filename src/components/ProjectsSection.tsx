import T from './T';
import { projects } from '@/content/home';

// 큰 연도는 뒤의 막대가 쓴다. 마지막 자리의 획이 옮겨 갈 때마다 옆의 글도 한 칸씩 굴러간다(FlowStage의 data-roll)
export default function ProjectsSection() {
  return (
    <section className="scene scene-years" id="projects" data-stage data-tone="brand" data-shapes={projects.years.length} data-turn="0.42" aria-labelledby="projects-title">
      <div className="stage-pin">
        <div className="page years">
          <h2 id="projects-title" className="title" data-after><T t={projects.title} /></h2>
          <div className="year-room" aria-hidden="true"><div className="year-spot" data-spot /></div>
          <ol className="years-roll" data-roll data-until>
            {projects.years.map(({ year, entries, note }) => (
              <li key={year} className="years-panel">
                <h3 className="years-number">{year}</h3>
                <ul className="entries">
                  {entries.map(entry => (
                    <li key={entry.title.en}>
                      <p className="entry-title"><T t={entry.title} /></p>
                      {entry.detail && <p className="entry-detail"><T t={entry.detail} /></p>}
                    </li>
                  ))}
                </ul>
                {note && <p className="note"><T t={note} /></p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
