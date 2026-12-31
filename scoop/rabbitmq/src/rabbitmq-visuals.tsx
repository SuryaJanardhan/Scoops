import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  type LegendItem,
  type Tone,
} from '@scoops/core/illustrations'

const CONFIRM_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Producer / confirm wait' },
  { tone: 'accent', label: 'In-flight or retry event' },
  { tone: 'sage', label: 'Broker confirm or worker ACK' },
  { tone: 'muted', label: 'Idle path' },
]

type LifecycleStage = 'confirmed' | 'unacked' | 'crashed' | 'acked'

/** Lesson 1: why-message-queues: separates publisher confirm from worker ACK */
export function OrderConfirmFlowVisual() {
  const [stage, setStage] = useState<LifecycleStage>('confirmed')

  const config = {
    confirmed: {
      producerSub: 'waitForConfirms() OK',
      producerBadge: 'CONFIRMED',
      producerTone: 'sage' as Tone,
      queueSub: 'Ready: 1 · Unacked: 0',
      queueBadge: 'ORD-450',
      queueTone: 'ochre' as Tone,
      workerSub: 'Waiting for job',
      workerBadge: 'IDLE',
      workerTone: 'muted' as Tone,
      workerActive: false,
      confirmPath: true,
      deliverPath: false,
      ackPath: false,
      retryPath: false,
      confirmLabel: 'confirm',
      deliverLabel: undefined,
      ackLabel: undefined,
      summary: 'Broker accepted ORD-450 (₹450) into orders.receipt. Checkout already responded to Ananya, even though no email has been sent yet.',
      metrics: [
        { label: 'Broker Confirm', value: 'Received', tone: 'sage' as Tone, meter: 100 },
        { label: 'Ready / Unacked', value: '1 / 0', tone: 'ochre' as Tone },
        { label: 'Email Recipient', value: 'Pending', tone: 'muted' as Tone },
        { label: 'Order', value: 'ORD-450 · ₹450', tone: 'slate' as Tone },
      ],
    },
    unacked: {
      producerSub: 'Serving next shopper',
      producerBadge: 'DONE',
      producerTone: 'slate' as Tone,
      queueSub: 'Ready: 0 · Unacked: 1',
      queueBadge: 'IN FLIGHT',
      queueTone: 'accent' as Tone,
      workerSub: 'ananya@freshcart.in',
      workerBadge: 'EMAILING',
      workerTone: 'accent' as Tone,
      workerActive: true,
      confirmPath: false,
      deliverPath: true,
      ackPath: false,
      retryPath: false,
      confirmLabel: undefined,
      deliverLabel: 'ORD-450',
      ackLabel: undefined,
      summary: 'RabbitMQ handed ORD-450 to the email worker and marked it Unacked. It stays protected in the queue until the worker finishes.',
      metrics: [
        { label: 'Broker Confirm', value: 'Received', tone: 'sage' as Tone, meter: 100 },
        { label: 'Ready / Unacked', value: '0 / 1', tone: 'accent' as Tone },
        { label: 'Email Recipient', value: 'Sending...', tone: 'accent' as Tone },
        { label: 'Order', value: 'ORD-450 · ₹450', tone: 'slate' as Tone },
      ],
    },
    crashed: {
      producerSub: 'Unaffected',
      producerBadge: 'DONE',
      producerTone: 'slate' as Tone,
      queueSub: 'Ready: 1 · Unacked: 0',
      queueBadge: 'REQUEUED',
      queueTone: 'ochre' as Tone,
      workerSub: 'Lost connection',
      workerBadge: 'CRASHED',
      workerTone: 'accent' as Tone,
      workerActive: true,
      confirmPath: false,
      deliverPath: false,
      ackPath: false,
      retryPath: true,
      confirmLabel: undefined,
      deliverLabel: undefined,
      ackLabel: 'requeue',
      summary: 'The worker crashed before sending ACK. Because the broker confirmed and kept ORD-450, it returns to Ready for the next healthy worker.',
      metrics: [
        { label: 'Broker Confirm', value: 'Saved', tone: 'sage' as Tone, meter: 100 },
        { label: 'Ready / Unacked', value: '1 / 0', tone: 'ochre' as Tone },
        { label: 'Email Recipient', value: 'Retry needed', tone: 'accent' as Tone },
        { label: 'Order', value: 'ORD-450 · ₹450', tone: 'slate' as Tone },
      ],
    },
    acked: {
      producerSub: 'Finished long ago',
      producerBadge: 'DONE',
      producerTone: 'slate' as Tone,
      queueSub: 'Ready: 0 · Unacked: 0',
      queueBadge: 'DELETED',
      queueTone: 'sage' as Tone,
      workerSub: 'Receipt delivered',
      workerBadge: 'SENT ACK',
      workerTone: 'sage' as Tone,
      workerActive: true,
      confirmPath: false,
      deliverPath: false,
      ackPath: true,
      retryPath: false,
      confirmLabel: undefined,
      deliverLabel: undefined,
      ackLabel: 'ACK',
      summary: 'Only after the email to ananya@freshcart.in succeeds does the worker send ACK. Now RabbitMQ safely deletes ORD-450.',
      metrics: [
        { label: 'Broker Confirm', value: 'Received', tone: 'sage' as Tone, meter: 100 },
        { label: 'Ready / Unacked', value: '0 / 0', tone: 'sage' as Tone },
        { label: 'Email Recipient', value: 'Sent', tone: 'sage' as Tone, meter: 100 },
        { label: 'Order', value: 'ORD-450 · ₹450', tone: 'slate' as Tone },
      ],
    },
  }[stage]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Broker Confirm vs Worker ACK for ORD-450 (₹450)</strong>
        <div className="viz-tabs" role="group" aria-label="Message lifecycle state">
          <button type="button" className="viz-tab" aria-pressed={stage === 'confirmed'} onClick={() => setStage('confirmed')}>1. Broker Confirmed</button>
          <button type="button" className="viz-tab" aria-pressed={stage === 'unacked'} onClick={() => setStage('unacked')}>2. Worker Unacked</button>
          <button type="button" className="viz-tab" aria-pressed={stage === 'crashed'} onClick={() => setStage('crashed')}>3. Worker Crash</button>
          <button type="button" className="viz-tab" aria-pressed={stage === 'acked'} onClick={() => setStage('acked')}>4. Worker ACK</button>
        </div>
      </div>

      <p className="viz-note">Follow event <code>evt_450_paid</code> for order <strong>ORD-450 (₹450)</strong> going to <code>ananya@freshcart.in</code>. Publisher confirm proves RabbitMQ accepted it. Worker ACK proves the receipt email finished.</p>

      <IllustrationStage label="orders.receipt flow" legend={CONFIRM_LEGEND}>
        <svg viewBox="0 0 640 205" className="illust-svg" role="img" aria-label="Checkout API publishes ORD-450 with confirm channel to orders.receipt queue and email worker sends ACK">
          <FlowPath
            id="rmq-c-pub"
            d="M 134 86 L 268 86"
            tone={config.confirmPath ? 'ochre' : 'muted'}
            active={config.confirmPath}
            dashed={!config.confirmPath}
            label="evt_450_paid"
            labelX={201}
            labelY={66}
          />
          <FlowPath
            id="rmq-c-confirm"
            d="M 268 110 C 225 142 177 142 134 110"
            tone="sage"
            active={config.confirmPath}
            dashed={!config.confirmPath}
            label={config.confirmLabel ?? 'confirm'}
            labelX={201}
            labelY={152}
          />
          <FlowPath
            id="rmq-c-deliver"
            d="M 358 86 L 494 86"
            tone={config.deliverPath ? 'accent' : 'muted'}
            active={config.deliverPath}
            dashed={!config.deliverPath}
            label={config.deliverLabel ?? 'deliver'}
            labelX={426}
            labelY={66}
          />
          {config.retryPath ? (
            <FlowPath
              id="rmq-c-retry"
              d="M 494 110 C 450 150 402 150 358 110"
              tone="accent"
              active
              label="no ACK (requeue)"
              labelX={426}
              labelY={156}
            />
          ) : (
            <FlowPath
              id="rmq-c-ack"
              d="M 494 110 C 450 142 402 142 358 110"
              tone="sage"
              active={config.ackPath}
              dashed={!config.ackPath}
              label={config.ackLabel ?? 'ACK'}
              labelX={426}
              labelY={152}
            />
          )}

          <IllustNode
            x={94}
            y={94}
            icon="app"
            title="Checkout API"
            sub={config.producerSub}
            badge={config.producerBadge}
            tone={config.producerTone}
          />
          <IllustNode
            x={313}
            y={94}
            icon="queue"
            title="orders.receipt"
            sub={config.queueSub}
            badge={config.queueBadge}
            tone={config.queueTone}
          />
          <IllustNode
            x={534}
            y={94}
            icon="worker"
            title="Email Worker"
            sub={config.workerSub}
            badge={config.workerBadge}
            tone={config.workerTone}
            active={config.workerActive}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip metrics={config.metrics} />
      <p className="viz-note"><strong>What changed:</strong> {config.summary}</p>
    </figure>
  )
}

