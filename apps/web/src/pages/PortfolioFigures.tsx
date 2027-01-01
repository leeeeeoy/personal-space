import { content } from '../content'
import './figures.css'

const { graphics: g, labels } = content.editorial
type Story = (typeof content.editorial.cases)[number]

function BookingSequence() {
  return (
    <div className="sequence">
      <div className="actors">
        <strong>{g.requester}</strong>
        <strong>{g.store}</strong>
      </div>
      <ol>
        <li>
          <span>{g.request}</span>
        </li>
        <li className="lost">
          <span>{g.loss}</span>
        </li>
        <li>
          <span>{g.retry}</span>
        </li>
        <li className="response">
          <span>{g.reuse}</span>
        </li>
      </ol>
      <p className="diagram-result">{g.link}</p>
    </div>
  )
}

function TestComparison() {
  return (
    <>
      <table className="coverage">
        <thead>
          <tr>
            <th scope="col">{g.progress}</th>
            <th scope="col">{g.before}</th>
            <th scope="col">{g.after}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{g.check}</th>
            <td data-phase={g.before}>{g.call}</td>
            <td data-phase={g.after}>{g.commit}</td>
          </tr>
          <tr>
            <th scope="row">{g.fees}</th>
            <td data-phase={g.before}>{g.invoked}</td>
            <td data-phase={g.after}>{g.records}</td>
          </tr>
        </tbody>
      </table>
      <p className="diagram-result">{g.boundary}</p>
    </>
  )
}

function BatchResponse() {
  const messages = [
    ['M1', g.sent],
    ['M2', g.sent],
    ['M3', g.failure],
    ['M4', g.pending],
    ['M5', g.pending],
  ]
  return (
    <div className="batch">
      <p>{g.stop}</p>
      <ol className="queue">
        {messages.map(([message, status]) => (
          <li key={message}>
            <strong>{message}</strong>
            <span>{status}</span>
          </li>
        ))}
      </ol>
      <div className="retry-group" aria-hidden="true" />
      <div className="returned">
        <span>{g.returned}</span>
        <strong>
          {messages
            .slice(2)
            .map(([message]) => message)
            .join(' · ')}
        </strong>
      </div>
      <p className="diagram-result">{g.retryGroup}</p>
    </div>
  )
}

export function CaseExample({
  id,
  example,
}: Readonly<Pick<Story, 'id' | 'example'>>) {
  const comparison = id === 'quality'
  return (
    <figure className="case-figure" aria-labelledby={`${id}-example`}>
      <figcaption id={`${id}-example`}>
        <span>{comparison ? labels.compare : labels.mock}</span>
        {example.title}
      </figcaption>
      {id === 'booking' && <BookingSequence />}
      {comparison && <TestComparison />}
      {id === 'fifo' && <BatchResponse />}
    </figure>
  )
}
