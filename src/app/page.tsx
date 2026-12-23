import FlowStage from '@/components/FlowStage';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import StatementSection from '@/components/StatementSection';
import MethodSection from '@/components/MethodSection';
import BuildSection from '@/components/BuildSection';
import ServicesSection from '@/components/ServicesSection';
import ProjectsSection from '@/components/ProjectsSection';
import TeamSection from '@/components/TeamSection';
import ContactSection from '@/components/ContactSection';
import FooterSection from '@/components/FooterSection';

// 섹션의 data-stage 순서가 뒤에 깔린 막대의 모양 순서(lib/flow/formations.ts)와 같아야 한다.
// 스크롤은 브라우저 기본 그대로다. 메뉴는 #id 링크로 각 섹션에 바로 간다(globals.css의 scroll-padding-top)
export default function Home() {
  return (
    <>
      <FlowStage />
      <Header />
      <main className="flow">
        <Hero />
        <StatementSection />
        <MethodSection />
        <BuildSection />
        <ServicesSection />
        <ProjectsSection />
        <TeamSection />
        <ContactSection />
      </main>
      <FooterSection />
    </>
  );
}
