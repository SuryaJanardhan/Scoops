import type { CodeSnippet } from '@scoops/core/code-examples'

export const rabbitmqSnippets: Record<string, readonly CodeSnippet[]> = {
  'why-message-queues': [
    {
      label: 'producer-confirm.js (confirm channel)',
      code: `import amqp from 'amqplib'

const conn = await amqp.connect('amqp://localhost')
const ch = await conn.createConfirmChannel()
await ch.assertQueue('orders.receipt', { durable: true })

const payload = {
  eventId: 'evt_450_paid',
  orderId: 'ORD-450',
  amountInr: 450,
  to: 'ananya@freshcart.in',
}

ch.sendToQueue(
  'orders.receipt',
  Buffer.from(JSON.stringify(payload)),
  { persistent: true, messageId: payload.eventId }
)

// Broker acceptance only. Does NOT mean the email is sent yet.
await ch.waitForConfirms()`,
    },
    {
      label: 'worker-ack.js (consumer completion)',
      code: `const ch = await conn.createChannel()
await ch.assertQueue('orders.receipt', { durable: true })
ch.prefetch(1)

ch.consume('orders.receipt', async (msg) => {
  if (!msg) return
  const job = JSON.parse(msg.content.toString())
  await sendReceiptEmail(job) // emails ananya@freshcart.in for ORD-450
  ch.ack(msg)                 // worker completion: broker may delete now
}, { noAck: false })`,
    },
  ],
  'exchanges-routing': [
    {
      label: 'exchange-binding.js (topic exchange + confirm)',
      code: `const ch = await conn.createConfirmChannel()
await ch.assertExchange('orders.events', 'topic', { durable: true })
await ch.assertQueue('billing_q', { durable: true })
await ch.assertQueue('analytics_q', { durable: true })
await ch.assertQueue('email_q', { durable: true })

// Wildcards: * matches 1 word, # matches 0 or more words
await ch.bindQueue('billing_q', 'orders.events', 'order.paid')
await ch.bindQueue('analytics_q', 'orders.events', 'order.*')
await ch.bindQueue('email_q', 'orders.events', 'user.*')

const payload = {
  eventId: 'evt_450_paid',
  orderId: 'ORD-450',
  amountInr: 450,
  to: 'ananya@freshcart.in',
}

ch.publish(
  'orders.events',
  'order.paid',
  Buffer.from(JSON.stringify(payload)),
  { persistent: true, messageId: payload.eventId }
)
await ch.waitForConfirms()`,
    },
  ],
  'acks-prefetch-retries': [
    {
      label: 'consumer-fair-dispatch.js (manual ACK + prefetch)',
      code: `const ch = await conn.createChannel()
ch.prefetch(1) // at most 1 unacked order per worker at a time

ch.consume('orders.receipt', async (msg) => {
  if (!msg) return
  try {
    const job = JSON.parse(msg.content.toString())
    await sendReceiptEmail(job) // e.g. ORD-450 to ananya@freshcart.in
    ch.ack(msg)                 // safe to delete after work finishes
  } catch (err) {
    // Reject without requeue for permanent errors (routes to DLX if configured).
    // Use requeue=true only for brief transient glitches with a retry limit.
    ch.nack(msg, false, false)
  }
}, { noAck: false })`,
    },
  ],
  'dlq-poison-messages': [
    {
      label: 'dlq-setup.js (dead-letter exchange and queue)',
      code: `const ch = await conn.createConfirmChannel()
await ch.assertExchange('orders.dlx', 'direct', { durable: true })
await ch.assertQueue('orders.dlq', { durable: true })
await ch.bindQueue('orders.dlq', 'orders.dlx', 'dead')

// Rejected or expired messages (such as a broken ORD-450 payload)
// move to orders.dlq while healthy orders like ORD-451 keep flowing.
await ch.assertQueue('orders.receipt', {
  durable: true,
  arguments: {
    'x-dead-letter-exchange': 'orders.dlx',
    'x-dead-letter-routing-key': 'dead',
  },
})`,
    },
  ],
  'idempotent-consumers': [
    {
      label: 'idempotent-handler.js (unique event key before side effect)',
      code: `async function handleOrderPaid(msg, ch, db) {
  const event = JSON.parse(msg.content.toString()) // evt_450_paid, ORD-450, 450

  await db.query('BEGIN')
  const inserted = await db.query(
    'INSERT INTO processed_events (event_id, order_id) VALUES ($1, $2) ON CONFLICT (event_id) DO NOTHING',
    [event.eventId, event.orderId]
  )

  if (inserted.rowCount === 0) {
    await db.query('COMMIT')
    ch.ack(msg) // duplicate redelivery of evt_450_paid: skip email, ACK cleanly
    return
  }

  await db.query('UPDATE orders SET receipt_queued = true WHERE id = $1', [event.orderId])
  await db.query('COMMIT')

  await sendReceiptEmail(event.to, event.orderId, event.amountInr)
  ch.ack(msg) // ACK only after durable commit and work finish
}`,
    },
  ],
  'rabbitmq-vs-kafka': [
    {
      label: 'shell · Run RabbitMQ locally and inspect queue counts',
      code: `# Start RabbitMQ with Management UI on http://localhost:15672
docker run -d --name rabbit \\
  -p 5672:5672 -p 15672:15672 \\
  rabbitmq:3-management-alpine

# Inspect ready vs unacknowledged messages per queue
docker exec rabbit rabbitmqctl list_queues name messages_ready messages_unacknowledged
# Sample output while ORD-450 is being emailed:
# orders.receipt  0  1
# orders.dlq      0  0`,
    },
  ],
}
