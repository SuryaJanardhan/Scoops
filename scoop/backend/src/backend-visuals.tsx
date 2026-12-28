import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  type Tone,
} from '@scoops/core/illustrations'

type PipelineCase = 'ok' | 'auth' | 'rate' | 'error'

const PIPELINE_CASES: Record<PipelineCase, {
  label: string
  status: string
  statusTone: Tone
  stoppedAt: string
  activeUpTo: number
  failAt: number | null
  note: string
}> = {
  ok: {
    label: 'Valid Auth',
    status: '200 OK',
    statusTone: 'sage',
    stoppedAt: 'Reached handler normally',
    activeUpTo: 3,
    failAt: null,
    note: 'Every middleware called next(), so the request flowed cleanly to the route handler and returned 200 OK.',
  },
  auth: {
    label: 'Bad Token (401)',
    status: '401 Unauthorized',
    statusTone: 'ochre',
    stoppedAt: 'Short-circuited at Auth',
    activeUpTo: 2,
    failAt: 2,
    note: 'Because Auth responded directly instead of calling next(), the route handler and database were never touched.',
  },
  rate: {
    label: 'Rate Limited (429)',
    status: '429 Too Many',
    statusTone: 'accent',
    stoppedAt: 'Blocked at Rate Limiter',
    activeUpTo: 1,
    failAt: 1,
    note: 'Placing the rate limiter before auth and handlers protects CPU and database capacity during abusive bursts.',
  },
  error: {
    label: 'App Error (500)',
    status: '500 Server Error',
    statusTone: 'accent',
    stoppedAt: 'Caught by Error Handler',
    activeUpTo: 4,
    failAt: 3,
    note: 'An uncaught exception jumps straight to the central error middleware so clients never receive raw stack traces.',
  },
}

export function MiddlewarePipelineVisual() {
  const [mode, setMode] = useState<PipelineCase>('ok')
  const current = PIPELINE_CASES[mode]

  const stages = [
    { x: 64, icon: 'user' as const, title: 'Logger', sub: 'Req ID + timer' },
    { x: 184, icon: 'shield' as const, title: 'Rate Limit', sub: mode === 'rate' ? '101 / 100!' : '14 / 100' },
    { x: 304, icon: 'lock' as const, title: 'Auth Check', sub: mode === 'auth' ? 'Expired JWT' : 'Valid user' },
    { x: 424, icon: 'server' as const, title: 'Handler', sub: mode === 'error' ? 'DB timeout!' : 'GET /orders' },
    { x: 536, icon: 'vault' as const, title: 'Error handler', sub: mode === 'error' ? 'Safe 500 JSON' : 'Standby' },
  ]

  function toneFor(i: number): { tone: Tone; active: boolean; badge?: string } {
    if (mode === 'error' && i === 4) return { tone: 'accent', active: true, badge: '500' }
    if (current.failAt === i) return { tone: 'accent', active: true, badge: mode === 'rate' ? '429' : mode === 'auth' ? '401' : 'ERR' }
    if (i <= current.activeUpTo && (current.failAt === null || i < current.failAt)) return { tone: 'sage', active: true, badge: 'PASS' }
    return { tone: 'muted', active: false, badge: 'SKIP' }
  }

  return (
    <figure className="viz-card">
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

      <IllustrationStage
        label={`HTTP Request → ${current.status}`}
        legend={[
          { tone: 'sage', label: 'Completed successfully' },
          { tone: 'accent', label: 'Short-circuited or caught error' },
          { tone: 'muted', label: 'Skipped (never executed)' },
        ]}
      >
        <svg viewBox="0 0 600 148" className="illust-svg" role="img" aria-label="Illustrated HTTP request passing through middleware stages">
          {stages.slice(0, 4).map((st, idx) => {
            const next = stages[idx + 1]
            const active = mode === 'error'
              ? idx < 4
              : current.failAt === null
                ? idx < 3
                : idx < current.failAt
            const pathTone: Tone = mode === 'error' && idx === 3 ? 'accent' : active ? 'sage' : 'muted'
            return (
              <FlowPath
                key={st.title}
                id={`be-mw-${idx}`}
                d={`M ${st.x + 28} 68 L ${next.x - 28} 68`}
                tone={pathTone}
                active={active}
                dashed={!active}
                duration="1.6s"
              />
            )
          })}
          {stages.map((st, idx) => {
            const s = toneFor(idx)
            return (
              <IllustNode
                key={st.title}
                x={st.x}
                y={68}
                icon={st.icon}
                title={st.title}
                sub={st.sub}
                badge={s.badge}
                tone={s.tone}
                active={s.active}
                iconSize={38}
              />
            )
          })}
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'HTTP Status', value: current.status, tone: current.statusTone },
          { label: 'Pipeline Exit', value: current.stoppedAt },
        ]}
      />
      <p className="viz-note">{current.note}</p>
    </figure>
  )
}

