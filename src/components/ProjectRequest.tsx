'use client';

import { useState, type FormEvent } from 'react';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { CONTACT_EMAIL } from '@/content/home';

export default function ProjectRequest() {
  const { lang } = useThemeLang();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [idea, setIdea] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !idea.trim()) {
      setError(lang === 'ko' ? '이름과 아이디어를 입력해 주세요.' : 'Please enter your name and project idea.');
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
    <div className="request">
      <p className="request-copy">
        <T t={{ ko: '만들고 싶은 서비스를 적어 주시면 이메일 초안을 열어 드립니다.', en: 'Describe the service you have in mind and we will open an email draft for you.' }} />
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
          <textarea name="idea" required maxLength={1000} rows={4} value={idea} onChange={event => setIdea(event.target.value)} placeholder={lang === 'ko' ? '만들고 싶은 서비스를 자유롭게 적어 주세요.' : 'Tell us what you would like to build.'} />
        </label>
        <button type="submit" className="button button-secondary">
          <T t={{ ko: '이메일 작성하기', en: 'Compose email' }} />
        </button>
        {/* 버튼 아래에 둔다. 위에 끼어들면 누르려던 버튼이 밀려 내려간다 */}
        {error && <p className="request-error" role="alert">{error}</p>}
        <p className="request-notice">
          <T t={{ ko: '이메일 앱에서 내용을 확인한 뒤 직접 보내 주세요. 앱이 열리지 않으면', en: 'Review and send the message in your email app. If it does not open, contact' }} />{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><T t={{ ko: '로 문의해 주세요.', en: '.' }} />
        </p>
      </form>
    </div>
  );
}
