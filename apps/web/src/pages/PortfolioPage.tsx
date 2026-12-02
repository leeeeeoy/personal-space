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
import { evidence } from './portfolioEvidence'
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

const english = language === 'en'
const [currentRole, exchange] = content.experiences
const [bookingImpact, centerImpact, qualityImpact, dogImpact] =
  content.featuredImpacts
const booking = currentRole.caseStudies[3]
const kiosk = currentRole.caseStudies[4]
const quality = currentRole.caseStudies[5]
const memory = exchange.caseStudies[0]
const dog = content.projects[0]
const memoryProof = `${evidence.memory.before.join('–')} → ${evidence.memory.after.join('–')} MB`
const qualityProof = `${evidence.quality.before}/${evidence.quality.total} → ${evidence.quality.after}/${evidence.quality.total}`
const stories = [
  {
    id: 'celebridog',
    name: dog.title,
    impact: dogImpact,
    proof: english
      ? 'Android OOM · same device conditions'
      : 'Android OOM · 동일 실기기 조건',
  },
  {
    id: 'seoul-exchange',
    name: exchange.company,
    study: memory,
    proof: `${memoryProof} · ${english ? 'unreleased' : '미출시'}`,
  },
  {
    id: 'booking',
    name: english ? 'Clify booking integrity' : 'Clify 예약 정합성',
    study: booking,
    impact: bookingImpact,
    proof: english
      ? 'Selected points scenarios · Lab validation'
      : '선택한 포인트 시나리오 · 랩 검증',
  },
  {
    id: 'quality',
    name: english ? 'Clify testing & quality' : 'Clify 테스트 및 품질',
    study: quality,
    impact: qualityImpact,
    proof: `${qualityProof} · ${english ? 'selected faults' : '선택한 오류 변형'}`,
  },
  {
    id: 'fav',
    name: english ? 'FAV kiosk' : 'FAV 키오스크',
    study: kiosk,
    proof: english
      ? 'Updates on the standby screen'
      : '대기 화면에서 새 버전 적용',
  },
]
const selectedHeading = english
  ? 'Selected Engineering Stories'
  : '대표 엔지니어링 사례'

type CaseStudy = (typeof content.experiences)[number]['caseStudies'][number]

function CaseText({ study }: { study: CaseStudy }) {
  return (
    <dl className="story-copy">
      <div>
        <dt>{ui.problem}</dt>
        <dd>{study.problem}</dd>
      </div>
      {'analysis' in study && (
        <div>
          <dt>{ui.analysis}</dt>
          <dd>{study.analysis}</dd>
        </div>
      )}
      <div>
        <dt>{ui.action}</dt>
        <dd>{study.action}</dd>
      </div>
      <div>
        <dt>{ui.result}</dt>
        <dd>{study.result}</dd>
      </div>
    </dl>
  )
}

