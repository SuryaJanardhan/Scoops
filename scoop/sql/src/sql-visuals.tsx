import { useState } from 'react'
import { IllustrationStage } from '@scoops/core/illustrations'

type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL' | 'CROSS'

const emps = [
  { id: 1, name: 'Ada', dept: 10 },
  { id: 2, name: 'Ben', dept: 20 },
  { id: 3, name: 'Chi', dept: 10 },
  { id: 4, name: 'Dee', dept: 20 },
  { id: 5, name: 'Eli', dept: 30 },
  { id: 6, name: 'Gia', dept: null as number | null },
]
const depts = [
  { id: 10, name: 'Engineering' },
  { id: 20, name: 'Sales' },
  { id: 30, name: 'Support' },
  { id: 40, name: 'Operations' },
]

export function JoinMatcher({ initial }: { initial: JoinType }) {
  const [mode, setMode] = useState<JoinType>(initial)
  const matchedEmp = (e: typeof emps[number]) => e.dept !== null
  const matchedDept = (d: typeof depts[number]) => emps.some((e) => e.dept === d.id)
  const rowCount = mode === 'INNER' ? 5 : mode === 'LEFT' ? 6 : mode === 'RIGHT' ? 6 : mode === 'FULL' ? 7 : 24
  const sampleRow: Record<JoinType, string> = {
    INNER: '(Ada, Engineering) ... 5 matched pairs total',
    LEFT: '(Gia, NULL) survives alongside the 5 matched pairs',
    RIGHT: '(NULL, Operations) survives alongside the 5 matched pairs',
    FULL: 'Both (Gia, NULL) and (NULL, Operations) survive',
    CROSS: '(Ada, Engineering), (Ada, Sales), ... 6 × 4 = 24 pairs',
  }
  const summary: Record<JoinType, string> = {
    INNER: 'Only matched pairs survive. Gia (NULL dept) and Operations (id 40, no staff) are both dropped.',
    LEFT: 'Every employee survives. Gia keeps her row with NULL department columns; Operations is dropped.',
    RIGHT: 'Every department survives. Operations appears with NULL employee columns; Gia is dropped.',
    FULL: 'Both unmatched sides survive with NULL padding on the missing side (Gia and Operations).',
    CROSS: 'Cartesian product: every employee pairs with every department (6 × 4 = 24 rows).',
  }

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive Join Row-Match Highlighter</strong>
    </div>
    <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Six employees join to four departments on <code>d.id = e.department_id</code>. Before switching join types, predict what happens to <strong>Gia</strong> (<code>NULL</code> dept) and <strong>Operations</strong> (empty dept 40).</p>
    <div className="viz-tabs" role="group" aria-label="Join type">
      {(['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'] as const).map((j) => (
        <button key={j} type="button" className="viz-tab" aria-pressed={mode === j} onClick={() => setMode(j)}>
          {j}
        </button>
      ))}
    </div>
    <div className="join-grid">
      <div className="join-col">
        <h4>employees (6 rows)</h4>
        {emps.map((e) => {
          const hit = matchedEmp(e)
          const state = mode === 'CROSS' ? 'match' : hit ? 'match' : mode === 'LEFT' || mode === 'FULL' ? 'null' : 'drop'
          return <div key={e.id} className="join-row" data-state={state}>
            <span>{e.name}</span>
            <span>{e.dept === null ? 'NULL' : `dept ${e.dept}`}</span>
          </div>
        })}
      </div>
      <div className="join-col">
        <h4>departments (4 rows)</h4>
        {depts.map((d) => {
          const hit = matchedDept(d)
          const state = mode === 'CROSS' ? 'match' : hit ? 'match' : mode === 'RIGHT' || mode === 'FULL' ? 'null' : 'drop'
          return <div key={d.id} className="join-row" data-state={state}>
            <span>{d.id}</span>
            <span>{d.name}</span>
          </div>
        })}
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Join Type</dt><dd>{mode} JOIN</dd></div>
      <div><dt>Output Rows</dt><dd>{rowCount}</dd></div>
      <div><dt>Gia (NULL dept)</dt><dd>{mode === 'INNER' || mode === 'RIGHT' ? 'Dropped' : 'Kept (NULL)'}</dd></div>
      <div><dt>Operations (40)</dt><dd>{mode === 'INNER' || mode === 'LEFT' ? 'Dropped' : 'Kept (NULL)'}</dd></div>
    </dl>
    <p className="viz-note"><strong>Sample output:</strong> <code>{sampleRow[mode]}</code></p>
    <p className="viz-note">{summary[mode]}</p>
  </figure>
}

