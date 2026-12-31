import { useState } from 'react'

const stages = [
  { id: 'FROM', sql: 'FROM orders', rows: ['101 (Ben, ₹120)', '102 (Dee, ₹220)', '103 (Ben, ₹80)', '104 (Chi, ₹220)', '105 (Dee, ₹60)', '106 (Chi, ₹170)'], count: '6 rows loaded', note: 'Start with all six kirana shop orders (101 through 106).' },
  { id: 'WHERE', sql: 'WHERE amount > 100', rows: ['101 (Ben, ₹120)', '102 (Dee, ₹220)', '104 (Chi, ₹220)', '106 (Chi, ₹170)'], count: '4 rows kept (dropped 103, 105)', note: 'Removes individual bills of ₹100 or less: 103 (₹80) and 105 (₹60).' },
  { id: 'GROUP BY', sql: 'GROUP BY employee_id', rows: ['Ben (2) → [101]', 'Chi (3) → [104, 106]', 'Dee (4) → [102]'], count: '3 groups formed', note: 'Clusters the 4 surviving orders by employee_id.' },
  { id: 'HAVING', sql: 'HAVING COUNT(*) > 1', rows: ['Chi (3) → [104, 106]'], count: '1 group kept', note: 'Drops Ben (1 order) and Dee (1 order); only Chi has more than 1.' },
  { id: 'SELECT', sql: 'SELECT employee_id, COUNT(*) AS count', rows: ['employee_id=3, count=2'], count: '1 projected row', note: 'Creates the alias count here (too late to use inside WHERE).' },
  { id: 'ORDER BY', sql: 'ORDER BY count DESC', rows: ['employee_id=3, count=2'], count: 'Final output', note: 'Sorts the final projected row using the count alias.' },
] as const

const totals = [
  stages[0],
  { id: 'WHERE', sql: 'WHERE amount >= 100', rows: ['101 (Ben, ₹120)', '102 (Dee, ₹220)', '104 (Chi, ₹220)', '106 (Chi, ₹170)'], count: '4 rows kept (dropped 103, 105)', note: 'Individual-row filter removes order 103 (₹80) and order 105 (₹60) before grouping.' },
  { id: 'GROUP BY', sql: 'GROUP BY employee_id', rows: ['Ben (2) → ₹120', 'Chi (3) → ₹220 + ₹170 = ₹390', 'Dee (4) → ₹220'], count: '3 employee totals', note: 'Sums the qualifying orders for each employee separately.' },
  { id: 'HAVING', sql: 'HAVING SUM(amount) >= 250', rows: ['Chi (3) → ₹390'], count: '1 group kept', note: 'Group filter drops Ben (₹120) and Dee (₹220), keeping only Chi (₹390).' },
  { id: 'SELECT', sql: 'SELECT employee_id, SUM(amount) AS total', rows: ['employee_id=3, total=₹390'], count: '1 final row', note: 'Projects the surviving group total as the final output.' },
] as const

export function LogicalPipeline({ aggregate = false }: { aggregate?: boolean }) {
  const [step, setStep] = useState(0)
  const pipeline = aggregate ? totals : stages
  const s = pipeline[step]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Logical SQL Execution Pipeline</strong>
    </div>
    <p className="viz-note">
      {aggregate
        ? <><strong>Setup &amp; Prediction:</strong> Six kirana shop orders enter <code>FROM orders</code>. Before clicking through, predict which order IDs <code>WHERE amount &gt;= 100</code> drops and which employee survives <code>HAVING SUM(amount) &gt;= 250</code>.</>
        : <><strong>Setup &amp; Prediction:</strong> Six kirana shop orders enter <code>FROM orders</code>. Predict at which stage individual orders turn into employee groups, and why <code>WHERE</code> cannot reference the alias <code>count</code>.</>}
    </p>
    <div className="viz-tabs" role="group" aria-label="Execution stage">
      {pipeline.map((st, i) => (
        <button key={st.id} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>{st.id}</button>
      ))}
    </div>
    <dl className="viz-hud" aria-live="polite">
      <div><dt>Active Clause</dt><dd>{s.sql}</dd></div>
      <div><dt>Intermediate State</dt><dd>{s.count}</dd></div>
    </dl>
    <div className="arr-bar" style={{ justifyContent: 'flex-start' }}>
      {s.rows.map((r) => <div key={r} className="arr-cell" data-zone="found" style={{ minWidth: 118 }}><strong style={{ fontSize: 12 }}>{r}</strong></div>)}
    </div>
    <p className="viz-note">{s.note}</p>
  </figure>
}

type Tri = 'TRUE' | 'FALSE' | 'NULL'

export function NullTruthWidget() {
  const [a, setA] = useState<Tri>('NULL')
  const [op, setOp] = useState<'AND' | 'OR' | '=' | 'IS NULL'>('=')
  const [b, setB] = useState<Tri>('NULL')
  const evalTri = (): Tri => {
    if (op === 'IS NULL') return a === 'NULL' ? 'TRUE' : 'FALSE'
    if (op === '=') return a === 'NULL' || b === 'NULL' ? 'NULL' : a === b ? 'TRUE' : 'FALSE'
    if (op === 'AND') {
      if (a === 'FALSE' || b === 'FALSE') return 'FALSE'
      if (a === 'TRUE' && b === 'TRUE') return 'TRUE'
      return 'NULL'
    }
    if (a === 'TRUE' || b === 'TRUE') return 'TRUE'
    if (a === 'FALSE' && b === 'FALSE') return 'FALSE'
    return 'NULL'
  }
  const out = evalTri()
  return <figure className="viz-card">
    <div className="viz-head"><strong>Interactive 3-Valued Logic (<code>NULL</code>) Explorer</strong></div>
    <p className="viz-note"><strong>Setup &amp; Prediction:</strong> Take Gia, whose <code>department_id</code> is <code>NULL</code>. Compare <code>NULL = NULL</code> with <code>NULL IS NULL</code> and predict which result passes <code>WHERE</code>.</p>
    <div className="viz-tabs" style={{ alignItems: 'center' }}>
      <select className="viz-tab" aria-label="Left operand" value={a} onChange={(e) => setA(e.target.value as Tri)}>
        <option value="TRUE">TRUE</option><option value="FALSE">FALSE</option><option value="NULL">NULL</option>
      </select>
      <select className="viz-tab" aria-label="Operator" value={op} onChange={(e) => setOp(e.target.value as typeof op)}>
        <option value="=">=</option><option value="AND">AND</option><option value="OR">OR</option><option value="IS NULL">IS NULL</option>
      </select>
      {op !== 'IS NULL' && <select className="viz-tab" aria-label="Right operand" value={b} onChange={(e) => setB(e.target.value as Tri)}>
        <option value="TRUE">TRUE</option><option value="FALSE">FALSE</option><option value="NULL">NULL</option>
      </select>}
    </div>
    <dl className="viz-hud" aria-live="polite">
      <div><dt>Expression Result</dt><dd>{out === 'NULL' ? 'UNKNOWN (NULL)' : out}</dd></div>
      <div><dt>WHERE Clause Decision</dt><dd>{out === 'TRUE' ? 'KEEP ROW' : 'DROP ROW'}</dd></div>
    </dl>
    <p className="viz-note">{out === 'TRUE' ? 'Only a strictly TRUE result keeps the row in WHERE.' : out === 'FALSE' ? 'FALSE excludes the row, just as 10 <> 10 excludes Ada.' : 'UNKNOWN behaves like FALSE inside WHERE, so Gia vanishes unless you test IS NULL.'}</p>
  </figure>
}
