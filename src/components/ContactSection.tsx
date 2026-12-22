import ProjectRequest from './ProjectRequest';
import T from './T';
import { contact, CONTACT_EMAIL, newTab, NOTEON_URL, openNoteOn } from '@/content/home';

export default function ContactSection() {
  return (
    <section className="section section-contact" id="contact" aria-labelledby="contact-title">
      <div className="container contact">
        <h2 id="contact-title" className="section-title"><T t={contact.title} /></h2>
        <p className="section-lead"><T t={contact.lead} /></p>
        <div className="contact-actions">
          <a className="button button-primary" href={NOTEON_URL} target="_blank" rel="noopener">
            <T t={openNoteOn} /><span aria-hidden="true">↗</span>
            <span className="visually-hidden"> <T t={newTab} /></span>
          </a>
          <p className="contact-email">
            <span><T t={contact.emailLabel} /></span>
            <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </div>
        <details className="outsourcing">
          <summary><T t={contact.outsourcing} /></summary>
          <ProjectRequest />
        </details>
      </div>
    </section>
  );
}