export default function PortfolioPage() {
  return (
    <>
      <section className="hero portfolio-hero" id="top">
        <div className="hero-copy casebook-intro">
          <h1>
            Portfolio
            <span aria-hidden="true">.</span>
          </h1>
          <div className="portfolio-overview">
            <p className="portfolio-person">
              <strong>{content.profile.name}</strong> {content.profile.role}
            </p>
            <p className="hero-intro">{content.profile.intro}</p>
            <div className="hero-links" aria-label={ui.contactLinks}>
              <a href={`mailto:${content.profile.email}`}>
                <LinkIcon label="Email" /> Email <Arrow />
              </a>
              {content.profile.links.map((link) => (
                <a key={link.url} href={link.url} {...externalLinkProps}>
                  <LinkIcon label={link.label} /> {link.label} <Arrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section casebook" aria-labelledby="impact-title">
        <div className="casebook-index" id="stories" tabIndex={-1}>
          <div>
            <h2 id="impact-title">{selectedHeading}</h2>
            <p>
              {currentRole.company} · {currentRole.period}
            </p>
            <PortfolioNav />
          </div>
          <nav aria-labelledby="impact-title">
            <ol>
              {stories.map((story, index) => (
                <li key={story.id}>
                  <a href={`#${story.id}`}>
                    <span aria-hidden="true">0{index + 1}</span>
                    <strong>{story.name}</strong>
                    <span>{story.proof}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="engineering-stories">
          {stories.map((story, index) => (
            <article
              className={`engineering-story story-${story.id}`}
              key={story.id}
              id={story.id}
              tabIndex={-1}
              aria-labelledby={`${story.id}-title`}
            >
              <header className="story-heading">
                <p className="eyebrow">
                  0{index + 1} / {story.proof}
                </p>
                <h3 id={`${story.id}-title`}>{story.name}</h3>
                <p>{story.study?.title ?? story.impact?.title}</p>
              </header>
              <div className="story-body">
                {story.study && <CaseText study={story.study} />}
                {story.id === 'celebridog' && (
                  <>
                    <div className="story-dog-copy">
                      <dl className="story-dog-metrics">
                        {dog.metrics.slice(1).map(({ value, label }) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                      {dogImpact.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    <figure className="story-photo">
                      <img
                        src={dog.image.src}
                        alt={
                          english
                            ? 'Celebridog promotional composition showing short-video screens'
                            : '숏폼 영상 화면이 포함된 Celebridog 공개 홍보 이미지'
                        }
                        width={dog.image.width}
                        height={dog.image.height}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption>
                        {english
                          ? 'Public product promotional image'
                          : '공개 제품 홍보 이미지'}
                      </figcaption>
                    </figure>
                  </>
                )}
                {story.id === 'seoul-exchange' && (
                  <MemoryFigure
                    caption={
                      english
                        ? 'Same Android device, home screen after login. The rebuild was unreleased during my tenure.'
                        : '동일 Android 기기의 로그인 후 홈 화면을 비교했습니다. 재직 중 리빌드는 미출시였습니다.'
                    }
                  />
                )}
                {story.id === 'booking' && <BookingFigure />}
                {story.id === 'quality' && <QualityFigure />}
                {story.id === 'fav' && <KioskFigure />}
              </div>
              {story.impact && story.id !== 'celebridog' && (
                <details className="story-summary">
                  <summary>{story.impact.title}</summary>
                  {story.impact.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </details>
              )}
              <nav className="story-navigation" aria-label={story.name}>
                {stories[index - 1] && (
                  <a href={`#${stories[index - 1].id}`}>
                    ← {stories[index - 1].name}
                  </a>
                )}
                <a href="#stories">
                  {english ? 'Back to the index' : '사례 목차'}
                </a>
                {stories[index + 1] && (
                  <a href={`#${stories[index + 1].id}`}>
                    {stories[index + 1].name} →
                  </a>
                )}
              </nav>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="experience" tabIndex={-1}>
        <div className="section-heading">
          <p className="eyebrow">02 · EXPERIENCE</p>
          <h2>{ui.experienceHeading}</h2>
        </div>
        <div className="timeline">
          <section className="story-summary experience-overview">
            <h3>{centerImpact.title}</h3>
            <p>{content.profile.headline.replace('\n', ' ')}</p>
            {centerImpact.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          {content.experiences.map((experience, index) => (
            <article className="experience" key={experience.company}>
              <div className="experience-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </div>
              <div className="experience-main">
                <div className="experience-title">
                  <div>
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
                    <p>{experience.role}</p>
                  </div>
                  <time>{experience.period}</time>
                </div>
                <p className="summary">{experience.summary}</p>
                <dl className="responsibilities" aria-label={ui.roleScope}>
                  {experience.responsibilities.map((responsibility) => (
                    <div key={responsibility.area}>
                      <dt>{responsibility.area}</dt>
                      <dd>{responsibility.description}</dd>
                    </div>
                  ))}
                </dl>
                <div className="inline-metrics">
                  {experience.metrics.map((metric) => (
                    <span key={metric.label}>
                      <strong>{metric.value}</strong> {metric.label}
                    </span>
                  ))}
                </div>
                <div className="experience-details">
                  <div className="case-studies">
                    {experience.caseStudies.map((caseStudy) => {
                      const selected = stories.find(
                        (story) => story.study === caseStudy,
                      )
                      if (selected)
                        return (
                          <article className="case-study" key={caseStudy.title}>
                            <h4>
                              <a href={`#${selected.id}`}>
                                {caseStudy.title} →
                              </a>
                            </h4>
                          </article>
                        )
                      return (
                        <article className="case-study" key={caseStudy.title}>
                          <h4>{caseStudy.title}</h4>
                          <div className="case-copy">
                            <p className="case-context">{caseStudy.problem}</p>
                            {'analysis' in caseStudy && (
                              <p className="case-analysis">
                                {caseStudy.analysis}
                              </p>
                            )}
                            <p>{caseStudy.action}</p>
                            <p className="case-result">{caseStudy.result}</p>
                          </div>
                          {'flow' in caseStudy && caseStudy.flow && (
                            <div
                              className="case-flow"
                              aria-label={`${caseStudy.title} ${ui.flow}`}
                            >
                              {caseStudy.flow.map((flow) => (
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
                        </article>
                      )
                    })}
                  </div>
                  <h4 className="contribution-title">{ui.contributions}</h4>
                  <ul className="contributions">
                    {experience.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                  <ul
                    className="tags"
                    aria-label={`${experience.company} ${ui.technologies}`}
                  >
                    {experience.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section projects-section" id="projects" tabIndex={-1}>
        <div className="section-heading">
          <p className="eyebrow">03 · SELECTED PROJECTS</p>
          <h2>{ui.projectsHeading}</h2>
        </div>
        <div className="projects">
          {content.projects.map((project, index) => (
            <article className="project" key={project.title}>
              <div className="project-visual">
                <span className="project-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <img
                  src={project.image.src}
                  alt={project.image.alt}
                  width={project.image.width}
                  height={project.image.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="project-copy">
                <p className="project-subtitle">{project.subtitle}</p>
                <h3>{project.title}</h3>
                <p className="summary">{project.description}</p>
                <div className="inline-metrics">
                  {project.metrics.map((metric) => (
                    <span key={metric.label}>
                      <strong>{metric.value}</strong> {metric.label}
                    </span>
                  ))}
                </div>
                <details className="disclosure">
                  <summary>
                    <span>{ui.projectDetails}</span>
                    <span className="disclosure-action" aria-hidden="true" />
                  </summary>
                  <div className="disclosure-content">
                    <ul>
                      {project.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                    <ul
                      className="tags"
                      aria-label={`${project.title} ${ui.technologies}`}
                    >
                      {project.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                </details>
                {project.links.map((link) => (
                  <a
                    className="project-link"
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
          ))}
        </div>
      </section>

      <section className="section skills-section" id="skills" tabIndex={-1}>
        <div className="section-heading">
          <p className="eyebrow">04 · SKILLS</p>
          <h2>{ui.skillsHeading}</h2>
        </div>
        <div className="skill-grid">
          {content.skillGroups.map((group) => (
            <article key={group.title}>
              <p>{group.description}</p>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
