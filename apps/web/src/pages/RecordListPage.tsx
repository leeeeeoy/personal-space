import { localizedHref, ui } from '../content'
import { posts, type Section } from '../posts'
import './records.css'

export default function RecordListPage({ kind }: { kind: Section }) {
  const isLab = kind === 'lab'
  const entries = posts.filter((post) => post.section === kind)
  return (
    <>
      <section
        className={`notes-hero record-hero record-hero--${kind}`}
        id="top"
      >
        <div className="hero-copy">
          <p className="eyebrow">{isLab ? ui.labEyebrow : ui.writingEyebrow}</p>
          <h1>
            {isLab ? ui.navLab : ui.navWriting}
            <span aria-hidden="true">.</span>
          </h1>
          <p className="hero-intro">{isLab ? ui.labIntro : ui.writingIntro}</p>
        </div>
        {isLab && (
          <svg
            viewBox="0 0 540 300"
            className="record-plate"
            aria-hidden="true"
            fill="none"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((line) => (
              <path
                key={line}
                d="M-130 270 244 58 587 173 257 368"
                transform={`translate(${line * 23} ${line * 19})`}
              />
            ))}
          </svg>
        )}
      </section>
      <section
        className={`section collection-section collection-section--${kind}`}
        aria-label={isLab ? ui.labRecords : ui.writingRecords}
      >
        {entries.length ? (
          <ul className="record-list">
            {entries.map((post) => (
              <li key={post.slug}>
                <time dateTime={post.date}>{post.date}</time>
                <h2>
                  <a href={localizedHref(`/${kind}/${post.slug}/`)}>
                    {post.title}
                  </a>
                </h2>
                <p>{post.summary}</p>
                {post.tags.length > 0 && (
                  <ul className="record-tags" aria-label={ui.recordTags}>
                    {post.tags.map((tag, index) => (
                      <li key={index}>{tag}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="collection-empty">
            <h2 id={`${kind}-status`}>{ui.recordsEmpty}</h2>
            <p>{isLab ? ui.labEmptyDescription : ui.writingEmptyDescription}</p>
            <nav aria-labelledby={`${kind}-status`}>
              <a href={localizedHref('/')}>{ui.navHome} →</a>
              <a href={localizedHref(isLab ? '/portfolio/' : '/lab/')}>
                {isLab ? ui.navPortfolio : ui.navLab} →
              </a>
            </nav>
          </div>
        )}
      </section>
    </>
  )
}
