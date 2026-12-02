async function browserOptical(initialPage) {
  const url = new URL(initialPage.url())
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(url.origin))
    throw new Error('Run this scenario against the loopback QA server.')
  const stress = url.searchParams.has('stress')
  const browser = initialPage.context().browser()
  const engine = browser.browserType().name()
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  const assert = (condition, message) => {
    if (!condition) throw new Error(message)
  }
  try {
    const page = await context.newPage()
    const goto = (path) =>
      page.goto(url.origin + path, { waitUntil: 'domcontentloaded' })
    const wait = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 5000 })
    await page.addInitScript(() => {
      localStorage.setItem('portfolio-analytics-consent-v2', 'denied')
      const probe = {
        id: Math.random(),
        frames: 0,
        programs: 0,
        buffers: 0,
        input: {},
        shows: [],
        times: [],
      }
      window.opticalProbe = probe
      window.addEventListener('pageshow', (event) =>
        probe.shows.push(event.persisted),
      )
      const names = new WeakMap()
      const gl = WebGLRenderingContext.prototype
      const wrap = (name, listener) => {
        const method = gl[name]
        gl[name] = function (...args) {
          const value = method.apply(this, args)
          listener(value, args)
          return value
        }
      }
      wrap('getUniformLocation', (location, [, name]) => {
        if (location) names.set(location, name)
      })
      wrap('uniform1f', (_, [location, value]) => {
        if (location) probe.input[names.get(location)] = value
      })
      wrap('drawElements', () => {
        probe.frames++
        probe.times.push(performance.now())
      })
      wrap('createProgram', (value) => {
        if (value) probe.programs++
      })
      wrap('deleteProgram', (_, [value]) => {
        if (value) probe.programs--
      })
      wrap('createBuffer', (value) => {
        if (value) probe.buffers++
      })
      wrap('deleteBuffer', (_, [value]) => {
        if (value) probe.buffers--
      })
    })
    await goto('/?lang=en')
    const optical = page.locator('.optical-stage')
    const painted = () =>
      page.locator('.optical-stage[data-painted]').waitFor({ timeout: 6000 })
    await painted()
    let density = null
    if (engine === 'chromium') {
      // At the full-width desktop stage, DPR 1 already hits the pixel cap.
      await page.setViewportSize({ width: 800, height: 660 })
      await page.waitForTimeout(180)
      const client = await context.newCDPSession(page)
      const canvasWidth = () =>
        page.locator('.optical-stage canvas').evaluate((canvas) => canvas.width)
      const before = await canvasWidth()
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: 800,
        height: 660,
        deviceScaleFactor: 2,
        mobile: false,
      })
      // Some headless metrics overrides change DPR without a media-query or resize event.
      await page.evaluate(() => dispatchEvent(new Event('scroll')))
      await wait(
        (width) =>
          document.querySelector('.optical-stage canvas').width > width,
        before,
      )
      density = [before, await canvasWidth()]
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: 800,
        height: 660,
        deviceScaleFactor: 1,
        mobile: false,
      })
      await page.evaluate(() => dispatchEvent(new Event('scroll')))
      await wait(
        (width) =>
          document.querySelector('.optical-stage canvas').width === width,
        before,
      )
      await client.send('Emulation.clearDeviceMetricsOverride')
      await client.detach()
      await page.setViewportSize({ width: 1440, height: 900 })
    }
    const initialId = await page.evaluate(() => window.opticalProbe.id)
    await page.evaluate(() => scrollTo(0, 140))
    await wait(() => window.opticalProbe.input.phase > 0.25)
    const position = await page.evaluate(() => scrollY)
    const portfolio = await page
      .locator('.primary-nav a[href="/portfolio/?lang=en"]')
      .boundingBox()
    assert(portfolio, 'Sticky Portfolio link is missing')
    // Locator click may auto-scroll a sticky header back to its flow position.
    await page.mouse.click(
      portfolio.x + portfolio.width / 2,
      portfolio.y + portfolio.height / 2,
    )
    await page.waitForURL('**/portfolio/?lang=en')
    await page.goBack({ waitUntil: 'commit' })
    await painted()
    await wait(() => window.opticalProbe.shows.length > 0)
    if (await page.evaluate(() => window.opticalProbe.shows.at(-1))) {
      await wait((offset) => Math.abs(scrollY - offset) < 40, position)
    }
    const restored = await page.evaluate(() => ({
      id: window.opticalProbe.id,
      persisted: window.opticalProbe.shows.at(-1),
      scroll: scrollY,
    }))
    assert(
      restored.persisted === (restored.id === initialId),
      'Persistence flag and document identity disagree',
    )
    if (restored.persisted)
      assert(
        Math.abs(restored.scroll - position) < 40,
        'Scroll restoration changed on BFCache return',
      )
    // The cross-document snapshot can still sit over the restored artwork.
    await wait(
      () =>
        !document
          .getAnimations()
          .some(
            (animation) =>
              animation instanceof CSSAnimation &&
              animation.animationName.startsWith('cinematic-') &&
              animation.playState !== 'finished',
          ),
    )
    const art = await optical.boundingBox()
    await page.mouse.move(
      art.x + art.width * 0.65,
      Math.max(90, art.y + art.height * 0.48),
      { steps: 8 },
    )
    await wait(() => window.opticalProbe.input.pressure > 0.5)
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    const getFrames = () => page.evaluate(() => window.opticalProbe.frames)
    const stopped = await getFrames()
    await page.waitForTimeout(240)
    assert(stopped === (await getFrames()), 'Blur left frames running')
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await wait((count) => window.opticalProbe.frames > count, stopped)
    await page.mouse.move(10, 10)
    const phases = []
    for (const y of [180, 380, 180, 0]) {
      await page.evaluate((offset) => scrollTo(0, offset), y)
      await page.waitForTimeout(470)
      phases.push(await page.evaluate(() => window.opticalProbe.input.phase))
    }
    assert(
      phases[1] > phases[0] &&
        Math.abs(phases[2] - phases[0]) < 0.015 &&
        phases[3] < 0.01,
      'Scroll is not reversible',
    )
    await page.waitForTimeout(450)
    const idle = await getFrames()
    await page.waitForTimeout(stress ? 5000 : 400)
    assert(
      idle === (await getFrames()),
      'Settled renderer still submits frames',
    )

    const lossCount = stress ? 4 : 1
    let recovered = 0
    for (let i = 0; i < lossCount; i++) {
      const supported = await page.evaluate(() => {
        window.loss = document
          .querySelector('canvas[aria-hidden]')
          .getContext('webgl')
          .getExtension('WEBGL_lose_context')
        if (window.loss) window.loss.loseContext()
        return Boolean(window.loss)
      })
      if (!supported) break
      await wait(
        () =>
          !document
            .querySelector('.optical-stage')
            .hasAttribute('data-painted'),
      )
      await page.waitForTimeout(200)
      await page.evaluate(() => window.loss.restoreContext())
      await painted()
      const active = await page.evaluate(() => [
        window.opticalProbe.programs,
        window.opticalProbe.buffers,
      ])
      assert(
        active.join() === '1,2',
        `Resource drift after restoration ${active}`,
      )
      recovered++
    }

    const themeCycles = stress ? 50 : 3
    for (let i = 0; i < themeCycles; i++) {
      await page.locator('.theme-toggle').click()
      if (i % 5 === 0) {
        await page.setViewportSize(
          i % 2 ? { width: 390, height: 844 } : { width: 1100, height: 790 },
        )
        await painted()
      }
    }
    await page.evaluate(() => {
      window.qaContext = document
        .querySelector('canvas[aria-hidden]')
        .getContext('webgl')
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await wait(
      () =>
        !document
          .querySelector('.optical-stage')
          .hasAttribute('data-painted') &&
        window.opticalProbe.programs === 0 &&
        window.opticalProbe.buffers === 0,
    )
    if (recovered) {
      await page.evaluate(() =>
        dispatchEvent(
          new PageTransitionEvent('pagehide', { persisted: false }),
        ),
      )
      await wait(() => window.qaContext.isContextLost())
    }
    const moves = stress ? 100 : 3
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    for (let i = 0; i < moves; i++) {
      await goto('/?lang=en')
      await optical.waitFor()
      if (i % 10 === 0) {
        await painted()
        assert(
          await page.evaluate(
            () =>
              window.opticalProbe.programs === 1 &&
              window.opticalProbe.buffers === 2,
          ),
          'Resource drift on entry',
        )
      }
      await goto('/writing/?lang=en')
      await page.locator('main h1').waitFor()
    }
    await page.route('**/opticalRenderer-*.js', (route) => route.abort())
    await goto('/?lang=en')
    await optical.waitFor()
    await page.waitForTimeout(650)
    assert(
      (await optical.getAttribute('data-painted')) === null &&
        (await page.locator('.home-cta').isVisible()),
      'Chunk failure did not preserve the poster and CTA',
    )
    return {
      engine,
      density,
      restored,
      idleWindowMs: stress ? 5000 : 400,
      phases,
      themeCycles,
      recovered,
      entries: moves,
    }
  } finally {
    await context.close()
  }
}
