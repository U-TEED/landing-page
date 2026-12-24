'use client';

import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import styles from './MemberDialog.module.css';
import { useThemeLang } from './ThemeLanguageProvider';
import { schools, type Member } from '@/content/team';

export interface MemberDialogHandle { open: (member: Member, opener: HTMLElement) => void }

/** 이름판을 누르면 학교와 수상·이력을 보여 주는 창 */
export default function MemberDialog({ ref }: { ref: Ref<MemberDialogHandle> }) {
  const { lang } = useThemeLang();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedOnBackdrop = useRef(false);
  // 닫은 뒤에도 마지막 사람을 그대로 둔다. 창이 사라지는 동안 내용이 먼저 비지 않게
  const [member, setMember] = useState<Member | null>(null);

  useImperativeHandle(ref, () => ({
    open(next, opener) {
      openerRef.current = opener;
      flushSync(() => setMember(next));
      document.documentElement.style.overflowY = 'hidden';
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
      cardRef.current?.focus(); // 첫 초점이 닫기 버튼에 가면 열자마자 테두리가 그려지고 이름보다 먼저 읽힌다
    },
  }), []);

  // 창을 연 채 뒤로 가면 onClose가 불리지 않는다. 다음 페이지까지 스크롤이 잠겨 있지 않게 푼다
  useEffect(() => () => { document.documentElement.style.overflowY = ''; }, []);

  const school = member && schools[member.school];
  const sections = member
    ? [
        { key: 'awards', title: lang === 'ko' ? '수상·선정' : 'Awards and selections', items: member.awards ?? [] },
        { key: 'history', title: lang === 'ko' ? '이력' : 'Experience', items: member.history ?? [] },
      ].filter(section => section.items.length > 0)
    : [];

  return (
    <dialog
      ref={dialogRef}
      className={styles.detail}
      aria-labelledby={titleId}
      onClose={() => {
        document.documentElement.style.overflowY = '';
        openerRef.current?.focus({ preventScroll: true });
      }}
      onPointerDown={event => {
        pressedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={event => {
        // 바깥 어두운 곳을 눌렀다 뗐을 때만 닫는다. 창 안에서 끌다 놓은 경우는 그대로 둔다.
        // 이름판을 더블클릭하면 두 번째 클릭이 막 열린 창의 바깥에 떨어지므로 연속 클릭은 무시한다
        if (event.detail > 1) return;
        if (pressedOnBackdrop.current && event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {member && school && (
        <div ref={cardRef} className={styles.card} tabIndex={-1}>
          <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()}>
            {lang === 'ko' ? '닫기' : 'Close'}
          </button>
          <h2 id={titleId} className={styles.name}>{member.name[lang]}</h2>
          <p className={styles.role}>{member.role[lang]}</p>
          <p className={styles.school}>
            {/* 옆에 학교 이름이 글자로 있으니 그림은 읽지 않는다 */}
            <span className={styles.emblem} aria-hidden="true">
              <Image src={school.emblem.src} alt="" width={school.emblem.width} height={school.emblem.height} unoptimized />
            </span>
            {school.name[lang]}
          </p>
          {/* 수상·이력이 길면 이 부분만 스크롤된다. 키보드로도 스크롤할 수 있게 포커스를 받는다 */}
          <div className={styles.body} tabIndex={0} role="region" aria-label={lang === 'ko' ? '이력' : 'Profile'}>
            {sections.map(section => (
              <section key={section.key}>
                <h3 className={styles.heading}>{section.title}</h3>
                <ul className={styles.list}>
                  {section.items.map(item => <li key={item.ko}>{item[lang]}</li>)}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
