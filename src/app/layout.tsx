import type { Metadata, Viewport } from 'next';
// Pretendard 하나로 한글·라틴 모두. 쓰는 굵기(400·600·700)의 @font-face와 글꼴 파일(public/fonts)을 모두 사이트에서 제공한다
import './pretendard.css';
import './globals.css';
import ThemeLanguageProvider from '@/components/ThemeLanguageProvider';

const description = '유티드는 웹 서비스를 직접 기획하고 개발해 운영하는 회사입니다. 대학생용 강의 필기 서비스 NoteOn과 창업 아이디어 진단 서비스 B Essential을 운영합니다.';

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
// 저장한 설정을 따르므로 기기 설정용 값을 따로 두지 않고, 밝은 화면으로 저장한 경우 아래 인라인 스크립트와
// ThemeLanguageProvider가 값을 바꾼다. resizes-content: 안드로이드에서 키보드가 열리면 화면 높이를 줄여 입력칸이 가려지지 않게
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0b0d',
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const licenseUrl = 'https://creativecommons.org/licenses/by-nc-nd/4.0/';

  return (
    <html lang="ko" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="license" href={licenseUrl} />
        <noscript><style>{'.hero-logo{display:block!important}'}</style></noscript>
        {/* 저장한 설정만 따른다. 처음 들어온 사람은 기기 설정과 상관없이 어두운 화면으로 본다 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;if(localStorage.getItem('theme')==='light'){d.setAttribute('data-theme','light');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#ffffff');}if(localStorage.getItem('lang')==='en')d.setAttribute('lang','en');}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeLanguageProvider>{children}</ThemeLanguageProvider>
      </body>
    </html>
  );
}
