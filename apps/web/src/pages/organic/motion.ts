export const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value))

export function fieldPixels(width: number, height: number, dpr: number) {
  const compact = width < 460
  const density = Math.min(
    dpr,
    compact ? 1.2 : 1.35,
    Math.sqrt((compact ? 185_000 : 410_000) / Math.max(1, width * height)),
  )
  return [
    Math.max(1, Math.floor(width * density)),
    Math.max(1, Math.floor(height * density)),
  ] as const
}

export function shapeAt(scroll: number, distance: number) {
  const t = clamp(scroll / Math.max(1, distance))
  return t * (2 - t)
}

export interface Axis {
  value: number
  velocity: number
}

export function settle(axis: Axis, target: number, dt: number) {
  const frequency = 18
  const error = axis.value - target
  const slope = axis.velocity + frequency * error
  const decay = Math.exp(-frequency * dt)
  axis.value = target + (error + slope * dt) * decay
  axis.velocity = (axis.velocity - frequency * slope * dt) * decay
  if (
    error * (axis.value - target) > 0 &&
    (Math.abs(axis.value - target) > 0.001 || Math.abs(axis.velocity) > 0.008)
  )
    return true
  axis.value = target
  axis.velocity = 0
  return false
}
