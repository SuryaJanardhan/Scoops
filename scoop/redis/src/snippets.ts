import type { CodeSnippet } from '@scoops/core/code-examples'

export const redisSnippets: Record<string, readonly CodeSnippet[]> = {
  'redis-basics-strings': [
    {
      label: 'redis-cli · ₹42 price with a 60-second TTL',
      code: `# t = 0 s: save product 99 price (₹42) for 60 seconds
SET product:99 42 EX 60
# => OK

# t = 20 s: cache hit before expiry
GET product:99
# => "42"
TTL product:99
# => (integer) 40

# t = 61 s: expired key behaves as absent
GET product:99
# => (nil)
TTL product:99
# => (integer) -2   (key does not exist)

# Atomic counter & conditional write
INCR page:views:home
# => (integer) 1
SET lock:job:42 "worker-1" NX EX 10
# => OK`,
    },
  ],
  'redis-hashes-lists-sets': [
    {
      label: 'redis-cli · Hashes, Lists, Sets & Sorted Sets',
      code: `# Hash (update one field without rewriting the whole product)
HSET product:99:info name "Rice 1kg" price 42
# => (integer) 2
HSET product:99:info price 48
# => (integer) 0   (updated existing field)
HGETALL product:99:info
# => 1) "name" 2) "Rice 1kg" 3) "price" 4) "48"

# List (FIFO packing queue)
LPUSH jobs:pack "order:101" "order:102"
# => (integer) 2
RPOP jobs:pack
# => "order:101"

# Set (unique shoppers)
SADD shoppers:today "asha" "ravi"
# => (integer) 2
SADD shoppers:today "asha"
# => (integer) 0   (duplicate ignored)
SISMEMBER shoppers:today "asha"
# => (integer) 1

# Sorted Set (leaderboard where identity stays fixed as scores change)
ZADD board 12 "ada" 9 "ben"
# => (integer) 2
ZINCRBY board 5 "ben"
# => "14"
ZREVRANGE board 0 1 WITHSCORES
# => 1) "ben" 2) "14" 3) "ada" 4) "12"`,
    },
  ],
  'cache-aside-invalidation': [
    {
      label: 'cache-aside.js (product:99, ₹42, 60s TTL)',
      code: `async function getPrice(productId = 99) {
  const key = \`product:\${productId}\`
  const cached = await redis.get(key)
  if (cached !== null) return Number(cached) // t=20s hit => 42 (~1 ms)

  // t=61s miss => read DB and refill for 60 s
  const row = await db.query('SELECT price FROM products WHERE id = $1', [productId])
  await redis.set(key, String(row.price), 'EX', 60)
  return row.price // => 42 (or 48 after update)
}

async function updatePrice(productId, newPrice) {
  // t=30s price update: write DB first, then invalidate stale cache key
  await db.query('UPDATE products SET price = $1 WHERE id = $2', [newPrice, productId])
  await redis.del(\`product:\${productId}\`) // => 1 (deleted old 42)
}

// Note: DEL alone cannot stop a slow read that started before updatePrice
// from writing 42 back. Bound it with a short TTL or compare a version.`,
    },
  ],
  'redis-rate-limiting': [
    {
      label: 'rate-limit.lua · Atomic sliding window (5 req / 60s)',
      code: `-- Run via EVAL so prune, check, and add execute atomically in one step.
-- Pipelining alone still allows other clients to interleave between calls.
-- KEYS[1] = rl:user:1, ARGV = [nowMs, windowMs, limit, member]
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])

redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)
if count >= limit then
  return 0 -- rejected: return HTTP 429 (nothing added to the set)
end

redis.call('ZADD', key, now, ARGV[4])
redis.call('PEXPIRE', key, window)
return 1 -- allowed

# Example calls (limit = 5, window = 60000 ms):
# 5th request at 00:59  => (integer) 1  (allow)
# 6th request at 01:01  => (integer) 0  (429, earlier 5 still in window)
# Next request at 01:59 => (integer) 1  (allow, 00:59 burst aged out)`,
    },
  ],
  'rdb-aof-persistence': [
    {
      label: 'redis.conf · Persistence vs eviction settings',
      code: `# Persistence (restart recovery)
save 900 1          # RDB snapshot if >=1 key changed in 15 min
save 60 10000       # RDB snapshot if >=10k keys changed in 60 s
appendonly yes      # AOF log of every write command
appendfsync everysec # ~1 s max data loss on crash

# Eviction (when RAM hits maxmemory while running)
maxmemory 512mb
maxmemory-policy allkeys-lru
# Switch to "noeviction" for strict stores:
#   SET product:99 42 EX 60   (when full under noeviction)
#   => (error) OOM command not allowed when used memory > 'maxmemory'`,
    },
  ],
  'pubsub-streams-locks': [
    {
      label: 'redis-cli · Pub/Sub, Streams & safe Lua lock release',
      code: `# Fire-and-forget Pub/Sub (offline workers miss this permanently)
PUBLISH price-updates "product:99 price 48"
# => (integer) 1   (only 1 online subscriber received it)

# Durable Streams (consumer group resumes missed entries)
XADD price-stream * product 99 price 48
# => "1700000000001-0"
XGROUP CREATE price-stream workers 0 MKSTREAM
# => OK
XREADGROUP GROUP workers worker-b COUNT 1 STREAMS price-stream >
# => 1) "price-stream" -> id "1700000000001-0", product "99", price "48"
XACK price-stream workers 1700000000001-0
# => (integer) 1

# Distributed lock with unique token + 10 s lease
SET lock:price:99 "tokA" NX PX 10000
# => OK
SET lock:price:99 "tokB" NX PX 10000
# => (nil)   (already held)

# Safe release via Lua: delete only if stored token matches owner
EVAL "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end" 1 lock:price:99 "tokA"
# => (integer) 1   (released by owner; returns 0 if lease expired and tokB owns it)`,
    },
  ],
}
