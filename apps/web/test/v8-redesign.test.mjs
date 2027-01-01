import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  indexPoint,
  railPoint,
  sceneAt,
  opticalProgress,
  opticalSize,
  stepOptical,
} from '../src/pages/optical/opticalMotion.ts'

const translations = JSON.parse(
  await readFile(new URL('../src/content.json', import.meta.url), 'utf8'),
)

for (const [language, { editorial }] of Object.entries(translations)) {
  test(`casebook keeps its ${language} verification scope and illustrative examples`, () => {
    assert.deepEqual(
      editorial.cases.map(({ id }) => id),
      ['booking', 'quality', 'fifo'],
    )
    const [booking, quality, fifo] = editorial.cases
    assert.match(
      booking.implementation,
      /DB 기록을 정해진 순서로 잠근|locked the database records in a fixed order/,
    )
    assert.match(
      booking.verification,
      /두 서버를 띄운 로컬 환경|local test with both servers/,
    )
    assert.match(
      booking.verification,
      /연결된 예약이 남|cleanup kept linked bookings/,
    )
    assert.match(
      booking.verification,
      /취소된 예약의 상태와 기존 일정이 유지|a canceled booking kept its status and original time/,
    )
    assert.match(
      booking.verification,
      /포인트 환불 기록도 한 건|a single points refund recorded/,
    )
    assert.match(booking.limits, /서버 재시작|server restart/)
    assert.match(quality.decision, /PostgreSQL/)
    assert.match(
      quality.implementation,
      /앱 서버.*상담센터 서버.*HTTP|App server.*Counseling center server.*HTTP/,
    )
    assert.match(quality.implementation, /CI/)
    assert.doesNotMatch(quality.implementation, /\b(?:V2|CMS)\b/)
    assert.match(quality.limits, /테스트용으로 대신|simulated responses/)
    assert.match(
      quality.verification,
      /이전에 놓친 저장 오류|caught storage errors the earlier tests missed/,
    )
    assert.match(
      quality.verification,
      /불필요한 실패도 줄|fewer false failures/,
    )
    assert.match(
      quality.verification,
      /결과가 같은 조회 변경|query returned the same result/,
    )
    assert.match(fifo.verification, /개발 큐|development queue/)
    assert.match(fifo.implementation, /SAM/)
    assert.match(
      fifo.limits,
      /같은 알림이 다시 나갈|the alert can still be sent again/,
    )
  })
}

test('Optical caps screen density and keeps progress reversible', () => {
  for (const [mobile, ceiling] of [
    [true, 235_000],
    [false, 505_000],
  ]) {
    const [width, height] = opticalSize(820, 680, 3, mobile)
    assert.ok(width * height <= ceiling)
    assert.ok(Math.abs(width / height - 820 / 680) < 0.01)
  }
  assert.deepEqual(opticalSize(100, 90, 1, false), [100, 90])
  assert.deepEqual(
    [0, 160, 480, 160, 0].map((scroll) => opticalProgress(scroll, 720, 950)),
    [0, 0.4, 1, 0.4, 0],
  )
  assert.equal(opticalProgress(85, 128, 85), 1)
})

test('Optical settles exactly after input, after release and when scroll reverses', () => {
  const resting = { x: 0, y: 0, pressure: 0, progress: 0, theme: 0 }
  const velocity = { x: 0, y: 0, pressure: 0 }
  const state = { ...resting }
  for (const target of [
    { x: -0.5, y: 0.5, pressure: 1, progress: 0.8, theme: 1 },
    { ...resting, progress: 0.2, theme: 1 },
    resting,
  ]) {
    let frames = 0
    while (stepOptical(state, target, velocity, 1 / 60)) {
      assert.ok(++frames < 150)
      assert.ok(state.pressure >= 0 && state.pressure <= 1)
    }
    assert.deepEqual(state, target)
    assert.deepEqual(velocity, { x: 0, y: 0, pressure: 0 })
  }
})

test('Split Aperture docks before the same parameters continue into the index', () => {
  const size = 387
  const scene = (offset) => sceneAt(offset, size, 832)
  const start = scene(0)
  assert.deepEqual(start, {
    progress: 0,
    split: 0,
    shift: 0,
    dock: 0,
    dissolve: 0,
    trace: 0,
    transfer: 0,
  })
  const middle = scene(180)
  assert.ok(middle.split > 0 && middle.split < 1)
  assert.equal(middle.transfer, 0)
  const crossing = scene(360)
  assert.ok(crossing.dock > 0 && crossing.dock < 1)
  assert.ok(crossing.trace > 0 && crossing.trace < 1)
  assert.equal(scene(size).dissolve, 1)
  assert.equal(scene(1219).transfer, 1)
  assert.deepEqual(scene(180), middle)
  const rail = [0.11, 0.76, 0.51, 0.058]
  const origin = railPoint(0, 1, rail)
  assert.deepEqual(origin, [0.11, 0.51])
  assert.ok(
    Math.abs(
      railPoint(0.5, 2, rail)[1] - railPoint(0.5, 1, rail)[1] - rail[3],
    ) < 1e-8,
  )
  for (const i of [0, 1, 2]) assert.notDeepEqual(indexPoint(i, 0.5, 2), origin)
})
