import type { Lang } from '@/content/home';

// 두 언어를 모두 그리고 html[lang]에 맞는 쪽만 보인다(globals.css .t-ko·.t-en).
// html[lang]은 layout.tsx의 인라인 스크립트가 첫 화면을 그리기 전에 정하므로,
// 영어를 고른 방문자도 한국어가 먼저 보였다가 영어로 바뀌며 화면이 밀리지 않는다
export default function T({ t }: { t: Record<Lang, string> }) {
  return (
    <>
      <span lang="ko" className="t-ko">{t.ko}</span>
      <span lang="en" className="t-en">{t.en}</span>
    </>
  );
}
