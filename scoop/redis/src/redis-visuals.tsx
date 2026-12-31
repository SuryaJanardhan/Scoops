import { IllustrationStage, FlowPath, IllustNode, TelemetryStrip } from '@scoops/core/illustrations'
import { useState } from 'react'

type UpdateMode = 'none' | 'db-only' | 'invalidate'

export function ExpiryLab() {
  const [seconds, setSeconds] = useState(20)
  const [updateMode, setUpdateMode] = useState<UpdateMode>('none')

  const updated = updateMode !== 'none' && seconds >= 30
  const invalidated = updateMode === 'invalidate' && seconds >= 30
  const ttl = invalidated ? 0 : Math.max(0, 60 - seconds)
  const redisHasKey = ttl > 0
  const dbPrice = updated ? '₹48' : '₹42'
  const shownPrice = redisHasKey ? '₹42' : dbPrice
  const isStale = redisHasKey && updated

  return <figure className="viz-card">
    <div className="viz-head">
      <strong><code>SET product:99 42 EX 60</code> · Expiry &amp; Stale Price Check</strong>
      <div className="viz-tabs" role="group" aria-label="Jump to time">
        <button type="button" className="viz-tab" aria-pressed={seconds === 20 && updateMode === 'none'} onClick={() => { setSeconds(20); setUpdateMode('none') }}>20 s (Hit)</button>
        <button type="button" className="viz-tab" aria-pressed={seconds === 35 && updateMode === 'db-only'} onClick={() => { setSeconds(35); setUpdateMode('db-only') }}>35 s (Stale)</button>
        <button type="button" className="viz-tab" aria-pressed={seconds === 35 && updateMode === 'invalidate'} onClick={() => { setSeconds(35); setUpdateMode('invalidate') }}>35 s (DEL)</button>
        <button type="button" className="viz-tab" aria-pressed={seconds === 61 && updateMode === 'none'} onClick={() => { setSeconds(61); setUpdateMode('none') }}>61 s (Expired)</button>
      </div>
    </div>
    <p className="viz-note">Product 99 is cached at <strong>₹42</strong> at second 0 with a 60-second TTL. Move the clock or change what happens if the database price rises to <strong>₹48</strong> at second 30.</p>
    <label className="lab-range">Clock · {seconds} s since write
      <input type="range" min="0" max="75" value={seconds} onChange={event => setSeconds(Number(event.target.value))} />
    </label>
    <div className="viz-tabs" role="group" aria-label="Price update at 30 seconds">
      <button type="button" className="viz-tab" aria-pressed={updateMode === 'none'} onClick={() => setUpdateMode('none')}>No DB update</button>
      <button type="button" className="viz-tab" aria-pressed={updateMode === 'db-only'} onClick={() => setUpdateMode('db-only')}>Update DB to ₹48 (no DEL)</button>
      <button type="button" className="viz-tab" aria-pressed={updateMode === 'invalidate'} onClick={() => setUpdateMode('invalidate')}>Update DB to ₹48 + DEL</button>
    </div>
    <IllustrationStage
      label={isStale ? 'Stale cache hit before expiry' : redisHasKey ? 'Warm hit from RAM' : 'Cache miss · read Postgres'}
      legend={[
        { tone: 'accent', label: 'App request' },
        { tone: isStale ? 'ochre' : 'sage', label: isStale ? 'Stale ₹42 in RAM' : 'Fresh cache hit' },
        { tone: 'ochre', label: 'Postgres fallback read' },
      ]}
    >
      <svg viewBox="0 0 410 176" className="illust-svg" role="img" aria-label={`At ${seconds} seconds, GET product:99 returns ${redisHasKey ? '42' : 'nil'} and the app shows ${shownPrice}.`}>
        <FlowPath id="exp-get" d="M95 72 L166 72" label="GET product:99" labelX={130} labelY={50} tone="accent" />
        <FlowPath
          id="exp-db"
          d="M68 106 C68 164 342 164 342 106"
          active={!redisHasKey}
          dashed={redisHasKey}
          tone="ochre"
          label={redisHasKey ? 'DB skipped' : `SELECT → ${dbPrice}`}
          labelX={205}
          labelY={148}
        />
        <IllustNode x={60} y={72} icon="app" title="App" sub={shownPrice} tone="accent" iconSize={38} />
        <IllustNode
          x={205}
          y={72}
          icon="ram"
          title="Redis"
          sub={redisHasKey ? `42 · TTL ${ttl}s` : 'nil (absent)'}
          badge={isStale ? 'STALE' : redisHasKey ? 'HIT' : 'MISS'}
          tone={isStale ? 'ochre' : redisHasKey ? 'sage' : 'muted'}
          active={redisHasKey}
          iconSize={38}
        />
        <IllustNode
          x={350}
          y={72}
          icon="database"
          title="Postgres"
          sub={`price: ${dbPrice}`}
          tone="ochre"
          active={!redisHasKey}
          iconSize={38}
        />
      </svg>
    </IllustrationStage>
    <div className="scene-meter"><span>Time remaining (TTL)</span><strong>{ttl} s</strong><div><i style={{ width: `${(ttl / 60) * 100}%` }} /></div></div>
    <TelemetryStrip metrics={[
      { label: 'GET product:99', value: redisHasKey ? '"42"' : 'nil', tone: isStale ? 'ochre' : redisHasKey ? 'sage' : 'muted' },
      { label: 'TTL Reply', value: invalidated || seconds >= 60 ? '-2 (gone)' : `${ttl} s`, tone: redisHasKey ? 'sage' : 'muted' },
      { label: 'App Reads', value: redisHasKey ? 'Redis (RAM)' : 'Postgres', tone: redisHasKey ? 'sage' : 'ochre' },
      { label: 'Price Shown', value: isStale ? `${shownPrice} (stale!)` : shownPrice, tone: isStale ? 'accent' : 'sage' },
    ]} />
  </figure>
}

