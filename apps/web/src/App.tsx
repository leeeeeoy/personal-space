import { ui } from './content'
import { useEffect, useRef, useState } from 'react'
import {
  SCROLL_TARGET_KEY,
  SiteFooter,
  SiteHeader,
} from './components/SiteChrome'
import NotesPage from './pages/NotesPage'
import PortfolioPage from './pages/PortfolioPage'
import HomePage from './pages/HomePage'
import RecordListPage from './pages/RecordListPage'
import RecordPage from './pages/RecordPage'
import NotFoundPage from './pages/NotFoundPage'
import { getPage, portfolioSections } from './routes'
import { loadVisitStats, retryVisitWithdrawal } from './visits'

import {
  getSavedConsent,
  loadClarity,
  saveConsent,
  stopClarity,
  subscribeConsent,
  type Consent,
} from './analytics'

const THEME_KEY = 'portfolio-theme'
type Theme = 'light' | 'dark'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#090b0d' : '#eaebe7')
}

export default function App() {
  const [consent, setConsent] = useState<Consent | null>(getSavedConsent)
  const [showConsent, setShowConsent] = useState(consent === null)
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  const consentRegion = useRef<HTMLElement>(null)
  const consentOpener = useRef<HTMLButtonElement | null>(null)
  const [, , noteSlug] = window.location.pathname.split('/')
  const page = getPage(window.location.pathname)

  useEffect(() => {
    if (consent === 'granted') loadClarity()
  }, [consent])

  useEffect(
    () =>
      subscribeConsent((nextConsent) => {
        if (nextConsent !== 'granted') {
          stopClarity()
          if (consent === 'denied') void retryVisitWithdrawal()
          else if (nextConsent === 'denied' || consent === 'granted')
            void loadVisitStats('denied')
        }

        setConsent(nextConsent)
        setShowConsent(nextConsent === null)
      }),
    [consent],
  )

  useEffect(() => {
    function refreshTheme() {
      try {
        const stored = localStorage.getItem(THEME_KEY)
        const next =
          stored === 'light' || stored === 'dark'
            ? stored
            : matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light'
        applyTheme(next)
        setTheme(next)
      } catch {
        // Keep the current in-memory appearance if storage is unavailable.
      }
    }
    function storageChanged(event: StorageEvent) {
      if (
        event.storageArea === window.localStorage &&
        (event.key === THEME_KEY || event.key === null)
      )
        refreshTheme()
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) refreshTheme()
    }
    window.addEventListener('storage', storageChanged)
    window.addEventListener('pageshow', restored)
    window.addEventListener('online', retryVisitWithdrawal)
    return () => {
      window.removeEventListener('storage', storageChanged)
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('online', retryVisitWithdrawal)
    }
  }, [])

  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]')
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }),
      { rootMargin: '0px 0px -8%', threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (page !== 'portfolio' && page !== 'home') return

    let target = window.location.hash.slice(1)
    let storedSection: string | null = null
    if (page === 'portfolio') {
      try {
        storedSection = sessionStorage.getItem(SCROLL_TARGET_KEY)
        target =
          portfolioSections.find((section) => section === storedSection) ??
          target
      } catch {
        // Direct section links still work when browser storage is unavailable.
      }
    }
    const element = target && document.getElementById(target)
    if (
      element &&
      !element.hasAttribute('data-case-anchor') &&
      (document.getElementById('content')?.contains(element) ||
        (page === 'portfolio' && element.matches('footer#contact')))
    ) {
      const frame = requestAnimationFrame(() => {
        if (storedSection !== null) {
          try {
            sessionStorage.removeItem(SCROLL_TARGET_KEY)
          } catch {
            // The already resolved target is still usable.
          }
        }
        element.scrollIntoView()
      })
      return () => cancelAnimationFrame(frame)
    }
  }, [page])

  useEffect(() => {
    if (showConsent && consentOpener.current) consentRegion.current?.focus()
  }, [showConsent])

  const chooseConsent = (nextConsent: Consent) => {
    saveConsent(nextConsent)
    if (nextConsent === 'denied') {
      stopClarity()
      if (consent === 'denied') void retryVisitWithdrawal()
    }

    const savedChoice = nextConsent === 'granted' ? getSavedConsent() : 'denied'
    setConsent(savedChoice)
    setShowConsent(savedChoice === null)
    if (savedChoice === null) {
      consentRegion.current?.focus()
      return
    }
    const restoreFocus =
      consentOpener.current ?? document.getElementById('content')
    consentOpener.current = null
    restoreFocus?.focus()
  }

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    applyTheme(nextTheme)

    try {
      localStorage.setItem(THEME_KEY, nextTheme)
    } catch {
      // The current-page choice still applies when browser storage is unavailable.
    }

    setTheme(nextTheme)
  }

  return (
    <>
      <button
        className="skip-link"
        type="button"
        onClick={() => document.getElementById('content')?.focus()}
      >
        {ui.skip}
      </button>

      <SiteHeader page={page} theme={theme} onToggleTheme={toggleTheme} />

      {showConsent && (
        <aside
          ref={consentRegion}
          tabIndex={-1}
          className="consent-banner"
          role="region"
          aria-labelledby="consent-title"
          aria-describedby="consent-description"
        >
          <div>
            <strong id="consent-title">{ui.consentTitle}</strong>
            <p id="consent-description">{ui.consentDescription}</p>
          </div>
          <div className="consent-actions">
            <button type="button" onClick={() => chooseConsent('denied')}>
              {ui.decline}
            </button>
            <button
              className="consent-accept"
              type="button"
              onClick={() => chooseConsent('granted')}
            >
              {ui.allow}
            </button>
          </div>
        </aside>
      )}

      <main id="content" tabIndex={-1}>
        {page === 'home' && <HomePage theme={theme} />}
        {page === 'portfolio' && <PortfolioPage />}
        {(page === 'lab' || page === 'writing') &&
          (noteSlug ? (
            <RecordPage kind={page} slug={noteSlug} />
          ) : (
            <RecordListPage kind={page} />
          ))}
        {page === 'notes' && <NotesPage slug={noteSlug} />}
        {page === 'not-found' && <NotFoundPage />}
      </main>

      <SiteFooter
        page={page}
        consent={consent}
        onOpenConsent={(opener) => {
          consentOpener.current = opener
          if (showConsent) consentRegion.current?.focus()
          else setShowConsent(true)
        }}
      />
    </>
  )
}