type ExchangeType = 'direct' | 'fanout' | 'topic'
type RoutingKey = 'order.paid' | 'user.signup' | 'stock.low'

const QUEUES = [
  { id: 'billing', label: 'billing_q', directKey: 'order.paid', topicPrefix: 'order.', topicBind: 'order.paid', y: 48 },
  { id: 'analytics', label: 'analytics_q', directKey: 'order.summary', topicPrefix: 'order.', topicBind: 'order.*', y: 128 },
  { id: 'email', label: 'email_q', directKey: 'user.signup', topicPrefix: 'user.', topicBind: 'user.*', y: 208 },
] as const

function matchesExchange(exchange: ExchangeType, routingKey: RoutingKey, q: (typeof QUEUES)[number]) {
  if (exchange === 'fanout') return true
  if (exchange === 'direct') return q.directKey === routingKey
  if (q.id === 'billing') return routingKey === 'order.paid'
  return routingKey.startsWith(q.topicPrefix)
}

const ROUTING_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Published message' },
  { tone: 'sage', label: 'Matching binding (copy delivered)' },
  { tone: 'muted', label: 'Non-matching binding (skipped)' },
  { tone: 'accent', label: 'Unroutable drop (0 matches)' },
]

/** Lesson 2: exchanges-routing */
export function ExchangeRouterVisual() {
  const [exchange, setExchange] = useState<ExchangeType>('topic')
  const [routingKey, setRoutingKey] = useState<RoutingKey>('order.paid')
  const matchedCount = QUEUES.filter((q) => matchesExchange(exchange, routingKey, q)).length
  const dropped = matchedCount === 0
  const keyDetail = routingKey === 'order.paid' ? 'ORD-450 · ₹450' : routingKey === 'user.signup' ? 'ananya@freshcart.in' : 'item: rice-5kg'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>How RabbitMQ Routes ORD-450 (Exchange to Queues)</strong>
        <div className="viz-tabs" role="group" aria-label="Exchange type">
          <button type="button" className="viz-tab" aria-pressed={exchange === 'direct'} onClick={() => setExchange('direct')}>Direct</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'fanout'} onClick={() => setExchange('fanout')}>Fanout</button>
          <button type="button" className="viz-tab" aria-pressed={exchange === 'topic'} onClick={() => setExchange('topic')}>Topic (*)</button>
        </div>
      </div>

      <p className="viz-note">Keep the routing key fixed while you switch exchange types to see which queues receive a copy. Try <code>stock.low</code> to see an unroutable message drop quietly.</p>
      <div className="viz-tabs" role="group" aria-label="Routing key">
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'order.paid'} onClick={() => setRoutingKey('order.paid')}>Key: order.paid (ORD-450)</button>
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'user.signup'} onClick={() => setRoutingKey('user.signup')}>Key: user.signup</button>
        <button type="button" className="viz-tab" aria-pressed={routingKey === 'stock.low'} onClick={() => setRoutingKey('stock.low')}>Key: stock.low (unroutable)</button>
      </div>

      <IllustrationStage label="orders.events router" surface="blueprint" legend={ROUTING_LEGEND}>
        <svg viewBox="0 0 650 264" className="illust-svg" role="img" aria-label="Producer publishes routing key to RabbitMQ exchange which routes copies to matching bound queues">
          <FlowPath
            id="rmq-ex-in"
            d="M 122 128 L 246 128"
            tone={dropped ? 'accent' : 'ochre'}
            active
            label={routingKey}
            labelX={184}
            labelY={108}
          />

          {QUEUES.map((q) => {
            const hit = matchesExchange(exchange, routingKey, q)
            const binding = exchange === 'fanout' ? 'all' : exchange === 'direct' ? q.directKey : q.topicBind
            const pathD = q.id === 'analytics'
              ? `M 332 128 L 496 ${q.y}`
              : `M 332 128 C 392 128 416 ${q.y} 496 ${q.y}`
            return (
              <FlowPath
                key={q.id}
                id={`rmq-ex-${q.id}`}
                d={pathD}
                tone={hit ? 'sage' : 'muted'}
                active={hit}
                dashed={!hit}
                label={binding}
                labelX={418}
                labelY={q.id === 'billing' ? 68 : q.id === 'analytics' ? 114 : 188}
              />
            )
          })}

          <IllustNode
            x={80}
            y={128}
            icon="app"
            title="Producer"
            sub={keyDetail}
            badge="PUBLISH"
            tone="ochre"
          />
          <IllustNode
            x={289}
            y={128}
            icon="exchange"
            title="orders.events"
            sub={exchange.toUpperCase()}
            badge={dropped ? 'DROPPED' : `${matchedCount} HIT`}
            tone={dropped ? 'accent' : 'ochre'}
          />

          {QUEUES.map((q) => {
            const hit = matchesExchange(exchange, routingKey, q)
            const binding = exchange === 'fanout' ? 'bind: all' : exchange === 'direct' ? `bind: ${q.directKey}` : `bind: ${q.topicBind}`
            return (
              <IllustNode
                key={q.id}
                x={544}
                y={q.y}
                icon="queue"
                title={q.label}
                sub={binding}
                badge={hit ? 'DELIVERED' : 'SKIPPED'}
                tone={hit ? 'sage' : 'muted'}
                active={hit}
                iconSize={38}
              />
            )
          })}
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Exchange Type', value: exchange.toUpperCase(), tone: 'ochre' },
          { label: 'Routing Key', value: routingKey, tone: dropped ? 'accent' : 'slate' },
          { label: 'Delivered To', value: `${matchedCount} of ${QUEUES.length}`, tone: dropped ? 'accent' : 'sage' },
          { label: 'Outcome', value: dropped ? 'Silently dropped' : 'Routed', tone: dropped ? 'accent' : 'sage' },
        ]}
      />

      <p className="viz-note">
        <strong>{matchedCount} {matchedCount === 1 ? 'queue' : 'queues'} matched.</strong>{' '}
        {dropped && 'No queue binding matched stock.low. Without mandatory or an alternate exchange, RabbitMQ drops the message without warning the producer.'}
        {!dropped && exchange === 'direct' && 'Direct requires an exact key match, so order.paid reaches billing_q only.'}
        {!dropped && exchange === 'fanout' && 'Fanout ignores routing keys and copies the event to every bound queue.'}
        {!dropped && exchange === 'topic' && 'Topic matches dot-separated patterns: order.* catches order.paid on analytics_q while user.* skips it.'}
      </p>
    </figure>
  )
}

