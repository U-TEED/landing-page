import type { Metadata, Viewport } from 'next';
// 제목은 Paperlogy, 본문은 Pretendard. @font-face와 글꼴 파일(public/fonts)을 모두 사이트에서 제공한다
import './pretendard.css';
import './paperlogy.css';
import './globals.css';
import ThemeLanguageProvider from '@/components/ThemeLanguageProvider';

const description = '여덟 명이 하는 소프트웨어 회사입니다. 대학생용 강의 필기 서비스 NoteOn을 운영합니다.';

// 공유 이미지는 src/app/opengraph-image.png·twitter-image.png(1200x630) 파일 규칙으로 붙는다
export const metadata: Metadata = {
  // 실제 주소는 www다(u-teed.co.kr는 www로 308 리디렉트). 공유 미리보기 주소가 리디렉트를 거치지 않게
  metadataBase: new URL('https://www.u-teed.co.kr'),
  title: '유티드 U-TEED',
  description,
  alternates: { canonical: '/' },
  icons: {
    icon: '/images/U-TEED.svg',
    apple: '/images/U-TEED.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: 'U-TEED',
    url: '/',
    title: '유티드 U-TEED',
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: '유티드 U-TEED',
    description,
  },
};

// 상태 표시줄·주소창 색은 페이지 맨 위(헤더) 색과 맞춘다. 사이트 테마는 기기 설정이 아니라
// 저장한 설정을 따르므로 기기 설정용 값을 따로 두지 않고, 어두운 화면으로 저장한 경우 아래 인라인 스크립트와
// ThemeLanguageProvider가 값을 바꾼다
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const licenseUrl = 'https://creativecommons.org/licenses/by-nc-nd/4.0/';

  return (
    <html lang="ko" data-theme="light" className="no-flow" suppressHydrationWarning>
      <head>
        <link rel="license" href={licenseUrl} />
        {/* 첫 화면 제목 글꼴. 늦게 바뀌어 깜빡이지 않게 먼저 받는다(파일 이름은 paperlogy.css와 같아야 한다) */}
        <link rel="preload" href="/fonts/paperlogy/Paperlogy-800-core.59c6901b.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* 저장한 설정만 따른다. 처음 들어온 사람은 기기 설정과 상관없이 밝은 화면으로 본다.
            no-flow는 막대 없이 읽는 페이지다. 스크립트가 꺼져 있으면 그대로 남고, 받지 못했거나 4초가 지나도 막대가 서지 않으면 다시 붙인다 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement,p=function(){if(document.querySelector('.flow-canvas')&&!d.hasAttribute('data-flow'))d.classList.add('no-flow');};d.classList.remove('no-flow');addEventListener('error',function(e){if(e.target&&e.target.tagName==='SCRIPT')addEventListener('DOMContentLoaded',p),p();},true);addEventListener('load',function(){setTimeout(p,4000);});try{if(localStorage.getItem('theme')==='dark'){d.setAttribute('data-theme','dark');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#101216');}if(localStorage.getItem('lang')==='en')d.setAttribute('lang','en');}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeLanguageProvider>{children}</ThemeLanguageProvider>
      </body>
    </html>
  );
}
