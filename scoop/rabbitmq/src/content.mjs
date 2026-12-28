import { readCourse } from '../../packages/core/src/course-data.mjs'

export const rabbitmqGroups = readCourse(`
# Messaging Foundations
## Core Architecture
? Why do web apps push slow tasks like sending emails onto a message queue instead of running them inside the HTTP request? | To respond fast to the user while background workers process the job asynchronously | Because SMTP servers only accept connections from RabbitMQ | To permanently store user passwords in memory | Decoupling the producer from slow consumers keeps API latency low and absorbs traffic spikes.
? In RabbitMQ, what component actually decides which queues receive a published message? | An exchange using its type and queue bindings | The producer directly by writing to disk files on the consumer | The consumer by polling every other producer in round-robin order | Producers publish to exchanges, and bindings route messages from exchanges into queues.
? You want every new order.paid event to reach both the billing queue and the analytics queue simultaneously. Which exchange type fits cleanly? | Fanout or Topic exchange bound to both queues | Direct exchange with two different unconnected queues | Default empty queue with no consumer | Fanout copies to every bound queue, and Topic copies to every queue whose pattern matches order.paid.
### why-message-queues | Async Decoupling & Producers/Queues/Consumers
Think of a busy coffee shop counter. You place your espresso order, get a buzzer, and step aside while the barista makes the drink at their own pace. If the cashier stood frozen waiting for every latte to steam before taking the next order, the line would stretch out the door.
A message queue is a durable buffer that decouples services that create work (producers) from services that execute work (consumers). A producer publishes a message to RabbitMQ and moves on immediately, the queue holds the message safely in order, and one or more consumers pull and process it whenever they have capacity.
Follow the trace below when a checkout API handles an order during a flash sale. Without a queue, the user waits while payment, receipt email, and inventory sync run back to back. With RabbitMQ in the middle, the API drops an order event into the broker in a few milliseconds and returns 202 Accepted, while independent workers drain email and analytics jobs smoothly in the background.
A queue does not make slow work run faster by magic, it smooths bursts and isolates failures. If the email provider goes down for ten minutes, messages simply pile up safely in the queue instead of crashing your checkout API.
@ trace | Checkout request with RabbitMQ buffering | Step | Producer (Checkout API) | RabbitMQ Queue | Consumer (Email Worker)
1. Order placed | Saves order to DB | Empty | Waiting for next job
2. Publish event | Sends order.paid and returns fast | Stores message durably | Notified of new message
3. Process work | Already serving next customer | Holds message unacked | Sends receipt email via SMTP
4. Complete | Unaware of SMTP timing | Deletes message on ACK | Ready for next job
### exchanges-routing | Direct, Fanout, Topic & Headers Exchanges
Picture a corporate mailroom. Senders never walk straight to every employee desk; they drop envelopes at the front mailroom desk with a label. Depending on the mailroom rule, the clerk hands it to one exact desk, photocopies it for everyone in the office, or forwards it to every department whose folder matches a dot-separated tag.
An exchange is RabbitMQ's routing component that sits between producers and queues. Producers publish messages with a routing key to an exchange, and queues receive messages only if they are attached to that exchange via a matching binding. Direct exchanges match the routing key exactly, Fanout exchanges broadcast to every bound queue, Topic exchanges match dot-separated wildcard patterns, and Headers exchanges route on message metadata headers.
Compare the four exchange types in the table below. A Direct exchange fits point-to-point tasks like sending resize.image straight to a thumbnail worker. A Fanout exchange broadcasts one event such as user.registered to email, loyalty, and analytics queues at once. A Topic exchange uses dot-separated patterns where a single-word wildcard matches one segment and a hash wildcard matches zero or more segments, letting one queue subscribe to all order events while another listens only to billing.
A common gotcha is publishing a message to an exchange when no queue has a matching binding. Unless you configure an alternate exchange or the mandatory flag, RabbitMQ silently drops the unroutable message with zero error to the producer.
@ table | Comparing RabbitMQ exchange types | Exchange Type | Routing Rule | Example Key Match | Best Use Case
Direct | Exact routing key equality | pdf.export matches pdf.export | Targeted work queues
Fanout | Ignore key, send to all bound queues | Every bound queue receives copy | Broadcast notifications & cache busting
Topic | Dot-separated wildcard pattern match | order.paid matches order single-wildcard | Flexible event routing across teams
Headers | Match key-value header attributes | format=json and priority=high | Complex metadata-based routing

# Delivery Guarantees
## Reliability
? A worker crashes halfway through charging a credit card before sending its acknowledgment. What does RabbitMQ do with that message when manual ACKs are enabled? | Requeues the unacknowledged message so another worker can process it | Permanently deletes the message because it was already delivered once | Restarts the crashed worker automatically inside the broker | Without an ACK, RabbitMQ assumes the message was not finished and re-delivers it.
? Why should you set a prefetch count (QoS) on consumers instead of leaving it unlimited? | To prevent one slow worker from hoarding messages while fast workers sit idle | To compress JSON payloads before they cross the network | To guarantee global ordering across ten separate queues | Prefetch caps how many unacked messages a consumer can hold at once for fair dispatch.
? A malformed JSON message causes your worker to crash every single time it is pulled, looping forever. What is the clean production fix? | Route rejected or expired messages after bounded retries to a Dead Letter Queue | Turn off acknowledgments so errors are ignored silently | Increase the prefetch count to one thousand | A DLQ isolates poison messages so healthy jobs keep moving and engineers can inspect failures.
### acks-prefetch-retries | Acknowledgments, Prefetch & Fair Dispatch
Imagine a busy restaurant kitchen where tickets hang on a rail. If the manager throws all fifty tickets onto one slow chef's counter before knowing whether they finished the first dish, the other three chefs stand around doing nothing while customers starve. Handing each chef only one or two tickets until they ring the bell keeps the whole kitchen balanced.
A manual acknowledgment (ACK) is a signal from a consumer telling RabbitMQ that a message was safely processed and can now be deleted from the queue. Prefetch (configured via basic.qos) limits how many unacknowledged messages the broker may deliver to a single consumer at one time, enabling fair dispatch across workers of different speeds.
Trace the lifecycle in the table below. When manual ACK is active, RabbitMQ marks the delivered message as unacked instead of deleting it immediately. If the consumer succeeds and calls ACK, the broker removes it. If the consumer sends NACK or disconnects mid-work, the broker puts the message back into the queue for another worker to try. With prefetch set to 1, a fast worker picks up the next job immediately while a busy worker finishes its current one.
Never confuse auto-ACK with fast safety. Auto-ACK deletes the message the instant it leaves the socket, so if your worker crashes one millisecond later, that job is gone forever.
@ table | Consumer delivery and ACK outcomes | Action | Broker State | Risk or Benefit
Auto-ACK | Deleted upon network send | Fast, but crashes lose messages forever
Manual ACK (Success) | Deleted after worker confirms | Safe completion before removal
NACK with requeue | Returned to queue for redelivery | Recovers transient worker crashes
Prefetch = 1 | Max 1 unacked message per worker | Fair dispatch across slow and fast nodes
### dlq-poison-messages | Dead Letter Queues & Poison Messages
Think of a postal sorting center when a letter has a torn address label that no machine can read. Instead of running that same unreadable letter through the sorting machine forever and jamming the conveyor belt for the whole city, clerks toss it into a special undeliverable bin so a human can inspect it later.
A Dead Letter Queue (DLQ) is a regular queue bound to a Dead Letter Exchange (DLX) that catches messages a normal queue cannot successfully process. A poison message is a message that repeatedly fails validation or crashes consumers, causing an endless retry loop if blindly requeued.
Follow the trace below when a broken order payload enters orders.work. On the first try, the consumer parses the body, hits a missing required field, and rejects it with retry count tracking. Once the message hits its retry limit or expires via TTL, RabbitMQ republishes it to the DLX, which routes it straight into orders.dlq while healthy orders keep flowing smoothly behind it.
Always alert on non-zero DLQ depth. A Dead Letter Queue is a safety net for investigation and replay, not a black hole where failed customer orders quietly disappear.
@ trace | Isolating a poison message with a DLQ | Step | Main Queue (orders.work) | Worker | Dead Letter Queue (orders.dlq)
1. Bad payload arrives | Holds malformed message | Pulls message | Empty
2. Validation fails | Wait or retry counter increments | Rejects with NACK (no infinite loop) | Empty
3. Retry limit reached | Forwards via Dead Letter Exchange | Moves on to next healthy order | Stores failed message with headers
4. Ops investigates | Continues serving live traffic | Unblocked | Engineer fixes bug and replays safely

# Production Patterns
## Scale & Resilience
? RabbitMQ delivers the same payment.succeeded message twice after a brief network blip. What protects your app from double-charging the customer? | Making the consumer idempotent using a unique event or idempotency key | Using a Fanout exchange instead of a Direct exchange | Turning off durable queues so messages only live in RAM | At-least-once delivery means duplicates can happen, so handlers must safely ignore repeats.
? Which workload is a better fit for Apache Kafka than RabbitMQ? | High-throughput event streaming where multiple services replay days of historical events | Low-latency task queues with flexible routing and per-message acknowledgments | One-off background jobs that are deleted immediately after one worker finishes | Kafka retains an append-only log for replay; RabbitMQ excels at smart routing and task queues.
? Why can RabbitMQ still deliver a message twice even when the consumer finished processing it? | The ACK packet was lost on the network, so the broker assumes failure and redelivers | Queues always duplicate every message intentionally for safety | Prefetch greater than one forces two copies per worker | At-least-once semantics guarantee zero loss at the cost of occasional duplicates.
### idempotent-consumers | At-Least-Once Delivery & Idempotency
Picture pressing an elevator call button three times while waiting in the lobby. Pressing it again does not summon three separate elevators to the same floor, the system recognizes the request is already active and safely does nothing extra. Your message consumers need that exact same calm behavior.
At-least-once delivery guarantees every message is delivered one or more times, meaning occasional duplicates are normal after crashes or dropped ACKs. An idempotent consumer produces the exact same final state whether it processes a given message once or multiple times, usually by checking a unique message ID or idempotency key inside a database transaction or unique constraint.
Trace the duplicate delivery in the table below. On attempt 1, the worker receives payment ID pay_901, inserts it into a processed_events table alongside updating the order status, and commits. Suppose the network drops before RabbitMQ sees the ACK. On attempt 2, RabbitMQ redelivers pay_901; the worker checks the unique constraint, sees it is already recorded, skips the duplicate charge, and sends ACK cleanly.
Do not rely on an in-memory JavaScript Set to track processed IDs. As soon as your container restarts or scales to two replicas, that Set forgets everything and duplicates slip straight through.
@ trace | Handling a duplicate delivery safely | Attempt | Message ID | Database Check (processed_events) | Side Effect & ACK
1. First delivery | pay_901 | Not found -> insert row & update order | Charged once; ACK sent (lost in network)
2. Broker redelivers | pay_901 | Already exists (unique constraint hit) | Skipped duplicate work; ACK sent cleanly
3. Next message | pay_902 | Not found -> insert row & update order | Processed normally; ACK sent
### rabbitmq-vs-kafka | RabbitMQ vs Kafka: When to Use Which
Think of the difference between a handwritten to-do note and a bank account ledger. A to-do note gets handed to one teammate, checked off, and thrown in the trash once done. A bank ledger keeps every transaction line in strict order for years so accountants, auditors, and apps can rewind and re-read history whenever they need.
RabbitMQ is a traditional message broker built around a smart broker and dumb consumers: it routes individual tasks flexibly with exchanges and deletes each message once acknowledged. Apache Kafka is a distributed append-only event log built around a dumb broker and smart consumers: it retains messages on disk by time or size so multiple consumer groups can read and replay history independently at their own offset.
Compare their core trade-offs in the table below. Pick RabbitMQ when you need background job queues, complex topic routing, priority queues, or immediate per-message retries and DLQs. Pick Kafka when you need massive event streaming throughput, strict partition ordering, long retention, and multiple analytics or microservice consumers replaying the same event stream.
Teams often over-engineer by deploying Kafka for simple background emails. If you just need a reliable work queue with routing and retries, RabbitMQ is simpler to operate and debug from day one.
@ table | RabbitMQ vs Apache Kafka at a glance | Dimension | RabbitMQ | Apache Kafka
Core Model | Smart broker / queue (delete on ACK) | Append-only distributed log (offset tracking)
Routing | Rich (Direct, Fanout, Topic, Headers) | Simple (Topic + partition key)
Message Replay | Not native (deleted once ACKed) | Built-in (rewind consumer offset anytime)
Best Fit | Background jobs, RPC, complex routing | Event streaming, CDC, analytics, high volume
`)