type PagingMethod = 'offset' | 'keyset'
type MidEvent = 'none' | 'insert' | 'delete'

type StaffRow = { id: number; name: string; hired_on: string; isNew?: boolean }

const baseStaff: StaffRow[] = [
  { id: 1, name: 'Ada', hired_on: '2023-01-10' },
  { id: 2, name: 'Ben', hired_on: '2023-03-01' },
  { id: 3, name: 'Chi', hired_on: '2024-02-15' },
  { id: 4, name: 'Dee', hired_on: '2024-06-01' },
  { id: 5, name: 'Eli', hired_on: '2024-06-01' },
  { id: 6, name: 'Gia', hired_on: '2025-01-10' },
]

const farah: StaffRow = { id: 7, name: 'Farah', hired_on: '2023-02-01', isNew: true }

export function PaginationDriftVisual({ initial = 'offset' }: { initial?: PagingMethod }) {
  const [method, setMethod] = useState<PagingMethod>(initial)
  const [event, setEvent] = useState<MidEvent>('insert')

  const page1Ids = new Set([1, 2]) // Ada, Ben
  const afterList: StaffRow[] =
    event === 'insert'
      ? [baseStaff[0], farah, ...baseStaff.slice(1)]
      : event === 'delete'
        ? baseStaff.slice(1)
        : baseStaff

  const page2Rows: StaffRow[] =
    method === 'offset'
      ? afterList.slice(2, 4)
      : afterList.filter((r) => r.hired_on > '2023-03-01' || (r.hired_on === '2023-03-01' && r.id > 2)).slice(0, 2)

  const page2Ids = new Set(page2Rows.map((r) => r.id))
  const repeated = page2Rows.filter((r) => page1Ids.has(r.id))
  const skippedChi = method === 'offset' && event === 'delete'
  const skippedFarah = method === 'offset' && event === 'insert'

  const statusLabel =
    repeated.length > 0
      ? `${repeated.map((r) => r.name).join(', ')} repeated!`
      : skippedChi
        ? 'Chi skipped!'
        : 'Clean (no repeat, no skip)'

  const eventLabel =
    event === 'insert' ? '+ Insert Farah (2023-02-01)' : event === 'delete' ? '- Delete Ada (2023-01-10)' : 'No change'

  const queryText =
    method === 'offset'
      ? 'ORDER BY hired_on, id LIMIT 2 OFFSET 2'
      : "WHERE (hired_on, id) > ('2023-03-01', 2) LIMIT 2"

  const outcomeTone = repeated.length > 0 || skippedChi ? 'accent' : 'sage'

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>OFFSET vs Keyset Pagination (Row Shift Demo)</strong>
    </div>
    <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Page 1 already returned <strong>Ada</strong> (<code>2023-01-10, 1</code>) and <strong>Ben</strong> (<code>2023-03-01, 2</code>). Predict who shows up on Page 2 if <strong>Farah</strong> (<code>2023-02-01, 7</code>) is inserted before Page 2 runs.</p>
    <div className="viz-tabs" role="group" aria-label="Pagination method">
      <button type="button" className="viz-tab" aria-pressed={method === 'offset'} onClick={() => setMethod('offset')}>OFFSET 2</button>
      <button type="button" className="viz-tab" aria-pressed={method === 'keyset'} onClick={() => setMethod('keyset')}>Keyset Cursor (&apos;2023-03-01&apos;, 2)</button>
    </div>
    <div className="viz-tabs" role="group" aria-label="Event between page requests">
      <button type="button" className="viz-tab" aria-pressed={event === 'none'} onClick={() => setEvent('none')}>No change</button>
      <button type="button" className="viz-tab" aria-pressed={event === 'insert'} onClick={() => setEvent('insert')}>Insert Farah (2023-02-01, id 7)</button>
      <button type="button" className="viz-tab" aria-pressed={event === 'delete'} onClick={() => setEvent('delete')}>Delete Ada</button>
    </div>
    <IllustrationStage
      label={method === 'offset' ? 'Row-count offset request flow' : 'Cursor-anchored request flow'}
      animated={false}
      legend={[
        { tone: 'sage', label: 'Returned cleanly' },
        { tone: 'accent', label: 'Duplicate or shifted' },
        { tone: 'ochre', label: 'Inserted between pages' },
      ]}
    >
      <svg viewBox="0 0 560 92" className="illust-svg" role="img" aria-label={`Page 1 returns Ada and Ben, then ${eventLabel}, then Page 2 returns ${page2Rows.map((r) => r.name).join(' and ')}`}>
        <rect x="6" y="14" width="146" height="62" rx="8" fill="var(--surface)" stroke="var(--sage)" strokeWidth="1.5" />
        <text x="79" y="34" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="650" fontFamily="JetBrains Mono, monospace">PAGE 1 (LIMIT 2)</text>
        <text x="79" y="54" textAnchor="middle" fill="var(--strong)" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">Ada, Ben</text>
        <text x="79" y="68" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">cursor: 2023-03-01, 2</text>

        <line x1="154" y1="45" x2="188" y2="45" stroke="var(--muted)" strokeWidth="1.5" />
        <polygon points="186,40 195,45 186,50" fill="var(--muted)" />

        <rect x="197" y="14" width="166" height="62" rx="8" fill={event === 'none' ? 'var(--bg)' : 'var(--basics-bg)'} stroke={event === 'none' ? 'var(--line)' : 'var(--ochre)'} strokeWidth="1.5" />
        <text x="280" y="34" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="650" fontFamily="JetBrains Mono, monospace">BETWEEN REQUESTS</text>
        <text x="280" y="54" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">{event === 'insert' ? '+ Farah (2023-02-01)' : event === 'delete' ? '- Ada removed' : 'No table change'}</text>
        <text x="280" y="68" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">{afterList.length} total rows now</text>

        <line x1="365" y1="45" x2="399" y2="45" stroke="var(--muted)" strokeWidth="1.5" />
        <polygon points="397,40 406,45 397,50" fill="var(--muted)" />

        <rect x="408" y="14" width="146" height="62" rx="8" fill={outcomeTone === 'accent' ? 'var(--note-bg)' : 'var(--takeaway-bg)'} stroke={outcomeTone === 'accent' ? 'var(--accent)' : 'var(--sage)'} strokeWidth="1.5" />
        <text x="481" y="34" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="650" fontFamily="JetBrains Mono, monospace">PAGE 2 ({method.toUpperCase()})</text>
        <text x="481" y="54" textAnchor="middle" fill="var(--strong)" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">{page2Rows.map((r) => r.name).join(', ')}</text>
        <text x="481" y="68" textAnchor="middle" fill={outcomeTone === 'accent' ? 'var(--accent-strong)' : 'var(--sage)'} fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">{repeated.length > 0 ? 'DUPLICATE!' : skippedChi ? 'SKIPPED!' : 'CLEAN'}</text>
      </svg>
    </IllustrationStage>
    <div className="join-grid">
      <div className="join-col">
        <h4>At Page 1 (6 rows)</h4>
        {baseStaff.map((r, i) => (
          <div key={r.id} className="join-row" data-state={page1Ids.has(r.id) ? 'match' : undefined}>
            <span>#{i + 1} {r.name}</span>
            <span>{r.hired_on}, {r.id}{page1Ids.has(r.id) ? ' · P1' : ''}</span>
          </div>
        ))}
      </div>
      <div className="join-col">
        <h4>At Page 2 ({afterList.length} rows)</h4>
        {afterList.map((r, i) => {
          const inP2 = page2Ids.has(r.id)
          const isDup = inP2 && page1Ids.has(r.id)
          const isDropped = (method === 'offset' && event === 'delete' && r.id === 3)
          const isSkippedNew = skippedFarah && r.isNew
          const state = isDup ? 'null' : inP2 ? 'match' : isDropped || isSkippedNew ? 'drop' : undefined
          const tag = isDup ? 'DUP!' : inP2 ? 'P2' : isDropped ? 'SKIP' : r.isNew ? 'NEW' : ''
          return (
            <div key={r.id} className="join-row" data-state={state}>
              <span>#{i + 1} {r.name}</span>
              <span>{r.hired_on}, {r.id}{tag ? ` · ${tag}` : ''}</span>
            </div>
          )
        })}
      </div>
    </div>
    <dl className="viz-hud" aria-live="polite">
      <div><dt>Page 2 Clause</dt><dd>{queryText}</dd></div>
      <div><dt>Page 1 Returned</dt><dd>Ada, Ben</dd></div>
      <div><dt>Page 2 Returned</dt><dd>{page2Rows.map((r) => r.name).join(', ')}</dd></div>
      <div><dt>Drift Check</dt><dd>{statusLabel}</dd></div>
    </dl>
    <p className="viz-note">
      {method === 'offset' && event === 'insert' && <>Inserting <strong>Farah</strong> at slot #2 pushed <strong>Ben</strong> into slot #3. <code>OFFSET 2</code> blindly skips two positions (Ada and Farah) and returns <strong>Ben a second time</strong> alongside Chi.</>}
      {method === 'offset' && event === 'delete' && <>Deleting <strong>Ada</strong> pulled <strong>Ben</strong> to #1 and <strong>Chi</strong> to #2. <code>OFFSET 2</code> blindly skips two positions and jumps straight to <strong>Dee and Eli</strong>, silently skipping Chi.</>}
      {method === 'offset' && event === 'none' && <>With zero writes between requests, <code>OFFSET 2</code> works as expected and returns <strong>Chi and Dee</strong>. Try inserting Farah to see why real apps break.</>}
      {method === 'keyset' && event === 'insert' && <>Even with <strong>Farah</strong> inserted before Ben, the cursor filters strictly after <code>(&apos;2023-03-01&apos;, 2)</code>. Both Farah and Ben are ignored, so Page 2 cleanly returns <strong>Chi and Dee</strong>.</>}
      {method === 'keyset' && event === 'delete' && <>Even after <strong>Ada</strong> is deleted, the cursor still points at Ben&apos;s exact sort key <code>(&apos;2023-03-01&apos;, 2)</code>, so Page 2 cleanly returns <strong>Chi and Dee</strong> with zero skips.</>}
      {method === 'keyset' && event === 'none' && <>The keyset cursor jumps directly after <strong>Ben</strong> and returns <strong>Chi and Dee</strong>. Next page uses Dee&apos;s full cursor <code>(&apos;2024-06-01&apos;, 4)</code> so Eli is never skipped despite sharing the same date.</>}
    </p>
  </figure>
}

const bySalary = [
  { name: 'Gia', salary: 72000 },
  { name: 'Eli', salary: 75000 },
  { name: 'Ben', salary: 95000 },
  { name: 'Dee', salary: 95000 },
  { name: 'Chi', salary: 100000 },
  { name: 'Ada', salary: 120000 },
]

function WindowFrameVisual() {
  const [frameMode, setFrameMode] = useState<'ROWS' | 'RANGE'>('RANGE')
  const [cur, setCur] = useState(2) // Ben (tied with Dee at ₹95,000)
  const inFrame = (i: number) => frameMode === 'ROWS' ? i <= cur : bySalary[i].salary <= bySalary[cur].salary
  const runningSum = bySalary.filter((_, i) => inFrame(i)).reduce((s, r) => s + r.salary, 0)
  const includedCount = bySalary.filter((_, i) => inFrame(i)).length

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Window Frame Sliding Box: <code>ROWS</code> vs <code>RANGE</code> (Tied Salaries)</strong>
    </div>
    <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Ben and Dee tie at ₹95,000. Predict whether Ben&apos;s running sum includes Dee under SQL&apos;s default <code>RANGE</code> mode versus <code>ROWS</code> mode.</p>
    <div className="viz-tabs" role="group" aria-label="Window frame mode">
      {(['ROWS', 'RANGE'] as const).map((m) => (
        <button key={m} type="button" className="viz-tab" aria-pressed={frameMode === m} onClick={() => setFrameMode(m)}>
          {m}
        </button>
      ))}
    </div>
    <div className="win-strip">
      {bySalary.map((r, i) => (
        <button key={r.name} type="button" className="win-cell" data-in={inFrame(i)} data-cur={i === cur} onClick={() => setCur(i)}>
          <strong>{r.name}</strong>
          <span>₹{(r.salary / 1000).toFixed(0)}k</span>
        </button>
      ))}
    </div>
    <dl className="viz-hud">
      <div><dt>Current Row</dt><dd>{bySalary[cur].name} (₹{(bySalary[cur].salary / 1000).toFixed(0)}k)</dd></div>
      <div><dt>Mode</dt><dd>{frameMode} UNBOUNDED PRECEDING</dd></div>
      <div><dt>Rows in Frame</dt><dd>{includedCount}</dd></div>
      <div><dt>Running SUM</dt><dd>₹{(runningSum / 1000).toFixed(0)}k</dd></div>
    </dl>
    <p className="viz-note">Click <strong>Ben</strong> or <strong>Dee</strong> (both ₹95k). Under <strong>RANGE</strong> (the SQL default), equal sort keys are peers: both ₹95k rows enter the frame together (sum = ₹337k). Under <strong>ROWS</strong>, the frame stops strictly at the current row position (Ben = ₹242k, Dee = ₹337k).</p>
  </figure>
}

export function PartitionLab() {
  const [grouped, setGrouped] = useState(false)
  return <figure className="viz-card">
    <div className="viz-head"><strong>Engineering Salaries: <code>GROUP BY</code> vs <code>OVER (PARTITION BY)</code></strong></div>
    <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Engineering (dept 10) has Ada (₹120,000) and Chi (₹100,000). Before switching queries, predict how many rows each query outputs while computing the exact same ₹110,000 average.</p>
    <div className="viz-tabs" role="group" aria-label="Salary query">
      <button type="button" className="viz-tab" aria-pressed={grouped} onClick={() => setGrouped(true)}>GROUP BY (1 row)</button>
      <button type="button" className="viz-tab" aria-pressed={!grouped} onClick={() => setGrouped(false)}>OVER (PARTITION BY) (2 rows)</button>
    </div>
    <div className="table-wrap">
      <table><thead><tr>{!grouped && <><th>Name</th><th>Salary</th></>}<th>Department</th><th>Average</th></tr></thead>
        <tbody>{grouped ? <tr><td>10</td><td>₹110,000</td></tr> : bySalary.filter((row) => ['Ada', 'Chi'].includes(row.name)).map((row) =>
          <tr key={row.name}><td>{row.name}</td><td>₹{row.salary.toLocaleString('en-US')}</td><td>10</td><td>₹110,000</td></tr>)}</tbody>
      </table>
    </div>
    <p className="viz-note" role="status">{grouped ? 'GROUP BY collapses Ada and Chi into one summary row for department 10.' : 'Both employees keep their own row, and the ₹110,000 department average repeats beside each salary.'}</p>
  </figure>
}

export function OrderWindow() {
  const [current, setCurrent] = useState(0)
  const orders = [
    { id: 101, amount: 120, date: '2025-01-05' },
    { id: 103, amount: 80, date: '2025-01-12' },
  ]
  return <>
    <figure className="viz-card">
      <div className="viz-head"><strong>Read Ben&apos;s Kirana Orders in Date Order</strong></div>
      <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Ben (employee 2) has order 101 (₹120 on 2025-01-05) and order 103 (₹80 on 2025-01-12). Predict which value returns <code>NULL</code> on each row before selecting it.</p>
      <div className="viz-tabs" role="group" aria-label="Current order">
        {orders.map((o, i) => <button className="viz-tab" type="button" key={o.id} aria-pressed={current === i} onClick={() => setCurrent(i)}>
          Order {o.id} · ₹{o.amount} ({o.date})
        </button>)}
      </div>
      <dl className="viz-hud" aria-live="polite">
        <div><dt>Previous · LAG</dt><dd>{orders[current - 1] ? `₹${orders[current - 1].amount}` : 'NULL'}</dd></div>
        <div><dt>Current Bill</dt><dd>₹{orders[current].amount}</dd></div>
        <div><dt>Next · LEAD</dt><dd>{orders[current + 1] ? `₹${orders[current + 1].amount}` : 'NULL'}</dd></div>
        <div><dt>Running Total</dt><dd>{current === 0 ? '₹120' : '₹120 + ₹80 = ₹200'}</dd></div>
      </dl>
      <p className="viz-note">{current === 0 ? 'No order comes before 101, so LAG returns NULL. LEAD peeks ahead to order 103 (₹80).' : 'No order comes after 103, so LEAD returns NULL. LAG peeks back to order 101 (₹120).'}</p>
    </figure>
    <details className="trace-history"><summary>Explore a second example with tied salaries (ROWS vs RANGE)</summary><WindowFrameVisual /></details>
  </>
}