type PrefetchMode = 'unlimited' | 'one'

const PREFETCH_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Waiting in queue (Ready)' },
  { tone: 'accent', label: 'Overloaded / slow worker (Unacked)' },
  { tone: 'sage', label: 'Balanced fast worker' },
  { tone: 'muted', label: 'Idle connection' },
]

/** Lesson 3: acks-prefetch-retries */
export function PrefetchFairDispatchVisual() {
  const [mode, setMode] = useState<PrefetchMode>('unlimited')
  const fair = mode === 'one'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Fair Dispatch: Unlimited Prefetch vs Prefetch = 1</strong>
        <div className="viz-tabs" role="group" aria-label="Prefetch setting">
          <button type="button" className="viz-tab" aria-pressed={!fair} onClick={() => setMode('unlimited')}>Unlimited Prefetch</button>
          <button type="button" className="viz-tab" aria-pressed={fair} onClick={() => setMode('one')}>Prefetch = 1</button>
        </div>
      </div>

      <p className="viz-note">Four orders sit in <code>orders.receipt</code>: <strong>ORD-450 (₹450)</strong>, ORD-451, ORD-452, and ORD-453. Worker A is slow. Toggle prefetch to see who receives the remaining orders.</p>

      <IllustrationStage label="basic.qos dispatch" legend={PREFETCH_LEGEND}>
        <svg viewBox="0 0 640 228" className="illust-svg" role="img" aria-label="Comparison of unlimited prefetch hoarding orders on slow worker versus prefetch 1 sharing across two workers">
          <FlowPath
            id="rmq-pf-a"
            d="M 192 114 C 280 114 330 62 462 62"
            tone="accent"
            active
            packetCount={fair ? 1 : 3}
            label={fair ? 'ORD-450 only' : 'all 4 orders'}
            labelX={328}
            labelY={58}
          />
          <FlowPath
            id="rmq-pf-b"
            d="M 192 114 C 280 114 330 166 462 166"
            tone={fair ? 'sage' : 'muted'}
            active={fair}
            dashed={!fair}
            label={fair ? 'ORD-451 next' : 'starved'}
            labelX={328}
            labelY={170}
          />

          <IllustNode
            x={146}
            y={114}
            icon="queue"
            title="orders.receipt"
            sub={fair ? 'Ready: 2 · Unacked: 2' : 'Ready: 0 · Unacked: 4'}
            badge={fair ? 'FAIR' : 'DRAINED'}
            tone={fair ? 'sage' : 'ochre'}
          />
          <IllustNode
            x={506}
            y={62}
            icon="worker"
            title="Worker A (slow)"
            sub={fair ? 'Holds 1 (ORD-450)' : 'Hoards 4 (450-453)'}
            badge={fair ? 'UNACKED: 1' : 'UNACKED: 4'}
            tone="accent"
            load={fair ? 45 : 100}
            iconSize={42}
          />
          <IllustNode
            x={506}
            y={166}
            icon="worker"
            title="Worker B (fast)"
            sub={fair ? 'Holds 1 (ORD-451)' : 'Waiting idle'}
            badge={fair ? 'UNACKED: 1' : 'UNACKED: 0'}
            tone={fair ? 'sage' : 'muted'}
            active={fair}
            load={fair ? 40 : 0}
            iconSize={42}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Ready in Queue', value: fair ? '2' : '0', tone: fair ? 'ochre' : 'muted' },
          { label: 'Total Unacked', value: fair ? '2' : '4', tone: fair ? 'sage' : 'accent' },
          { label: 'Worker A Load', value: fair ? '1 order' : '4 orders', tone: fair ? 'ochre' : 'accent', meter: fair ? 25 : 100 },
          { label: 'Worker B Load', value: fair ? '1 order' : '0 orders', tone: fair ? 'sage' : 'muted', meter: fair ? 25 : 0 },
        ]}
      />
      <p className="viz-note"><strong>Why this matters:</strong> {fair ? 'Prefetch = 1 leaves ORD-452 and ORD-453 safely Ready until either worker sends ACK, so fast Worker B clears the backlog while Worker A finishes ORD-450.' : 'Without a prefetch cap, RabbitMQ dumps all 4 orders onto Worker A right away. Worker B sits idle while ORD-451 through ORD-453 wait behind a single slow job.'}</p>
    </figure>
  )
}

