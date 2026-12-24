import Lines from './Lines';
import T from './T';
import { mciLink } from '@/content/home';

const { asks, days, sample } = mciLink.week;

export default function MciLinkSection() {
  return (
    <section className="scene scene-call" id="mci-link" data-stage data-tone="invert" data-shapes="2" data-turn="0.62" aria-labelledby="mci-link-title">
      <div className="stage-pin">
        <div className="page call">
          <h2 id="mci-link-title" className="title" data-until><Lines lines={mciLink.title} /></h2>
          <div className="call-text" data-until>
            <p className="lead"><T t={mciLink.body} /></p>
            {/* 한 주의 기록이 놓일 때 나타난다 */}
            <p className="lead" data-after="1"><T t={mciLink.key} /></p>
          </div>
          {/* 막대를 그릴 수 없으면 같은 기록을 여기에 그린다 */}
          <div className="week" data-spot data-week aria-hidden="true">
            <div className="week-plain">
              {[sample, ...asks].map(label => <span key={label.en}><T t={label} /></span>)}
              {days.map((day, row) => [
                <span key={day.en}><T t={day} /></span>,
                ...asks.map((ask, column) => <i key={ask.en} data-missed={column === 0 && mciLink.week.missed.includes(row) || undefined} />),
              ])}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
