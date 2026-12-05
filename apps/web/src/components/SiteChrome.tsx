import { useRef, useSyncExternalStore } from 'react'
import VisitCounter from './VisitCounter'
import { content, language, ui, localizedHref } from '../content'
import { type Page } from '../routes'

export const SCROLL_TARGET_KEY = 'portfolio-scroll-target'

export const externalLinkProps = {
  target: '_blank',
  rel: 'noreferrer',
} as const

export function Arrow() {
  return (
    <span className="external-arrow" aria-hidden="true">
      ↗
    </span>
  )
}

function ThemeIcon({ theme }: { theme: 'light' | 'dark' }) {
  return theme === 'light' ? (
    <svg className="header-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.4 15.7A9 9 0 0 1 8.3 3.6 9 9 0 1 0 20.4 15.7Z" />
    </svg>
  ) : (
    <svg className="header-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function subscribeLocation(listener: () => void) {
  window.addEventListener('hashchange', listener)
  window.addEventListener('popstate', listener)
  return () => {
    window.removeEventListener('hashchange', listener)
    window.removeEventListener('popstate', listener)
  }
}

function currentLocation() {
  return (
    window.location.pathname + window.location.search + window.location.hash
  )
}

export function SiteHeader({
  page,
  theme,
  onToggleTheme,
}: {
  page: Page
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}) {
  const address = useSyncExternalStore(
    subscribeLocation,
    currentLocation,
    currentLocation,
  )
  const links = [
    { page: 'home', href: '/', label: ui.navHome },
    { page: 'portfolio', href: '/portfolio/', label: ui.navPortfolio },
    { page: 'lab', href: '/lab/', label: ui.navLab },
    { page: 'writing', href: '/writing/', label: ui.navWriting },
  ]
  return (
    <header className="site-header">
      <a
        className="brand"
        href={localizedHref('/')}
        aria-label={`Personal Space · ${ui.home}`}
      >
        <svg className="brand-mark" viewBox="0 0 36 36" aria-hidden="true">
          <path d="M18 1 35 18 18 35 1 18ZM18 8 28 18 18 28 8 18ZM18 14 22 18 18 22 14 18Z" />
        </svg>
        <span>Personal Space</span>
      </a>
      <nav className="primary-nav" aria-label={ui.navigation}>
        {links.map((link) => (
          <a
            key={link.page}
            href={localizedHref(link.href)}
            aria-current={
              page === link.page || (page === 'notes' && link.page === 'lab')
                ? 'page'
                : undefined
            }
          >
            {link.label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <a
          className="header-link language-switch"
          href={localizedHref(address, language === 'ko' ? 'en' : 'ko')}
          hrefLang={language === 'ko' ? 'en' : 'ko'}
          lang={language === 'ko' ? 'en' : 'ko'}
          aria-label={language === 'ko' ? 'Read in English' : '한국어로 보기'}
        >
          {language === 'ko' ? 'EN' : 'KR'}
        </a>
        <button
          className="theme-toggle"
          type="button"
          aria-label={theme === 'light' ? ui.darkTheme : ui.lightTheme}
          onClick={onToggleTheme}
        >
          <ThemeIcon key={theme} theme={theme} />
          <span className="header-action-label">
            {theme === 'light' ? 'Dark' : 'Light'}
          </span>
        </button>
        <a
          className="header-link"
          href={content.profile.links[0].url}
          aria-label="GitHub"
          {...externalLinkProps}
        >
          <span
            className="header-icon hero-link-icon--github"
            aria-hidden="true"
          />
          <span className="header-action-label">GitHub</span>
          <Arrow />
        </a>
      </div>
    </header>
  )
}

export function PortfolioNav() {
  return (
    <nav className="portfolio-nav" aria-label={ui.portfolioNavigation}>
      <a href="#stories">{content.editorial.labels.selected}</a>
      <a href="#experience">{ui.experienceNav}</a>
      <a href="#projects">{ui.projectsNav}</a>
      <a href="#skills">{ui.skillsNav}</a>
      <a href="#contact">{content.editorial.labels.contact}</a>
    </nav>
  )
}

export function SiteFooter({
  page,
  consent = null,
  onOpenConsent,
}: {
  page: Page
  consent?: 'granted' | 'denied' | null
  onOpenConsent: (opener: HTMLButtonElement) => void
}) {
  const architectureDialog = useRef<HTMLDialogElement>(null)
  const architectureTrigger = useRef<HTMLButtonElement>(null)

  return (
    <footer id={page === 'portfolio' ? 'contact' : undefined}>
      <div className="footer-intro">
        {page !== 'portfolio' && <p className="eyebrow">PERSONAL SPACE</p>}
        <h2>
          {page === 'portfolio'
            ? content.editorial.labels.contact
            : ui.siteFooterHeading}
        </h2>
        <button
          ref={architectureTrigger}
          className="cloudflare-badge"
          type="button"
          aria-haspopup="dialog"
          aria-controls="architecture-dialog"
          onClick={() => architectureDialog.current?.showModal()}
        >
          <img
            src="/brand/built-with-cloudflare.svg"
            width="184"
            height="39"
            alt="Built with Cloudflare"
          />
        </button>
      </div>
      <div className="footer-meta">
        <address className="footer-contact">
          <strong>{content.profile.name}</strong>
          <span>
            {page === 'portfolio'
              ? content.editorial.role
              : content.profile.role}
          </span>
          <a href={`mailto:${content.profile.email}`}>
            {content.profile.email}
          </a>
        </address>
        <div className="footer-links">
          {content.profile.links.map((link) => (
            <a key={link.url} href={link.url} {...externalLinkProps}>
              {link.label} <Arrow />
            </a>
          ))}
        </div>
        <VisitCounter consent={consent} />
        <div className="footer-privacy">
          <p>{ui.privacyNote}</p>
          <div className="footer-privacy-actions">
            <button
              type="button"
              onClick={(event) => onOpenConsent(event.currentTarget)}
            >
              {ui.analyticsSettings}
            </button>
            <a
              href="https://www.microsoft.com/privacy/privacystatement"
              {...externalLinkProps}
            >
              {ui.privacyPolicy} <Arrow />
            </a>
          </div>
        </div>
        <p>
          © {new Date().getFullYear()} {content.profile.name}
        </p>
      </div>
      <dialog
        id="architecture-dialog"
        className="architecture-dialog"
        ref={architectureDialog}
        onClose={() => architectureTrigger.current?.focus()}
        aria-labelledby="architecture-title"
      >
        <form method="dialog">
          <button className="architecture-dialog__close" type="submit">
            {ui.close}
          </button>
        </form>
        <p className="eyebrow">HOW THIS SITE WORKS</p>
        <h2 id="architecture-title">{ui.architectureTitle}</h2>
        <p className="architecture-dialog__intro">{ui.architectureIntro}</p>
        <div
          className="site-architecture"
          role="img"
          aria-label={ui.architectureAlt}
        >
          <div className="architecture-node">
            <strong>{ui.browser}</strong>
            <span>Desktop · Mobile</span>
          </div>
          <span className="architecture-arrow" aria-hidden="true">
            ↓
          </span>
          <div className="architecture-node architecture-node--primary">
            <strong>Cloudflare Workers</strong>
            <span>{ui.staticContent}</span>
          </div>
          <span className="architecture-arrow" aria-hidden="true">
            {ui.browserRequests}
          </span>
          <div className="architecture-branches">
            <div className="architecture-branch">
              <div className="architecture-node">
                <strong>Cloudflare R2</strong>
                <span>{ui.publicImages}</span>
              </div>
            </div>
            <div className="architecture-branch">
              <div className="architecture-node architecture-node--primary">
                <strong>{ui.visitApi}</strong>
                <span>Cloudflare Workers · Hono</span>
                <span>/api/visits</span>
              </div>
              <span className="architecture-arrow" aria-hidden="true">
                ↓
              </span>
              <div className="architecture-node">
                <strong>Cloudflare D1</strong>
                <span>{ui.storedVisits}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="architecture-ci" aria-label={ui.deploymentFlow}>
          <span>GitHub Actions</span>
          <b aria-hidden="true">→</b>
          <span>Test · Typecheck · Build</span>
          <b aria-hidden="true">→</b>
          <span>Workers Deploy</span>
        </div>
        <p className="architecture-dialog__legacy">{ui.architectureLegacy}</p>
        <a
          className="architecture-dialog__link"
          href="https://github.com/leeeeeoy/personal-space"
          {...externalLinkProps}
        >
          {ui.source} <Arrow />
        </a>
      </dialog>
    </footer>
  )
}
