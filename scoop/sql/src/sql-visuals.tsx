import { useState } from 'react'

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

export function JoinMatcher() {
  const [mode, setMode] = useState<JoinType>('LEFT')
  const matchedEmp = (e: typeof emps[number]) => e.dept !== null
  const matchedDept = (d: typeof depts[number]) => emps.some((e) => e.dept === d.id)
  const rowCount = mode === 'INNER' ? 5 : mode === 'LEFT' ? 6 : mode === 'RIGHT' ? 6 : mode === 'FULL' ? 7 : 24
  const summary: Record<JoinType, string> = {
    INNER: 'Only matched pairs survive. Gia (NULL dept) and Operations (no employees) are both dropped.',
    LEFT: 'Every employee survives. Gia keeps her row with NULL department columns; Operations is dropped.',
    RIGHT: 'Every department survives. Operations appears with NULL employee columns; Gia is dropped.',
    FULL: 'Both unmatched sides survive with NULL padding on the missing side (Gia AND Operations).',
    CROSS: 'Cartesian product: every employee pairs with every department (6 × 4 = 24 rows).',
  }

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive Join Row-Match Highlighter</strong>
      <div className="viz-tabs" role="group" aria-label="Join type">
        {(['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'] as const).map((j) => (
          <button key={j} type="button" className="viz-tab" aria-pressed={mode === j} onClick={() => setMode(j)}>
            {j}
          </button>
        ))}
      </div>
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
      <div><dt>Gia (NULL dept)</dt><dd>{mode === 'INNER' || mode === 'RIGHT' ? 'Dropped' : 'Kept'}</dd></div>
      <div><dt>Operations (empty)</dt><dd>{mode === 'INNER' || mode === 'LEFT' ? 'Dropped' : 'Kept'}</dd></div>
    </dl>
    <p className="viz-note">{summary[mode]}</p>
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

export function WindowFrameVisual() {
  const [frameMode, setFrameMode] = useState<'ROWS' | 'RANGE'>('RANGE')
  const [cur, setCur] = useState(2) // Ben (tied with Dee at 95,000!)
  const inFrame = (i: number) => frameMode === 'ROWS' ? i <= cur : bySalary[i].salary <= bySalary[cur].salary
  const runningSum = bySalary.filter((_, i) => inFrame(i)).reduce((s, r) => s + r.salary, 0)
  const includedCount = bySalary.filter((_, i) => inFrame(i)).length

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Window Frame Sliding Box — <code>ROWS</code> vs <code>RANGE</code> (Tied Salaries!)</strong>
      <div className="viz-tabs" role="group" aria-label="Window frame mode">
        {(['ROWS', 'RANGE'] as const).map((m) => (
          <button key={m} type="button" className="viz-tab" aria-pressed={frameMode === m} onClick={() => setFrameMode(m)}>
            {m}
          </button>
        ))}
      </div>
    </div>
    <div className="win-strip">
      {bySalary.map((r, i) => (
        <button key={r.name} type="button" className="win-cell" data-in={inFrame(i)} data-cur={i === cur} onClick={() => setCur(i)}>
          <strong>{r.name}</strong>
          <span>{(r.salary / 1000).toFixed(0)}k</span>
        </button>
      ))}
    </div>
    <dl className="viz-hud">
      <div><dt>Current Row</dt><dd>{bySalary[cur].name} ({(bySalary[cur].salary / 1000).toFixed(0)}k)</dd></div>
      <div><dt>Mode</dt><dd>{frameMode} UNBOUNDED PRECEDING</dd></div>
      <div><dt>Rows in Frame</dt><dd>{includedCount}</dd></div>
      <div><dt>Running SUM</dt><dd>{(runningSum / 1000).toFixed(0)}k</dd></div>
    </dl>
    <p className="viz-note">Click <strong>Ben</strong> or <strong>Dee</strong> (both 95k). Under <strong>RANGE</strong> (the SQL default), equal sort keys are peers — both 95k rows enter the frame together (sum = 337k). Under <strong>ROWS</strong>, the frame stops strictly at the current row position (Ben = 242k, Dee = 337k).</p>
  </figure>
}
