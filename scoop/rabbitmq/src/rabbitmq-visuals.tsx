import { useState } from 'react'

type ExchangeType = 'direct' | 'fanout' | 'topic'
type RoutingKey = 'order.paid' | 'user.signup'

const QUEUES = [
  { id: 'billing', label: 'billing_q', directKey: 'order.paid', topicPrefix: 'order.' },
  { id: 'analytics', label: 'analytics_q', directKey: 'user.signup', topicPrefix: 'order.' },
  { id: 'email', label: 'email_q', directKey: 'user.signup', topicPrefix: 'user.' },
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
        <strong>Exchange Routing Simulator</strong>
        <div className="viz-tabs" role="group" aria-label="Exchange type">
          <button type="button" className="viz-tab" aria-pressed={exchange === 'direct'} onClick={() => setExchange('direct')}>Direct</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'fanout'} onClick={() => setExchange('fanout')}>Fanout</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'topic'} onClick={() => setExchange('topic')}>Topic (order.*)</button>
        </div>
      </div>

      <div className="viz-tabs" role="group" aria-label="Routing key" style={{ marginBottom: 10 }}>
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'order.paid'} onClick={() => setRoutingKey('order.paid')}>Key: order.paid</button>
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'user.signup'} onClick={() => setRoutingKey('user.signup')}>Key: user.signup</button>
      </div>

      <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {QUEUES.map((q) => {
          const hit = matches(exchange, routingKey, q)
          const binding = exchange === 'fanout' ? 'all messages' : exchange === 'direct' ? q.directKey : `${q.topicPrefix}*`
          return (
            <div key={q.id} className="arr-cell" data-zone={hit ? 'found' : 'discard'}>
              <small>{q.label}</small>
              <strong style={{ fontSize: 12.5 }}>{hit ? 'RECEIVED' : 'SKIPPED'}</strong>
              <small style={{ opacity: 0.8 }}>bind: {binding}</small>
            </div>
          )
        })}
      </div>

      <dl className="viz-hud" style={{ marginTop: 10 }}>
        <div><dt>Exchange</dt><dd>{exchange.toUpperCase()}</dd></div>
        <div><dt>Routing Key</dt><dd>{routingKey}</dd></div>
        <div><dt>Delivered To</dt><dd>{matchedCount} of {QUEUES.length} queues</dd></div>
      </dl>

      <p className="viz-note">
        {exchange === 'direct' && 'Direct exchanges require an exact match between the message routing key and the queue binding key.'}
        {exchange === 'fanout' && 'Fanout exchanges ignore routing keys and broadcast a copy to every bound queue.'}
        {exchange === 'topic' && 'Topic exchanges match dot-separated patterns so order.* catches order.paid while skipping user.signup.'}
      </p>
    </figure>
  )
}

type AckOutcome = 'ack' | 'requeue' | 'dlq'

export function AckLifecycleVisual() {
  const [outcome, setOutcome] = useState<AckOutcome>('ack')
  const state = {
    ack: {
      worker: 'Succeeded & sent basic.ack',
      mainQueue: 'Message deleted permanently',
      dlq: 'Untouched (empty)',
      note: 'RabbitMQ waits for manual ACK before removing the message, preventing data loss on worker crashes.',
      zones: { worker: 'found', mainQueue: 'active', dlq: 'discard' },
    },
    requeue: {
      worker: 'Failed transient call -> basic.nack (requeue=true)',
      mainQueue: 'Message returned to queue for retry',
      dlq: 'Untouched (empty)',
      note: 'Requeue helps survive temporary network blips, but unbounded requeue on a bad payload creates an infinite loop.',
      zones: { worker: 'mid', mainQueue: 'mid', dlq: 'discard' },
    },
    dlq: {
      worker: 'Poison payload -> basic.nack (requeue=false)',
      mainQueue: 'Removed from main queue (unblocked)',
      dlq: 'Stored in orders.dlq for inspection',
      note: 'Dead Letter Queues isolate repeatedly failing messages so healthy jobs continue flowing smoothly.',
      zones: { worker: 'discard', mainQueue: 'found', dlq: 'mid' },
    },
  }[outcome]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Unacked Message Lifecycle</strong>
        <div className="viz-tabs" role="group" aria-label="ACK outcome">
          <button type="button" className="viz-tab" aria-pressed={outcome === 'ack'} onClick={() => setOutcome('ack')}>ACK (Success)</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'requeue'} onClick={() => setOutcome('requeue')}>NACK + Requeue</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'dlq'} onClick={() => setOutcome('dlq')}>Dead Letter (DLQ)</button>
        </div>
      </div>

      <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="arr-cell" data-zone={state.zones.mainQueue}>
          <small>MAIN QUEUE</small>
          <strong style={{ fontSize: 12 }}>{state.mainQueue}</strong>
        </div>
        <div className="arr-cell" data-zone={state.zones.worker}>
          <small>CONSUMER</small>
          <strong style={{ fontSize: 12 }}>{state.worker}</strong>
        </div>
        <div className="arr-cell" data-zone={state.zones.dlq}>
          <small>ORDERS.DLQ</small>
          <strong style={{ fontSize: 12 }}>{state.dlq}</strong>
        </div>
      </div>

      <dl className="viz-hud" style={{ marginTop: 10 }}>
        <div><dt>Outcome</dt><dd>{outcome === 'ack' ? 'Confirmed' : outcome === 'requeue' ? 'Retried' : 'Quarantined'}</dd></div>
        <div><dt>Main Queue</dt><dd>{outcome === 'requeue' ? 'Re-queued' : 'Cleared'}</dd></div>
        <div><dt>DLQ Depth</dt><dd>{outcome === 'dlq' ? '1 message' : '0 messages'}</dd></div>
      </dl>

      <p className="viz-note">{state.note}</p>
    </figure>
  )
}
