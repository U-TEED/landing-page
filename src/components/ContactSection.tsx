import ProjectRequest from './ProjectRequest';
import T from './T';
import Wordmark from './Wordmark';
import { contact, CONTACT_EMAIL } from '@/content/home';

export default function ContactSection() {
  return (
    <section className="scene-end" id="contact" data-stage data-tone="base" data-early="0.5" aria-labelledby="contact-title">
      <div className="page">
        <div className="ending">
          {/* 마지막 로고가 놓일 자리. 이름판 여덟 장이 여기서 가로획 여덟 개가 되고 나머지 획을 펜이 긋는다 */}
          <div className="sign" data-spot aria-hidden="true"><Wordmark /></div>
          <h2 id="contact-title" className="title"><T t={contact.title} /></h2>
          <p className="lead ending-lead"><T t={contact.lead} /></p>
          <a className="address" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </div>
        <details className="outsourcing">
          <summary><T t={contact.outsourcing} /></summary>
          <ProjectRequest />
        </details>
      </div>
    </section>
  );
}
