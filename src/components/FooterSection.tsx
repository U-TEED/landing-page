'use client';

import Link from 'next/link';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import { CONTACT_EMAIL, newTab, type Text } from '@/content/home';

const company: Text[] = [
  { ko: '주식회사 유티드', en: 'U-TEED Inc.' },
  { ko: '대표 임태호', en: 'CEO Taeho Lim' },
  { ko: '사업자등록번호 772-88-04055', en: 'Business registration no. 772-88-04055' },
  { ko: '통신판매업신고 제2026-서울영등포-2173호', en: 'Mail-order business registration no. 2026-서울영등포-2173' },
  { ko: '07250 서울특별시 영등포구 영중로24길 10, 2층 232호 (영등포동5가, 영포복합건물)', en: '2F 232, Yeongpo Complex Building, 10 Yeongjung-ro 24-gil, Yeongdeungpo-gu, Seoul 07250, South Korea' },
  { ko: `이메일 ${CONTACT_EMAIL}`, en: `Email ${CONTACT_EMAIL}` },
  { ko: '호스팅 제공자 Vercel Inc.', en: 'Hosting provider Vercel Inc.' },
  { ko: '© 2026 U-TEED', en: '© 2026 U-TEED' },
];

export default function FooterSection() {
  const { theme, toggleTheme } = useThemeLang();
  return (
    <footer className="footer" data-tone="base">
      <div className="page footer-row">
        <ul className="footer-company">
          {company.map(item => <li key={item.en}><T t={item} /></li>)}
        </ul>
        <ul className="footer-links">
          <li><Link href="/privacy"><strong><T t={{ ko: '개인정보 처리방침', en: 'Privacy policy (Korean)' }} /></strong></Link></li>
          <li>
            <a href="https://www.instagram.com/noteon.xyz/" target="_blank" rel="noopener noreferrer">
              <T t={{ ko: 'NoteOn 인스타그램', en: 'NoteOn Instagram' }} /><span className="visually-hidden"> <T t={newTab} /></span>
            </a>
          </li>
          <li>
            <button type="button" className="text-button" onClick={toggleTheme}>
              <T t={theme === 'dark' ? { ko: '밝은 화면', en: 'Light mode' } : { ko: '다크 모드', en: 'Dark mode' }} />
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
