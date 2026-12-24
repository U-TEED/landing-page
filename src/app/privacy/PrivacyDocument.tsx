import type { ReactNode } from 'react';
import Link from 'next/link';
import type { PolicyBlock, PrivacyContent } from '@/content/privacy';
import styles from './privacy.module.css';

function Block({ block }: { block: PolicyBlock }) {
  if (block.kind === 'p') return <p>{block.text}</p>;
  if (block.kind === 'list') {
    return <ul>{block.items.map(item => <li key={item}>{item}</li>)}</ul>;
  }
  return (
    <div className={styles.rows}>
      {block.title && <h3>{block.title}</h3>}
      <dl>
        {block.kind === 'changes'
          ? block.rows.map(row => (
              <div className={styles.row} key={row.term}>
                <dt>{row.term}</dt>
                <dd>
                  <p>이전: {row.before}</p>
                  <p>변경: {row.after}</p>
                </dd>
              </div>
            ))
          : block.rows.map(row => (
              <div className={styles.row} key={row.term}>
                <dt>{row.term}</dt>
                <dd>{row.href ? <a href={row.href}>{row.detail}</a> : row.detail}</dd>
              </div>
            ))}
      </dl>
    </div>
  );
}

/** 지금 처리방침(/privacy)과 이전 버전(/privacy/날짜)이 함께 쓰는 화면 */
export default function PrivacyDocument({ content, notice }: { content: PrivacyContent; notice?: ReactNode }) {
  return (
    <main className={styles.page} lang="ko">
      <div className={styles.container}>
        <Link href="/" className={styles.back}>← U-TEED</Link>
        <header className={styles.header}>
          <h1>{content.h1}</h1>
          <p>{content.effective.label}: <time dateTime={content.effective.dateTime}>{content.effective.text}</time></p>
        </header>
        {notice && <p className={styles.notice}>{notice}</p>}
        <div className={styles.intro}>
          {content.intro.map(text => <p key={text}>{text}</p>)}
        </div>
        <nav className={styles.toc} aria-label={content.tocTitle}>
          <h2>{content.tocTitle}</h2>
          <ol>
            {content.sections.map(section => (
              <li key={section.id}><a href={`#${section.id}`}>{section.heading}</a></li>
            ))}
          </ol>
        </nav>
        {content.sections.map(section => (
          <section className={styles.section} id={section.id} key={section.id}>
            <h2>{section.heading}</h2>
            {section.blocks.map((block, index) => <Block block={block} key={index} />)}
          </section>
        ))}
      </div>
    </main>
  );
}
