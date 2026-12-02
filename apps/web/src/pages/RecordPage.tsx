import { Component, lazy, Suspense, type ReactNode } from 'react'
import { language, localizedHref, ui } from '../content'
import { getPost, type Section } from '../posts'

const RecordMarkdown = lazy(() => import('./RecordMarkdown'))

class ArticleBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? (
      <p className="record-loading" role="alert">
        {language === 'en'
          ? 'The article could not load. Reload the page to try again.'
          : '본문을 불러오지 못했습니다. 새로 고침 후 다시 시도해 주세요.'}
      </p>
    ) : (
      this.props.children
    )
  }
}

export default function RecordPage({
  kind,
  slug,
}: {
  kind: Section
  slug: string
}) {
  const post = getPost(kind, slug)
  const back = (
    <a className="notes-back" href={localizedHref(`/${kind}/`)}>
      ← {kind === 'lab' ? ui.backToLab : ui.backToWriting}
    </a>
  )
  if (!post)
    return (
      <section className="notes-hero">
        <div className="hero-copy">
          <p className="eyebrow">404</p>
          <h1>{ui.recordMissing}</h1>
          <p className="hero-intro">{ui.recordMissingDescription}</p>
          {back}
        </div>
      </section>
    )
  return (
    <article className={`note-article record-article record-article--${kind}`}>
      {back}
      <header className="record-heading">
        <p className="eyebrow">{kind === 'lab' ? ui.navLab : ui.navWriting}</p>
        <h1>{post.title}</h1>
        <p className="record-dates">
          <time dateTime={post.date}>{post.date}</time>
          {post.updated && (
            <>
              {' '}
              · {ui.recordUpdated}{' '}
              <time dateTime={post.updated}>{post.updated}</time>
            </>
          )}
        </p>
        <p className="note-lead">{post.summary}</p>
        {post.tags.length > 0 && (
          <ul className="record-tags" aria-label={ui.recordTags}>
            {post.tags.map((tag, index) => (
              <li key={index}>{tag}</li>
            ))}
          </ul>
        )}
      </header>
      <ArticleBoundary>
        <Suspense
          fallback={
            <p className="record-loading" role="status">
              {language === 'en' ? 'Loading article…' : '본문을 불러오는 중…'}
            </p>
          }
        >
          <RecordMarkdown body={post.body} />
        </Suspense>
      </ArticleBoundary>
      <div className="record-end">{back}</div>
    </article>
  )
}
