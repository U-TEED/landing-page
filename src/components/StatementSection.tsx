import { statement, type Lang } from '@/content/home';

// 스크롤에 맞춰 낱말이 하나씩 밝아진다(FlowStage의 data-words)
export default function StatementSection() {
  return (
    <section className="stage stage-statement" data-stage>
      <div className="stage-pin">
        <div className="container">
          {(['ko', 'en'] as Lang[]).map(lang => (
            <p key={lang} lang={lang} className={`statement t-${lang}`} data-words>
              {statement[lang].split(' ').map((word, i) => <span key={i}>{word} </span>)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
