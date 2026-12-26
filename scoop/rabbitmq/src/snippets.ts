import type { CodeSnippet } from '@scoops/core/code-examples'

export const rabbitmqSnippets: Record<string, readonly CodeSnippet[]> = {
  'why-message-queues': [
    {
      label: 'producer.js (amqplib)',
      code: `import amqp from 'amqplib'

const conn = await amqp.connect('amqp://localhost')
const ch = await conn.createChannel()
await ch.assertQueue('emails', { durable: true })

ch.sendToQueue(
  'emails',
  Buffer.from(JSON.stringify({ to: 'ada@test.dev', subject: 'Welcome' })),
  { persistent: true } // survives broker restart
)`,
    },
  ],
  'exchanges-routing': [
    {
      label: 'exchange-binding.js (topic exchange)',
      code: `await ch.assertExchange('events', 'topic', { durable: true })
await ch.assertQueue('billing_q', { durable: true })
await ch.assertQueue('analytics_q', { durable: true })

// Bind with wildcards: * = 1 word, # = 0+ words
await ch.bindQueue('billing_q', 'events', 'order.paid')
await ch.bindQueue('analytics_q', 'events', 'order.#')

ch.publish('events', 'order.paid', Buffer.from('{"orderId":101}'), { persistent: true })`,
    },
  ],
  'acks-prefetch-retries': [
    {
      label: 'consumer.js (manual ACK + fair dispatch)',
      code: `ch.prefetch(1) // deliver at most 1 unacked message per worker

ch.consume('emails', async (msg) => {
  if (!msg) return
  try {
    const job = JSON.parse(msg.content.toString())
    await sendEmail(job)
    ch.ack(msg)           // remove from queue only after success
  } catch (err) {
    ch.nack(msg, false, false) // reject without infinite requeue loop
  }
}, { noAck: false })`,
    },
  ],
  'dlq-poison-messages': [
    {
      label: 'dlq-setup.js (Dead Letter Queue)',
      code: `await ch.assertExchange('dlx', 'direct', { durable: true })
await ch.assertQueue('emails.dlq', { durable: true })
await ch.bindQueue('emails.dlq', 'dlx', 'dead')

// Rejected / expired messages automatically route to emails.dlq
await ch.assertQueue('emails', {
  durable: true,
  arguments: {
    'x-dead-letter-exchange': 'dlx',
    'x-dead-letter-routing-key': 'dead',
  },
})`,
    },
  ],
  'idempotent-consumers': [
    {
      label: 'idempotent-handler.js',
      code: `async function handleOrderPaid(event) {
  // Record event.id with a UNIQUE constraint BEFORE side effects
  const inserted = await db.query(
    'INSERT INTO processed_events (id) VALUES ($1) ON CONFLICT DO NOTHING',
    [event.eventId]
  )
  if (inserted.rowCount === 0) return // duplicate delivery — safely skip!

  await chargeInvoice(event.orderId)
}`,
    },
  ],
  'rabbitmq-vs-kafka': [
    {
      label: 'shell · Quick Docker run to test RabbitMQ UI',
      code: `# Start RabbitMQ with Management UI on http://localhost:15672
docker run -d --name rabbit \\
  -p 5672:5672 -p 15672:15672 \\
  rabbitmq:3-management-alpine

# Check queues & unacked counts via CLI
docker exec rabbit rabbitmqctl list_queues name messages_ready messages_unacknowledged`,
    },
  ],
}
