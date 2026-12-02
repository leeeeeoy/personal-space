import { useState } from 'react'
import { language, ui } from '../content'

import { evidence } from './portfolioEvidence'

const labels =
  language === 'ko'
    ? {
        before: '개선 전',
        after: '개선 후',
        memory: '로그인 후 홈 화면 메모리',
        memoryNote: '색 띠는 같은 축 위에 표시한 실측 범위입니다.',
        integration: '예약 연동',
        cancellation: '동시 취소',
        booking: '예약 연동과 취소 경합',
        systems: ['앱 예약 DB', '연동 API 및 식별자', '상담센터 예약 DB'],
        steps: [
          '중복 취소에 멱등 반환',
          '회원 → 예약 순으로 행 잠금',
          '취소 커밋 후 알림',
        ],
        bookingNote:
          '공개 사례의 책임 경계를 설명하는 개념도입니다. 검증은 선택한 포인트 결제·취소 경로를 다룹니다.',
        faults: '선택한 오류 변형의 검출 건수',
        coverage: '초기 LCOV 라인 커버리지',
        faultsNote:
          '점은 검출 건수의 집계입니다. 개별 오류나 앱 전체의 결함 검출률을 나타내지 않습니다.',
        kiosk: '현장 업데이트 흐름',
        kioskStages: [
          'Flutter · 네이티브 기능',
          'React · WebView 업무 화면',
          '대기 화면에서 새 버전 적용',
        ],
      }
    : {
        before: 'Before',
        after: 'After',
        memory: 'Post-login home screen memory',
        memoryNote:
          'The colored bands show the measured ranges on a common scale.',
        integration: 'Booking integration',
        cancellation: 'Concurrent cancellation',
        booking: 'Booking integration and cancellation',
        systems: [
          'App booking DB',
          'Integration API and IDs',
          'Center booking DB',
        ],
        steps: [
          'Return idempotently on duplicate cancellation',
          'Lock member, then booking',
          'Notify after the cancellation commits',
        ],
        bookingNote:
          'This diagram describes the published responsibilities. Lab checks covered selected points payment and cancellation paths.',
        faults: 'Detected variants in the selected fault set',
        coverage: 'Initial LCOV line coverage',
        faultsNote:
          'The dots represent aggregate counts for the selected variants. Individual faults and app-wide detection are outside this data.',
        kiosk: 'On-site update flow',
        kioskStages: [
          'Flutter · native functions',
          'React · WebView workflow',
          'Apply update on standby screen',
        ],
      }

const stages = ['before', 'after'] as const

export function MemoryFigure({ caption }: { caption: string }) {
  const [selected, setSelected] = useState<(typeof stages)[number]>('before')
  return (
    <figure
      className="case-figure memory-figure"
      aria-labelledby="memory-heading"
    >
      <h4 id="memory-heading">{labels.memory}</h4>
      <div className="figure-controls">
        {stages.map((stage) => (
          <button
            key={stage}
            type="button"
            aria-pressed={selected === stage}
            onClick={() => setSelected(stage)}
          >
            {labels[stage]}
          </button>
        ))}
      </div>
      <dl className="memory-ranges">
        {stages.map((stage) => {
          const [min, max] = evidence.memory[stage]
          return (
            <div key={stage} data-selected={selected === stage}>
              <dt>{labels[stage]}</dt>
              <dd>
                {min}–{max} MB
              </dd>
              <dd className="memory-track" aria-hidden="true">
                <span
                  style={{
                    left: `${(min / evidence.memory.scale) * 100}%`,
                    width: `${((max - min) / evidence.memory.scale) * 100}%`,
                  }}
                />
              </dd>
            </div>
          )
        })}
      </dl>
      <div className="figure-axis" aria-hidden="true">
        <span>0</span>
        <span>350</span>
        <span>700 MB</span>
      </div>
      <figcaption>
        <p>{labels.memoryNote}</p>
        {caption}
      </figcaption>
    </figure>
  )
}

export function BookingFigure() {
  const modes = ['integration', 'cancellation'] as const
  const [mode, setMode] = useState<(typeof modes)[number]>('integration')
  return (
    <figure
      className="case-figure booking-figure"
      aria-labelledby="booking-heading"
    >
      <h4 id="booking-heading">{labels.booking}</h4>
      <div className="figure-controls">
        {modes.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
          >
            {labels[item]}
          </button>
        ))}
      </div>
      <div className="booking-layers" data-mode={mode}>
        <div className="booking-systems">
          <h5>{labels.integration}</h5>
          <ol>
            {labels.systems.map((node) => (
              <li key={node}>{node}</li>
            ))}
          </ol>
        </div>
        <div className="booking-steps">
          <h5>{labels.cancellation}</h5>
          <ol>
            {labels.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      <figcaption>{labels.bookingNote}</figcaption>
    </figure>
  )
}

export function QualityFigure() {
  const [selected, setSelected] = useState<(typeof stages)[number]>('before')
  const { before, after, total, coverage } = evidence.quality
  return (
    <figure
      className="case-figure quality-figure"
      aria-labelledby="quality-heading"
    >
      <h4 id="quality-heading">{labels.faults}</h4>
      <div className="figure-controls">
        {stages.map((stage) => (
          <button
            key={stage}
            type="button"
            aria-pressed={selected === stage}
            onClick={() => setSelected(stage)}
          >
            {labels[stage]}
          </button>
        ))}
      </div>
      <p className="fault-values">
        {labels.before}{' '}
        <strong>
          {before}/{total}
        </strong>{' '}
        <span aria-hidden="true">→</span> {labels.after}{' '}
        <strong>
          {after}/{total}
        </strong>
      </p>
      <div className="fault-grid" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <i key={index} data-detected={index < evidence.quality[selected]} />
        ))}
      </div>
      <p className="coverage-value">
        {labels.coverage} <strong>0% → {coverage}%</strong>
      </p>
      <figcaption>{labels.faultsNote}</figcaption>
    </figure>
  )
}

export function KioskFigure() {
  return (
    <figure
      className="case-figure kiosk-figure"
      aria-labelledby="kiosk-heading"
    >
      <h4 id="kiosk-heading">{labels.kiosk}</h4>
      <ol>
        {labels.kioskStages.map((stage) => (
          <li key={stage}>{stage}</li>
        ))}
      </ol>
      <figcaption>{ui.flow}</figcaption>
    </figure>
  )
}
