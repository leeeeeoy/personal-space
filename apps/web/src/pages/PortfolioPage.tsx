import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type MouseEventHandler,
} from 'react'
import {
  Arrow,
  PortfolioNav,
  externalLinkProps,
} from '../components/SiteChrome'
import { content, language, ui } from '../content'
import { CaseExample } from './PortfolioFigures'
import './portfolio.css'

const { editorial, experiences, profile, projects } = content
const { labels, caseCompanyId } = editorial
const caseCompany = experiences.find(({ id }) => id === caseCompanyId)
type Story = (typeof editorial.cases)[number]

const singleColumnStories = '(max-width: 850px)'

function subscribeToStoryLayout(onChange: () => void) {
  const query = window.matchMedia(singleColumnStories)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isSingleColumn() {
  return window.matchMedia(singleColumnStories).matches
}

function StoryRow({
  story,
  previous,
  next,
  foldFigure,
  onHashClick,
}: Readonly<{
  story: Story
  previous?: Story
  next?: Story
  foldFigure: boolean
  onHashClick: MouseEventHandler<HTMLAnchorElement>
}>) {
  const sections = [
    [labels.background, story.background],
    [labels.implementation, story.implementation],
    [labels.verification, story.verification],
    [labels.contribution, story.contribution],
    [labels.limits, story.limits],
  ]
  const figure = <CaseExample id={story.id} example={story.example} />

  return (
    <article
      className="editorial-story"
      id={story.id}
      data-case-anchor
      tabIndex={-1}
      aria-labelledby={`${story.id}-title`}
    >
      <div className="editorial-story-intro">
        <p className="editorial-meta">
          {caseCompany?.company} · {story.stack}
        </p>
        <h3 id={`${story.id}-title`}>{story.title}</h3>
        <dl className="findings">
          <div>
            <dt>{labels.issue}</dt>
            <dd>{story.issue}</dd>
          </div>
          <div>
            <dt>{labels.mine}</dt>
            <dd>{story.summary}</dd>
          </div>
          <div>
            <dt>{labels.observed}</dt>
            <dd>{story.observed}</dd>
          </div>
        </dl>
      </div>
      <details className="case-disclosure">
        <summary>
          <span className="visually-hidden">{story.title} </span>
          <span className="detail-open">{labels.open}</span>
          <span className="detail-close">{labels.close}</span>
        </summary>
        <div className="case-panel">
          {foldFigure && figure}
          <div className="story-body">
            <dl className="story-copy">
              {sections.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="case-notes">
              <h4 className="visually-hidden">{labels.figureNotes}</h4>
              <ol aria-labelledby={`${story.id}-example`}>
                {story.example.steps.map(([label, text]) => (
                  <li key={label}>
                    <strong>{label}</strong>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <nav className="story-navigation" aria-label={story.title}>
            {previous && (
              <a href={`#${previous.id}`} onClick={onHashClick}>
                ← {previous.title}
              </a>
            )}
            <a href="#stories">{labels.selected}</a>
            {next && (
              <a href={`#${next.id}`} onClick={onHashClick}>
                {next.title} →
              </a>
            )}
          </nav>
        </div>
      </details>
      {!foldFigure && figure}
    </article>
  )
}

function CompanyExperience({
  experience,
}: Readonly<{ experience: (typeof experiences)[number] }>) {
  return (
    <article className="editorial-company">
      <header>
        <p className="editorial-meta">{experience.period}</p>
        <h3>
          <a
            className="company-link"
            href={experience.website}
            aria-label={`${experience.company} ${ui.website}`}
            {...externalLinkProps}
          >
            {experience.company} <Arrow />
          </a>
        </h3>
        <p className="editorial-meta">{experience.role}</p>
      </header>
      <div className="company-work">
        <p className="company-summary">{experience.summary}</p>
        {experience.work.map(({ id, title, summary }) => (
          <section
            className="company-entry"
            id={id}
            aria-labelledby={`${id}-title`}
            tabIndex={-1}
            key={id}
          >
            <h4 id={`${id}-title`}>{title}</h4>
            <p>{summary}</p>
          </section>
        ))}
      </div>
    </article>
  )
}

function ProjectRow({
  project,
}: Readonly<{ project: (typeof projects)[number] }>) {
  return (
    <article className="editorial-project" id={project.id} tabIndex={-1}>
      <figure>
        <img
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div>
        <h3>{project.title}</h3>
        <p className="editorial-meta">{project.subtitle}</p>
        <p>{project.description}</p>
        {project.highlights.length > 0 && (
          <ul className="editorial-points">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        )}
        {project.links.map((link) => (
          <a
            className="editorial-text-link"
            key={link.url}
            href={link.url}
            {...externalLinkProps}
          >
            {language === 'en'
              ? `${ui.viewOn} ${link.label}`
              : `${link.label}${ui.viewOn}`}{' '}
            <Arrow />
          </a>
        ))}
      </div>
    </article>
  )
}

export default function PortfolioPage() {
  const root = useRef<HTMLDivElement>(null)
  const openHash = useRef<() => void>(undefined)
  const foldFigures = useSyncExternalStore(
    subscribeToStoryLayout,
    isSingleColumn,
    () => false,
  )

  useEffect(() => {
    let frame = 0
    function revealCase() {
      cancelAnimationFrame(frame)
      const target = document.getElementById(window.location.hash.slice(1))
      if (
        !target?.hasAttribute('data-case-anchor') ||
        !root.current?.contains(target)
      )
        return

      const panel = target.querySelector('details')
      if (!panel) return
      panel.open = true
      frame = requestAnimationFrame(() => {
        const summary = panel.querySelector('summary')
        summary?.focus({ preventScroll: true })
        target.scrollIntoView()
        summary?.scrollIntoView({ block: 'nearest' })
      })
    }
    openHash.current = revealCase
    revealCase()
    window.addEventListener('hashchange', revealCase)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', revealCase)
    }
  }, [])

  const reopenTarget: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    if (event.currentTarget.hash === window.location.hash) openHash.current?.()
  }

  return (
    <div className="portfolio-editorial" ref={root}>
      <section
        className="editorial-profile"
        id="top"
        aria-labelledby="portfolio-name"
      >
        <div className="editorial-frame">
          <div className="editorial-intro">
            <div className="editorial-identity">
              <h1 id="portfolio-name" lang="en">
                {profile.name}
              </h1>
              <p className="editorial-role" lang="en">
                {profile.role}
              </p>
            </div>
            <div className="editorial-utility">
              <PortfolioNav />
            </div>
          </div>
        </div>
      </section>

      <section
        className="editorial-section editorial-frame"
        id="stories"
        tabIndex={-1}
        aria-labelledby="stories-title"
      >
        <h2 id="stories-title">{labels.selected}</h2>
        {editorial.cases.map((story, index) => (
          <StoryRow
            key={story.id}
            story={story}
            previous={editorial.cases[index - 1]}
            next={editorial.cases[index + 1]}
            foldFigure={foldFigures || story.id !== 'booking'}
            onHashClick={reopenTarget}
          />
        ))}
      </section>

      <section
        className="editorial-section editorial-frame"
        id="experience"
        tabIndex={-1}
        aria-labelledby="experience-title"
      >
        <h2 id="experience-title">{ui.experienceHeading}</h2>
        {experiences.map((experience) => (
          <CompanyExperience key={experience.id} experience={experience} />
        ))}
      </section>

      <section
        className="editorial-section editorial-frame"
        id="projects"
        tabIndex={-1}
        aria-labelledby="projects-title"
      >
        <h2 id="projects-title">{labels.projects}</h2>
        {projects.map((project) => (
          <ProjectRow key={project.id} project={project} />
        ))}
      </section>

      <section
        className="editorial-section editorial-frame"
        id="skills"
        tabIndex={-1}
        aria-labelledby="skills-title"
      >
        <h2 id="skills-title">{labels.skills}</h2>
        <div className="editorial-skills">
          {content.skillGroups.map((group) => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <p className="editorial-meta">{group.items.join(' · ')}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