type StructureKind = 'hash' | 'list' | 'set' | 'zset'

const STRUCTURE_DATA: Record<StructureKind, {
  key: string
  command: string
  reply: string
  note: string
  cells: { label: string; value: string; zone: 'active' | 'found' | 'mid' }[]
}> = {
  hash: {
    key: 'product:99:info',
    command: 'HSET product:99:info price 48',
    reply: '(integer) 0 · updated',
    note: 'HSET edits only the price field; name stays untouched without serializing a full JSON blob.',
    cells: [
      { label: 'field: name', value: '"Rice 1kg"', zone: 'found' },
      { label: 'field: price (updated)', value: '"48"', zone: 'mid' },
    ],
  },
  list: {
    key: 'jobs:pack',
    command: 'RPOP jobs:pack',
    reply: '"order:101"',
    note: 'LPUSH adds at the left end and RPOP pulls the oldest job from the right end for a FIFO queue.',
    cells: [
      { label: 'head (LPUSH in)', value: '"order:102"', zone: 'active' },
      { label: 'tail (RPOP out)', value: '"order:101"', zone: 'mid' },
    ],
  },
  set: {
    key: 'shoppers:today',
    command: 'SADD shoppers:today "asha"',
    reply: '(integer) 0 · duplicate ignored',
    note: 'Sets enforce uniqueness automatically; SISMEMBER shoppers:today "asha" returns (integer) 1.',
    cells: [
      { label: 'unique member', value: '"asha"', zone: 'found' },
      { label: 'unique member', value: '"ravi"', zone: 'found' },
      { label: 'duplicate rejected', value: '"asha"', zone: 'mid' },
    ],
  },
  zset: {
    key: 'board',
    command: 'ZINCRBY board 5 "ben"',
    reply: '"14" · Ben passes Ada',
    note: 'Ben keeps the same member identity while his score climbs from 9 to 14, ahead of Ada at 12.',
    cells: [
      { label: 'rank #1 (ZREVRANGE)', value: 'ben: 14', zone: 'mid' },
      { label: 'rank #2 (ZREVRANGE)', value: 'ada: 12', zone: 'found' },
    ],
  },
}

