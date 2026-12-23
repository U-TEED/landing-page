import ProjectRequest from './ProjectRequest';
import T from './T';
import { contact, CONTACT_EMAIL } from '@/content/home';

export default function ContactSection() {
  return (
    <section className="stage-end" id="contact" data-stage aria-labelledby="contact-title">
      <div className="container ending">
        <div>
          <h2 id="contact-title" className="stage-title" data-in><T t={contact.title} /></h2>
          <p className="stage-lead" data-in data-rise="44"><T t={contact.lead} /></p>
          <div className="contact-actions" data-in data-rise="56">
            <a className="button button-primary" href={`mailto:${CONTACT_EMAIL}`}><T t={contact.send} /></a>
            <span className="contact-address">{CONTACT_EMAIL}</span>
          </div>
          <details className="outsourcing" data-in data-rise="64">
            <summary><T t={contact.outsourcing} /></summary>
            <ProjectRequest />
          </details>
        </div>
        {/* 마지막 로고가 놓일 자리. FlowStage가 이 상자에 맞춰 그린다 */}
        <div className="ending-spot" data-spot aria-hidden="true" />
      </div>
    </section>
  );
}
