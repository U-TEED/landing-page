'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { contact, CONTACT_EMAIL } from '@/content/home';

/** 쓰던 글. 개인정보 처리방침을 읽고 돌아와도 남아 있게 이 탭의 메모리에만 두고, 기기에는 저장하지 않는다 */
const draft = { open: false, name: '', email: '', idea: '' };

export default function ProjectRequest() {
  const { lang } = useThemeLang();
  const [open, setOpen] = useState(draft.open);
  const [name, setName] = useState(draft.name);
  const [email, setEmail] = useState(draft.email);
  const [idea, setIdea] = useState(draft.idea);
  const [error, setError] = useState('');

  useEffect(() => { Object.assign(draft, { open, name, email, idea }); }, [open, name, email, idea]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !idea.trim()) {
      setError(lang === 'ko' ? '이름과 프로젝트 아이디어를 적어 주세요.' : 'Please enter your name and project idea.');
      return;
    }

    setError('');
    const subject = lang === 'ko' ? '[U-TEED] 프로젝트 의뢰' : '[U-TEED] Project Inquiry';
    const body = lang === 'ko'
      ? `이름: ${name.trim()}\r\n이메일: ${email.trim()}\r\n\r\n프로젝트 아이디어:\r\n${idea.trim()}`
      : `Name: ${name.trim()}\r\nEmail: ${email.trim()}\r\n\r\nProject idea:\r\n${idea.trim()}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <details className="outsourcing" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary><T t={contact.outsourcing} /></summary>
      <p className="request-copy">
        <T t={{ ko: '아래를 채우고 버튼을 누르면 메일 앱에 초안이 열립니다. 보내기는 직접 누르셔야 합니다.', en: 'Fill this in and press the button, and a draft opens in your email app. You still have to press send.' }} />
      </p>
      <form className="request-form" onSubmit={handleSubmit}>
        <label>
          <span><T t={{ ko: '이름', en: 'Name' }} /></span>
          <input name="name" autoComplete="name" required maxLength={100} value={name} onChange={event => setName(event.target.value)} />
        </label>
        <label>
          <span><T t={{ ko: '이메일', en: 'Email' }} /></span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} />
        </label>
        <label className="request-idea">
          <span><T t={{ ko: '프로젝트 아이디어', en: 'Project idea' }} /></span>
          <textarea name="idea" required maxLength={1000} rows={4} value={idea} onChange={event => setIdea(event.target.value)} placeholder={lang === 'ko' ? '누가 쓸 서비스인지, 언제까지 필요한지 적어 주세요.' : 'Tell us who will use it and when you need it.'} />
        </label>
        <button type="submit" className="button">
          <T t={{ ko: '이메일 작성하기', en: 'Compose email' }} />
        </button>
        {/* 버튼 아래에 둔다. 위에 끼어들면 누르려던 버튼이 밀려 내려간다 */}
        {error && <p className="request-error" role="alert">{error}</p>}
        <p className="request-notice">
          <T t={{ ko: '메일 앱이 안 열리면', en: 'If your email app does not open, write to' }} />{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><T t={{ ko: '로 바로 보내 주세요.', en: '.' }} />
        </p>
      </form>
    </details>
  );
}
