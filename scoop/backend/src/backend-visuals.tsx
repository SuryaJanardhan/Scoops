import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  type Tone,
} from '@scoops/core/illustrations'

/* ---------- 1. REST Order Lifecycle ---------- */

type RestCase = 'get' | 'post' | 'patch' | 'delete'

const REST_CASES: Record<RestCase, {
  label: string
  method: string
  status: string
  statusTone: Tone
  safe: string
  idempotent: string
  header: string
  dbSub: string
  note: string
}> = {
  get: {
    label: 'GET /orders/108',
    method: 'GET',
    status: '200 OK',
    statusTone: 'sage',
    safe: 'Yes',
    idempotent: 'Yes',
    header: 'JSON order body',
    dbSub: 'Reads #108 (₹450)',
    note: 'Safe and idempotent: refreshing Asha’s ₹450 order ten times returns the same record and never modifies the database.',
  },
  post: {
    label: 'POST /orders',
    method: 'POST',
    status: '201 Created',
    statusTone: 'ochre',
    safe: 'No',
    idempotent: 'No',
    header: 'Location: /orders/108',
    dbSub: 'Inserts #108 (₹450)',
    note: 'Creates a brand-new order resource. The 201 Created reply includes Location: /orders/108 so the phone knows where to fetch it later.',
  },
  patch: {
    label: 'PATCH /orders/108',
    method: 'PATCH',
    status: '200 OK',
    statusTone: 'sage',
    safe: 'No',
    idempotent: 'Sometimes',
    header: 'Updated order JSON',
    dbSub: 'Updates delivery note',
    note: 'Modifies only the fields sent in the request body (like changing the gate note) without resending the whole ₹450 basket.',
  },
  delete: {
    label: 'DELETE /orders/108',
    method: 'DELETE',
    status: '204 No Content',
    statusTone: 'accent',
    safe: 'No',
    idempotent: 'Yes',
    header: 'Empty body',
    dbSub: 'Removes #108',
    note: 'Removes order #108. Calling DELETE again leaves the order gone, so repeating it keeps the same server state.',
  },
}