type AckOutcome = 'ack' | 'requeue' | 'dlq' | 'nodlx'

const ACK_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Queue or retry' },
  { tone: 'sage', label: 'Broker confirm / clean ACK' },
  { tone: 'accent', label: 'Reject, drop, or DLQ quarantine' },
  { tone: 'muted', label: 'Unused path' },
]

/** Lesson 4: dlq-poison-messages: full Producer -> Confirm -> Queue -> Worker -> ACK/NACK/DLQ */
export function AckLifecycleVisual() {
  const [outcome, setOutcome] = useState<AckOutcome>('dlq')

  const state = {
    ack: {
      queueSub: 'Healthy flow',
      queueBadge: 'DELETED',
      queueTone: 'sage' as Tone,
      workerSub: 'ORD-450 emailed',
      workerBadge: 'ACK SENT',
      workerTone: 'sage' as Tone,
      dlqSub: 'Empty (0)',
      dlqBadge: 'IDLE',
      dlqTone: 'muted' as Tone,
      dlqActive: false,
      ackActive: true,
      requeueActive: false,
      dlqPathActive: false,
      dropPath: false,
      note: 'A valid ORD-450 (₹450) email finishes and the worker sends ACK. RabbitMQ deletes the message permanently; orders.dlq stays empty.',
      metrics: [
        { label: 'Main Queue', value: 'ORD-450 deleted', tone: 'sage' as Tone },
        { label: 'Worker Action', value: 'ch.ack(msg)', tone: 'sage' as Tone },
        { label: 'orders.dlq', value: '0 messages', tone: 'muted' as Tone },
        { label: 'ORD-451 (₹620)', value: 'Proceeds', tone: 'sage' as Tone },
      ],
    },
    requeue: {
      queueSub: 'ORD-450 returns',
      queueBadge: 'RETRY LOOP',
      queueTone: 'ochre' as Tone,
      workerSub: 'Temp blip or bug',
      workerBadge: 'NACK + REQUEUE',
      workerTone: 'ochre' as Tone,
      dlqSub: 'Empty (0)',
      dlqBadge: 'IDLE',
      dlqTone: 'muted' as Tone,
      dlqActive: false,
      ackActive: false,
      requeueActive: true,
      dlqPathActive: false,
      dropPath: false,
      note: 'NACK with requeue=true puts ORD-450 back in orders.receipt. That helps brief blips, but if the payload is broken JSON, it loops forever and blocks healthy orders.',
      metrics: [
        { label: 'Main Queue', value: 'ORD-450 back', tone: 'ochre' as Tone },
        { label: 'Worker Action', value: 'nack(..., true)', tone: 'ochre' as Tone },
        { label: 'orders.dlq', value: '0 messages', tone: 'muted' as Tone },
        { label: 'ORD-451 (₹620)', value: 'Delayed', tone: 'accent' as Tone },
      ],
    },
    dlq: {
      queueSub: 'ORD-451 moves',
      queueBadge: 'UNBLOCKED',
      queueTone: 'sage' as Tone,
      workerSub: 'Bad ORD-450',
      workerBadge: 'NACK (false)',
      workerTone: 'accent' as Tone,
      dlqSub: 'ORD-450 saved',
      dlqBadge: 'QUARANTINED',
      dlqTone: 'accent' as Tone,
      dlqActive: true,
      ackActive: false,
      requeueActive: false,
      dlqPathActive: true,
      dropPath: false,
      note: 'With orders.dlx configured, rejecting broken ORD-450 with requeue=false parks it in orders.dlq with failure headers while healthy ORD-451 (₹620) keeps flowing.',
      metrics: [
        { label: 'Main Queue', value: 'Unblocked', tone: 'sage' as Tone },
        { label: 'Worker Action', value: 'nack(..., false)', tone: 'accent' as Tone },
        { label: 'orders.dlq', value: '1 (ORD-450)', tone: 'accent' as Tone },
        { label: 'ORD-451 (₹620)', value: 'Flows cleanly', tone: 'sage' as Tone },
      ],
    },
    nodlx: {
      queueSub: 'Removed (no copy)',
      queueBadge: 'NO DLX SET',
      queueTone: 'accent' as Tone,
      workerSub: 'Bad ORD-450',
      workerBadge: 'NACK (false)',
      workerTone: 'accent' as Tone,
      dlqSub: 'Not configured',
      dlqBadge: 'LOST',
      dlqTone: 'muted' as Tone,
      dlqActive: false,
      ackActive: false,
      requeueActive: false,
      dlqPathActive: false,
      dropPath: true,
      note: 'Counterexample: without x-dead-letter-exchange on orders.receipt, calling nack(msg, false, false) deletes ORD-450 permanently with zero audit copy.',
      metrics: [
        { label: 'Main Queue', value: 'ORD-450 gone', tone: 'accent' as Tone },
        { label: 'Worker Action', value: 'nack(..., false)', tone: 'accent' as Tone },
        { label: 'orders.dlq', value: 'Missing', tone: 'accent' as Tone },
        { label: 'Data Loss Risk', value: 'High (dropped)', tone: 'accent' as Tone },
      ],
    },
  }[outcome]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Producer Confirm to ACK, Requeue, DLQ, or Drop</strong>
        <div className="viz-tabs" role="group" aria-label="ACK and DLQ outcome">
          <button type="button" className="viz-tab" aria-pressed={outcome === 'ack'} onClick={() => setOutcome('ack')}>ACK (Success)</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'requeue'} onClick={() => setOutcome('requeue')}>NACK + Requeue</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'dlq'} onClick={() => setOutcome('dlq')}>NACK to DLQ</button>
          <button type="button" className="viz-tab" aria-pressed={outcome === 'nodlx'} onClick={() => setOutcome('nodlx')}>No DLX (Lost)</button>
        </div>
      </div>

      <p className="viz-note">Compare what happens to <strong>ORD-450</strong> after checkout gets a broker confirm and the worker pulls it. Notice the difference when <code>orders.dlx</code> is attached versus missing.</p>

      <IllustrationStage label="dead-letter lifecycle" legend={ACK_LEGEND}>
        <svg viewBox="0 0 650 246" className="illust-svg" role="img" aria-label="Full message path from Producer through Broker Confirm, orders.receipt queue, Worker, and outcomes ACK, Requeue, or Dead Letter Queue">
          <FlowPath
            id="rmq-ack-pub"
            d="M 100 102 L 194 102"
            tone="sage"
            active
            label="confirm"
            labelX={147}
            labelY={82}
          />
          <FlowPath
            id="rmq-ack-del"
            d="M 278 102 L 372 102"
            tone="ochre"
            active
            label="ORD-450"
            labelX={325}
            labelY={82}
          />
          <FlowPath
            id="rmq-ack-back"
            d="M 372 126 C 340 162 310 162 278 126"
            tone={state.requeueActive ? 'ochre' : state.ackActive ? 'sage' : 'muted'}
            active={state.requeueActive || state.ackActive}
            dashed={!state.requeueActive && !state.ackActive}
            label={state.requeueActive ? 'requeue' : 'ACK'}
            labelX={325}
            labelY={168}
          />
          <FlowPath
            id="rmq-ack-dlq"
            d="M 456 102 L 542 102"
            tone={state.dlqPathActive ? 'accent' : state.dropPath ? 'accent' : 'muted'}
            active={state.dlqPathActive}
            dashed={!state.dlqPathActive}
            label={state.dropPath ? 'dropped!' : 'orders.dlx'}
            labelX={499}
            labelY={82}
          />

          <IllustNode
            x={64}
            y={102}
            icon="app"
            title="Producer"
            sub="Confirmed"
            badge="ORD-450"
            tone="sage"
            iconSize={38}
          />
          <IllustNode
            x={236}
            y={102}
            icon="queue"
            title="orders.receipt"
            sub={state.queueSub}
            badge={state.queueBadge}
            tone={state.queueTone}
            iconSize={40}
          />
          <IllustNode
            x={414}
            y={102}
            icon="worker"
            title="Worker"
            sub={state.workerSub}
            badge={state.workerBadge}
            tone={state.workerTone}
            iconSize={40}
          />
          <IllustNode
            x={582}
            y={102}
            icon="vault"
            title="orders.dlq"
            sub={state.dlqSub}
            badge={state.dlqBadge}
            tone={state.dlqTone}
            active={state.dlqActive}
            iconSize={40}
          />

          <text x="325" y="218" textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            {state.dropPath
              ? 'No dead-letter exchange attached: rejected ORD-450 disappears permanently.'
              : state.dlqPathActive
                ? 'Poison ORD-450 parked in orders.dlq. Next healthy order ORD-451 (₹620) runs unimpeded.'
                : 'Broker confirm happened at publish time. Worker decides ACK, requeue, or DLQ.'}
          </text>
        </svg>
      </IllustrationStage>

      <TelemetryStrip metrics={state.metrics} />
      <p className="viz-note"><strong>Why this matters:</strong> {state.note}</p>
    </figure>
  )
}

