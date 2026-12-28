import { useState } from 'react'

const stages = [
  { id: 'FROM', sql: 'FROM orders', rows: ['101 (emp 2, 120)', '102 (emp 4, 220)', '103 (emp 2, 80)', '104 (emp 3, 220)', '105 (emp 4, 60)', '106 (emp 3, 170)'], count: '6 rows' },
  { id: 'WHERE', sql: 'WHERE amount > 100', rows: ['101 (emp 2, 120)', '102 (emp 4, 220)', '104 (emp 3, 220)', '106 (emp 3, 170)'], count: '4 rows kept' },
  { id: 'GROUP BY', sql: 'GROUP BY employee_id', rows: ['emp 2 → [101]', 'emp 3 → [104, 106]', 'emp 4 → [102]'], count: '3 groups' },
  { id: 'HAVING', sql: 'HAVING COUNT(*) > 1', rows: ['emp 3 → [104, 106]'], count: '1 group kept' },
  { id: 'SELECT', sql: 'SELECT employee_id, COUNT(*) AS count', rows: ['(3, 2)'], count: '1 projected row' },
  { id: 'ORDER BY', sql: 'ORDER BY count DESC', rows: ['(3, 2)'], count: 'Final output' },
] as const

const totals = [
  stages[0],
  { ...stages[1], sql: 'WHERE amount >= 100' },
  { id: 'GROUP BY', sql: 'GROUP BY employee_id', rows: ['Ben · 120', 'Chi · 220 + 170 = 390', 'Dee · 220'], count: '3 groups' },
  { id: 'HAVING', sql: 'HAVING SUM(amount) >= 250', rows: ['Chi · 390'], count: '1 group kept' },
  { id: 'SELECT', sql: 'SELECT employee_id, SUM(amount) AS total', rows: ['3 · 390'], count: '1 row' },
]

export function LogicalPipeline({ aggregate = false }: { aggregate?: boolean }) {
  const [step, setStep] = useState(0)
  const pipeline = aggregate ? totals : stages
  const s = pipeline[step]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Logical SQL Execution Pipeline</strong>
      <div className="viz-tabs" role="group" aria-label="Execution stage">
        {pipeline.map((st, i) => (
          <button key={st.id} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>{st.id}</button>
        ))}
      </div>
    </div>
    <p className="viz-note">{aggregate
      ? 'Follow Chi’s orders 104 and 106. WHERE keeps each amount, GROUP BY brings them together, and HAVING checks their sum.'
      : 'Start at FROM with six orders. Choose each clause to see which rows reach the next operation. Employee 3 has two qualifying orders.'}</p>
    <dl className="viz-hud">
      <div><dt>Active Clause</dt><dd>{s.sql}</dd></div>
      <div><dt>Intermediate State</dt><dd>{s.count}</dd></div>
    </dl>
    <div className="arr-bar" style={{ justifyContent: 'flex-start' }}>
      {s.rows.map((r) => <div key={r} className="arr-cell" data-zone="found" style={{ minWidth: 118 }}><strong style={{ fontSize: 12 }}>{r}</strong></div>)}
    </div>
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
    <dl className="viz-hud">
      <div><dt>Expression Result</dt><dd>{out === 'NULL' ? 'UNKNOWN (NULL)' : out}</dd></div>
      <div><dt>WHERE Clause Decision</dt><dd>{out === 'TRUE' ? 'KEEP ROW' : 'DROP ROW'}</dd></div>
    </dl>
  </figure>
}
