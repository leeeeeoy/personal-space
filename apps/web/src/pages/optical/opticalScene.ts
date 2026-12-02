import {
  indexPoint,
  mix,
  opticalSize,
  railPoint,
  sceneAt,
  smooth,
  stepOptical,
  type OpticalState,
  type Rail,
} from './opticalMotion'
import type { createOpticalRenderer } from './opticalRenderer'

type Theme = 'light' | 'dark'
type Box = [left: number, top: number, width: number, height: number]
type Scene = ReturnType<typeof sceneAt>

export function mountOpticalScene(
  story: HTMLDivElement,
  container: HTMLDivElement,
  image: HTMLImageElement,
  surface: HTMLCanvasElement,
) {
  const track = story.querySelector<HTMLElement>('.home-track')!
  const pin = story.querySelector<HTMLElement>('.home-pin')!
  const index = story.querySelector<HTMLElement>('.home-index')!
  const plate = story.querySelector<HTMLElement>('.home-index-plate')!
  const rails = story.querySelector<SVGSVGElement>('.home-rails')!
  const paths = [...rails.querySelectorAll('path')]
  const header = document.querySelector<HTMLElement>('.site-header')!
  const events = new AbortController()
  const passive = { passive: true, signal: events.signal }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width: 700px)')
  const target: OpticalState = {
    x: 0,
    y: 0,
    pressure: 0,
    progress: 0,
    theme: Number(document.documentElement.dataset.theme === 'dark'),
  }
  const state = { ...target }
  const velocity = { x: 0, y: 0, pressure: 0 }
  let renderer: ReturnType<typeof createOpticalRenderer> | undefined
  let context: WebGLRenderingContext | null = null
  let frame = 0
  let timer = 0
  let previous = 0
  let touch: number | undefined
  let touchRelease = 0
  let visible = false
  let frozen = false
  let blurred = false
  let lost = false
  let failed = false
  let starting = false
  let dirty = true
  let needsDraw = true
  let entered: number | undefined
  let lastScroll = NaN
  let hovered: number | undefined
  let focused: number | undefined
  let selected = 0
  let indexStart = -Infinity
  let indexFrom = [1, 0, 0]
  let metrics:
    | {
        start: number
        dpr: number
        travel: number
        height: number
        stage: Box
        plate: Box
        rail: Rail
        size: ReturnType<typeof opticalSize>
      }
    | undefined

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = timer = previous = 0
  }

  function showPoster(releaseContext = false) {
    container.removeAttribute('data-painted')
    renderer?.dispose()
    renderer = undefined
    if (releaseContext && context) {
      if (!context.isContextLost())
        context.getExtension('WEBGL_lose_context')?.loseContext()
      context = null
    }
  }

  function showFallback(releaseContext = false) {
    container.setAttribute('data-fallback', '')
    showPoster(releaseContext)
  }

  function active() {
    return !events.signal.aborted && !document.hidden && !frozen && !blurred
  }

  function canDraw() {
    return (
      active() &&
      !motion.matches &&
      visible &&
      !failed &&
      !lost &&
      Boolean(metrics?.stage[3])
    )
  }

  function schedule() {
    if (!frame && active()) frame = requestAnimationFrame(tick)
  }

  function measure() {
    const storyBounds = story.getBoundingClientRect()
    const stage = container.getBoundingClientRect()
    const guide = plate.getBoundingClientRect()
    const height = pin.offsetHeight
    const chromeHeight = header.offsetHeight
    story.toggleAttribute(
      'data-static',
      height > innerHeight - chromeHeight + 2,
    )
    metrics = {
      dpr: devicePixelRatio,
      start: storyBounds.top + scrollY - chromeHeight,
      travel: Math.max(0, track.offsetHeight - height),
      height,
      stage: [
        stage.left - storyBounds.left,
        container.offsetTop,
        stage.width,
        stage.height,
      ],
      plate: [
        guide.left - storyBounds.left,
        guide.top - storyBounds.top,
        guide.width,
        guide.height,
      ],
      rail: compact.matches
        ? [0.16, 0.67, 0.53, 0.09]
        : [0.11, 0.76, 0.51, 0.058],
      size: opticalSize(
        stage.width,
        stage.height,
        devicePixelRatio,
        compact.matches,
      ),
    }
    rails.setAttribute(
      'viewBox',
      `0 0 ${storyBounds.width} ${storyBounds.height}`,
    )
    dirty = false
    needsDraw = true
  }

  function weights(now: number) {
    const blend =
      motion.matches || !Number.isFinite(indexStart)
        ? 1
        : smooth(indexStart, indexStart + 320, now)
    return indexFrom.map((weight, mode) =>
      mix(weight, Number(mode === selected), blend),
    )
  }

  function updateSelection(now: number) {
    const next = focused ?? hovered ?? 0
    if (next === selected) return
    indexFrom = weights(now)
    indexStart = now
    selected = next
    index.dataset.active = String(selected)
  }

  function drawRails(scene: Scene, scroll: number, blend: number[]) {
    if (!metrics) return
    const [sx, sy, sw, sh] = metrics.stage
    const [px, py, pw, ph] = metrics.plate
    const sticky = Math.max(0, Math.min(metrics.travel, scroll))
    rails.style.opacity = scene.trace.toFixed(3)
    story.toggleAttribute('data-rails', scene.trace > 0)
    if (scene.trace === 0) return
    for (let layer = 0; layer < 3; layer++) {
      let path = ''
      let echo = ''
      for (let i = 0; i <= 26; i++) {
        const t = i / 26
        const [u, v] = railPoint(t, layer, metrics.rail)
        let x = 0
        let y = 0
        blend.forEach((weight, mode) => {
          if (weight === 0) return
          const point = indexPoint(mode, t, layer)
          x += point[0] * weight
          y += point[1] * weight
        })
        const nextX = mix(sx + sw * u, px + pw * x, scene.transfer).toFixed(1)
        const nextY = mix(sy + sticky + sh * v, py + ph * y, scene.transfer)
        const segment = i ? 'L' : 'M'
        path += `${segment}${nextX} ${nextY.toFixed(1)}`
        echo += `${segment}${nextX} ${(nextY + 8 + 2 * layer).toFixed(1)}`
      }
      paths[layer].setAttribute('d', path)
      paths[layer + 3].setAttribute('d', echo)
      paths[layer + 3].style.opacity = (
        scene.transfer *
        (0.32 + blend[1] * 0.54)
      ).toFixed(3)
    }
  }

  function tick(now: number) {
    frame = 0
    if (!active()) return
    const resized = dirty || metrics?.dpr !== devicePixelRatio
    if (resized) measure()
    if (!metrics) return
    const scroll = Math.max(0, scrollY - metrics.start)
    const scene = sceneAt(scroll, metrics.travel, metrics.height)
    if (motion.matches || metrics.travel === 0) {
      // At high zoom, short viewports and Reduced Motion the artwork stays in flow.
      Object.assign(scene, sceneAt(0, 1, metrics.height), {
        trace: 1,
        transfer: 1,
      })
    }
    updateSelection(now)
    const indexMoving = !motion.matches && now - indexStart <= 340
    if (resized || lastScroll !== scroll || now === indexStart || indexMoving) {
      story.style.setProperty('--shift', String(scene.shift))
      story.style.setProperty('--dock', String(scene.dock))
      story.style.setProperty('--dissolve', String(scene.dissolve))
      drawRails(scene, scroll, weights(now))
    }
    const scrolled = lastScroll !== scroll
    lastScroll = scroll
    if (!renderer || !canDraw() || scene.dissolve === 1) {
      previous = 0
      if (!visible || scene.dissolve === 1) state.theme = target.theme
      if (indexMoving) schedule()
      return
    }
    const dt = previous ? Math.min(0.031, (now - previous) / 1000) : 1 / 60
    previous = now
    const unsettled =
      Math.abs(target.x - state.x) +
        Math.abs(target.y - state.y) +
        Math.abs(target.pressure - state.pressure) +
        Math.abs(target.theme - state.theme) +
        Math.abs(velocity.x) +
        Math.abs(velocity.y) +
        Math.abs(velocity.pressure) >
      0
    const moving = unsettled && stepOptical(state, target, velocity, dt)
    entered ??= now
    const intro = smooth(0, 420, now - entered)
    if (
      needsDraw ||
      scrolled ||
      unsettled ||
      intro < 1 ||
      now - entered < 452
    ) {
      try {
        if (
          !renderer.draw(state, scene, metrics.rail, intro, ...metrics.size)
        ) {
          showFallback()
          return
        }
        container.setAttribute('data-painted', '')
      } catch {
        failed = true
        showFallback(true)
        return
      }
      needsDraw = false
    }
    if (moving || intro < 1 || indexMoving) schedule()
    else previous = 0
  }

  async function start() {
    timer = 0
    if (!canDraw() || starting || renderer) return
    starting = true
    try {
      await image.decode().catch(() => undefined)
      if (!canDraw()) return
      const module = await import('./opticalRenderer')
      if (!canDraw()) return
      Object.assign(state, target)
      context ??= module.createOpticalContext(surface)
      if (!context) throw new Error('WebGL unavailable')
      renderer = module.createOpticalRenderer(surface, context)
      container.removeAttribute('data-fallback')
      entered = undefined
      needsDraw = true
      schedule()
    } catch {
      failed = !lost
      showFallback(!lost)
    } finally {
      starting = false
    }
  }

  function activate() {
    schedule()
    if (canDraw() && !renderer && !starting && !timer) {
      // Give the poster a displayed frame before importing the GPU module.
      timer = window.setTimeout(() => void start(), 180)
    }
  }

  function resize() {
    dirty = true
    activate()
  }

  function point(event: PointerEvent, pressure: number) {
    if (!canDraw()) return
    const bounds = container.getBoundingClientRect()
    const scale = Math.min(bounds.width, bounds.height) * 0.2325
    target.x = Math.max(
      -3,
      Math.min(3, (event.clientX - bounds.left - bounds.width / 2) / scale),
    )
    target.y = Math.max(
      -3,
      Math.min(3, (bounds.top + bounds.height / 2 - event.clientY) / scale),
    )
    target.pressure = pressure
    schedule()
  }

  function release() {
    touch = undefined
    clearTimeout(touchRelease)
    target.x = target.y = target.pressure = 0
    schedule()
  }

  function observeDensity() {
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
      'change',
      () => {
        resize()
        observeDensity()
      },
      { once: true, signal: events.signal },
    )
  }

  if (!('ResizeObserver' in window) || !('IntersectionObserver' in window)) {
    return { updateTheme: () => undefined, dispose: () => undefined }
  }

  for (const link of index.querySelectorAll<HTMLAnchorElement>('.home-space')) {
    const space = Number(link.dataset.space)
    link.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'touch') return
        hovered = space
        schedule()
      },
      passive,
    )
    link.addEventListener(
      'pointerleave',
      () => {
        hovered = undefined
        schedule()
      },
      passive,
    )
    link.addEventListener(
      'focus',
      () => {
        focused = space
        schedule()
      },
      passive,
    )
    link.addEventListener(
      'blur',
      () => {
        focused = undefined
        schedule()
      },
      passive,
    )
  }

  container.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'touch' || event.pointerId === touch)
        point(event, event.pointerType === 'touch' ? 0.86 : 1)
    },
    passive,
  )
  container.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch' && event.isPrimary) {
        clearTimeout(touchRelease)
        touch = event.pointerId
        point(event, 0.86)
      }
    },
    passive,
  )
  container.addEventListener(
    'pointerleave',
    (event) => {
      if (event.pointerType !== 'touch') release()
    },
    passive,
  )
  container.addEventListener('pointercancel', release, passive)
  window.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerId !== touch) return
      touch = undefined
      touchRelease = window.setTimeout(release, 160)
    },
    passive,
  )
  window.addEventListener('scroll', schedule, passive)
  window.addEventListener('resize', resize, passive)
  window.addEventListener(
    'blur',
    () => {
      blurred = true
      release()
      stop()
    },
    passive,
  )
  window.addEventListener(
    'focus',
    () => {
      blurred = false
      resize()
    },
    passive,
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        release()
        stop()
      } else resize()
    },
    passive,
  )
  window.addEventListener(
    'pagehide',
    (event) => {
      frozen = true
      release()
      stop()
      if (!event.persisted) showPoster(true)
    },
    passive,
  )
  window.addEventListener(
    'pageshow',
    () => {
      frozen = blurred = false
      resize()
    },
    passive,
  )
  motion.addEventListener(
    'change',
    () => {
      release()
      stop()
      if (motion.matches) showPoster()
      resize()
    },
    passive,
  )
  surface.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      lost = true
      showFallback()
      schedule()
    },
    { signal: events.signal },
  )
  surface.addEventListener(
    'webglcontextrestored',
    () => {
      lost = failed = false
      activate()
    },
    passive,
  )

  const observer = new ResizeObserver(resize)
  for (const element of [story, pin, plate, header, document.body])
    observer.observe(element)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) release()
    activate()
  })
  intersection.observe(container)
  observeDensity()
  story.setAttribute('data-scene-ready', '')
  schedule()

  return {
    updateTheme(next: Theme) {
      target.theme = Number(next === 'dark')
      activate()
    },
    dispose() {
      events.abort()
      stop()
      clearTimeout(touchRelease)
      observer.disconnect()
      intersection.disconnect()
      showPoster(true)
      container.removeAttribute('data-fallback')
      story.removeAttribute('data-scene-ready')
      story.removeAttribute('data-rails')
    },
  }
}
