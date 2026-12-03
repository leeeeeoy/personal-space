import { useEffect, useRef, type MouseEventHandler } from 'react'
import {
  Arrow,
  PortfolioNav,
  externalLinkProps,
} from '../components/SiteChrome'
import { content, language, ui } from '../content'
import {
  BookingFigure,
  KioskFigure,
  MemoryFigure,
  QualityFigure,
} from './PortfolioFigures'
import './portfolio.css'

function LinkIcon({ label }: { label: string }) {
  if (label === 'GitHub') {
    return (
      <span
        className="hero-link-icon hero-link-icon--github"
        aria-hidden="true"
      />
    )
  }

  if (label === 'LinkedIn') {
    return (
      <svg
        className="hero-link-icon hero-link-icon--brand"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M5.3 7.4a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2ZM3.6 20.5h3.5V9H3.6v11.5ZM9.4 9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.4V9Z" />
      </svg>
    )
  }

  return (
    <svg className="hero-link-icon" viewBox="0 0 24 24" aria-hidden="true">
      {label === 'Email' ? (
        <path d="M3 6h18v12H3V6Zm1 1 8 6 8-6" />
      ) : (
        <path d="M6 3h9l3 3v15H6V3Zm8 0v4h4M9 11h6M9 15h6" />
      )}
    </svg>
  )
}

const { editorial, experiences, featuredImpacts, profile, projects } = content
const { labels } = editorial
const experienceCopy = new Map(Object.entries(editorial.experience))
const studies = experiences.flatMap((experience) => experience.caseStudies)
const storyIds = new Set(editorial.cases.map(({ id }) => id))
type Study = (typeof studies)[number]
type Story = (typeof editorial.cases)[number]

const figures = {
  booking: <BookingFigure />,
  quality: <QualityFigure />,
  fav: <KioskFigure />,
  'seoul-exchange': (
    <MemoryFigure
      caption={
        language === 'en'
          ? 'Same Android device, home screen after login. The rebuild was unreleased during my tenure.'
          : '동일 Android 기기의 로그인 후 홈 화면을 비교했습니다. 재직 중 리빌드는 미출시였습니다.'
      }
    />
  ),
}

