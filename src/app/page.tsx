import Header from '@/components/Header';
import Hero from '@/components/Hero';
import NoteOnSection from '@/components/NoteOnSection';
import MethodSection from '@/components/MethodSection';
import ProjectsSection from '@/components/ProjectsSection';
import TeamSection from '@/components/TeamSection';
import ContactSection from '@/components/ContactSection';
import FooterSection from '@/components/FooterSection';

// 기본 스크롤을 그대로 쓴다. 메뉴는 #id 링크로 각 섹션에 바로 간다(헤더에 가리지 않게 globals.css의 scroll-padding-top)
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <NoteOnSection />
        <MethodSection />
        <ProjectsSection />
        <TeamSection />
        <ContactSection />
      </main>
      <FooterSection />
    </>
  );
}
