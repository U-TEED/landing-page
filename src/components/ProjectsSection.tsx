'use client';

import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { projects, type HistoryYear, type Lang } from '@/content/home';

function HistoryList({ years, lang }: { years: HistoryYear[]; lang: Lang }) {
  return (
    <ol className="history">
      {years.map(group => (
        <li key={group.year} className="history-year">
          <h5>{group.year}</h5>
          <ul>
            {group.entries.map(entry => (
              <li key={entry.title.en}>
                <p className="history-title">
                  {entry.month && <time className="history-month" dateTime={entry.dateTime}><T t={entry.month} /></time>}
                  <T t={entry.title} />
                </p>
                {(entry.detail || entry.project) && (
                  <p className="note">
                    {entry.project && <span className="history-project">{entry.project}</span>}
                    {entry.detail && <T t={entry.detail} />}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export default function ProjectsSection() {
  const { lang } = useThemeLang();

  return (
    <section className="stage-long" id="projects" data-stage data-long aria-labelledby="projects-title">
      <div className="container">
        <h2 id="projects-title" className="stage-title" data-in><T t={projects.title} /></h2>
        <div className="past-and-history">
          <div>
            <h3 className="group-title"><T t={projects.historyTitle} /></h3>
            <HistoryList years={projects.history} lang={lang} />
            <h4 className="history-group-title"><T t={projects.beforeTitle} /></h4>
            <HistoryList years={projects.historyBefore} lang={lang} />
          </div>
          <div>
            <h3 className="group-title"><T t={projects.pastTitle} /></h3>
            <ul className="past-list">
              {projects.past.map(project => (
                <li key={project.name}>
                  <h4 className="project-name">{project.name}</h4>
                  <p><T t={project.body} /></p>
                  <p className="note"><T t={project.note} /></p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