export function DataStructuresVisual() {
  const [kind, setKind] = useState<StructureKind>('zset')
  const info = STRUCTURE_DATA[kind]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Native Redis Data Structures · Key &amp; CLI Reply</strong>
      <div className="viz-tabs" role="group" aria-label="Redis data structure">
        <button type="button" className="viz-tab" aria-pressed={kind === 'hash'} onClick={() => setKind('hash')}>Hash</button>
        <button type="button" className="viz-tab" aria-pressed={kind === 'list'} onClick={() => setKind('list')}>List</button>
        <button type="button" className="viz-tab" aria-pressed={kind === 'set'} onClick={() => setKind('set')}>Set</button>
        <button type="button" className="viz-tab" aria-pressed={kind === 'zset'} onClick={() => setKind('zset')}>Sorted Set</button>
      </div>
    </div>
    <p className="viz-note">Pick a structure to inspect the stored key, the exact command run against it, and the reply Redis sends back.</p>
    <IllustrationStage label={`Key: ${info.key}`} animated={false}>
      <div className="arr-bar" style={{ paddingBlock: 6 }}>
        {info.cells.map((cell) => (
          <div key={`${kind}-${cell.label}-${cell.value}`} className="arr-cell" data-zone={cell.zone} style={{ minWidth: 120, padding: '10px 12px' }}>
            <small>{cell.label}</small>
            <strong style={{ fontSize: 14 }}>{cell.value}</strong>
          </div>
        ))}
      </div>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Key', value: info.key, tone: 'slate' },
      { label: 'Command', value: info.command, tone: 'accent' },
      { label: 'CLI Reply', value: info.reply, tone: 'sage' },
    ]} />
    <p className="viz-note">{info.note}</p>
  </figure>
}

type CacheMode = 'hit' | 'miss' | 'invalidate' | 'herd' | 'stale'

