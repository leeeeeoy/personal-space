export interface OpticalState {
  x: number
  y: number
  pressure: number
  progress: number
  theme: number
}

type Spring = Pick<OpticalState, 'x' | 'y' | 'pressure'>
const springKeys = ['x', 'y', 'pressure'] as const
const easeKeys = ['progress', 'theme'] as const

export function opticalSize(
  width: number,
  height: number,
  dpr: number,
  mobile: boolean,
) {
  const budget = mobile ? 235_000 : 505_000
  const density = Math.min(
    dpr,
    mobile ? 1.6 : 1.45,
    Math.sqrt(budget / Math.max(1, width * height)),
  )
  return [
    Math.max(1, Math.floor(width * density)),
    Math.max(1, Math.floor(height * density)),
  ] as const
}

export function opticalProgress(
  scroll: number,
  stageHeight: number,
  availableScroll: number,
) {
  const range = Math.max(
    1,
    Math.min(availableScroll, 400, Math.max(210, stageHeight * 0.76)),
  )
  return Math.max(0, Math.min(1, scroll / range))
}

export function stepOptical(
  state: OpticalState,
  target: OpticalState,
  velocity: Spring,
  dt: number,
) {
  let moving = false
  const damping = Math.exp(-18 * dt)
  const easing = 1 - Math.exp(-14 * dt)
  for (const key of springKeys) {
    velocity[key] =
      (velocity[key] + (target[key] - state[key]) * 118 * dt) * damping
    state[key] += velocity[key] * dt
    moving ||=
      Math.abs(velocity[key]) > 0.02 ||
      Math.abs(target[key] - state[key]) > 0.002
  }
  for (const key of easeKeys) {
    state[key] += (target[key] - state[key]) * easing
    moving ||= Math.abs(target[key] - state[key]) > 0.002
  }
  state.pressure = Math.max(0, Math.min(1, state.pressure))
  if (!moving) {
    Object.assign(state, target)
    Object.assign(velocity, { x: 0, y: 0, pressure: 0 })
  }
  return moving
}

const unit = (value: number) => Math.min(1, Math.max(0, value))
export const mix = (from: number, to: number, t: number) =>
  from + (to - from) * t

export function smooth(from: number, to: number, value: number) {
  const t = unit((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

export function sceneAt(scroll: number, travel: number, height: number) {
  const progress = unit(scroll / Math.max(1, travel))
  return {
    progress,
    split: smooth(0.07, 0.63, progress),
    shift: smooth(0.06, 0.8, progress),
    dock: smooth(0.6, 0.97, progress),
    dissolve: smooth(0.89, 1, progress),
    trace: smooth(0.925, 0.985, progress),
    transfer: smooth(
      travel * 0.96,
      travel + Math.max(1, height) * 0.84,
      scroll,
    ),
  }
}

export const railRise = 0.18
export const railBow = 0.135
export type Rail = readonly [number, number, number, number]

export function railPoint(
  t: number,
  layer: number,
  [start, run, base, spread]: Rail,
) {
  return [
    start + run * t,
    base +
      railRise * t -
      railBow * Math.sin(Math.PI * t) +
      spread * (layer - 1),
  ] as const
}

export function indexPoint(mode: number, t: number, layer: number) {
  if (mode === 0) {
    const shoulder = Math.tanh((t - 0.38) * 10) - Math.tanh((t - 0.74) * 10)
    return [
      0.06 + 0.87 * t,
      0.63 - 0.41 * t + 0.17 * shoulder + 0.128 * (layer - 1),
    ] as const
  }
  if (mode === 1) {
    const envelope = Math.sin(Math.PI * t) * 0.17 + 0.08
    return [
      0.07 + 0.86 * t,
      0.52 + (layer - 1) * 0.14 + envelope * Math.sin(t * 9.8 + layer * 1.05),
    ] as const
  }
  const length = [0.83, 0.68, 0.76][layer]
  return [
    0.075 + length * t,
    0.34 + layer * 0.17 + 0.014 * Math.sin(Math.PI * t),
  ] as const
}
