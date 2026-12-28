import { useState } from 'react'

type ExchangeType = 'direct' | 'fanout' | 'topic'
type RoutingKey = 'order.paid' | 'user.signup'

const QUEUES = [
  { id: 'billing', label: 'billing_q', directKey: 'order.paid', topicPrefix: 'order.', why: 'Processes payments & invoices' },
  { id: 'analytics', label: 'analytics_q', directKey: 'user.signup', topicPrefix: 'order.', why: 'Tracks order metrics' },
  { id: 'email', label: 'email_q', directKey: 'user.signup', topicPrefix: 'user.', why: 'Sends welcome emails' },
]

function matches(exchange: ExchangeType, routingKey: RoutingKey, q: (typeof QUEUES)[number]) {
  if (exchange === 'fanout') return true
  if (exchange === 'direct') return q.directKey === routingKey
  return routingKey.startsWith(q.topicPrefix)
}

export function ExchangeRouterVisual() {
  const [exchange, setExchange] = useState<ExchangeType>('direct')
  const [routingKey, setRoutingKey] = useState<RoutingKey>('order.paid')
  const matchedCount = QUEUES.filter((q) => matches(exchange, routingKey, q)).length

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>How RabbitMQ Routes a Message (Exchange → Queues)</strong>
        <div className="viz-tabs" role="group" aria-label="Exchange type">
          <button type="button" className="viz-tab" aria-pressed={exchange === 'direct'} onClick={() => setExchange('direct')}>Direct</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'fanout'} onClick={() => setExchange('fanout')}>Fanout</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'topic'} onClick={() => setExchange('topic')}>Topic (*)</button>
        </div>
      </div>

      <p className="viz-note">The producer labels an event with a routing key. Each queue has a rule called a binding. Choose a key, then switch exchange types to see which rules the broker uses. Solid paths carry a copy. Dashed paths are skipped.</p>
      <div className="viz-tabs" role="group" aria-label="Routing key">
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'order.paid'} onClick={() => setRoutingKey('order.paid')}>Send key: order.paid</button>
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'user.signup'} onClick={() => setRoutingKey('user.signup')}>Send key: user.signup</button>
      </div>

      <svg viewBox="0 0 560 156" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Producer sends message to exchange which routes to matching queues">
        <rect x="16" y="54" width="110" height="48" rx="8" fill="var(--bg)" stroke="var(--ochre)" strokeWidth="1.6" />
        <text x="71" y="75" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Producer</text>
        <text x="71" y="90" textAnchor="middle" fill="var(--ochre)" fontSize="9.5">{routingKey}</text>

        <line x1="126" y1="78" x2="188" y2="78" stroke="var(--accent-strong)" strokeWidth="2" />
        <polygon points="192,78 184,74 184,82" fill="var(--accent-strong)" />

        <rect x="194" y="48" width="122" height="60" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.8" />
        <text x="255" y="73" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="700">Exchange</text>
        <text x="255" y="90" textAnchor="middle" fill="var(--strong)" fontSize="10.5">{exchange.toUpperCase()}</text>

        {QUEUES.map((q, i) => {
          const hit = matches(exchange, routingKey, q)
          const qy = 22 + i * 48
          const binding = exchange === 'fanout' ? 'all' : exchange === 'direct' ? q.directKey : `${q.topicPrefix}*`
          return <g key={q.id}>
            <line x1="316" y1="78" x2="386" y2={qy + 17} stroke={hit ? 'var(--sage)' : 'var(--line)'} strokeWidth={hit ? '2.2' : '1.3'} strokeDasharray={hit ? undefined : '4 4'} />
            <rect x="388" y={qy} width="154" height="34" rx="7" fill={hit ? 'var(--takeaway-bg)' : 'var(--bg)'} stroke={hit ? 'var(--sage)' : 'var(--line)'} strokeWidth="1.5" opacity={hit ? 1 : 0.5} />
            <text x="465" y={qy + 14} textAnchor="middle" fill={hit ? 'var(--strong)' : 'var(--muted)'} fontSize="10.5" fontWeight="700">{q.label} {hit ? '✓' : '—'}</text>
            <text x="465" y={qy + 27} textAnchor="middle" fill="var(--muted)" fontSize="9">bind: {binding}</text>
          </g>
        })}
      </svg>

      <dl className="viz-hud">
        <div><dt>Exchange Type</dt><dd>{exchange.toUpperCase()}</dd></div>
        <div><dt>Routing Key Sent</dt><dd>{routingKey}</dd></div>
        <div><dt>Delivered To</dt><dd>{matchedCount} of {QUEUES.length} queues</dd></div>
      </dl>

      <p className="viz-note">
        <strong>{matchedCount} {matchedCount === 1 ? 'queue' : 'queues'} matched.</strong>{' '}
        {exchange === 'direct' && 'Direct needs an EXACT match (e.g. order.paid matches only order.paid).'}
        {exchange === 'fanout' && 'Fanout ignores routing keys completely and broadcasts a copy to EVERY bound queue.'}
        {exchange === 'topic' && 'Topic uses wildcard patterns: order.* catches order.paid (and order.shipped) while skipping user.signup.'}
      </p>
    </figure>
  )
}