export function CacheAsideVisual() {
  const [mode, setMode] = useState<CacheMode>('hit')
  const state = {
    hit: {
      stage: 't = 20 s · Warm cache hit',
      redisSub: '42 · TTL 40s',
      redisBadge: 'HIT',
      dbSub: '₹42 (idle)',
      dbActive: false,
      redisTone: 'sage' as const,
      appSub: 'returns ₹42',
      latency: '~1 ms',
      dbLoad: '0 queries',
      outcome: '₹42 (fresh)',
      pathLabel: '1 · GET → 42',
      dbLabel: 'DB skipped',
      showRefill: false,
      refillLabel: '',
      note: 'At second 20, product:99 is still inside its 60-second TTL. Redis answers from RAM and Postgres does no work.',
    },
    miss: {
      stage: 't = 61 s · Normal expiry & refill',
      redisSub: 'nil → SET 42 EX 60',
      redisBadge: 'MISS',
      dbSub: '₹42 (read once)',
      dbActive: true,
      redisTone: 'ochre' as const,
      appSub: 'returns ₹42',
      latency: '~25 ms',
      dbLoad: '1 query',
      outcome: '₹42 (refilled)',
      pathLabel: '1 · GET → nil',
      dbLabel: '2 · SELECT → 42',
      showRefill: true,
      refillLabel: '3 · SET 42 EX 60',
      note: 'At second 61 the key expired. Only the first caller pays the Postgres read and refills Redis for 60 seconds.',
    },
    invalidate: {
      stage: 't = 30 s · Update to ₹48 + DEL',
      redisSub: 'key deleted',
      redisBadge: 'DEL',
      dbSub: '₹48 committed',
      dbActive: true,
      redisTone: 'accent' as const,
      appSub: 'clears ₹42',
      latency: '~18 ms',
      dbLoad: '1 write',
      outcome: 'Next read: ₹48',
      pathLabel: '2 · DEL product:99',
      dbLabel: '1 · UPDATE → 48',
      showRefill: false,
      refillLabel: '',
      note: 'Deleting product:99 right after committing ₹48 stops Redis from serving ₹42 for the remaining 30 seconds.',
    },
    herd: {
      stage: 't = 61 s · Simultaneous misses (herd)',
      redisSub: '10× nil together',
      redisBadge: 'HERD',
      dbSub: '10× SELECT spike',
      dbActive: true,
      redisTone: 'accent' as const,
      appSub: '10 callers miss',
      latency: '25–120 ms',
      dbLoad: '10 queries at once',
      outcome: 'DB spike risk',
      pathLabel: '10× GET → nil',
      dbLabel: '10× SELECT DB',
      showRefill: true,
      refillLabel: '10× SET EX 60',
      note: 'Mitigation assumptions: jittered TTLs help across many keys; a short mutex helps one hot key if callers can wait briefly.',
    },
    stale: {
      stage: 'Race · Slow read refills old ₹42',
      redisSub: 'overwritten: 42!',
      redisBadge: 'STALE',
      dbSub: '₹48 committed',
      dbActive: true,
      redisTone: 'ochre' as const,
      appSub: 'slow SET 42',
      latency: 'Stale for 60s',
      dbLoad: '1 read + 1 write',
      outcome: '₹42 (stale!)',
      pathLabel: 'DEL ran first',
      dbLabel: '1 · slow SELECT 42',
      showRefill: true,
      refillLabel: '3 · late SET 42!',
      note: 'Request A read ₹42 before the admin wrote ₹48 and called DEL, then wrote ₹42 back. Bound it with short TTLs or version checks.',
    },
  }[mode]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Cache-Aside Flow · <code>product:99</code> (₹42, EX 60)</strong>
      <div className="viz-tabs" role="group" aria-label="Cache scenario">
        <button type="button" className="viz-tab" aria-pressed={mode === 'hit'} onClick={() => setMode('hit')}>20 s Hit</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'miss'} onClick={() => setMode('miss')}>61 s Miss</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'invalidate'} onClick={() => setMode('invalidate')}>30 s Update + DEL</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'herd'} onClick={() => setMode('herd')}>Thundering Herd</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'stale'} onClick={() => setMode('stale')}>Stale Refill</button>
      </div>
    </div>
    <IllustrationStage
      label={state.stage}
      legend={[
        { tone: 'accent', label: 'App action' },
        { tone: 'sage', label: 'Cache hit / fresh' },
        { tone: 'ochre', label: 'Database / refill path' },
      ]}
    >
      <svg viewBox="0 0 410 212" className="illust-svg" role="img" aria-label={state.note}>
        <FlowPath id="cache-check" d="M92 77 L168 77" label={state.pathLabel} labelX={130} labelY={54} tone="accent" />
        <FlowPath
          id="cache-database"
          d="M66 112 C66 203 344 203 344 112"
          active={state.dbActive}
          dashed={!state.dbActive}
          tone="ochre"
          packetCount={mode === 'herd' ? 3 : 1}
          label={state.dbLabel}
          labelX={205}
          labelY={183}
        />
        {state.showRefill && (
          <FlowPath
            id="cache-return"
            d="M319 52 Q258 2 205 43"
            label={state.refillLabel}
            labelX={258}
            labelY={19}
            tone={mode === 'stale' ? 'accent' : 'ochre'}
            packetCount={mode === 'herd' ? 3 : 1}
          />
        )}
        <IllustNode x={60} y={77} icon="app" title="Application" sub={state.appSub} tone="accent" iconSize={38} />
        <IllustNode x={200} y={77} icon="ram" title="Redis" sub={state.redisSub} badge={state.redisBadge} tone={state.redisTone} iconSize={38} />
        <IllustNode x={350} y={77} icon="database" title="Postgres" sub={state.dbSub} active={state.dbActive} tone="ochre" iconSize={38} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Latency', value: state.latency, tone: mode === 'hit' ? 'sage' : mode === 'herd' ? 'accent' : 'ochre' },
      { label: 'Postgres Load', value: state.dbLoad, tone: mode === 'hit' ? 'sage' : mode === 'herd' ? 'accent' : 'ochre' },
      { label: 'Result', value: state.outcome, tone: mode === 'stale' || mode === 'herd' ? 'accent' : 'sage' },
    ]} />
    <p className="viz-note">{state.note}</p>
  </figure>
}

export function WindowLimitLab() {
  const [delay, setDelay] = useState(2)
  const allowed = delay >= 60
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Five Requests per Minute · Boundary Burst Check</strong>
    </div>
    <p className="viz-note">Five requests arrived at <strong>00:59</strong>. A second burst of five arrives after the delay you pick. Each box shows what happens to one request in the second burst.</p>
    <label className="lab-range">Delay after 00:59 · {delay} s
      <input type="range" min="1" max="65" value={delay} onChange={event => setDelay(Number(event.target.value))} />
    </label>
    {['Fixed minute (resets at 01:00)', 'Sliding 60 seconds (rolling window)'].map((label, i) => <div key={label}>
      <strong style={{ fontSize: 13 }}>{label}</strong>
      <div className="request-strip">{Array.from({ length: 5 }, (_, index) => <span key={index} data-pass={i === 0 || allowed}>{i === 0 || allowed ? 'Allow' : '429'}</span>)}</div>
    </div>)}
    <TelemetryStrip metrics={[
      { label: 'Fixed Window', value: allowed ? '5 allowed' : '10 in ' + delay + 's!', tone: allowed ? 'sage' : 'accent' },
      { label: 'Sliding 60 s', value: allowed ? '5 allowed' : '5 blocked (429)', tone: 'sage' },
    ]} />
    <p className="viz-note" role="status">The fixed counter reset at 01:00. {allowed ? 'The 00:59 burst has also aged out of the sliding window.' : 'All five 00:59 requests still sit inside the rolling 60-second window.'}</p>
  </figure>
}