export function RestOrderLifecycleVisual() {
  const [mode, setMode] = useState<RestCase>('post')
  const cur = REST_CASES[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>FreshKart REST Request &amp; Reply</strong>
        <div className="viz-tabs" role="group" aria-label="HTTP method">
          {(Object.keys(REST_CASES) as RestCase[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {REST_CASES[k].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={`${cur.label} -> ${cur.status}`}
        legend={[
          { tone: 'sage', label: 'Safe read or update' },
          { tone: 'ochre', label: 'Creates new resource (+ Location)' },
          { tone: 'accent', label: 'Removes resource' },
        ]}
      >
        <svg viewBox="0 0 600 156" className="illust-svg" role="img" aria-label="HTTP request between Asha's phone, FreshKart API, and Orders database">
          <FlowPath
            id="be-rest-1"
            d="M 122 72 L 266 72"
            tone={cur.statusTone}
            label={cur.label}
            labelX={194}
            labelY={52}
            bidirectional
            duration="1.8s"
          />
          <FlowPath
            id="be-rest-2"
            d="M 334 72 L 478 72"
            tone={cur.statusTone}
            label={mode === 'get' ? 'SELECT #108' : mode === 'post' ? 'INSERT ₹450' : mode === 'patch' ? 'UPDATE note' : 'DELETE #108'}
            labelX={406}
            labelY={52}
            duration="1.6s"
          />
          <IllustNode x={86} y={74} icon="user" title="Asha's Phone" sub="FreshKart app" badge={cur.method} tone="sage" iconSize={44} />
          <IllustNode x={300} y={74} icon="server" title="FreshKart API" sub={cur.header} badge={cur.status} tone={cur.statusTone} iconSize={44} />
          <IllustNode x={514} y={74} icon="database" title="Orders DB" sub={cur.dbSub} tone={cur.statusTone} iconSize={44} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Status Code', value: cur.status, tone: cur.statusTone },
          { label: 'Safe?', value: cur.safe, tone: cur.safe === 'Yes' ? 'sage' : 'ochre' },
          { label: 'Idempotent?', value: cur.idempotent, tone: cur.idempotent === 'Yes' ? 'sage' : cur.idempotent === 'No' ? 'accent' : 'ochre' },
          { label: 'Reply Detail', value: mode === 'post' ? '/orders/108' : cur.header },
        ]}
      />
      <p className="viz-note">{cur.note}</p>
    </figure>
  )
}

/* ---------- 2. Middleware Pipeline ---------- */

type PipelineCase = 'ok' | 'rate' | 'auth' | 'error'

const PIPELINE_CASES: Record<PipelineCase, {
  label: string
  status: string
  statusTone: Tone
  stoppedAt: string
  replyBody: string
  activeUpTo: number
  failAt: number | null
  note: string
}> = {
  ok: {
    label: 'Valid Order (201)',
    status: '201 Created',
    statusTone: 'sage',
    stoppedAt: 'Saved in Orders DB',
    replyBody: '{ id: 108, total: "₹450" }',
    activeUpTo: 3,
    failAt: null,
    note: 'Every middleware called next(), so Asha’s ₹450 basket reached the Order Handler and returned 201 Created.',
  },
  rate: {
    label: 'Rate Limited (429)',
    status: '429 Too Many',
    statusTone: 'accent',
    stoppedAt: 'Blocked at Rate Limit',
    replyBody: '{ error: "Retry in 42s" }',
    activeUpTo: 1,
    failAt: 1,
    note: 'Rate Limit responded early without calling next(). Auth Check, Order Handler, and the database were all skipped.',
  },
  auth: {
    label: 'Bad Token (401)',
    status: '401 Unauthorized',
    statusTone: 'ochre',
    stoppedAt: 'Stopped at Auth Check',
    replyBody: '{ error: "Token expired" }',
    activeUpTo: 2,
    failAt: 2,
    note: 'Auth Check rejected the expired token before the Order Handler ran, so no ₹450 order was created.',
  },
  error: {
    label: 'DB Error (500)',
    status: '500 Server Error',
    statusTone: 'accent',
    stoppedAt: 'Caught by Error Handler',
    replyBody: '{ error: "Try again", reqId: "r-92" }',
    activeUpTo: 4,
    failAt: 3,
    note: 'The handler threw on a DB timeout, jumping straight to the central Error Handler. The real stack trace stays in server logs.',
  },
}

export function MiddlewarePipelineVisual() {
  const [mode, setMode] = useState<PipelineCase>('ok')
  const current = PIPELINE_CASES[mode]

  const stages = [
    { x: 64, icon: 'user' as const, title: 'Logger', sub: 'reqId: r-92' },
    { x: 184, icon: 'shield' as const, title: 'Rate Limit', sub: mode === 'rate' ? '61 / 60!' : '18 / 60' },
    { x: 304, icon: 'lock' as const, title: 'Auth Check', sub: mode === 'auth' ? 'Expired JWT' : 'asha OK' },
    { x: 424, icon: 'server' as const, title: 'Handler', sub: mode === 'error' ? 'DB timeout!' : 'POST ₹450' },
    { x: 536, icon: 'vault' as const, title: 'Error Handler', sub: mode === 'error' ? 'Safe 500 JSON' : 'Standby' },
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
        <strong>POST /orders (₹450) Middleware Pipeline</strong>
        <div className="viz-tabs" role="group" aria-label="Request scenario">
          {(Object.keys(PIPELINE_CASES) as PipelineCase[]).map((key) => (
            <button key={key} type="button" className="viz-tab" aria-pressed={mode === key} onClick={() => setMode(key)}>
              {PIPELINE_CASES[key].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={`POST /orders -> ${current.status}`}
        legend={[
          { tone: 'sage', label: 'Passed via next()' },
          { tone: 'accent', label: 'Stopped or caught error' },
          { tone: 'muted', label: 'Skipped (never ran)' },
        ]}
      >
        <svg viewBox="0 0 600 148" className="illust-svg" role="img" aria-label="FreshKart POST /orders request passing through middleware stages">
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
          { label: 'Client Sees', value: current.replyBody },
        ]}
      />
      <p className="viz-note">{current.note}</p>
    </figure>
  )
}

/* ---------- 3. Validation, ORM & DB Constraint Boundary ---------- */

type ValidationCase = 'valid' | 'negative' | 'sqli' | 'duplicate'

const VALIDATION_CASES: Record<ValidationCase, {
  label: string
  status: string
  statusTone: Tone
  caughtBy: string
  activeUpTo: number
  failAt: number | null
  payload: string
  note: string
}> = {
  valid: {
    label: 'Valid ₹450',
    status: '201 Created',
    statusTone: 'sage',
    caughtBy: 'Saved cleanly',
    activeUpTo: 3,
    failAt: null,
    payload: '{ sku: "RICE-5K", price: 450 }',
    note: 'The payload passes shape validation, becomes a parameterized INSERT in the ORM, satisfies DB constraints, and saves.',
  },
  negative: {
    label: 'Negative ₹ (-20)',
    status: '400 Bad Request',
    statusTone: 'accent',
    caughtBy: 'Schema Validator',
    activeUpTo: 1,
    failAt: 1,
    payload: '{ sku: "RICE-5K", price: -20 }',
    note: 'Rejected right at the API door because price must be positive. Neither the ORM nor PostgreSQL spends any time on it.',
  },
  sqli: {
    label: 'SQL Injection Note',
    status: '201 (Safe Text)',
    statusTone: 'ochre',
    caughtBy: 'ORM Parameters',
    activeUpTo: 3,
    failAt: null,
    payload: "note: \"'; DROP TABLE orders;--\"",
    note: 'The ORM sends the note as a bound parameter ($1), never string-concatenated SQL. It is stored harmlessly as literal text.',
  },
  duplicate: {
    label: 'Duplicate SKU',
    status: '409 Conflict',
    statusTone: 'accent',
    caughtBy: 'DB UNIQUE Rule',
    activeUpTo: 3,
    failAt: 3,
    payload: '{ sku: "RICE-5K" } (race)',
    note: 'Two simultaneous writes both look valid at the API door. The database UNIQUE constraint catches the second one safely.',
  },
}

export function ValidationBoundaryVisual() {
  const [mode, setMode] = useState<ValidationCase>('negative')
  const cur = VALIDATION_CASES[mode]

  const nodes = [
    { x: 80, icon: 'user' as const, title: 'Client', sub: 'Raw JSON' },
    { x: 228, icon: 'shield' as const, title: 'Validator', sub: mode === 'negative' ? 'price -20!' : 'Shape OK' },
    { x: 376, icon: 'server' as const, title: 'ORM Layer', sub: mode === 'sqli' ? 'Bound $1' : 'Typed SQL' },
    { x: 520, icon: 'database' as const, title: 'Orders DB', sub: mode === 'duplicate' ? 'UNIQUE hit!' : 'CHECK OK' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Write Safety Boundary: API Door to Database</strong>
        <div className="viz-tabs" role="group" aria-label="Incoming payload test">
          {(Object.keys(VALIDATION_CASES) as ValidationCase[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {VALIDATION_CASES[k].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={`Payload -> ${cur.status}`}
        legend={[
          { tone: 'sage', label: 'Passed cleanly' },
          { tone: 'ochre', label: 'Neutralized as data' },
          { tone: 'accent', label: 'Blocked write' },
          { tone: 'muted', label: 'Never reached' },
        ]}
      >
        <svg viewBox="0 0 600 148" className="illust-svg" role="img" aria-label="FreshKart write moving through Validator, ORM, and Database constraints">
          {nodes.slice(0, 3).map((n, idx) => {
            const next = nodes[idx + 1]
            const active = cur.failAt === null ? idx < 3 : idx < cur.failAt
            const tone: Tone = mode === 'sqli' && idx === 1 ? 'ochre' : active ? 'sage' : 'muted'
            return (
              <FlowPath
                key={n.title}
                id={`be-val-${idx}`}
                d={`M ${n.x + 30} 68 L ${next.x - 30} 68`}
                tone={tone}
                active={active}
                dashed={!active}
                duration="1.6s"
              />
            )
          })}
          {nodes.map((n, idx) => {
            const isFail = cur.failAt === idx
            const isSkipped = cur.failAt !== null && idx > cur.failAt
            const tone: Tone = isFail
              ? 'accent'
              : mode === 'sqli' && idx === 2
                ? 'ochre'
                : isSkipped
                  ? 'muted'
                  : 'sage'
            const badge = isFail
              ? (mode === 'negative' ? '400' : '409')
              : mode === 'sqli' && idx === 2
                ? 'SAFE'
                : isSkipped
                  ? 'SKIP'
                  : 'PASS'
            return (
              <IllustNode
                key={n.title}
                x={n.x}
                y={68}
                icon={n.icon}
                title={n.title}
                sub={n.sub}
                badge={badge}
                tone={tone}
                active={!isSkipped}
                iconSize={40}
              />
            )
          })}
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Incoming Body', value: cur.payload },
          { label: 'Decided At', value: cur.caughtBy, tone: cur.statusTone },
          { label: 'HTTP Reply', value: cur.status, tone: cur.statusTone },
        ]}
      />
      <p className="viz-note">{cur.note}</p>
    </figure>
  )
}

/* ---------- 4. Offset vs Cursor Pagination ---------- */

type PageMode = 'offset' | 'tie' | 'paired'

const PAGE_MODES: Record<PageMode, {
  label: string
  query: string
  outcome: string
  tone: Tone
  page1: { id: string; time: string; amount: string; note: string; state: 'match' | 'null' | 'drop' }[]
  page2: { id: string; time: string; amount: string; note: string; state: 'match' | 'null' | 'drop' }[]
  verdict: string
}> = {
  offset: {
    label: 'OFFSET 2 (Insert Bug)',
    query: 'ORDER BY created_at DESC, id DESC LIMIT 2 OFFSET 2',
    outcome: '#105 repeated!',
    tone: 'accent',
    page1: [
      { id: '#106', time: '10:06', amount: '₹540', note: 'Returned', state: 'match' },
      { id: '#105', time: '10:05', amount: '₹180', note: 'Returned', state: 'match' },
    ],
    page2: [
      { id: '#107', time: '10:07', amount: '₹210', note: 'NEW row skipped', state: 'drop' },
      { id: '#106', time: '10:06', amount: '₹540', note: 'Skipped by OFFSET 2', state: 'drop' },
      { id: '#105', time: '10:05', amount: '₹180', note: 'DUPLICATE!', state: 'null' },
      { id: '#104', time: '10:05', amount: '₹320', note: 'Returned', state: 'match' },
    ],
    verdict: 'Because #107 arrived between page 1 and page 2, every row shifted down by 1. OFFSET 2 skipped #107 and #106 and sent #105 a second time.',
  },
  tie: {
    label: 'Cursor: time only',
    query: "WHERE created_at < '10:05' ORDER BY created_at DESC LIMIT 2",
    outcome: '#104 skipped!',
    tone: 'ochre',
    page1: [
      { id: '#106', time: '10:06', amount: '₹540', note: 'Returned', state: 'match' },
      { id: '#105', time: '10:05', amount: '₹180', note: 'Cursor: 10:05', state: 'match' },
    ],
    page2: [
      { id: '#104', time: '10:05', amount: '₹320', note: 'TIED, SKIPPED!', state: 'null' },
      { id: '#103', time: '10:02', amount: '₹95', note: 'Returned', state: 'match' },
    ],
    verdict: 'Order #104 shares the exact 10:05 timestamp with #105. Asking strictly for created_at < 10:05 drops #104 silently.',
  },
  paired: {
    label: 'Cursor: (time, id)',
    query: "WHERE (created_at, id) < ('10:05', 105) ORDER BY created_at DESC, id DESC LIMIT 2",
    outcome: 'Exact: #104, #103',
    tone: 'sage',
    page1: [
      { id: '#106', time: '10:06', amount: '₹540', note: 'Returned', state: 'match' },
      { id: '#105', time: '10:05', amount: '₹180', note: 'Cursor: (10:05, 105)', state: 'match' },
    ],
    page2: [
      { id: '#107', time: '10:07', amount: '₹210', note: 'Above cursor', state: 'drop' },
      { id: '#104', time: '10:05', amount: '₹320', note: 'Returned (tie kept)', state: 'match' },
      { id: '#103', time: '10:02', amount: '₹95', note: 'Returned', state: 'match' },
    ],
    verdict: 'Pairing timestamp with unique ID anchors page 2 right after (10:05, 105). New order #107 does not shift the page, and tied order #104 stays intact.',
  },
}

export function PaginationVisual() {
  const [mode, setMode] = useState<PageMode>('offset')
  const cur = PAGE_MODES[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Order Feed: New #107 Arrives Before Page 2</strong>
        <div className="viz-tabs" role="group" aria-label="Pagination method">
          {(Object.keys(PAGE_MODES) as PageMode[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {PAGE_MODES[k].label}
            </button>
          ))}
        </div>
      </div>

      <p className="viz-note">
        <strong>Query for page 2:</strong> <code>{cur.query}</code>
      </p>

      <div className="join-grid">
        <div className="join-col">
          <h4>Page 1 Sent (Before #107)</h4>
          {cur.page1.map((row) => (
            <div key={row.id} className="join-row" data-state={row.state}>
              <span>{row.id} · {row.time} · {row.amount}</span>
              <small>{row.note}</small>
            </div>
          ))}
        </div>
        <div className="join-col">
          <h4>Page 2 Returned (After #107 Inserted)</h4>
          {cur.page2.map((row) => (
            <div key={row.id} className="join-row" data-state={row.state}>
              <span>{row.id} · {row.time} · {row.amount}</span>
              <small>{row.note}</small>
            </div>
          ))}
        </div>
      </div>

      <TelemetryStrip
        metrics={[
          { label: 'New Order Inserted', value: '#107 (10:07, ₹210)', tone: 'ochre' },
          { label: 'Tied Timestamp', value: '#105 & #104 at 10:05' },
          { label: 'Page 2 Result', value: cur.outcome, tone: cur.tone },
        ]}
      />
      <p className="viz-note">{cur.verdict}</p>
    </figure>
  )
}

/* ---------- 5. Server Session vs Stateless JWT ---------- */

export function AuthComparisonVisual() {
  const [mode, setMode] = useState<'session' | 'jwt'>('session')
  const isSession = mode === 'session'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Asha Opening Order #108 (₹450): Session vs JWT</strong>
        <div className="viz-tabs" role="group" aria-label="Authentication strategy">
          <button type="button" className="viz-tab" aria-pressed={isSession} onClick={() => setMode('session')}>Server Session</button>
          <button type="button" className="viz-tab" aria-pressed={!isSession} onClick={() => setMode('jwt')}>Stateless JWT</button>
        </div>
      </div>

      <IllustrationStage
        label={isSession ? 'GET /orders/108 -> Lookup sess_91 in Redis' : 'GET /orders/108 -> Verify JWT signature locally'}
        legend={[
          { tone: 'sage', label: 'Browser & verified request path' },
          { tone: 'ochre', label: 'HttpOnly cookie / signed Bearer token' },
          { tone: 'accent', label: 'Redis session store lookup' },
        ]}
      >
        <svg viewBox="0 0 600 156" className="illust-svg" role="img" aria-label="Comparison between server-side session lookup in Redis and stateless JWT signature verification for FreshKart order 108">
          <FlowPath
            id="be-auth-1"
            d="M 122 72 L 266 72"
            tone="ochre"
            label={isSession ? 'Cookie: sid=sess_91' : 'Bearer eyJ...'}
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
            label={isSession ? 'GET sess_91' : 'Not needed'}
            labelX={406}
            labelY={54}
            bidirectional={isSession}
            duration="1.5s"
          />
          <IllustNode x={86} y={74} icon="user" title="Asha's Browser" sub={isSession ? 'HttpOnly, SameSite' : 'Signed token'} tone="sage" iconSize={44} />
          <IllustNode x={300} y={74} icon="server" title="FreshKart API" sub={isSession ? 'Loads session' : 'Checks signature'} badge={isSession ? 'Stateful' : 'Stateless'} tone="sage" iconSize={44} />
          <IllustNode x={514} y={74} icon="database" title="Session Store" sub={isSession ? 'DEL for logout' : 'Idle / bypassed'} badge={isSession ? '1 LOOKUP' : '0 LOOKUPS'} tone={isSession ? 'accent' : 'muted'} active={isSession} iconSize={44} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Where State Lives', value: isSession ? 'Redis / DB' : 'Token Claims', tone: isSession ? 'accent' : 'ochre' },
          { label: 'Instant Logout', value: isSession ? 'DEL sess_91' : 'Short TTL / list', tone: isSession ? 'sage' : 'ochre' },
          { label: 'Per-Request Hit', value: isSession ? '1 lookup' : '0 lookups', tone: isSession ? 'ochre' : 'sage' },
        ]}
      />
      <p className="viz-note">
        {isSession
          ? 'Server-side sessions make instant logout trivial: delete sess_91 in Redis and Asha’s cookie stops working on the next request.'
          : 'JWT claims like { sub: "asha", role: "customer" } avoid a Redis hit per request, but anyone can base64url-decode them. Never store secrets inside.'}
      </p>
    </figure>
  )
}

/* ---------- 6. AuthN vs RBAC vs Ownership ---------- */

type AuthzCase = 'owner' | 'other' | 'admin' | 'badpass'

const AUTHZ_CASES: Record<AuthzCase, {
  label: string
  status: string
  statusTone: Tone
  failAt: number | null
  decidedBy: string
  reqLabel: string
  note: string
}> = {
  owner: {
    label: 'Asha -> #108 (200)',
    status: '200 OK',
    statusTone: 'sage',
    failAt: null,
    decidedBy: 'All 3 checks passed',
    reqLabel: 'GET /orders/108',
    note: 'Asha logs in (AuthN), her customer role allows reading orders (RBAC), and #108 belongs to asha (Ownership).',
  },
  other: {
    label: 'Asha -> #999 (403)',
    status: '403 Forbidden',
    statusTone: 'accent',
    failAt: 3,
    decidedBy: 'Ownership check',
    reqLabel: 'GET /orders/999',
    note: 'Asha passes login and still has the customer role, yet Ravi owns #999 (₹810). The Ownership check blocks her with 403 Forbidden.',
  },
  admin: {
    label: 'Admin -> #999 (200)',
    status: '200 OK',
    statusTone: 'sage',
    failAt: null,
    decidedBy: 'RBAC admin rule',
    reqLabel: 'POST /orders/999/refund',
    note: 'The store manager logs in with role admin. RBAC permits managing customer orders for support refunds, even though Ravi owns #999.',
  },
  badpass: {
    label: 'Bad Password (401)',
    status: '401 Unauthorized',
    statusTone: 'ochre',
    failAt: 1,
    decidedBy: 'AuthN (bcrypt/Argon2)',
    reqLabel: 'POST /login',
    note: 'The password fails hash verification at login, so identity is never confirmed. Role and Ownership checks never even run.',
  },
}

export function AuthzChecksVisual() {
  const [mode, setMode] = useState<AuthzCase>('other')
  const cur = AUTHZ_CASES[mode]

  const nodes = [
    { x: 74, icon: 'user' as const, title: mode === 'admin' ? 'Manager' : 'Asha', sub: cur.reqLabel },
    { x: 204, icon: 'lock' as const, title: '1. AuthN', sub: mode === 'badpass' ? 'Hash mismatch' : 'Identity OK' },
    { x: 334, icon: 'shield' as const, title: '2. RBAC', sub: mode === 'admin' ? 'role: admin' : 'role: customer' },
    { x: 464, icon: 'vault' as const, title: '3. Ownership', sub: mode === 'other' ? 'owner != asha' : mode === 'admin' ? 'Admin bypass' : 'owner == asha' },
    { x: 556, icon: 'database' as const, title: 'Orders DB', sub: mode === 'other' || mode === 'admin' ? '#999 (₹810)' : '#108 (₹450)' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Who Are You vs May You Touch This Order?</strong>
        <div className="viz-tabs" role="group" aria-label="Authorization scenario">
          {(Object.keys(AUTHZ_CASES) as AuthzCase[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {AUTHZ_CASES[k].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={`${cur.reqLabel} -> ${cur.status}`}
        legend={[
          { tone: 'sage', label: 'Passed check' },
          { tone: 'accent', label: 'Denied here' },
          { tone: 'muted', label: 'Skipped' },
        ]}
      >
        <svg viewBox="0 0 600 148" className="illust-svg" role="img" aria-label="Authentication, RBAC role check, and order ownership check flow">
          {nodes.slice(0, 4).map((n, idx) => {
            const next = nodes[idx + 1]
            const active = cur.failAt === null || idx < cur.failAt
            return (
              <FlowPath
                key={n.title}
                id={`be-authz-${idx}`}
                d={`M ${n.x + 26} 68 L ${next.x - 26} 68`}
                tone={active ? 'sage' : 'muted'}
                active={active}
                dashed={!active}
                duration="1.6s"
              />
            )
          })}
          {nodes.map((n, idx) => {
            const isFail = cur.failAt === idx
            const isSkipped = cur.failAt !== null && idx > cur.failAt
            const tone: Tone = isFail ? (mode === 'badpass' ? 'ochre' : 'accent') : isSkipped ? 'muted' : 'sage'
            const badge = isFail ? (mode === 'badpass' ? '401' : '403') : isSkipped ? 'SKIP' : idx === 4 ? '200' : 'PASS'
            return (
              <IllustNode
                key={n.title}
                x={n.x}
                y={68}
                icon={n.icon}
                title={n.title}
                sub={n.sub}
                badge={idx === 0 ? undefined : badge}
                tone={tone}
                active={!isSkipped}
                iconSize={34}
              />
            )
          })}
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Decided By', value: cur.decidedBy, tone: cur.statusTone },
          { label: 'HTTP Reply', value: cur.status, tone: cur.statusTone },
        ]}
      />
      <p className="viz-note">{cur.note}</p>
    </figure>
  )
}

/* ---------- 7. Idempotency Key & Safe Payment Retries ---------- */

type IdemCase = 'first' | 'retry' | 'conflict' | 'timeout'

const IDEM_CASES: Record<IdemCase, {
  label: string
  charges: string
  chargeTone: Tone
  keyState: string
  httpStatus: string
  statusTone: Tone
  gwActive: boolean
  gwBadge: string
  note: string
}> = {
  first: {
    label: '1st Call (Drops)',
    charges: '1 (₹450)',
    chargeTone: 'ochre',
    keyState: 'Saved pay-108-a',
    httpStatus: '201 (lost in transit)',
    statusTone: 'ochre',
    gwActive: true,
    gwBadge: 'CHARGED',
    note: 'pay-108-a is new, so the API charges ₹450 once and saves the 201 receipt. The network drops before Asha’s phone receives the reply.',
  },
  retry: {
    label: 'Retry Same ₹450',
    charges: '1 total (0 new)',
    chargeTone: 'sage',
    keyState: 'HIT: pay-108-a',
    httpStatus: '201 Replayed',
    statusTone: 'sage',
    gwActive: false,
    gwBadge: 'SKIPPED',
    note: 'Asha’s phone retries with the same key and ₹450. The server finds pay-108-a saved, skips the gateway, and replays the exact 201 receipt.',
  },
  conflict: {
    label: 'Conflict ₹620',
    charges: '0 new',
    chargeTone: 'accent',
    keyState: 'Body mismatch!',
    httpStatus: '409 Conflict',
    statusTone: 'accent',
    gwActive: false,
    gwBadge: 'BLOCKED',
    note: 'Reusing pay-108-a with a different amount (₹620 instead of ₹450) triggers 409 Conflict instead of silently returning the old receipt.',
  },
  timeout: {
    label: 'Timeout + Jitter',
    charges: 'Pending',
    chargeTone: 'ochre',
    keyState: 'Cap: 3 retries',
    httpStatus: 'Wait 2s + jitter',
    statusTone: 'ochre',
    gwActive: true,
    gwBadge: '3s CAP',
    note: 'A 3-second timeout stops threads from hanging forever. Clients retry with exponential backoff plus random jitter (1s, 2s, 4s + random ms).',
  },
}

export function IdempotencyVisual() {
  const [mode, setMode] = useState<IdemCase>('retry')
  const cur = IDEM_CASES[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Safe Grocery Checkout: Idempotency-Key: pay-108-a</strong>
        <div className="viz-tabs" role="group" aria-label="Payment attempt scenario">
          {(Object.keys(IDEM_CASES) as IdemCase[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {IDEM_CASES[k].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={`${cur.label} -> ${cur.httpStatus}`}
        legend={[
          { tone: 'sage', label: 'Safe replay / no extra charge' },
          { tone: 'ochre', label: 'In-flight or new charge' },
          { tone: 'accent', label: 'Payload conflict blocked' },
        ]}
      >
        <svg viewBox="0 0 600 156" className="illust-svg" role="img" aria-label="FreshKart payment request flowing through Checkout API, Idempotency Key Store, and Payment Gateway">
          <FlowPath
            id="be-idem-1"
            d="M 106 74 L 210 74"
            tone={cur.statusTone}
            label={mode === 'conflict' ? 'key + ₹620' : 'key + ₹450'}
            labelX={158}
            labelY={54}
            bidirectional={mode !== 'first'}
            duration="1.8s"
          />
          <FlowPath
            id="be-idem-2"
            d="M 278 74 L 382 74"
            tone={cur.statusTone}
            label={mode === 'first' ? 'INSERT key' : 'LOOKUP key'}
            labelX={330}
            labelY={54}
            bidirectional
            duration="1.5s"
          />
          <FlowPath
            id="be-idem-3"
            d="M 444 74 L 518 74"
            tone={cur.gwActive ? 'ochre' : 'muted'}
            active={cur.gwActive}
            dashed={!cur.gwActive}
            label={cur.gwActive ? 'Charge' : 'Skipped'}
            labelX={481}
            labelY={54}
            duration="1.5s"
          />
          <IllustNode x={74} y={76} icon="user" title="Asha's Phone" sub={mode === 'timeout' ? '2s + jitter' : 'POST /payments'} tone="sage" iconSize={40} />
          <IllustNode x={244} y={76} icon="server" title="Checkout API" sub={cur.httpStatus} badge={mode === 'conflict' ? '409' : mode === 'timeout' ? 'WAIT' : '201'} tone={cur.statusTone} iconSize={40} />
          <IllustNode x={414} y={76} icon="database" title="Key Store" sub={cur.keyState} tone={cur.statusTone} iconSize={40} />
          <IllustNode x={544} y={76} icon="bank" title="Gateway" sub={mode === 'first' ? 'Charges ₹450' : mode === 'timeout' ? 'Slow (>3s)' : 'Not called'} badge={cur.gwBadge} tone={cur.gwActive ? 'ochre' : 'muted'} active={cur.gwActive} iconSize={38} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Key Store', value: cur.keyState, tone: cur.statusTone },
          { label: 'Gateway Charges', value: cur.charges, tone: cur.chargeTone },
          { label: 'HTTP Reply', value: cur.httpStatus, tone: cur.statusTone },
        ]}
      />
      <p className="viz-note">{cur.note}</p>
    </figure>
  )
}

/* ---------- 8a. Primary Visual: Per-Client Rate Limit & Cache-Aside ---------- */

type CacheCase = 'hit' | 'miss' | 'update' | 'burst'

const CACHE_CASES: Record<CacheCase, {
  label: string
  status: string
  statusTone: Tone
  quotaSub: string
  quotaBadge: string
  quotaTone: Tone
  cacheActive: boolean
  cacheSub: string
  cacheBadge: string
  cacheTone: Tone
  dbActive: boolean
  dbSub: string
  dbBadge: string
  dbLoad: string
  note: string
}> = {
  hit: {
    label: 'Cache Hit (₹420)',
    status: '200 OK (Fast)',
    statusTone: 'sage',
    quotaSub: '18 / 60 req/min',
    quotaBadge: 'ALLOW',
    quotaTone: 'sage',
    cacheActive: true,
    cacheSub: 'price: ₹420 (TTL 40s)',
    cacheBadge: 'HIT',
    cacheTone: 'sage',
    dbActive: false,
    dbSub: 'Quiet (0 queries)',
    dbBadge: 'IDLE',
    dbLoad: '0 queries',
    note: 'The shopper is under their 60 req/min quota. Redis holds product:42 = ₹420, so the API replies immediately without querying the database.',
  },
  miss: {
    label: 'Cache Miss (Refill)',
    status: '200 OK (Refilled)',
    statusTone: 'ochre',
    quotaSub: '19 / 60 req/min',
    quotaBadge: 'ALLOW',
    quotaTone: 'sage',
    cacheActive: true,
    cacheSub: 'Empty -> store 60s',
    cacheBadge: 'MISS',
    cacheTone: 'ochre',
    dbActive: true,
    dbSub: 'Reads ₹420 once',
    dbBadge: '1 READ',
    dbLoad: '1 DB read',
    note: 'After the 60-second TTL expires, Redis misses. The API executes 1 DB read for Basmati Rice 5 kg (₹420) and writes it back into Redis.',
  },
  update: {
    label: 'Price Update (₹440)',
    status: '200 OK (Invalidated)',
    statusTone: 'ochre',
    quotaSub: 'Admin write',
    quotaBadge: 'ALLOW',
    quotaTone: 'sage',
    cacheActive: true,
    cacheSub: 'DEL product:42',
    cacheBadge: 'EVICT',
    cacheTone: 'ochre',
    dbActive: true,
    dbSub: 'Writes ₹440 first',
    dbBadge: '1 WRITE',
    dbLoad: '1 DB write',
    note: 'A store manager updates product #42 to ₹440. The API writes the DB first, then deletes product:42 from Redis so the next read refills fresh data.',
  },
  burst: {
    label: 'Burst Over Quota (429)',
    status: '429 Too Many',
    statusTone: 'accent',
    quotaSub: '61 / 60 req/min!',
    quotaBadge: '429 STOP',
    quotaTone: 'accent',
    cacheActive: false,
    cacheSub: 'Skipped',
    cacheBadge: 'SKIP',
    cacheTone: 'muted',
    dbActive: false,
    dbSub: 'Protected (0 load)',
    dbBadge: 'SAFE',
    dbLoad: '0 load (protected)',
    note: 'Request #61 from this client exceeds its per-client quota. The limiter returns 429 immediately, keeping both Redis and the DB untouched.',
  },
}

export function RateLimitCacheVisual() {
  const [mode, setMode] = useState<CacheCase>('hit')
  const cur = CACHE_CASES[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Per-Client Rate Limit &amp; Cache-Aside: GET /products/42</strong>
        <div className="viz-tabs" role="group" aria-label="Product read scenario">
          {(Object.keys(CACHE_CASES) as CacheCase[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={mode === k} onClick={() => setMode(k)}>
              {CACHE_CASES[k].label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label={mode === 'update' ? 'PATCH /products/42 (₹440) -> DB Write + Cache DEL' : `GET /products/42 -> ${cur.status}`}
        legend={[
          { tone: 'sage', label: 'Allowed / cache hit' },
          { tone: 'ochre', label: 'Cache miss or invalidation' },
          { tone: 'accent', label: 'Blocked by 429 quota' },
          { tone: 'muted', label: 'Skipped (zero load)' },
        ]}
      >
        <svg viewBox="0 0 600 156" className="illust-svg" role="img" aria-label="FreshKart GET /products/42 flowing through Per-Client Quota Counter, Redis Cache, and Products DB">
          <FlowPath
            id="be-rlc-1"
            d="M 102 74 L 200 74"
            tone={cur.quotaTone}
            label={mode === 'update' ? 'PATCH ₹440' : 'GET #42'}
            labelX={151}
            labelY={54}
            duration="1.6s"
          />
          <FlowPath
            id="be-rlc-2"
            d="M 268 74 L 364 74"
            tone={cur.cacheActive ? cur.cacheTone : 'muted'}
            active={cur.cacheActive}
            dashed={!cur.cacheActive}
            label={mode === 'update' ? 'DEL key' : cur.cacheActive ? 'GET key' : 'Blocked'}
            labelX={316}
            labelY={54}
            duration="1.6s"
          />
          <FlowPath
            id="be-rlc-3"
            d="M 432 74 L 502 74"
            tone={cur.dbActive ? 'ochre' : 'muted'}
            active={cur.dbActive}
            dashed={!cur.dbActive}
            label={mode === 'update' ? 'UPDATE' : cur.dbActive ? 'SELECT' : 'Quiet'}
            labelX={467}
            labelY={54}
            duration="1.5s"
          />
          <IllustNode x={70} y={76} icon="user" title="Shopper" sub={mode === 'update' ? 'Store manager' : 'Basmati 5 kg'} tone="sage" iconSize={40} />
          <IllustNode x={234} y={76} icon="shield" title="Quota (60/m)" sub={cur.quotaSub} badge={cur.quotaBadge} tone={cur.quotaTone} iconSize={40} />
          <IllustNode x={398} y={76} icon="ram" title="Redis Cache" sub={cur.cacheSub} badge={cur.cacheBadge} tone={cur.cacheTone} active={cur.cacheActive} iconSize={40} />
          <IllustNode x={534} y={76} icon="database" title="Products DB" sub={cur.dbSub} badge={cur.dbBadge} tone={cur.dbActive ? 'ochre' : 'muted'} active={cur.dbActive} iconSize={40} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'HTTP Reply', value: cur.status, tone: cur.statusTone },
          { label: 'Redis Cache', value: cur.cacheBadge, tone: cur.cacheTone },
          { label: 'Database Load', value: cur.dbLoad, tone: cur.dbActive ? 'ochre' : 'sage' },
        ]}
      />
      <p className="viz-note">{cur.note}</p>
    </figure>
  )
}

/* ---------- 8b. Optional Extension: Aggregate Server Capacity & Load Balancing ---------- */

type Algo = 'rr' | 'weighted' | 'random'

/** Optional extension simulator for aggregate server saturation & load balancing */
export function TrafficBalanceLab() {
  const [traffic, setTraffic] = useState(650)
  const [serverCount, setServerCount] = useState(3)
  const [algo, setAlgo] = useState<Algo>('rr')
  const [crashed, setCrashed] = useState(false)
  const [rateLimitOn, setRateLimitOn] = useState(false)

  const capPerServer = 250

  // Weighted speeds model mixed hardware (web-1 normal, web-2 slower, web-3 faster)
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

  // Allocate whole requests with a fixed seed so the random mode is reproducible.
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
        <strong>Extension Lab: Server Capacity &amp; Load Balancing</strong>
        <div className="viz-tabs" role="group" aria-label="Load balancing algorithm">
          <button type="button" className="viz-tab" aria-pressed={algo === 'rr'} onClick={() => setAlgo('rr')}>Round Robin</button>
          <button type="button" className="viz-tab" aria-pressed={algo === 'weighted'} onClick={() => setAlgo('weighted')}>By Capacity</button>
          <button type="button" className="viz-tab" aria-pressed={algo === 'random'} onClick={() => setAlgo('random')}>Random</button>
        </div>
      </div>

      <p className="viz-note">
        This explores a second kind of overload: many normal shoppers arriving at once (650 req/s default). Round Robin takes turns, By Capacity sends more work to faster servers, and Random uses a repeatable sample. Watch <code>web-2</code>, which finishes 170 req/s.
      </p>
      <div className="lab-controls">
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Total Incoming Traffic</span>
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
        <svg viewBox="0 0 600 220" className="illust-svg" role="img" aria-label="Live load balancer distributing aggregate FreshKart requests across backend servers">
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

          <IllustNode x={74} y={108} icon="user" title="All Shoppers" sub="Aggregate load" tone="sage" iconSize={44} />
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
        Healthy servers can finish {totalCap} req/s together.
        {' '}{throttled} requests are shed with HTTP 429 and {dropped} exceed an individual server’s limit.
        {' '}{dropped > 0 && served < totalCap ? 'Try By Capacity to use spare room on the faster servers.' : 'With the 429 Guard on, demand above total capacity is shed cleanly.'}
      </p>
    </figure>
  )
}

export function RateLimitAndCapacityVisual() {
  return (
    <>
      <RateLimitCacheVisual />
      <section className="lesson-section" aria-labelledby="capacity-extension-title">
        <h2 id="capacity-extension-title">Extension: Server Capacity &amp; Load Balancing</h2>
        <p>
          Per-client rate limiting protects against one noisy user, and cache-aside cuts repeated database reads. Even when every shopper stays under 60 req/min, a huge evening sale can still send more combined traffic than one backend server can finish. Use this optional simulator to see how a load balancer spreads total demand across mixed-speed servers.
        </p>
        <TrafficBalanceLab />
      </section>
    </>
  )
}
