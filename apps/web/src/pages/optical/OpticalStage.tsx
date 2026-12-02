import { useEffect, useRef, type RefObject } from 'react'

type Theme = 'light' | 'dark'
type SceneController = ReturnType<
  typeof import('./opticalScene').mountOpticalScene
>

export default function OpticalStage({
  story,
  theme,
}: {
  story: RefObject<HTMLDivElement | null>
  theme: Theme
}) {
  const stage = useRef<HTMLDivElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const controller = useRef<SceneController>(undefined)

  useEffect(() => {
    const root = story.current
    const container = stage.current
    const image = poster.current
    const surface = canvas.current
    if (!root || !container || !image || !surface) return
    let cancelled = false
    void import('./opticalScene')
      .then(({ mountOpticalScene }) => {
        if (!cancelled)
          controller.current = mountOpticalScene(
            root,
            container,
            image,
            surface,
          )
      })
      .catch(() => {
        // The poster and ordinary document links already render in the markup.
      })
    return () => {
      cancelled = true
      controller.current?.dispose()
      controller.current = undefined
    }
  }, [story])

  useEffect(() => {
    controller.current?.updateTheme(theme)
  }, [theme])

  return (
    <div ref={stage} className="optical-stage" aria-hidden="true">
      <img
        ref={poster}
        src={
          theme === 'dark'
            ? '/optical/aperture-chrome.webp'
            : '/optical/aperture-aluminium.webp'
        }
        width={900}
        height={900}
        alt=""
        fetchPriority="high"
        decoding="async"
      />
      <canvas ref={canvas} aria-hidden="true" width={1} height={1} />
    </div>
  )
}
