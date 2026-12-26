import type { CodeSnippet } from '@scoops/core/code-examples'

export const redisSnippets: Record<string, readonly CodeSnippet[]> = {
  'redis-basics-strings': [
    {
      label: 'redis-cli · Strings, TTL & atomic counters',
      code: `SET user:1:name "Ada" EX 300   # auto-expires in 300s
GET user:1:name
TTL user:1:name                # remaining seconds

INCR page:views:home           # atomic increment (thread-safe!)
SETNX lock:job:42 "worker-1"   # set only if absent`,
    },
  ],
  'redis-hashes-lists-sets': [
    {
      label: 'redis-cli · Hashes, Lists, Sets & Sorted Sets',
      code: `# Hash (object fields)
HSET user:1 name "Ada" role "admin"
HGETALL user:1

# List (queue)
LPUSH jobs "email:101"
RPOP jobs

# Set (unique tags)
SADD online "ada" "ben"
SISMEMBER online "ada"

# Sorted Set (leaderboard)
ZADD board 120 "ada" 95 "ben"
ZREVRANGE board 0 9 WITHSCORES`,
    },
  ],
  'cache-aside-invalidation': [
    {
      label: 'cache-aside.js (Node.js + ioredis)',
      code: `async function getUser(id) {
  const key = \`user:\${id}\`
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached) // Cache HIT (~1 ms)

  const row = await db.query('SELECT * FROM users WHERE id = $1', [id])
  await redis.set(key, JSON.stringify(row), 'EX', 300) // TTL 5 min
  return row
}

async function updateUser(id, data) {
  await db.query('UPDATE users SET ... WHERE id = $1', [id])
  await redis.del(\`user:\${id}\`) // Invalidate stale entry
}`,
    },
  ],
  'redis-rate-limiting': [
    {
      label: 'rate-limit.js (Sliding Window using Sorted Set)',
      code: `async function allowRequest(userId, limit = 10, windowMs = 60_000) {
  const key = \`rl:\${userId}\`
  const now = Date.now()
  const member = \`\${now}-\${Math.random()}\`

  const multi = redis.multi()
  multi.zremrangebyscore(key, 0, now - windowMs) // drop expired hits
  multi.zadd(key, now, member)                   // add this request
  multi.zcard(key)                               // count in window
  multi.pexpire(key, windowMs)                   // clean up idle keys
  const results = await multi.exec()
  return results[2][1] <= limit
}`,
    },
  ],
  'rdb-aof-persistence': [
    {
      label: 'redis.conf · Persistence & eviction settings',
      code: `# RDB point-in-time snapshot
save 900 1      # snapshot if >=1 key changed in 15 min
save 60 10000   # snapshot if >=10k keys changed in 60s

# AOF append-only write log
appendonly yes
appendfsync everysec

# Cap RAM & evict least recently used keys
maxmemory 512mb
maxmemory-policy allkeys-lru`,
    },
  ],
  'pubsub-streams-locks': [
    {
      label: 'redis-cli · Pub/Sub, Streams & safe lock',
      code: `# Fire-and-forget Pub/Sub
SUBSCRIBE notifications
PUBLISH notifications "order:101 paid"

# Durable Streams (consumer groups)
XADD orders * id 101 amount 120
XREAD COUNT 5 STREAMS orders 0

# Safe distributed lock with unique token + TTL
SET lock:checkout "uuid-123" NX PX 10000`,
    },
  ],
}
