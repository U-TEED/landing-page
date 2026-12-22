'use client';

import Link from 'next/link';
import { useThemeLang } from './ThemeLanguageProvider';
import T from './T';
import Logo from './Logo';

export default function FooterSection() {
  const { lang } = useThemeLang();
  return (
    <footer className="footer-section">
      <div className="footer-content company-footer">
        <div className="footer-logo">
          <Logo height={12} />
        </div>
        <div><T t={{ ko: '사업자 등록번호 : 772-88-04055 | 대표 : 임태호', en: 'Business Reg. No.: 772-88-04055 | CEO: Taeho Lim' }} /></div>
        <div><T t={{ ko: '통신판매업 신고: 제 2026-서울영등포-2173 호 | 호스팅 제공자: Vercel Inc.', en: 'Mail-Order Business Registration: No. 2026-서울영등포-2173 | Hosting Provider: Vercel Inc.' }} /></div>
        <div><T t={{ ko: '07250 서울특별시 영등포구 영중로24길 10, 2층 232호 (영등포동5가, 영포복합건물)', en: '07250 Seoul, South Korea, 10, Yeongchung-ro 24-gil, 2F 232, Yeongdeungpo-dong 5-ga, Yeongpo Complex Building' }} /></div>
        <div><T t={{ ko: '이메일: u-teed@u-teed.co.kr', en: 'Email: u-teed@u-teed.co.kr' }} /></div>
        <div>Copyright © 2026 U-TEED. All Rights Reserved.</div>
        <Link href="/privacy" className="footer-privacy-link">
          <T t={{ ko: '개인정보 처리방침', en: 'Privacy Policy' }} />
        </Link>
        <div className="footer-links">
          <a
            href="https://www.instagram.com/noteon.xyz/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-btn"
            aria-label={lang === 'ko' ? 'NoteOn 인스타그램' : 'NoteOn Instagram'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" />
            </svg>
          </a>
          <a href="mailto:u-teed@u-teed.co.kr" className="footer-btn" aria-label={lang === 'ko' ? '이메일 보내기' : 'Send email'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
              <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
