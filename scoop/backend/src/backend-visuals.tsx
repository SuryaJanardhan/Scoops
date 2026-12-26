import { useState } from 'react'

type PipelineCase = 'ok' | 'auth' | 'rate' | 'error'

const PIPELINE_CASES: Record<PipelineCase, {
  label: string
  status: string
  stoppedAt: string
  stages: { name: string; detail: string; zone: 'active' | 'found' | 'mid' | 'discard' }[]
  note: string
}> = {
  ok: {
    label: 'Valid Auth',
    status: '200 OK',
    stoppedAt: 'Reached handler normally',
    stages: [
      { name: '1. Logger', detail: 'Attaches request ID & starts timer', zone: 'found' },
      { name: '2. Rate Limiter', detail: '14 / 100 req in window — allowed', zone: 'found' },
      { name: '3. Auth Middleware', detail: 'Token valid — sets req.user = maya', zone: 'found' },
      { name: '4. Route Handler', detail: 'Queries orders & sends 200 JSON', zone: 'active' },
      { name: '5. Error Handler', detail: 'Skipped (no exception thrown)', zone: 'discard' },
    ],
    note: 'Every middleware called next(), so the request flowed cleanly to the route handler and returned 200 OK.',
  },
  auth: {
    label: 'Bad Token (401)',
    status: '401 Unauthorized',
    stoppedAt: 'Short-circuited at Auth',
    stages: [
      { name: '1. Logger', detail: 'Attaches request ID & starts timer', zone: 'found' },
      { name: '2. Rate Limiter', detail: '15 / 100 req in window — allowed', zone: 'found' },
      { name: '3. Auth Middleware', detail: 'Signature expired — replies 401 without next()', zone: 'mid' },
      { name: '4. Route Handler', detail: 'Never executed', zone: 'discard' },
      { name: '5. Error Handler', detail: 'Skipped (handled cleanly by auth)', zone: 'discard' },
    ],
    note: 'Because Auth responded directly instead of calling next(), the route handler and database were never touched.',
  },
  rate: {
    label: 'Rate Limited (429)',
    status: '429 Too Many Requests',
    stoppedAt: 'Short-circuited at Rate Limiter',
    stages: [
      { name: '1. Logger', detail: 'Attaches request ID & starts timer', zone: 'found' },
      { name: '2. Rate Limiter', detail: '101 / 100 req — replies 429 + Retry-After', zone: 'mid' },
      { name: '3. Auth Middleware', detail: 'Never executed (saves token check cost)', zone: 'discard' },
      { name: '4. Route Handler', detail: 'Never executed', zone: 'discard' },
      { name: '5. Error Handler', detail: 'Skipped', zone: 'discard' },
    ],
    note: 'Placing the rate limiter before auth and handlers protects both CPU and database capacity during abusive bursts.',
  },
  error: {
    label: 'App Error (500)',
    status: '500 Internal Server Error',
    stoppedAt: 'Caught by Error Handler',
    stages: [
      { name: '1. Logger', detail: 'Attaches request ID & starts timer', zone: 'found' },
      { name: '2. Rate Limiter', detail: '18 / 100 req in window — allowed', zone: 'found' },
      { name: '3. Auth Middleware', detail: 'Token valid — sets req.user = maya', zone: 'found' },
      { name: '4. Route Handler', detail: 'Throws DB connection timeout error', zone: 'mid' },
      { name: '5. Error Handler', detail: 'Logs stack privately, returns safe 500 JSON', zone: 'active' },
    ],
    note: 'An uncaught exception jumps straight to the central error middleware so clients never receive raw stack traces.',
  },
}

export function MiddlewarePipelineVisual() {
  const [mode, setMode] = useState<PipelineCase>('ok')
  const current = PIPELINE_CASES[mode]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Middleware Pipeline Flow</strong>
      <div className="viz-tabs" role="group" aria-label="Request scenario">
        {(Object.keys(PIPELINE_CASES) as PipelineCase[]).map((key) => (
          <button key={key} type="button" className="viz-tab" aria-pressed={mode === key} onClick={() => setMode(key)}>
            {PIPELINE_CASES[key].label}
          </button>
        ))}
      </div>
    </div>
    <div className="arr-bar" style={{ display: 'grid', gap: 6 }}>
      {current.stages.map((stage) => (
        <div key={stage.name} className="arr-cell" data-zone={stage.zone} style={{ textAlign: 'left', padding: '9px 12px' }}>
          <small>{stage.name}</small>
          <strong style={{ fontSize: 12.5 }}>{stage.detail}</strong>
        </div>
      ))}
    </div>
    <dl className="viz-hud">
      <div><dt>HTTP Status</dt><dd>{current.status}</dd></div>
      <div><dt>Pipeline Exit</dt><dd>{current.stoppedAt}</dd></div>
    </dl>
    <p className="viz-note">{current.note}</p>
  </figure>
}

export function AuthComparisonVisual() {
  const [mode, setMode] = useState<'session' | 'jwt'>('session')
  const info = mode === 'session'
    ? {
        state: 'Stored in Redis / database (server side)',
        transport: 'HttpOnly + Secure + SameSite cookie',
        revocation: 'Instant (delete one row in session store)',
        scaling: 'Shared store needed across all API servers',
        note: 'Server-side sessions shine for web apps where instant logout and small cookies matter more than zero-lookup verification.',
      }
    : {
        state: 'Signed claims carried inside the token itself',
        transport: 'Authorization: Bearer header (or HttpOnly cookie)',
        revocation: 'Harder (needs short expiry, refresh flow, or denylist)',
        scaling: 'Stateless (any API node verifies signature locally)',
        note: 'Stateless JWTs avoid a central lookup per request, but their payload is readable by anyone—never store secrets inside.',
      }

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Server Session vs Stateless JWT</strong>
      <div className="viz-tabs" role="group" aria-label="Authentication strategy">
        <button type="button" className="viz-tab" aria-pressed={mode === 'session'} onClick={() => setMode('session')}>Server Session</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'jwt'} onClick={() => setMode('jwt')}>Stateless JWT</button>
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Where State Lives</dt><dd>{info.state}</dd></div>
      <div><dt>Transport</dt><dd>{info.transport}</dd></div>
      <div><dt>Revocation</dt><dd>{info.revocation}</dd></div>
      <div><dt>Horizontal Scaling</dt><dd>{info.scaling}</dd></div>
    </dl>
    <p className="viz-note">{info.note}</p>
  </figure>
}