type EvictionPolicy = 'lru' | 'lfu' | 'ttl' | 'noeviction'
type MemoryView = 'eviction' | 'persistence'

const KEYS = [
  { name: 'sess:u1', age: '45m ago', hits: '2 hits', ttl: '20m left' },
  { name: 'product:99', age: '2m ago', hits: '950 hits', ttl: '40s left' },
  { name: 'otp:77', age: '4m ago', hits: '1 hit', ttl: '12s left' },
  { name: 'cfg:app', age: '10m ago', hits: '80 hits', ttl: 'no TTL' },
]

export function EvictionPolicyVisual() {
  const [view, setView] = useState<MemoryView>('eviction')
  const [policy, setPolicy] = useState<EvictionPolicy>('lru')
  const evicted: Record<EvictionPolicy, string> = {
    lru: 'sess:u1',
    lfu: 'otp:77',
    ttl: 'otp:77',
    noeviction: '',
  }
  const summary: Record<EvictionPolicy, { action: string; impact: string; note: string }> = {
    lru: {
      action: 'sess:u1 (idle 45m)',
      impact: 'Write allowed',
      note: 'allkeys-lru evicts whichever key went the longest without being read or written, keeping hot product:99 (₹42) in RAM.',
    },
    lfu: {
      action: 'otp:77 (only 1 hit)',
      impact: 'Write allowed',
      note: 'allkeys-lfu protects frequently accessed keys like product:99 even if a rare scan touches cold keys briefly.',
    },
    ttl: {
      action: 'otp:77 (12s left)',
      impact: 'Write allowed',
      note: 'volatile-ttl only considers keys with a TTL (ignoring cfg:app) and drops the one expiring soonest.',
    },
    noeviction: {
      action: 'None evicted',
      impact: 'OOM error on write',
      note: 'noeviction preserves every existing key and refuses new writes once RAM hits maxmemory.',
    },
  }
  const target = evicted[policy]
  const info = summary[policy]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Eviction (RAM Full) vs Persistence (Restart)</strong>
      <div className="viz-tabs" role="group" aria-label="Memory vs restart view">
        <button type="button" className="viz-tab" aria-pressed={view === 'eviction'} onClick={() => setView('eviction')}>RAM Full (Eviction)</button>
        <button type="button" className="viz-tab" aria-pressed={view === 'persistence'} onClick={() => setView('persistence')}>Restart (Persistence)</button>
      </div>
    </div>
    {view === 'eviction' ? <>
      <div className="viz-tabs" role="group" aria-label="Eviction policy">
        <button type="button" className="viz-tab" aria-pressed={policy === 'lru'} onClick={() => setPolicy('lru')}>allkeys-lru</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'lfu'} onClick={() => setPolicy('lfu')}>allkeys-lfu</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'ttl'} onClick={() => setPolicy('ttl')}>volatile-ttl</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'noeviction'} onClick={() => setPolicy('noeviction')}>noeviction</button>
      </div>
      <div className="arr-bar">
        {KEYS.map((k) => {
          const isVictim = k.name === target
          const zone = isVictim ? 'mid' : policy === 'noeviction' ? 'active' : 'found'
          return <div key={k.name} className="arr-cell" data-zone={zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
            <small>{isVictim ? 'EVICTED' : policy === 'noeviction' ? 'KEPT (FULL)' : 'KEPT'}</small>
            <strong style={{ fontSize: 13 }}>{k.name}</strong>
            <small>{k.age} · {k.hits} · {k.ttl}</small>
          </div>
        })}
      </div>
      <TelemetryStrip metrics={[
        { label: 'Selected Key', value: info.action, tone: policy === 'noeviction' ? 'accent' : 'ochre' },
        { label: 'Incoming Write', value: info.impact, tone: policy === 'noeviction' ? 'accent' : 'sage' },
      ]} />
      <p className="viz-note">{info.note}</p>
    </> : <>
      <IllustrationStage
        label="Disk recovery after restart (separate from maxmemory)"
        animated={false}
        legend={[
          { tone: 'ochre', label: 'RDB: fast snapshot, minutes gap' },
          { tone: 'sage', label: 'AOF everysec: ~1 s gap' },
        ]}
      >
        <div className="arr-bar" style={{ paddingBlock: 6 }}>
          <div className="arr-cell" data-zone="active" style={{ textAlign: 'left', padding: '10px 12px', minWidth: 150 }}>
            <small>RDB SNAPSHOT</small>
            <strong style={{ fontSize: 13 }}>Periodic fork dump</strong>
            <small>Fast reload; may lose minutes since last save</small>
          </div>
          <div className="arr-cell" data-zone="found" style={{ textAlign: 'left', padding: '10px 12px', minWidth: 150 }}>
            <small>AOF (everysec)</small>
            <strong style={{ fontSize: 13 }}>Append-only write log</strong>
            <small>Replays writes; loses at most ~1 s on crash</small>
          </div>
        </div>
      </IllustrationStage>
      <p className="viz-note">Eviction decides what leaves RAM while Redis is running. RDB and AOF decide what returns after a restart.</p>
    </>}
  </figure>
}