type IdemCase = 'first' | 'dup-safe' | 'dup-unsafe' | 'next'

const IDEM_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Incoming delivery' },
  { tone: 'sage', label: 'Safe commit or duplicate skipped' },
  { tone: 'accent', label: 'Duplicate side effect bug' },
  { tone: 'muted', label: 'Bypassed check' },
]

/** Lesson 5: idempotent-consumers */
export function IdempotencyVisual() {
  const [scenario, setScenario] = useState<IdemCase>('dup-safe')

  const data = {
    first: {
      eventId: 'evt_450_paid',
      orderText: 'ORD-450 · ₹450',
      dbSub: 'Inserted row',
      dbBadge: 'NEW KEY',
      dbTone: 'sage' as Tone,
      dbActive: true,
      mailSub: '1 email sent',
      mailBadge: 'SENT (1)',
      mailTone: 'sage' as Tone,
      emailsSent: '1',
      ackText: 'ACK lost on wire',
      note: 'Attempt 1 inserts evt_450_paid into processed_events, updates ORD-450, sends the receipt to ananya@freshcart.in, and sends ACK. Suppose the ACK packet drops before reaching RabbitMQ.',
    },
    'dup-safe': {
      eventId: 'evt_450_paid',
      orderText: 'ORD-450 · ₹450',
      dbSub: 'UNIQUE conflict',
      dbBadge: 'DUPLICATE',
      dbTone: 'sage' as Tone,
      dbActive: true,
      mailSub: 'Skipped cleanly',
      mailBadge: 'STILL 1',
      mailTone: 'sage' as Tone,
      emailsSent: '1',
      ackText: 'ACK sent cleanly',
      note: 'RabbitMQ redelivers evt_450_paid. The UNIQUE constraint blocks a second insert, so the worker skips sending another email and sends ACK cleanly.',
    },
    'dup-unsafe': {
      eventId: 'evt_450_paid',
      orderText: 'ORD-450 · ₹450',
      dbSub: 'Check skipped',
      dbBadge: 'NO GUARD',
      dbTone: 'muted' as Tone,
      dbActive: false,
      mailSub: 'Sent twice!',
      mailBadge: 'SENT (2)',
      mailTone: 'accent' as Tone,
      emailsSent: '2 (BUG)',
      ackText: 'Duplicate charge risk',
      note: 'Counterexample: without a database UNIQUE constraint on evt_450_paid, the redelivered message triggers the email (or a ₹450 charge) a second time.',
    },
    next: {
      eventId: 'evt_451_paid',
      orderText: 'ORD-451 · ₹620',
      dbSub: 'Inserted row',
      dbBadge: 'NEW KEY',
      dbTone: 'sage' as Tone,
      dbActive: true,
      mailSub: 'Sent for 451',
      mailBadge: 'SENT (1)',
      mailTone: 'sage' as Tone,
      emailsSent: '1 for 451',
      ackText: 'ACK sent cleanly',
      note: 'A new order arrives with event ID evt_451_paid (₹620). Because the key is new, processed_events accepts it and the worker processes ORD-451 normally.',
    },
  }[scenario]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Deduplicating Redelivered Event evt_450_paid</strong>
        <div className="viz-tabs" role="group" aria-label="Idempotency scenario">
          <button type="button" className="viz-tab" aria-pressed={scenario === 'first'} onClick={() => setScenario('first')}>Attempt 1 (New)</button>
          <button type="button" className="viz-tab" aria-pressed={scenario === 'dup-safe'} onClick={() => setScenario('dup-safe')}>Attempt 2 (Guarded)</button>
          <button type="button" className="viz-tab" aria-pressed={scenario === 'dup-unsafe'} onClick={() => setScenario('dup-unsafe')}>No DB Check</button>
          <button type="button" className="viz-tab" aria-pressed={scenario === 'next'} onClick={() => setScenario('next')}>Next (ORD-451)</button>
        </div>
      </div>

      <p className="viz-note">See how a <code>UNIQUE(event_id)</code> check inside PostgreSQL keeps <code>evt_450_paid</code> safe when RabbitMQ redelivers it after a lost ACK.</p>

      <IllustrationStage label="processed_events guard" legend={IDEM_LEGEND}>
        <svg viewBox="0 0 640 198" className="illust-svg" role="img" aria-label="Worker checks processed_events database table before sending receipt email to avoid duplicates">
          <FlowPath
            id="rmq-id-in"
            d="M 122 96 L 234 96"
            tone="ochre"
            active
            label={data.eventId}
            labelX={178}
            labelY={76}
          />
          <FlowPath
            id="rmq-id-db"
            d="M 318 96 L 430 96"
            tone={data.dbActive ? 'sage' : 'muted'}
            active={data.dbActive}
            dashed={!data.dbActive}
            label="UNIQUE check"
            labelX={374}
            labelY={76}
          />
          <FlowPath
            id="rmq-id-mail"
            d="M 276 130 C 328 168 470 168 532 130"
            tone={scenario === 'dup-unsafe' ? 'accent' : scenario === 'dup-safe' ? 'muted' : 'sage'}
            active={scenario !== 'dup-safe'}
            dashed={scenario === 'dup-safe'}
            label={scenario === 'dup-safe' ? 'skip duplicate' : 'send receipt'}
            labelX={404}
            labelY={170}
          />

          <IllustNode
            x={80}
            y={96}
            icon="queue"
            title="orders.receipt"
            sub={data.orderText}
            badge="DELIVER"
            tone="ochre"
            iconSize={40}
          />
          <IllustNode
            x={276}
            y={96}
            icon="worker"
            title="Email Worker"
            sub={data.ackText}
            badge="HANDLER"
            tone={scenario === 'dup-unsafe' ? 'accent' : 'slate'}
            iconSize={40}
          />
          <IllustNode
            x={472}
            y={96}
            icon="database"
            title="processed_events"
            sub={data.dbSub}
            badge={data.dbBadge}
            tone={data.dbTone}
            active={data.dbActive}
            iconSize={40}
          />
          <IllustNode
            x={570}
            y={96}
            icon="user"
            title="Ananya"
            sub={data.mailSub}
            badge={data.mailBadge}
            tone={data.mailTone}
            iconSize={40}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Event ID', value: data.eventId, tone: 'ochre' },
          { label: 'Unique Guard', value: data.dbActive ? 'Enabled' : 'Disabled', tone: data.dbActive ? 'sage' : 'accent' },
          { label: 'Receipts Sent', value: data.emailsSent, tone: scenario === 'dup-unsafe' ? 'accent' : 'sage' },
          { label: 'ACK Result', value: data.ackText, tone: scenario === 'dup-unsafe' ? 'accent' : 'slate' },
        ]}
      />
      <p className="viz-note"><strong>What changed:</strong> {data.note}</p>
    </figure>
  )
}

