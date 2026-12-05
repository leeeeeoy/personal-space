import { useEffect, useRef, type MouseEventHandler } from 'react'
import {
  Arrow,
  PortfolioNav,
  externalLinkProps,
} from '../components/SiteChrome'
import { content, language, ui } from '../content'
import { CaseExample } from './PortfolioFigures'
import './portfolio.css'

const { editorial, experiences, profile, projects } = content
const { labels } = editorial
type Story = (typeof editorial.cases)[number]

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
  const sections = [
    [labels.background, story.background],
    [labels.implementation, story.implementation],
    [labels.verification, story.verification],
    [labels.contribution, story.contribution],
    [labels.limits, story.limits],
  ]

  return (
    <article
      className="editorial-story"
      id={story.id}
      data-case-anchor
      tabIndex={-1}
      aria-labelledby={`${story.id}-title`}
    >
      <div className="editorial-story-intro">
        <h3 id={`${story.id}-title`}>{story.title}</h3>
        <p>{story.summary}</p>
      </div>
      <details className="case-disclosure">
        <summary>
          <span className="visually-hidden">{story.title} </span>
          <span className="detail-open">{labels.open}</span>
          <span className="detail-close">{labels.close}</span>
        </summary>
        <div className="story-body">
          <dl className="story-copy">
            {sections.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <CaseExample id={story.id} example={story.example} />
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
        <dl className="responsibilities" aria-label={ui.roleScope}>
          {experience.responsibilities.map(({ area, description }) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        {experience.caseStudies.map(({ id, title, summary }) => (
          <section
            className="company-study"
            id={id}
            aria-labelledby={`${id}-title`}
            tabIndex={-1}
            key={id}
          >
            <h4 id={`${id}-title`}>{title}</h4>
            <p>{summary}</p>
          </section>
        ))}
        {experience.highlights.map((highlight) => (
          <p className="company-highlight" key={highlight}>
            {highlight}
          </p>
        ))}
        <p className="editorial-meta company-stack">
          <span className="visually-hidden">{ui.technologies} </span>
          {experience.skills.join(' · ')}
        </p>
        {experience.id === 'simpatico' && (
          <ul className="company-links" aria-label={labels.companyCases}>
            {editorial.cases.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={onHashClick}>
                  {title} →
                </a>
              </li>
            ))}
            <li>
              <a href="#fav">{editorial.kiosk.title} →</a>
            </li>
          </ul>
        )}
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
        {project.metrics.length > 0 && (
          <dl className="project-facts" aria-label={labels.projectScale}>
            {project.metrics.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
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
        panel.querySelector('summary')?.focus({ preventScroll: true })
        target.scrollIntoView()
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
                {editorial.role}
              </p>
            </div>
            <div className="editorial-utility">
              <PortfolioNav />
            </div>
            <div className="editorial-bio">
              <p className="editorial-headline">{profile.headline}</p>
              <p>{profile.intro}</p>
              <p>{editorial.focus}</p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="editorial-frame editorial-competencies"
        aria-labelledby="competencies-title"
      >
        <h2 id="competencies-title">{labels.competencies}</h2>
        <ul>
          {editorial.competencies.map(({ title, description }) => (
            <li key={title}>
              <strong lang="en">{title}</strong>
              <p>{description}</p>
            </li>
          ))}
        </ul>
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
          <CompanyExperience
            key={experience.id}
            experience={experience}
            onHashClick={reopenTarget}
          />
        ))}
      </section>

      <section
        className="editorial-section editorial-frame"
        id="projects"
        tabIndex={-1}
        aria-labelledby="projects-title"
      >
        <h2 id="projects-title">{labels.projects}</h2>
        <article
          className="editorial-project editorial-project--text"
          id="fav"
          tabIndex={-1}
        >
          <div>
            <h3>{editorial.kiosk.title}</h3>
            <p className="editorial-meta">{editorial.kiosk.subtitle}</p>
            <p>{editorial.kiosk.description}</p>
          </div>
        </article>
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
