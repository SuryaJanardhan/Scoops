import { useState } from 'react'

type CacheMode = 'hit' | 'miss' | 'invalidate' | 'expired'

export function CacheAsideVisual() {
  const [mode, setMode] = useState<CacheMode>('hit')
  const state = {
    hit: {
      app: '1. GET product:99 → immediate JSON reply',
      redis: 'HIT · Key found in RAM',
      db: 'IDLE · Never touched',
      latency: '~1 ms',
      dbLoad: '0 queries',
      redisZone: 'found',
      dbZone: 'discard',
      note: 'Warm cache hits stay entirely in RAM and shield Postgres from repeated read traffic.',
    },
    miss: {
      app: '1. GET miss → 2. SELECT DB → 3. SET EX 300',
      redis: 'MISS · Backfilled with 5m TTL',
      db: 'READ · Returned product row',
      latency: '~25 ms',
      dbLoad: '1 query (first call only)',
      redisZone: 'mid',
      dbZone: 'active',
      note: 'Only the first cold request pays the database round-trip. Next callers hit Redis in ~1 ms.',
    },
    invalidate: {
      app: '1. UPDATE DB → 2. DEL product:99',
      redis: 'DELETED · Old value evicted',
      db: 'WRITE · Fresh price committed',
      latency: '~18 ms',
      dbLoad: '1 write',
      redisZone: 'mid',
      dbZone: 'active',
      note: 'Deleting the key on write prevents stale reads without needing to push unused data into RAM.',
    },
    expired: {
      app: '1. Concurrent GETs miss together!',
      redis: 'EXPIRED · TTL reached 0s',
      db: 'SPIKE · Thundering herd risk',
      latency: '~25–120 ms',
      dbLoad: 'Many simultaneous reads',
      redisZone: 'discard',
      dbZone: 'mid',
      note: 'Add jittered TTLs or a short mutex lock so only one worker recomputes an expired hot key.',
    },
  }[mode]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Cache-Aside Request Flow (App ↔ Redis ↔ Postgres)</strong>
      <div className="viz-tabs" role="group" aria-label="Cache scenario">
        <button type="button" className="viz-tab" aria-pressed={mode === 'hit'} onClick={() => setMode('hit')}>Cache Hit</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'miss'} onClick={() => setMode('miss')}>Cache Miss</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'invalidate'} onClick={() => setMode('invalidate')}>Stale Write / Invalidate</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'expired'} onClick={() => setMode('expired')}>TTL Expired</button>
      </div>
    </div>
    <div className="arr-bar">
      <div className="arr-cell" data-zone="active" style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>APP SERVER</small>
        <strong style={{ fontSize: 12.5 }}>{state.app}</strong>
      </div>
      <div className="arr-cell" data-zone={state.redisZone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>REDIS (RAM)</small>
        <strong style={{ fontSize: 12.5 }}>{state.redis}</strong>
      </div>
      <div className="arr-cell" data-zone={state.dbZone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>POSTGRES (DISK)</small>
        <strong style={{ fontSize: 12.5 }}>{state.db}</strong>
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>End-to-End Latency</dt><dd>{state.latency}</dd></div>
      <div><dt>Postgres Load</dt><dd>{state.dbLoad}</dd></div>
      <div><dt>Scenario</dt><dd>{mode === 'hit' ? 'Cache Hit (~1 ms)' : mode === 'miss' ? 'Cache Miss (~25 ms)' : mode === 'invalidate' ? 'Write + Delete Key' : 'TTL Expired'}</dd></div>
    </dl>
    <p className="viz-note">{state.note}</p>
  </figure>
}

type EvictionPolicy = 'lru' | 'lfu' | 'ttl' | 'noeviction'

const KEYS = [
  { name: 'sess:u1', age: '45m ago', hits: '2 hits', ttl: '20m left', meta: 'idle' },
  { name: 'prod:9', age: '2m ago', hits: '950 hits', ttl: '55m left', meta: 'hot' },
  { name: 'otp:77', age: '4m ago', hits: '1 hit', ttl: '12s left', meta: 'expiring' },
  { name: 'cfg:app', age: '10m ago', hits: '80 hits', ttl: 'no TTL', meta: 'persistent' },
]

export function EvictionPolicyVisual() {
  const [policy, setPolicy] = useState<EvictionPolicy>('lru')
  const evicted: Record<EvictionPolicy, string> = {
    lru: 'sess:u1',
    lfu: 'otp:77',
    ttl: 'otp:77',
    noeviction: '',
  }
  const summary: Record<EvictionPolicy, { action: string; impact: string; note: string }> = {
    lru: {
      action: 'Evict sess:u1 (least recently used)',
      impact: 'New write succeeds',
      note: 'allkeys-lru removes whichever key has gone the longest without being read or written.',
    },
    lfu: {
      action: 'Evict otp:77 (lowest access count)',
      impact: 'New write succeeds',
      note: 'allkeys-lfu protects frequently hit items even if a one-off scan reads cold keys briefly.',
    },
    ttl: {
      action: 'Evict otp:77 (shortest remaining TTL)',
      impact: 'New write succeeds',
      note: 'volatile-ttl only considers keys with a TTL and removes the one closest to expiring anyway.',
    },
    noeviction: {
      action: 'None evicted (OOM error returned)',
      impact: 'New write rejected!',
      note: 'noeviction keeps every existing key safe and returns an error to writers when RAM hits maxmemory.',
    },
  }
  const target = evicted[policy]
  const info = summary[policy]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Memory Full (maxmemory) Eviction Simulator</strong>
      <div className="viz-tabs" role="group" aria-label="Eviction policy">
        <button type="button" className="viz-tab" aria-pressed={policy === 'lru'} onClick={() => setPolicy('lru')}>LRU</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'lfu'} onClick={() => setPolicy('lfu')}>LFU</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'ttl'} onClick={() => setPolicy('ttl')}>TTL</button>
        <button type="button" className="viz-tab" aria-pressed={policy === 'noeviction'} onClick={() => setPolicy('noeviction')}>noeviction</button>
      </div>
    </div>
    <div className="arr-bar">
      {KEYS.map((k) => {
        const isVictim = k.name === target
        const zone = isVictim ? 'mid' : policy === 'noeviction' ? 'discard' : 'found'
        return <div key={k.name} className="arr-cell" data-zone={zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
          <small>{isVictim ? 'EVICTED' : policy === 'noeviction' ? 'KEPT (FULL)' : 'KEPT'}</small>
          <strong style={{ fontSize: 13 }}>{k.name}</strong>
          <small>{k.age} · {k.hits} · {k.ttl}</small>
        </div>
      })}
    </div>
    <dl className="viz-hud">
      <div><dt>Policy</dt><dd>{policy}</dd></div>
      <div><dt>Selected Key</dt><dd>{info.action}</dd></div>
      <div><dt>Incoming Write</dt><dd>{info.impact}</dd></div>
    </dl>
    <p className="viz-note">{info.note}</p>
  </figure>
}
