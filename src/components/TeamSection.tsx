'use client';

import { useRef } from 'react';
import MemberDialog, { type MemberDialogHandle } from './MemberDialog';
import T from './T';
import { team } from '@/content/home';
import { members, schools, type Member } from '@/content/team';

function Plate({ member, detail }: { member: Member; detail: boolean }) {
  return (
    <>
      <span className="plate-name"><T t={member.name} /></span>
      <span className="plate-role"><T t={member.role} /></span>
      <span className="plate-school"><T t={schools[member.school].name} /></span>
      {detail && <span className="plate-more"><T t={team.more} /></span>}
    </>
  );
}

// 막대 여덟 개가 이름판 여덟 개다. 글은 판이 제자리에 놓이면 나타나고, 이름은 판을 타고 마지막 로고까지 간다(FlowStage의 data-names)
export default function TeamSection() {
  const dialog = useRef<MemberDialogHandle>(null);

  return (
    <section className="scene scene-team" id="team" data-stage data-tone="base" aria-labelledby="team-title">
      <div className="stage-pin">
        <div className="page team">
          <h2 id="team-title" className="title" data-after><T t={team.title} /></h2>
          <ul className="plates" data-spot data-names>
            {members.map(member => (
              <li key={member.name.en} className="plate">
                {member.awards || member.history ? (
                  <button type="button" aria-haspopup="dialog" onClick={event => dialog.current?.open(member, event.currentTarget)}>
                    <Plate member={member} detail />
                  </button>
                ) : (
                  <div><Plate member={member} detail={false} /></div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <MemberDialog ref={dialog} />
    </section>
  );
}