export function AuthComparisonVisual() {
  const [mode, setMode] = useState<'session' | 'jwt'>('session')
  const isSession = mode === 'session'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Server Session vs Stateless JWT</strong>
        <div className="viz-tabs" role="group" aria-label="Authentication strategy">
          <button type="button" className="viz-tab" aria-pressed={isSession} onClick={() => setMode('session')}>Server Session</button>
          <button type="button" className="viz-tab" aria-pressed={!isSession} onClick={() => setMode('jwt')}>Stateless JWT</button>
        </div>
      </div>

      <IllustrationStage
        label={isSession ? 'Check the stored session' : 'Verify the token locally'}
        legend={[
          { tone: 'sage', label: 'Browser & verified request path' },
          { tone: 'ochre', label: 'Session ID cookie / signed token' },
          { tone: 'accent', label: 'Central Redis / DB lookup' },
        ]}
      >
        <svg viewBox="0 0 600 156" className="illust-svg" role="img" aria-label="Comparison between server-side session lookup in Redis and stateless JWT signature verification">
          <FlowPath
            id="be-auth-1"
            d="M 122 72 L 266 72"
            tone="ochre"
            label={isSession ? 'Cookie: sid' : 'Bearer JWT'}
            labelX={194}
            labelY={54}
            duration="1.8s"
          />
          <FlowPath
            id="be-auth-2"
            d="M 334 72 L 478 72"
            tone={isSession ? 'accent' : 'muted'}
            active={isSession}
            dashed={!isSession}
            label={isSession ? 'GET sid' : 'Not needed'}
            labelX={406}
            labelY={54}
            bidirectional={isSession}
            duration="1.5s"
          />
          <IllustNode x={86} y={74} icon="user" title="Browser" sub={isSession ? 'HttpOnly cookie' : 'Signed token'} tone="sage" iconSize={44} />
          <IllustNode x={300} y={74} icon="server" title="API Server" sub={isSession ? 'Reads store' : 'Verifies sig'} badge={isSession ? 'Stateful' : 'Stateless'} tone="sage" iconSize={44} />
          <IllustNode x={514} y={74} icon="database" title="Session Store" sub={isSession ? 'Instant logout' : 'Idle / bypassed'} badge={isSession ? 'ACTIVE' : 'BYPASSED'} tone={isSession ? 'accent' : 'muted'} active={isSession} iconSize={44} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Where State Lives', value: isSession ? 'Redis / DB' : 'Token Claims', tone: isSession ? 'accent' : 'ochre' },
          { label: 'Instant Logout', value: isSession ? 'Easy (DEL)' : 'Needs TTL / list', tone: isSession ? 'sage' : 'ochre' },
          { label: 'Per-Request Hit', value: isSession ? '1 lookup' : '0 lookups', tone: isSession ? 'ochre' : 'sage' },
        ]}
      />
      <p className="viz-note">
        {isSession
          ? 'Server-side sessions shine for web apps where instant logout and tiny cookies matter more than zero-lookup verification.'
          : 'Stateless JWTs avoid a central lookup per request, but their payload is readable by anyone who decodes base64url. Never store secrets inside.'}
      </p>
    </figure>
  )
}

type Algo = 'rr' | 'weighted' | 'random'

