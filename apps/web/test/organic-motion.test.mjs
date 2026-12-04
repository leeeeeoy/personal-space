import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldPixels, settle, shapeAt } from '../src/pages/organic/motion.ts'

test('Home scroll shape is bounded and exactly reversible', () => {
  assert.deepEqual(
    [0, 120, 240, 120, 0].map((scroll) => shapeAt(scroll, 240)),
    [0, 0.75, 1, 0.75, 0],
  )
  assert.equal(shapeAt(-10, 320), 0)
  assert.equal(shapeAt(480, 320), 1)
})

test('Pointer damping is frame-rate independent and settles without crossing the target', () => {
  const samples = [30, 60, 120].map((hz) => {
    const position = { value: 0, velocity: 0 }
    for (let frame = 0; frame < hz / 5; frame++) settle(position, 1, 1 / hz)
    return position
  })
  for (const sample of samples) {
    assert.ok(Math.abs(sample.value - samples[0].value) < 1e-9)
    assert.ok(sample.value < 1)
  }
  const position = samples[0]
  for (const target of [-1, 0.2, 0]) {
    const start = position.value
    for (let i = 0; i < 120; i++) {
      const moving = settle(position, target, 1 / 60)
      assert.ok((position.value - target) * (start - target) >= 0)
      if (!moving) break
    }
    assert.deepEqual(position, { value: target, velocity: 0 })
  }
})

test('Home Canvas honors compact and desktop pixel budgets at high DPR', () => {
  for (const [size, ceiling] of [
    [420, 185_000],
    [715, 410_000],
  ]) {
    const [width, height] = fieldPixels(size, size, 3)
    assert.equal(width, height)
    assert.ok(width * height <= ceiling)
  }
  assert.deepEqual(fieldPixels(200, 200, 1), [200, 200])
})
