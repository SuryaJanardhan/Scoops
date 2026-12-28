import { readCourse } from '../../packages/core/src/course-data.mjs'

export const redisGroups = readCourse(`
# Core In-Memory Model
## Data Structures
? Why can a single-threaded Redis server handle hundreds of thousands of commands per second? | Data lives in RAM and I/O multiplexing avoids thread-locking overhead | Redis compresses every key onto an NVMe SSD | Redis spawns one OS thread per incoming TCP socket | RAM latency is nanoseconds, and an event loop eliminates context switching.
? Which Redis data structure is the best fit for a real-time gaming leaderboard ordered by score? | Sorted Set (ZSET) | Plain String | Unordered List | Sorted Sets keep unique members sorted by a floating-point score in logarithmic time.
? You store a user session with SET session:42 token EX 1800. What happens after 1800 seconds? | Redis automatically expires and removes the key | Redis moves the key to Postgres | The key becomes read-only forever | EX sets a time-to-live (TTL) in seconds so temporary data self-cleans.
### redis-basics-strings | Why Redis Is Fast & Strings/TTL
Imagine a chef keeping the ten most-ordered spices right on the kitchen counter instead of walking down to the basement pantry for every dish. Reaching across the counter takes a fraction of a second, while a trip downstairs takes several times longer. Redis plays the role of that kitchen counter for your backend application.
Redis is an open-source, in-memory key-value data store that keeps data in RAM instead of waiting on disk seeks for every read. It processes commands on a single main thread using non-blocking I/O multiplexing, which means no mutex locks, no race conditions inside a single command, and predictable sub-millisecond response times. Strings are its simplest value type, they hold text, JSON blobs, binary bytes, or integer counters up to 512 MB and can carry an optional time-to-live (TTL) so keys expire automatically.
Look at the comparison table below. Fetching a value from Redis stays around 1 millisecond because the server parses the command, looks up the key in an in-memory hash table, and writes the reply straight back to the socket. Reading the same row from a disk-backed relational database typically costs an order of magnitude more latency, and commands like INCR atomically bump a counter while EXPIRE schedules automatic cleanup when the TTL hits zero.
Because Redis processes commands sequentially on one main thread, one slow command such as KEYS matching a million entries stalls every other client until it finishes. Always use SCAN for iteration and keep hot keys small so no single request hogs the event loop.
@ table | Redis in-memory operations vs disk database reads | Operation | Typical Latency | Notes
GET user:42 (Redis RAM) | ~0.5 to 1 ms | Hash table lookup in memory
SET session:42 val EX 1800 | ~0.5 to 1 ms | Stores string with 30-min TTL
INCR page:views | ~0.5 to 1 ms | Atomic counter, zero lock contention
SELECT row (Disk DB) | ~10 to 30 ms | Query planner, index walk, disk I/O
### redis-hashes-lists-sets | Hashes, Lists, Sets & Sorted Sets
Picture four organizers on your desk: a contact card with labeled fields, a stack of sticky notes for incoming tasks, a jar of unique marbles with no duplicates, and a trophy shelf ranked from highest to lowest score. Trying to cram all four jobs into plain text notes gets messy fast. Redis gives you native structures matched to each shape of data.
A Hash stores field-value pairs under one key, ideal for compact objects like a user profile where you update one field without rewriting the whole record. A List is an ordered doubly linked collection supporting fast pushes and pops at both ends for queues and recent-activity feeds. A Set keeps unique unordered members with instant membership checks, and a Sorted Set (ZSET) pairs every unique member with a numeric score so range queries and leaderboards stay sorted automatically.
Trace the table below to match each backend problem to its natural Redis structure. Updating a user theme inside a Hash touches only that field with HSET, avoiding serializing and deserializing a large JSON string. Meanwhile, pushing jobs with LPUSH and popping with RPOP turns a List into a FIFO queue, SADD guarantees a user cannot be counted twice as a unique visitor, and ZADD with ZREVRANGE powers a top-10 leaderboard without sorting in your app server.
Avoid dumping millions of fields into a single Hash or huge lists into one key, because deleting or migrating one giant key can block Redis or overload memory rebalancing. Split oversized collections by bucket, day, or tenant so every key stays agile.
@ table | Choosing the right Redis data structure | Structure | Key Characteristic | Core Commands | Typical Use Case
Hash | Field-value map inside one key | HSET, HGET, HINCRBY | User profiles, shopping carts
List | Ordered elements, fast ends | LPUSH, RPOP, LRANGE | Job queues, recent feeds
Set | Unique unordered members | SADD, SISMEMBER, SINTER | Unique visitors, tags, mutual friends
Sorted Set | Unique members ranked by score | ZADD, ZREVRANGE, ZRANK | Leaderboards, delayed queues

# Caching & Rate Limiting
## Real-World Patterns
? In the cache-aside pattern, what does the application do on a cache miss? | Query the database, return the data, and write it into Redis with a TTL | Return an empty 404 error without checking the database | Ask Redis to connect directly to Postgres and fetch the row | Your app owns the fallback read and populates the cache for future hits.
? What happens during a thundering herd (cache stampede)? | A hot key expires and thousands of concurrent requests hit the database at once | Redis runs out of network ports for new clients | A background worker writes data to two replicas simultaneously | Staggered TTLs, request coalescing, or mutex locks prevent everyone slamming Postgres together.
? Why is a sliding window log or counter usually preferred over a fixed window rate limiter? | It stops users from bursting double the limit across the boundary of two windows | It uses zero memory regardless of traffic volume | It removes the need for any HTTP 429 response | Fixed windows reset sharply at the minute mark, allowing back-to-back spikes.
### cache-aside-invalidation | Cache-Aside, Write-Through & Thundering Herd
Think of checking a sticky note taped to your monitor before opening a thick filing cabinet. If the answer is on the sticky note, you reply immediately; if not, you pull the file, jot down a fresh sticky note for next time, and hand back the answer. When the file changes later, you rip off the old sticky note so nobody trusts outdated facts.
Cache-aside (lazy loading) is the most common caching pattern: the application checks Redis first, returns on a cache hit, and on a cache miss reads Postgres, stores the result in Redis with a TTL, and responds. Write-through updates both the cache and the database on every write so reads stay warm and fresher, at the cost of slower writes and caching data that may never be read. Cache invalidation deletes or updates the cached key whenever source data changes so stale reads stay bounded.
Follow the trace below through a product page lookup. First, a cold miss forces the app to query Postgres (~25 ms) and populate Redis with a 5-minute TTL. Subsequent reads hit Redis in about 1 ms and never touch Postgres. When an admin updates the product price, the app writes Postgres and deletes the cached key so the next reader fetches the updated price cleanly.
A classic failure mode is the thundering herd: when a wildly popular key expires, thousands of simultaneous requests all miss Redis and slam Postgres at once. Mitigate it with jittered TTLs (so keys do not expire together), a short lock so only one worker recomputes the value, or serving a slightly stale copy while refreshing in the background.
@ trace | Lifecycle of a cached product lookup | Step | App Action | Redis State | Postgres Hit?
1. Cold read | GET product:99 | Miss | Yes (~25 ms), then SET with TTL
2. Warm read | GET product:99 | Hit (returns JSON) | No (~1 ms)
3. Price update | UPDATE DB, DEL key | Key deleted | Yes (write committed)
4. Next read | GET product:99 | Miss, reloads fresh price | Yes (once), then warm again
### redis-rate-limiting | Fixed Window vs Sliding Window Rate Limiting
Imagine a museum letting in 100 visitors per hour on the top of each hour. If 100 people rush through at 1:59 PM and another 100 rush through at 2:00 PM, the lobby suddenly holds 200 people in two minutes even though each individual hour looked legal. Counting inside a moving sixty-minute window closes that loophole.
Rate limiting caps how many requests a client can make in a time interval to protect APIs from abuse and sudden traffic spikes. Fixed window rate limiting increments a single counter per time bucket (such as rate:user1:14:00) and rejects requests past the limit with HTTP 429. Sliding window rate limiting tracks request timestamps or blends adjacent buckets so the limit applies smoothly across any rolling interval instead of resetting abruptly on clock boundaries.
Compare the two approaches in the table below. Fixed window uses just one integer key per user per window, making it cheap in memory and fast with INCR plus EXPIRE, but vulnerable to a 2x burst right around the reset second. Sliding window log stores exact timestamps in a Sorted Set (pruning old ones with ZREMRANGEBYSCORE) for precision at higher memory cost, while sliding window counter weights the previous and current fixed buckets to get smooth accuracy with tiny memory overhead.
Always make your check-and-increment atomic inside a Lua script or pipeline transaction. Otherwise, two concurrent requests from the same client can both read count 99, both pass the check, and slip past a limit of 100.
@ table | Comparing Redis rate-limiting algorithms | Algorithm | Memory per Client | Boundary Burst Risk | Best Fit
Fixed Window | Very low (1 counter) | High (up to 2x at reset edge) | Simple coarse quotas
Sliding Window Log | High (1 entry per request) | None (exact rolling window) | Strict low-volume APIs
Sliding Window Counter | Very low (2 counters) | Minimal (weighted overlap) | Production high-scale APIs

# Persistence & Concurrency
## Durability & Pub/Sub
? Which statement accurately contrasts Redis RDB snapshots with AOF logs? | RDB saves periodic point-in-time snapshots; AOF appends every write command for lower data loss | RDB stores every command sequentially; AOF only runs once per day | AOF stores data in browser localStorage; RDB uses Postgres | Many production setups enable both for fast restarts and strong durability.
? What happens when Redis reaches maxmemory while configured with the noeviction policy? | New write commands fail with an out-of-memory error while reads continue | Redis automatically deletes the oldest key without a TTL | Redis silently drops the oldest half of the database | Choose allkeys-lru or allkeys-lfu for caches; noeviction suits strict primary stores.
? What is the key limitation of classic Redis Pub/Sub compared to Redis Streams? | Pub/Sub is fire-and-forget; offline subscribers miss published messages permanently | Pub/Sub cannot send JSON strings over TCP | Streams do not allow multiple consumers to read messages | Streams persist messages in an append-only log with consumer groups and acknowledgments.
### rdb-aof-persistence | RDB Snapshots, AOF Logs & Eviction Policies
Think of backing up a novel you are writing. You can save a full copy of the manuscript once an hour (quick to open, but you lose up to an hour of typing if power cuts out), or you can keep a live scratchpad recording every sentence you add (almost zero lost work, but the log grows longer). And if your desk drawer fills up completely, you need a rule for which old pages to toss first.
Redis keeps data in RAM but offers two optional persistence mechanisms to survive restarts. RDB (Redis Database) forks a background child process to write compact point-in-time binary snapshots at set intervals. AOF (Append-Only File) logs every write command as it arrives and replays it on restart, trading slightly larger disk writes for much smaller data loss windows (often one second with everysec fsync). When RAM fills up to maxmemory, an eviction policy decides whether to drop keys (LRU least recently used, LFU least frequently used, volatile-ttl soonest to expire) or reject writes (noeviction).
Study the table below to see how persistence and eviction choices fit different roles. A pure cache usually disables strict AOF and sets allkeys-lru or allkeys-lfu so hot items stay warm and old items make room gracefully. A job queue or rate-limit store often combines RDB plus AOF everysec so restarts recover state fast without losing recent writes, and sets noeviction so Redis never silently drops important jobs.
Never leave Redis running with no maxmemory cap on a shared host expecting it to behave politely. Once memory fills, the Linux OOM killer can terminate the entire Redis process abruptly, causing a cold restart and an immediate storm against your primary database.
@ table | Persistence modes and memory eviction policies | Setting | How It Works | Trade-off
RDB Snapshot | Periodic binary dump via fork | Fast restarts; may lose minutes since last dump
AOF (everysec) | Appends write commands, fsyncs 1/sec | At most ~1s data loss; larger file, rewritten periodically
LRU / LFU Eviction | Drops least recently or frequently used | Keeps cache healthy when hitting maxmemory
noeviction | Rejects new writes with OOM error | Protects critical data from silent removal
### pubsub-streams-locks | Pub/Sub, Streams & Distributed Locks
Picture the difference between a live radio broadcast and a group inbox. On the radio (Pub/Sub), anyone tuned in at that exact second hears the song, but if your car is parked in a tunnel, that song is gone forever. A group inbox (Streams) keeps every message in order until each team member reads and checks it off. Meanwhile, a talking stick (distributed lock) ensures only one worker runs a sensitive chore at a time.
Redis Pub/Sub broadcasts messages to all currently connected subscribers on a channel with no storage or retry, fire-and-forget. Redis Streams provide a durable append-only log with unique message IDs, replay capability, and consumer groups that distribute work and track acknowledgments (XACK). A Redis distributed lock coordinates multiple app instances by atomically acquiring a key with SET lock:job token NX PX 10000 (set only if missing, with a safety expiry) and releasing it only if the stored token still matches via a Lua script.
Trace the lock lifecycle in the table below. Worker A acquires the lock with a random unique token and a 10-second lease so a crashed worker never deadlocks the system forever. When Worker B attempts the exact same command, NX forces Redis to return nil so B backs off instead of running duplicate billing work. When Worker A finishes, a tiny Lua script checks that its token still owns the lock before deleting it.
Never release a distributed lock with a plain unconditional DEL command. If Worker A pauses longer than its TTL, its lock expires, Worker B acquires it, and a late DEL from Worker A would mistakenly unlock Worker B right in the middle of its critical section.
@ trace | Safe distributed lock lifecycle across two workers | Step | Worker | Redis Command | Result
1. Acquire | Worker A | SET lock:bill tokA NX PX 10000 | OK (Worker A holds lock)
2. Contend | Worker B | SET lock:bill tokB NX PX 10000 | nil (backs off or retries)
3. Safe unlock | Worker A | Lua: if GET==tokA then DEL | 1 (deleted safely)
4. Crash safety | Worker A dies | TTL reaches 0 after 10s | Key auto-expires, B can proceed
`)
