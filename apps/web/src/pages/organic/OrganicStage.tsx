import { useEffect, useRef } from 'react'

type Theme = 'light' | 'dark'
type StageController = ReturnType<typeof import('./stage').mountStage>

export default function OrganicStage({ theme }: { theme: Theme }) {
  const stage = useRef<HTMLDivElement>(null)
  const mounted = useRef<StageController>(undefined)
  const light = theme === 'light'

  useEffect(() => {
    const node = stage.current
    if (!node) return
    let cancelled = false
    void import('./stage')
      .then(({ mountStage }) => {
        if (!cancelled)
          mounted.current = mountStage(
            node,
            node.dataset.light === 'true' ? 1 : 0,
          )
      })
      .catch(() => {
        // The matching poster remains visible if the scene cannot load.
      })
    return () => {
      cancelled = true
      mounted.current?.dispose()
    }
  }, [])
  useEffect(() => mounted.current?.setTheme(light ? 1 : 0), [light])

  return (
    <div
      className="organic-stage"
      aria-hidden="true"
      ref={stage}
      data-light={light}
    >
      <img
        src={`/organic/ribbon-${theme}.webp`}
        alt=""
        width="800"
        height="800"
        fetchPriority="high"
        decoding="async"
      />
      <canvas width="1" height="1" />
    </div>
  )
}
