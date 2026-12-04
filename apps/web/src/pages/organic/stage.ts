import { clamp, fieldPixels, settle, shapeAt } from './motion'
import type { createSculpture } from './sculpture'

type Renderer = NonNullable<ReturnType<typeof createSculpture>>
export function mountStage(stage: HTMLDivElement, initialTheme: number) {
  const canvas = stage.querySelector('canvas')
  const hero = stage.closest<HTMLElement>('.home-track')
  if (!canvas || !hero || !('IntersectionObserver' in window)) return
  const surface = canvas
  const track = hero
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events
  const x = { value: 0, velocity: 0 }
  const y = { value: 0, velocity: 0 }
  let targetX = 0
  let targetY = 0
  let theme = initialTheme
  let targetTheme = initialTheme
  let visible = false
  let suspended = false
  let lost = false
  let starting = false
  let renderer: Renderer | null = null
  let frame = 0
  let last = 0
  let failed = false
  let measure = true
  let previousScroll = -1
  let previousDpr = 0
  let needsPaint = true

  function active() {
    return visible && !document.hidden && !suspended && !reduced.matches
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
    targetX = 0
    targetY = 0
    Object.assign(x, { value: 0, velocity: 0 })
    Object.assign(y, { value: 0, velocity: 0 })
  }

  function poster() {
    delete stage.dataset.painted
    renderer?.dispose()
    renderer = null
  }

  function schedule() {
    if (active() && renderer && !frame) frame = requestAnimationFrame(tick)
  }

  function tick(now: number) {
    frame = 0
    if (!active() || !renderer) return
    const deviceDensity = window.devicePixelRatio
    if (measure || deviceDensity !== previousDpr) {
      const [width, height] = fieldPixels(
        stage.clientWidth,
        stage.clientHeight,
        deviceDensity,
      )
      if (surface.width !== width || surface.height !== height) {
        surface.width = width
        surface.height = height
        needsPaint = true
      }
      previousDpr = deviceDensity
      measure = false
    }

    const dt = last ? Math.min((now - last) / 1000, 0.06) : 1 / 60
    const movingX = settle(x, targetX, dt)
    const movingY = settle(y, targetY, dt)
    const oldTheme = theme
    theme += (targetTheme - theme) * (1 - Math.exp(-14 * dt))
    if (Math.abs(theme - targetTheme) < 0.003) theme = targetTheme
    const bounds = track.getBoundingClientRect()
    const progress = shapeAt(
      Math.max(0, -bounds.top),
      Math.min(580, bounds.height * 0.82),
    )
    if (
      needsPaint ||
      previousScroll !== progress ||
      oldTheme !== theme ||
      movingX ||
      movingY ||
      last
    ) {
      if (!renderer.draw(x.value, y.value, progress, theme)) {
        poster()
        return
      }
      previousScroll = progress
      needsPaint = false
      stage.dataset.painted = ''
    }
    if (movingX || movingY || theme !== targetTheme) {
      last = now
      schedule()
    } else {
      last = 0
    }
  }

  async function start() {
    if (!active() || renderer || starting || lost || failed || signal.aborted)
      return
    starting = true
    try {
      await stage
        .querySelector('img')
        ?.decode()
        .catch(() => undefined)
      if (!active() || lost || signal.aborted) return
      const { createSculpture } = await import('./sculpture')
      if (!active() || lost || signal.aborted) return
      renderer = createSculpture(surface)
      if (!renderer) {
        failed = true
        return
      }
      theme = targetTheme
      needsPaint = true
      schedule()
    } catch {
      failed = true
      poster()
    } finally {
      starting = false
    }
  }

  function refresh() {
    if (!active()) {
      pause()
      return
    }
    needsPaint = true
    if (renderer) schedule()
    else void start()
  }

  function resize() {
    measure = true
    needsPaint = true
    schedule()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  observer.observe(stage)
  const dimensions = new ResizeObserver(resize)
  dimensions.observe(stage)
  window.addEventListener('resize', resize, { passive: true, signal })
  window.addEventListener('scroll', schedule, { passive: true, signal })
  document.addEventListener('visibilitychange', refresh, { signal })
  window.addEventListener(
    'pagehide',
    (event) => {
      suspended = true
      pause()
      if (!event.persisted) poster()
    },
    { signal },
  )
  window.addEventListener(
    'pageshow',
    () => {
      suspended = false
      refresh()
    },
    { signal },
  )
  reduced.addEventListener(
    'change',
    () => {
      if (reduced.matches) poster()
      refresh()
    },
    { signal },
  )

  stage.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !active() || !renderer) return
      const bounds = stage.getBoundingClientRect()
      targetX = clamp(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -1,
        1,
      )
      targetY = clamp(
        ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
        -1,
        1,
      )
      schedule()
    },
    { passive: true, signal },
  )
  stage.addEventListener(
    'pointerleave',
    () => {
      targetX = 0
      targetY = 0
      schedule()
    },
    { signal },
  )

  surface.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      lost = true
      pause()
      poster()
    },
    { signal },
  )
  surface.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false
      failed = false
      refresh()
    },
    { signal },
  )

  return {
    setTheme(nextTheme: number) {
      targetTheme = nextTheme
      schedule()
    },
    dispose() {
      events.abort()
      observer.disconnect()
      dimensions.disconnect()
      pause()
      poster()
    },
  }
}