function CaseText({ study }: { study: Study }) {
  const sections = [
    [ui.problem, study.problem],
    [ui.analysis, 'analysis' in study ? study.analysis : undefined],
    [ui.action, study.action],
    [ui.result, study.result],
  ] as const
  return (
    <>
      <dl className="story-copy">
        {sections.map(
          ([label, value]) =>
            value && (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
      {'flow' in study && study.flow && (
        <div className="case-flow" aria-label={`${study.title} ${ui.flow}`}>
          {study.flow.map((flow) => (
            <section key={flow.label}>
              <h5>{flow.label}</h5>
              <ol>
                {flow.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </>
  )
}

function DisclosureLabel({ open }: { open: string }) {
  return (
    <>
      <span className="detail-open">{open}</span>
      <span className="detail-close">{labels.close}</span>
    </>
  )
}

function StoryRow({
  story,
  previous,
  next,
  onHashClick,
}: Readonly<{
  story: Story
  previous?: Story
  next?: Story
  onHashClick: MouseEventHandler<HTMLAnchorElement>
}>) {
  const study = studies.find(({ id }) => id === story.id)
  const dog =
    story.id === 'celebridog'
      ? projects.find(({ id }) => id === story.id)
      : undefined
  const impact = dog && featuredImpacts.find(({ id }) => id === story.id)
  const figure = figures[story.id as keyof typeof figures]
  return (
    <article
      className="editorial-story"
      id={story.id}
      data-case-anchor
      tabIndex={-1}
      aria-labelledby={`${story.id}-title`}
    >
      <div className="editorial-story-intro">
        <p className="editorial-meta">{story.organization}</p>
        <h3 id={`${story.id}-title`}>{story.title}</h3>
        <p>{story.summary}</p>
      </div>
      <details className="case-disclosure">
        <summary>
          <span className="visually-hidden">{story.title} </span>
          <DisclosureLabel open={story.detailLabel} />
        </summary>
        <div className="story-body">
          {study && (
            <div>
              <CaseText study={study} />
            </div>
          )}
          {dog && (
            <div className="dog-case-copy">
              {impact?.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>{dog.description}</p>
              <ul>
                {dog.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          )}
          {figure}
        </div>
        <nav className="story-navigation" aria-label={story.title}>
          {previous && (
            <a href={`#${previous.id}`} onClick={onHashClick}>
              ← {previous.title}
            </a>
          )}
          <a href="#stories">{labels.stories}</a>
          {next && (
            <a href={`#${next.id}`} onClick={onHashClick}>
              {next.title} →
            </a>
          )}
        </nav>
      </details>
    </article>
  )
}

function CompanyExperience({
  experience,
  onHashClick,
}: Readonly<{
  experience: (typeof experiences)[number]
  onHashClick: MouseEventHandler<HTMLAnchorElement>
}>) {
  const copy = experienceCopy.get(experience.id)
  const linked = experience.caseStudies.filter(
    ({ id }) => storyIds.has(id) || id === 'delivery',
  )
  const supporting = experience.caseStudies.filter(
    ({ id }) => !storyIds.has(id),
  )
  const scale = experience.metrics.filter(({ scope }) => scope === 'service')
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
        <p className="company-summary">{copy?.summary ?? experience.summary}</p>
        <ul className="editorial-points">
          {copy?.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        {copy && (
          <p className="editorial-meta company-stack">
            <span className="visually-hidden">{ui.technologies} </span>
            {copy.stack.join(' · ')}
          </p>
        )}
        {linked.length > 0 && (
          <ul className="company-links" aria-label={labels.companyCases}>
            {linked.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={onHashClick}>
                  {editorial.cases.find((story) => story.id === id)?.title ??
                    title}{' '}
                  →
                </a>
              </li>
            ))}
          </ul>
        )}
        <details className="company-disclosure experience-details">
          <summary>
            <span className="visually-hidden">{experience.company} </span>
            <DisclosureLabel open={labels.companyDetails} />
          </summary>
          <div className="company-depth">
            <p>{experience.summary}</p>
            <dl className="responsibilities" aria-label={ui.roleScope}>
              {experience.responsibilities.map(({ area, description }) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
            {scale.length > 0 && (
              <div className="company-scale">
                <h4>{labels.companyScale}</h4>
                <dl>
                  {scale.map(({ value, label }) => (
                    <div key={label}>
                      <dt>{label.replace(/^.+? · /, '')}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {supporting.map((study) => (
              <section
                className="company-study"
                id={study.id}
                aria-labelledby={`${study.id}-title`}
                tabIndex={-1}
                key={study.id}
              >
                <h4 id={`${study.id}-title`}>{study.title}</h4>
                <CaseText study={study} />
              </section>
            ))}
            <h4>{ui.contributions}</h4>
            <ul className="editorial-points">
              {experience.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <p className="editorial-meta">
              {ui.technologies} · {experience.skills.join(' · ')}
            </p>
          </div>
        </details>
      </div>
    </article>
  )
}

function ProjectRow({
  project,
  onHashClick,
}: Readonly<{
  project: (typeof projects)[number]
  onHashClick: MouseEventHandler<HTMLAnchorElement>
}>) {
  const isDog = project.id === 'celebridog'
  return (
    <article className="editorial-project">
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
        <p>{isDog ? editorial.dogProject : project.description}</p>
        {project.id === 'cafein' && <p>{editorial.projectRole}</p>}
        {isDog && (
          <a
            className="editorial-text-link"
            href="#celebridog"
            onClick={onHashClick}
          >
            {editorial.cases.find(({ id }) => id === 'celebridog')?.title} →
          </a>
        )}
        <details className="project-disclosure">
          <summary>
            <span className="visually-hidden">{project.title} </span>
            <DisclosureLabel open={ui.projectDetails} />
          </summary>
          <div className="company-depth">
            {project.metrics.some(({ scope }) => scope === 'service') && (
              <h4>{labels.projectScale}</h4>
            )}
            <dl className="project-facts">
              {project.metrics
                .filter(({ scope }) => !isDog || scope === 'service')
                .map(({ value, label }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            {!isDog && (
              <ul className="editorial-points">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}
            <p className="editorial-meta">
              {ui.technologies} · {project.skills.join(' · ')}
            </p>
          </div>
        </details>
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

  useEffect(() => {
    let frame = 0
    function revealTarget() {
      cancelAnimationFrame(frame)
      const id = window.location.hash.slice(1)
      const target = id && document.getElementById(id)
      if (!target || !root.current?.contains(target)) return

      const panel =
        target.closest('details') ??
        target.closest('[data-case-anchor]')?.querySelector('details')
      if (!panel) return
      for (
        let details: HTMLDetailsElement | null = panel;
        details;
        details = details.parentElement?.closest('details') ?? null
      ) {
        details.open = true
      }
      frame = requestAnimationFrame(() => {
        const focusTarget = target.matches('[tabindex]:not([data-case-anchor])')
          ? target
          : panel.querySelector('summary')
        focusTarget?.focus({ preventScroll: true })
        target.scrollIntoView()
      })
    }
    openHash.current = revealTarget
    revealTarget()
    window.addEventListener('hashchange', revealTarget)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', revealTarget)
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

  const current = experiences.find(({ id }) => id === 'simpatico')
  return (
    <div className="portfolio-editorial" ref={root}>
      <section
        className="editorial-profile"
        id="top"
        aria-labelledby="portfolio-name"
      >
        <div className="editorial-frame">
          <div className="editorial-intro">
            <div>
              <h1 id="portfolio-name" lang="en">
                {profile.name}
              </h1>
              <p className="editorial-role">{profile.role}</p>
            </div>
            <div className="editorial-bio">
              <p>{profile.intro}</p>
              {current && (
                <a className="current-work" href="#experience">
                  <span>{labels.current}</span>
                  <strong>{current.company}</strong>
                  <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
          <div className="editorial-utility">
            <PortfolioNav />
            <div className="editorial-contact" aria-label={ui.contactLinks}>
              <a href={`mailto:${profile.email}`}>
                <LinkIcon label="Email" /> Email <Arrow />
              </a>
              {profile.links.map((link) => (
                <a key={link.url} href={link.url} {...externalLinkProps}>
                  <LinkIcon label={link.label} /> {link.label} <Arrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="editorial-frame editorial-impacts"
        aria-labelledby="impact-title"
      >
        <h2 id="impact-title">{labels.impact}</h2>
        <ul>
          {editorial.impacts.map(({ id, value, context }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={reopenTarget}>
                <strong>{value}</strong>
                <span>{context}</span>
                <span className="impact-arrow" aria-hidden="true">
                  ↘
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="editorial-section editorial-frame"
        id="experience"
        tabIndex={-1}
        aria-labelledby="experience-title"
      >
        <h2 id="experience-title">{ui.experienceHeading}</h2>
        <div className="editorial-companies">
          {experiences.map((experience) => (
            <CompanyExperience
              key={experience.id}
              experience={experience}
              onHashClick={reopenTarget}
            />
          ))}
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
          <div key={story.id} className="editorial-story-row">
            {story.id === 'seoul-exchange' && (
              <h3 className="related-heading">{labels.related}</h3>
            )}
            <StoryRow
              story={story}
              previous={editorial.cases[index - 1]}
              next={editorial.cases[index + 1]}
              onHashClick={reopenTarget}
            />
          </div>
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
          <ProjectRow
            key={project.id}
            project={project}
            onHashClick={reopenTarget}
          />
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
