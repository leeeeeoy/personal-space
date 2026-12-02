import type { KeyboardEvent } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { localizedHref, ui } from '../content'

function scrollRegion(event: KeyboardEvent<HTMLElement>) {
  const region = event.currentTarget
  if (
    event.target !== region ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  if (region.scrollWidth <= region.clientWidth) return
  event.preventDefault()
  region.scrollLeft += event.key === 'ArrowLeft' ? -48 : 48
}

export default function RecordMarkdown({ body }: { body: string }) {
  return (
    <div className="markdown-body">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ href, children }) => {
            if (!href) return <span>{children}</span>
            const external = href && /^(https?:)?\/\//i.test(href)
            const internal =
              href &&
              !external &&
              !/^[a-z]+:/i.test(href) &&
              !href.startsWith('#')
            const url = internal
              ? new URL(
                  href,
                  window.location.origin +
                    window.location.pathname.replace(/\/?$/, '/'),
                )
              : undefined
            return (
              <a
                href={
                  url
                    ? localizedHref(url.pathname + url.search + url.hash)
                    : href
                }
                {...(external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {children}
              </a>
            )
          },
          p: ({ children, node }) => {
            const [image] = node?.children ?? []
            if (
              node?.children.length !== 1 ||
              image?.type !== 'element' ||
              image.tagName !== 'img'
            )
              return <p>{children}</p>
            const caption = image.properties.title
            return (
              <figure>
                {children}
                {typeof caption === 'string' && (
                  <figcaption>{caption}</figcaption>
                )}
              </figure>
            )
          },
          img: ({ src, alt, title }) =>
            src ? (
              <img
                src={src}
                alt={alt ?? ''}
                title={title}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span>{alt}</span>
            ),
          pre: ({ children }) => (
            <pre
              role="region"
              tabIndex={0}
              aria-label={ui.recordCode}
              onKeyDown={scrollRegion}
            >
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div
              className="markdown-table"
              role="region"
              tabIndex={0}
              aria-label={ui.recordTable}
              onKeyDown={scrollRegion}
            >
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {body}
      </Markdown>
    </div>
  )
}