type MsgMode = 'pubsub' | 'stream' | 'lock'

export function PubSubStreamsLocksVisual() {
  const [mode, setMode] = useState<MsgMode>('pubsub')
  const [stalled, setStalled] = useState(true)

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Messaging Replay &amp; Safe Lock Lease</strong>
      <div className="viz-tabs" role="group" aria-label="Coordination mode">
        <button type="button" className="viz-tab" aria-pressed={mode === 'pubsub'} onClick={() => setMode('pubsub')}>Pub/Sub (Live)</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'stream'} onClick={() => setMode('stream')}>Stream (Replay)</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'lock'} onClick={() => setMode('lock')}>Lock Timeline</button>
      </div>
    </div>

    {mode === 'pubsub' && <>
      <IllustrationStage
        label="PUBLISH while Worker B is offline for 10 s"
        legend={[
          { tone: 'sage', label: 'Online: receives ₹48' },
          { tone: 'muted', label: 'Offline: missed permanently' },
        ]}
      >
        <svg viewBox="0 0 410 176" className="illust-svg" role="img" aria-label="Pub/Sub delivers product 99 price 48 only to online Worker A. Offline Worker B misses it permanently.">
          <FlowPath id="ps-in" d="M88 88 L166 88" label="price: 48" labelX={127} labelY={68} tone="accent" />
          <FlowPath id="ps-a" d="M234 74 L314 48" label="delivered" labelX={272} labelY={42} tone="sage" />
          <FlowPath id="ps-b" d="M234 102 L314 128" label="missed!" labelX={272} labelY={134} tone="muted" dashed active={false} />
          <IllustNode x={58} y={88} icon="app" title="Publisher" sub="PUBLISH" tone="accent" iconSize={36} />
          <IllustNode x={200} y={88} icon="exchange" title="Channel" sub="no storage" tone="ochre" iconSize={36} />
          <IllustNode x={346} y={44} icon="worker" title="Worker A" sub="online" badge="GOT 48" tone="sage" iconSize={34} />
          <IllustNode x={346} y={132} icon="worker" title="Worker B" sub="offline 10s" badge="LOST" tone="muted" active={false} iconSize={34} />
        </svg>
      </IllustrationStage>
      <p className="viz-note">Classic Pub/Sub stores nothing. If Worker B restarts when the ₹48 update publishes, that message is gone.</p>
    </>}

    {mode === 'stream' && <>
      <IllustrationStage
        label="Stream stores entry 1-0 until XACK"
        legend={[
          { tone: 'ochre', label: 'Stored in append-only log' },
          { tone: 'sage', label: 'Resumes & sends XACK' },
        ]}
      >
        <svg viewBox="0 0 410 176" className="illust-svg" role="img" aria-label="Redis Stream keeps entry 1-0 so Worker B reads it after reconnecting and sends XACK.">
          <FlowPath id="st-in" d="M88 88 L166 88" label="XADD 48" labelX={127} labelY={68} tone="accent" />
          <FlowPath id="st-a" d="M234 74 L314 48" label="read + XACK" labelX={272} labelY={40} tone="sage" />
          <FlowPath id="st-b" d="M234 102 L314 128" label="replay 1-0" labelX={272} labelY={134} tone="sage" />
          <IllustNode x={58} y={88} icon="app" title="Producer" sub="XADD" tone="accent" iconSize={36} />
          <IllustNode x={200} y={88} icon="queue" title="Stream Log" sub="id 1-0 saved" tone="ochre" iconSize={36} />
          <IllustNode x={346} y={44} icon="worker" title="Worker A" sub="XACK sent" badge="DONE" tone="sage" iconSize={34} />
          <IllustNode x={346} y={132} icon="worker" title="Worker B" sub="reconnected" badge="REPLAY" tone="sage" iconSize={34} />
        </svg>
      </IllustrationStage>
      <p className="viz-note">Streams persist entries with IDs. When Worker B reconnects, it reads pending ID 1-0 and calls <code>XACK</code> after saving.</p>
    </>}

    {mode === 'lock' && <>
      <div className="viz-tabs" role="group" aria-label="Worker A timing">
        <button type="button" className="viz-tab" aria-pressed={!stalled} onClick={() => setStalled(false)}>Normal finish (t = 4 s)</button>
        <button type="button" className="viz-tab" aria-pressed={stalled} onClick={() => setStalled(true)}>A stalls past 10 s lease</button>
      </div>
      <IllustrationStage
        label={stalled ? 'Worker A wakes at t = 12 s after lease expired' : 'Worker A finishes at t = 4 s inside lease'}
        animated={false}
        legend={[
          { tone: 'sage', label: 'Active lock owner' },
          { tone: 'ochre', label: 'Lease expired (10 s)' },
          { tone: 'accent', label: 'Safe Lua check' },
        ]}
      >
        <svg viewBox="0 0 410 128" className="illust-svg" role="img" aria-label={stalled ? 'Worker A lease expires at 10 s, Worker B acquires tokB at 11 s, and A Lua unlock returns 0.' : 'Worker A holds tokA from 0 s to 4 s and unlocks cleanly with Lua returning 1.'}>
          <line x1="28" y1="30" x2="386" y2="30" stroke="var(--line)" strokeWidth="2" />
          {[0, 2, 4, 10, 11, 12].map((t) => {
            const x = 28 + (t / 12) * 358
            return <g key={t}>
              <line x1={x} y1="24" x2={x} y2="36" stroke="var(--muted)" strokeWidth="1.5" />
              <text x={x} y="18" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">{t}s</text>
            </g>
          })}
          <text x="28" y="54" fill="var(--strong)" fontSize="10" fontWeight="700">Worker A (tokA)</text>
          <rect x="28" y="60" width={stalled ? 298 : 119} height="16" rx="4" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.4" />
          <text x={stalled ? 177 : 87.5} y="71.5" textAnchor="middle" fill="var(--strong)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            {stalled ? 'holds lock (stalls past 10 s)' : 'tokA · DEL (1)'}
          </text>
          {stalled && <>
            <line x1="326" y1="36" x2="326" y2="118" stroke="var(--ochre)" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="386" y="71" textAnchor="end" fill="var(--accent-strong)" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">Lua→0</text>
          </>}
          <text x="28" y="96" fill="var(--strong)" fontSize="10" fontWeight="700">Worker B (tokB)</text>
          {stalled ? <>
            <rect x="87" y="102" width="38" height="16" rx="4" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.2" />
            <text x="106" y="113.5" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">nil</text>
            <rect x="356" y="102" width="30" height="16" rx="4" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.4" />
            <text x="371" y="113.5" textAnchor="middle" fill="var(--sage)" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">OK</text>
          </> : <>
            <rect x="87" y="102" width="38" height="16" rx="4" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.2" />
            <text x="106" y="113.5" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">nil</text>
          </>}
        </svg>
      </IllustrationStage>
      <TelemetryStrip metrics={[
        { label: 'Key', value: 'lock:price:99', tone: 'slate' },
        { label: 'Lease (PX)', value: '10,000 ms', tone: 'ochre' },
        { label: 'A Lua Unlock', value: stalled ? '0 (tokB safe!)' : '1 (released)', tone: stalled ? 'accent' : 'sage' },
      ]} />
      <p className="viz-note">A plain <code>DEL</code> from a stalled Worker A would unlock Worker B. The Lua check deletes only when <code>GET == tokA</code>.</p>
    </>}
  </figure>
}