type AckOutcome = 'ack' | 'requeue' | 'dlq'

export function AckLifecycleVisual() {
  const [outcome, setOutcome] = useState<AckOutcome>('ack')
  const state = {
    ack: {
      worker: 'Processed → sends ACK',
      mainQueue: 'Deleted permanently',
      dlq: 'Empty (not needed)',
      note: 'RabbitMQ waits for your worker to explicitly send ACK before deleting the job. If the worker crashes halfway through, the job stays safe and gets redelivered to another worker.',
      zones: { worker: 'found', mainQueue: 'active', dlq: 'discard' },
    },
    requeue: {
      worker: 'Temp error → NACK (requeue=true)',
      mainQueue: 'Returned for retry',
      dlq: 'Empty',
      note: 'Use requeue=true only for brief network hiccups. If the message payload itself is broken JSON, requeueing forever traps your worker in an infinite crash loop.',
      zones: { worker: 'mid', mainQueue: 'mid', dlq: 'discard' },
    },
    dlq: {
      worker: 'Poison job → NACK (requeue=false)',
      mainQueue: 'Unblocked (removed)',
      dlq: 'Parked in orders.dlq',
      note: 'A Dead Letter Queue (DLQ) acts like a quarantine shelf: bad messages move aside so healthy customer orders keep flowing while you inspect and replay the bug later.',
      zones: { worker: 'discard', mainQueue: 'found', dlq: 'mid' },
    },
  }[outcome]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>What Happens After a Worker Picks Up a Message?</strong>
        <div className="viz-tabs" role="group" aria-label="ACK outcome">
          <button type="button" className="viz-tab" aria-pressed={outcome === 'ack'} onClick={() => setOutcome('ack')}>ACK (Success)</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'requeue'} onClick={() => setOutcome('requeue')}>NACK + Requeue</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'dlq'} onClick={() => setOutcome('dlq')}>Send to DLQ</button>
        </div>
      </div>

      <p className="viz-note">A worker has taken one order. An ACK confirms success. A negative acknowledgment (NACK) can put it back for retry or reject it. This example routes rejected orders to a configured dead-letter queue (DLQ) for inspection.</p>
      <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="arr-cell" data-zone={state.zones.mainQueue}>
          <small>1 · MAIN QUEUE</small>
          <strong style={{ fontSize: 12 }}>{state.mainQueue}</strong>
        </div>
        <div className="arr-cell" data-zone={state.zones.worker}>
          <small>2 · WORKER</small>
          <strong style={{ fontSize: 12 }}>{state.worker}</strong>
        </div>
        <div className="arr-cell" data-zone={state.zones.dlq}>
          <small>3 · ORDERS.DLQ</small>
          <strong style={{ fontSize: 12 }}>{state.dlq}</strong>
        </div>
      </div>

      <p className="viz-note"><strong>Why this matters:</strong> {state.note}</p>
    </figure>
  )
}
