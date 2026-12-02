async function browserRegression(initialPage) {
  const origin = new URL(initialPage.url()).origin
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
    throw new Error('Run this scenario against the loopback QA server.')
  const browser = initialPage.context().browser()
  const engine = browser.browserType().name()
  const context = await browser.newContext({
    viewport: { width: 1024, height: 700 },
  })
  const assert = (condition, message) => {
    if (!condition) throw new Error(message)
  }
  try {
    const page = await context.newPage()
    const errorMessages = []
    page.on('pageerror', (error) => errorMessages.push(error.message))
    const visits = []
    page.on('response', (response) => {
      if (new URL(response.url()).pathname === '/api/visits')
        visits.push([response.request().method(), response.status()])
    })
    const go = (path) =>
      page.goto(origin + path, { waitUntil: 'domcontentloaded' })
    const wait = (fn, value) =>
      page.waitForFunction(fn, value, { timeout: 6000 })
    await page.addInitScript(() => {
      window.qaRestores = []
      window.addEventListener('pageshow', (event) =>
        window.qaRestores.push(event.persisted),
      )
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await go('/portfolio/?ref=qa&lang=en#quality')
    await page.locator('main h1').waitFor()
    await page.evaluate(() => scrollTo(0, 0))
    // Enable full keyboard link traversal with Option-Tab in Playwright WebKit.
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
      const obscured = await page.evaluate(() => {
        const focused = document.activeElement
        const banner = document.querySelector('.consent-banner')
        if (!focused || !banner || banner.contains(focused)) return false
        const rect = focused.getBoundingClientRect()
        return banner.contains(
          document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          ),
        )
      })
      assert(!obscured, 'Consent banner covers keyboard focus')
    }
    const banner = page.locator('.consent-banner')
    assert(
      !(await context.cookies()).some(
        (cookie) => cookie.name === 'leeeeeoy_visit',
      ),
      'Visit cookie before opt-in',
    )
    const accept = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/visits') &&
        response.request().method() === 'POST',
    )
    await banner.locator('.consent-accept').click()
    assert((await accept).ok(), 'Mock opt-in POST failed')
    assert(
      (await context.cookies()).some(
        (cookie) => cookie.name === 'leeeeeoy_visit',
      ),
      'Mock cookie missing',
    )
    await page.locator('.portfolio-nav a[href="#experience"]').click()
    await page.waitForURL(/#experience$/)
    const languageHref = await page
      .locator('.language-switch')
      .getAttribute('href')
    assert(
      languageHref?.includes('ref=qa') && languageHref.endsWith('#experience'),
      'Section context lost by language link',
    )
    const settings = page.locator('.footer-privacy-actions button')
    await settings.click()
    await wait(() =>
      document.activeElement?.classList.contains('consent-banner'),
    )
    const withdraw = page.waitForResponse(
      (response) =>
        response.request().method() === 'DELETE' &&
        response.url().endsWith('/api/visits'),
    )
    await banner.locator('button').first().click()
    assert((await withdraw).status() === 204, 'Mock cookie expiry failed')
    await wait(() => document.activeElement?.closest('.footer-privacy-actions'))
    assert(
      !(await context.cookies()).some(
        (cookie) => cookie.name === 'leeeeeoy_visit',
      ),
      'Mock cookie survived opt-out',
    )
    const coordinated = await page.evaluate(() => Boolean(navigator.locks))
    const mutations = () => visits.filter(([method]) => method !== 'GET')
    const count = mutations().length
    const routes = [
      '/',
      '/portfolio/',
      '/lab/',
      '/writing/',
      '/notes/',
      '/lab/missing/',
      '/missing/',
    ]
    for (const path of routes) {
      const read = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          response.url().endsWith('/api/visits'),
      )
      await go(path + '?lang=en')
      await page.locator('main h1').waitFor()
      assert((await read).ok(), 'Mock totals missing')
      assert(
        (await page.locator('html').getAttribute('lang')) === 'en',
        'UI locale changed',
      )
      const metadata = await page.evaluate(() => ({
        canonical: document
          .querySelector('link[rel=canonical]')
          ?.getAttribute('href'),
        title: document.title,
        locale: document.querySelector('meta[property="og:locale"]')?.content,
      }))
      assert(
        metadata.canonical?.startsWith('https://leeeeeoy.xyz/') &&
          metadata.title &&
          metadata.locale === 'en_US',
        'SEO fields missing',
      )
    }
    if (coordinated)
      assert(
        mutations().length === count,
        'Confirmed expiry repeated after full navigation',
      )
    assert(
      mutations().filter(([method]) => method === 'POST').length === 1,
      'POST sent after withdrawal',
    )
    await go('/?lang=en#projects')
    await page.waitForURL('**/portfolio/?lang=en#projects')
    await page.setViewportSize({ width: 320, height: 620 })
    for (const locale of ['ko', 'en']) {
      for (const path of routes.slice(0, 4)) {
        await go(path + '?lang=' + locale)
        await page.locator('main h1').waitFor()
        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%'
        })
        await page.evaluate(() => document.fonts.ready)
        const sized = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          width: document.documentElement.clientWidth,
        }))
        assert(
          sized.scroll <= sized.width,
          `320px and 200% text overflow on ${path} ${locale}: ${JSON.stringify(sized)}`,
        )
      }
    }
    await go('/?lang=en')
    await page.locator('.optical-stage').waitFor()
    assert(
      (await page.locator('.optical-stage').getAttribute('data-painted')) ===
        null,
      'Reduced motion drew the optical canvas',
    )
    assert(
      await page.locator('.home-cta').isVisible(),
      'Fallback lost primary link',
    )
    assert(
      (await page.evaluate(
        () =>
          performance
            .getEntriesByType('resource')
            .filter(({ name }) => name.includes('opticalRenderer')).length,
      )) === 0,
      'Reduced motion requested optical chunk',
    )
    assert(errorMessages.length === 0, errorMessages.join('\n'))
    return {
      engine,
      routes: routes.length + 1,
      reflowCases: 8,
      coordinated,
      mutations: mutations().slice(0, 12),
      errors: errorMessages,
    }
  } finally {
    await context.close()
  }
}
