import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { evidence } from '../src/pages/portfolioEvidence.ts'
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

for (const [language, content] of Object.entries(translations)) {
  test(`casebook evidence matches its ${language} source and validation scope`, () => {
    const details = content.experiences.flatMap(
      ({ caseStudies }) => caseStudies,
    )
    const study = (id) => details.find((detail) => detail.id === id)
    const summary = (id) =>
      content.editorial.cases.find((item) => item.id === id).summary
    const impact = (id) =>
      content.editorial.impacts.find((item) => item.id === id)
    const memory = study('seoul-exchange').result
    const memoryScan = [
      content.editorial.experience['seoul-exchange'].points.join(' '),
      summary('seoul-exchange'),
    ]
    for (const state of [evidence.memory.before, evidence.memory.after]) {
      assert.ok(memory.includes(state.join('–')))
      for (const scan of memoryScan) assert.ok(scan.includes(state.join('–')))
    }
    assert.match(memory, /Android/)
    assert.match(memory, /로그인 후 홈|home-screen memory use after login/)
    assert.match(
      memory,
      /재직 중 운영 출시는 진행하지 못|did not reach production during my tenure/,
    )
    assert.match(study('booking').result, /랩에서 재현|in the lab/i)
    assert.match(study('fav').title, /FAV/)
    const dog = content.projects.find(({ id }) => id === 'celebridog')
    assert.equal(dog.title, 'Celebridog')
    for (const metric of dog.metrics.filter(
      ({ scope }) => scope === 'contribution',
    ))
      assert.ok(summary('celebridog').includes(metric.value.slice(1)))
    assert.match(impact('celebridog').context, /실기기|device/)
    const oom = dog.metrics.find(({ label }) => label.includes('OOM'))
    assert.ok(impact('celebridog').value.includes(oom.value.slice(1)))
    const releaseMinutes = study('delivery').result.match(/\b20\b|20분/)[0]
    const currentWork = content.editorial.experience.simpatico.points.join(' ')
    assert.ok(currentWork.includes(releaseMinutes.slice(0, 2)))
    assert.deepEqual(
      content.editorial.impacts.map(({ id }) => id),
      ['booking', 'celebridog', 'quality'],
    )
    assert.match(impact('booking').context, /랩 검증|lab checks/i)
    assert.match(
      summary('booking'),
      /운영 효과는 측정하지 않았|Production impact was not measured/,
    )
    assert.match(
      summary('booking'),
      /선택한 포인트 결제·취소|selected points payment and cancellation/,
    )
    for (const item of content.editorial.cases)
      assert.ok(item.detailLabel.trim())
    const quality = study('quality').result
    const { coverage, before, after, total } = evidence.quality
    assert.equal(
      impact('quality').value,
      `${before}/${total} → ${after}/${total}`,
    )
    assert.match(quality, /LCOV[^.]*76\.5%/)
    assert.equal(coverage, 76.5)
    const detection = quality.split(/%(?:였|\.)/).at(-1)
    for (const value of [before, after, total]) {
      assert.match(detection, new RegExp(`\\b${value}\\b`))
      assert.ok(summary('quality').match(/\d+/g).includes(String(value)))
    }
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