/** SimuVeda-inspired interactive Load Balancing & Rate Limiting "Break It" Lab */
export function TrafficBalanceLab() {
  const [traffic, setTraffic] = useState(650)
  const [serverCount, setServerCount] = useState(3)
  const [algo, setAlgo] = useState<Algo>('rr')
  const [crashed, setCrashed] = useState(false)
  const [rateLimitOn, setRateLimitOn] = useState(false)

  const capPerServer = 250

  // Weighted speeds emulate real shared hardware (like web-1 normal, web-2 slower, web-3 faster)
  const baseServers = [
    { id: 'web-1', cap: capPerServer, speed: '1.0x speed' },
    { id: 'web-2', cap: Math.round(capPerServer * 0.68), speed: '0.68x speed' },
    { id: 'web-3', cap: Math.round(capPerServer * 1.2), speed: '1.2x speed' },
    { id: 'web-4', cap: capPerServer, speed: '1.0x speed' },
  ].slice(0, serverCount)

  const liveServers = baseServers.map((s, idx) => ({
    ...s,
    down: crashed && idx === 1,
  }))
  const healthy = liveServers.filter((s) => !s.down)
  const totalCap = healthy.reduce((sum, s) => sum + s.cap, 0)

  const effectiveTraffic = rateLimitOn ? Math.min(traffic, totalCap) : traffic
  const throttled = traffic - effectiveTraffic

  // Allocate whole requests. A fixed seed makes the random scenario reproducible.
  const counts = Array<number>(serverCount).fill(0)
  let seed = 42
  for (let request = 0; request < effectiveTraffic; request++) {
    let target = request % healthy.length
    if (algo === 'weighted') {
      target = 0
      const position = (request + 0.5) * totalCap / effectiveTraffic
      let boundary = healthy[0].cap
      while (position >= boundary) boundary += healthy[++target].cap
    } else if (algo === 'random') {
      seed = (1664525 * seed + 1013904223) >>> 0
      target = Math.floor(seed / 2 ** 32 * healthy.length)
    }
    counts[liveServers.indexOf(healthy[target])]++
  }
  const rows = liveServers.map((server, index) => {
    const incoming = counts[index]
    const failed = Math.max(0, incoming - server.cap)
    const pct = Math.ceil(100 * incoming / server.cap)
    return { ...server, incoming, failed, pct }
  })
  const dropped = rows.reduce((sum, row) => sum + row.failed, 0)
  const served = effectiveTraffic - dropped

  const yPositions =
    serverCount === 2 ? [64, 148] :
    serverCount === 3 ? [44, 108, 172] :
    [32, 82, 132, 182]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>What Happens When One Server Fills Up?</strong>
        <div className="viz-tabs" role="group" aria-label="Load balancing algorithm">
          <button type="button" className="viz-tab" aria-pressed={algo === 'rr'} onClick={() => setAlgo('rr')}>Round Robin</button>
          <button type="button" className="viz-tab" aria-pressed={algo === 'weighted'} onClick={() => setAlgo('weighted')}>By Capacity</button>
          <button type="button" className="viz-tab" aria-pressed={algo === 'random'} onClick={() => setAlgo('random')}>Random</button>
        </div>
      </div>

      <p className="viz-note">A load balancer decides which server receives each request. Round Robin takes turns. By Capacity sends more work to faster servers. Random uses a repeatable sample. Watch web-2, which can finish 170 requests per second.</p>
      <div className="lab-controls">
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Incoming Traffic</span>
            <strong>{traffic} req/s</strong>
          </span>
          <input
            type="range"
            min={100}
            max={1800}
            step={50}
            value={traffic}
            onChange={(e) => setTraffic(Number(e.target.value))}
          />
        </label>

        <div className="lab-control">
          <span className="lab-control-head"><span>Servers in Pool</span><strong>{healthy.length} / {serverCount} up</strong></span>
          <div className="lab-stepper">
            <button type="button" disabled={serverCount <= 2} onClick={() => setServerCount((n) => n - 1)} aria-label="Remove server">-</button>
            <output>{serverCount}</output>
            <button type="button" disabled={serverCount >= 4} onClick={() => setServerCount((n) => n + 1)} aria-label="Add server">+</button>
          </div>
        </div>

        <div className="lab-control">
          <span>Change the workload</span>
          <div className="lab-actions">
            <button type="button" className="lab-action-btn" onClick={() => setTraffic((t) => Math.min(1800, t * 2))}>Spike ×2</button>
            <button type="button" className="lab-action-btn" data-danger="true" aria-pressed={crashed} data-active={crashed} onClick={() => setCrashed((c) => !c)}>
              {crashed ? 'Restore web-2' : 'Crash web-2'}
            </button>
            <button type="button" className="lab-action-btn" aria-pressed={rateLimitOn} data-active={rateLimitOn} onClick={() => setRateLimitOn((r) => !r)}>
              {rateLimitOn ? '429 Guard ON' : 'Enable 429'}
            </button>
          </div>
        </div>
      </div>

      <IllustrationStage
        label={`Live simulation · ${algo === 'rr' ? 'Round Robin' : algo === 'weighted' ? 'By Capacity' : 'Random'}`}
        surface="blueprint"
        legend={[
          { tone: 'sage', label: 'Healthy (< 75% load)' },
          { tone: 'ochre', label: 'Busy (75% to 100%)' },
          { tone: 'accent', label: 'Overloaded (> 100%) or Down' },
        ]}
      >
        <svg viewBox="0 0 600 220" className="illust-svg" role="img" aria-label="Live load balancer distributing user requests across backend servers with utilization meters">
          {/* Users -> Rate Limit / LB */}
          <FlowPath
            id="lb-in"
            d="M 110 108 L 210 108"
            tone={traffic > 1000 ? 'accent' : 'sage'}
            label={`${traffic}/s`}
            labelX={160}
            labelY={90}
            packetCount={traffic > 1000 ? 3 : traffic > 500 ? 2 : 1}
            duration={traffic > 1000 ? '0.9s' : '1.6s'}
          />

          {/* LB -> each server */}
          {rows.map((r, i) => {
            const sy = yPositions[i]
            const tone: Tone = r.down ? 'accent' : r.pct > 100 ? 'accent' : r.pct >= 75 ? 'ochre' : 'sage'
            return (
              <g key={r.id}>
                <FlowPath
                  id={`lb-srv-${r.id}`}
                  d={`M 278 108 C 338 108 350 ${sy} 404 ${sy}`}
                  tone={tone}
                  active={!r.down}
                  dashed={r.down}
                  duration={r.pct > 100 ? '0.8s' : '1.5s'}
                />
                {/* Server Telemetry Card */}
                <g transform={`translate(408, ${sy - 20})`}>
                  <rect
                    width="174"
                    height="40"
                    rx="8"
                    fill={r.down ? 'var(--note-bg)' : r.pct > 100 ? 'var(--note-bg)' : r.pct >= 75 ? 'var(--basics-bg)' : 'var(--takeaway-bg)'}
                    stroke={r.down || r.pct > 100 ? 'var(--accent)' : r.pct >= 75 ? 'var(--ochre)' : 'var(--sage)'}
                    strokeWidth="1.5"
                    strokeDasharray={r.down ? '4 3' : undefined}
                  />
                  <text x="10" y="16" fill="var(--strong)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {r.id}
                  </text>
                  <text x="64" y="16" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
                    {r.speed}
                  </text>
                  <text
                    x="164"
                    y="16"
                    textAnchor="end"
                    fill={r.down || r.pct > 100 ? 'var(--accent-strong)' : r.pct >= 75 ? 'var(--ochre)' : 'var(--sage)'}
                    fontSize="10"
                    fontWeight="750"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {r.down ? 'DOWN' : `${r.pct}%`}
                  </text>
                  {/* Meter bar */}
                  <rect x="10" y="25" width="154" height="6" rx="3" fill="var(--surface)" />
                  {!r.down && (
                    <rect
                      x="10"
                      y="25"
                      width={Math.min(154, (r.pct / 100) * 154)}
                      height="6"
                      rx="3"
                      fill={r.pct > 100 ? 'var(--accent-strong)' : r.pct >= 75 ? 'var(--ochre)' : 'var(--sage)'}
                    />
                  )}
                </g>
              </g>
            )
          })}

          <IllustNode x={74} y={108} icon="user" title="Users" sub="Live traffic" tone="sage" iconSize={44} />
          <IllustNode
            x={244}
            y={108}
            icon="router"
            title={rateLimitOn ? 'LB + 429' : 'Load Bal.'}
            sub={algo === 'rr' ? 'Round robin' : algo === 'weighted' ? 'By capacity' : 'Random'}
            badge={throttled > 0 ? `-${throttled} 429` : undefined}
            tone={rateLimitOn ? 'ochre' : 'sage'}
            iconSize={44}
          />
        </svg>
      </IllustrationStage>

      <div className="server-loads">
        {rows.map(row => <div key={row.id}>
          <strong>{row.id}</strong>
          <meter aria-label={`${row.id} capacity used`} value={Math.min(row.cap, row.incoming)} max={row.cap} />
          <span>{row.down ? 'Offline' : `${row.incoming} / ${row.cap} req/s`}</span>
        </div>)}
      </div>
      <TelemetryStrip
        metrics={[
          { label: 'Incoming / s', value: `${traffic}` },
          { label: 'Served / s', value: `${served}`, tone: 'sage', meter: traffic ? (served / traffic) * 100 : 0 },
          { label: 'HTTP 429 / s', value: String(throttled), tone: throttled ? 'ochre' : 'sage' },
          { label: 'Over capacity / s', value: String(dropped), tone: dropped ? 'accent' : 'sage' },
        ]}
      />
      <p className="viz-note" role="status">
        The available servers can handle {totalCap} requests per second together.
        {' '}{throttled} requests are refused by the rate limiter and {dropped} exceed an individual server’s capacity.
        {' '}{dropped > 0 && served < totalCap ? 'Try By Capacity to use spare room on the other servers.' : 'With the limiter on, demand above total capacity receives HTTP 429.'}
      </p>
    </figure>
  )
}