type BrokerCompare = 'rabbitmq' | 'kafka'

const COMPARE_LEGEND: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Stored order event' },
  { tone: 'sage', label: 'Processed normally' },
  { tone: 'accent', label: 'Missing / deleted on ACK' },
  { tone: 'slate', label: 'Independent replay offset' },
]

/** Lesson 6: rabbitmq-vs-kafka */
export function QueueVsLogVisual() {
  const [mode, setMode] = useState<BrokerCompare>('rabbitmq')
  const isKafka = mode === 'kafka'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>After Email Finishes: RabbitMQ Queue vs Kafka Log</strong>
        <div className="viz-tabs" role="group" aria-label="Broker comparison">
          <button type="button" className="viz-tab" aria-pressed={!isKafka} onClick={() => setMode('rabbitmq')}>RabbitMQ Queue</button>
          <button type="button" className="viz-tab" aria-pressed={isKafka} onClick={() => setMode('kafka')}>Kafka Event Log</button>
        </div>
      </div>

      <p className="viz-note">The email worker already finished <strong>ORD-450 (₹450)</strong>. Now a new analytics service joins and asks to read ORD-450 from scratch.</p>

      <IllustrationStage label={isKafka ? 'append-only log (retained)' : 'work queue (delete on ACK)'} surface="blueprint" legend={COMPARE_LEGEND}>
        <svg viewBox="0 0 640 218" className="illust-svg" role="img" aria-label="Comparison showing RabbitMQ deleting ORD-450 after ACK while Kafka retains ORD-450 at offset 0 for replay">
          <FlowPath
            id="rmq-vs-email"
            d="M 248 92 L 484 62"
            tone="sage"
            active
            label={isKafka ? 'offset -> 1' : 'ACK deletes'}
            labelX={366}
            labelY={58}
          />
          <FlowPath
            id="rmq-vs-analytics"
            d="M 248 118 L 484 156"
            tone={isKafka ? 'slate' : 'accent'}
            active={isKafka}
            dashed={!isKafka}
            label={isKafka ? 'replays offset 0' : 'ORD-450 gone'}
            labelX={366}
            labelY={154}
          />

          <rect x="34" y="54" width="212" height="106" rx="10" fill="var(--surface)" stroke={isKafka ? 'var(--slate)' : 'var(--ochre)'} strokeWidth="1.5" />
          <text x="140" y="75" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">
            {isKafka ? 'Kafka Topic: orders.events' : 'RabbitMQ: orders.receipt'}
          </text>

          <rect x="50" y="92" width="84" height="44" rx="7" fill={isKafka ? 'var(--basics-bg)' : 'var(--bg)'} stroke={isKafka ? 'var(--ochre)' : 'var(--accent)'} strokeDasharray={isKafka ? undefined : '4 3'} strokeWidth="1.4" />
          <text x="92" y="111" textAnchor="middle" fill={isKafka ? 'var(--strong)' : 'var(--accent-strong)'} fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {isKafka ? 'off 0: 450' : 'deleted'}
          </text>
          <text x="92" y="126" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
            {isKafka ? 'kept 7d' : 'after ACK'}
          </text>

          <rect x="146" y="92" width="84" height="44" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.4" />
          <text x="188" y="111" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {isKafka ? 'off 1: 451' : 'ORD-451'}
          </text>
          <text x="188" y="126" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
            {isKafka ? '₹620' : 'Ready'}
          </text>

          <IllustNode
            x={534}
            y={62}
            icon="worker"
            title="Email Group"
            sub={isKafka ? 'Read offset 0' : 'ACKed ORD-450'}
            badge="DONE 450"
            tone="sage"
            iconSize={38}
          />
          <IllustNode
            x={534}
            y={156}
            icon="database"
            title="New Analytics"
            sub={isKafka ? 'Starts at offset 0' : 'Cannot rewind'}
            badge={isKafka ? 'REPLAYS 450' : 'MISSED 450'}
            tone={isKafka ? 'slate' : 'accent'}
            active={isKafka}
            iconSize={38}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Core Model', value: isKafka ? 'Append-only log' : 'Task queue', tone: isKafka ? 'slate' : 'ochre' },
          { label: 'ORD-450 After ACK', value: isKafka ? 'Retained (off 0)' : 'Deleted', tone: isKafka ? 'sage' : 'accent' },
          { label: 'Replay Support', value: isKafka ? 'Built in' : 'Not native', tone: isKafka ? 'sage' : 'accent' },
          { label: 'Best Fit', value: isKafka ? 'Streams / audit' : 'Jobs / routing', tone: 'slate' },
        ]}
      />
      <p className="viz-note"><strong>Why this matters:</strong> {isKafka ? 'Kafka retains ORD-450 at offset 0 until the retention window expires, so new services can read it anytime without disturbing the email worker.' : 'RabbitMQ removes ORD-450 as soon as the email worker ACKs it. To copy events to analytics in RabbitMQ, you bind analytics_q ahead of time using a Fanout or Topic exchange.'}</p>
    </figure>
  )
}
