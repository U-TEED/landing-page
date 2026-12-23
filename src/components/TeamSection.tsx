'use client';

import { useEffect, useRef, useState } from 'react';
import TeamOrgChart from './TeamOrgChart';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { team } from '@/content/home';

export default function TeamSection() {
  const { lang } = useThemeLang();
  const schoolTeamDialogRef = useRef<HTMLDialogElement>(null);
  const [schoolTeamOpen, setSchoolTeamOpen] = useState(false);

  useEffect(() => {
    if (!schoolTeamOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const rootOverflow = root.style.overflowY;
    const bodyOverflow = body.style.overflowY;
    root.style.overflowY = 'hidden';
    body.style.overflowY = 'hidden';

    return () => {
      root.style.overflowY = rootOverflow;
      body.style.overflowY = bodyOverflow;
    };
  }, [schoolTeamOpen]);

  // 누르는 즉시 닫는다. 사라지는 모습은 CSS 전환이 이어서 보여 주므로(globals.css .school-team-dialog),
  // 열리는 도중에 닫아도 지금 보이는 상태에서 돌아서고, 닫히는 동안 뒤 페이지도 바로 눌린다
  const closeSchoolTeamDialog = () => {
    // 안쪽 팀원 정보 창이 열린 채 이 창만 닫히면, 보이지 않는 모달이 남아 페이지 전체가 막힌다
    schoolTeamDialogRef.current?.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(dialog => dialog.close());
    schoolTeamDialogRef.current?.close();
  };

  return (
    <section className="stage" id="team" data-stage aria-labelledby="team-title">
      <div className="stage-pin">
      <div className="container stage-copy">
        <h2 id="team-title" className="stage-title" data-in><T t={team.title} /></h2>
        <div className="team-schools" data-in data-rise="44">
          <h3 className="group-title"><T t={team.schoolsLabel} /></h3>
          <ul className="school-list">
            {team.schools.map(school => <li key={school.en}><T t={school} /></li>)}
          </ul>
        </div>
        <button
          type="button"
          data-in
          data-rise="56"
          className="button button-secondary school-team-button"
          onClick={() => {
            schoolTeamDialogRef.current?.showModal();
            setSchoolTeamOpen(true);
          }}
        >
          <T t={team.open} />
        </button>
        <dialog
          ref={schoolTeamDialogRef}
          className="school-team-dialog"
          aria-labelledby="school-team-title"
          aria-describedby="school-team-hint"
          // 안쪽 팀원 정보 창의 close·cancel도 React에서는 여기까지 올라오므로 이 창의 것만 처리한다
          onClose={(event) => {
            if (event.target === event.currentTarget) setSchoolTeamOpen(false);
          }}
        >
          <header className="school-team-dialog-header">
            <div>
              <span className="school-team-dialog-eyebrow">Our Team</span>
              <h2 id="school-team-title"><T t={{ ko: '조직도', en: 'Organization Chart' }} /></h2>
              <p id="school-team-hint" className="school-team-dialog-hint">
                {lang === 'ko' ? (
                  <>
                    이름을 누르면 학교와 <span>수상·이력을</span> 볼 수 있습니다.
                  </>
                ) : (
                  'Select a name to see their school, awards and experience.'
                )}
              </p>
            </div>
            <button
              type="button"
              className="school-team-dialog-close"
              aria-label={lang === 'ko' ? '닫기' : 'Close'}
              onClick={closeSchoolTeamDialog}
            >
              &times;
            </button>
          </header>
          <div className="school-team-list">
            <TeamOrgChart />
          </div>
        </dialog>
      </div>
      </div>
    </section>
  );
}
