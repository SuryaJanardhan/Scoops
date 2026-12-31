import { useEffect, useId, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { PartitionLab, JoinMatcher, OrderWindow, PaginationDriftVisual } from './sql-visuals'
import { LogicalPipeline, NullTruthWidget } from './extra-visuals'

type Result = { columns: string[]; values: (string | number | null)[][]; limited: boolean }
type Check = { passed: boolean; message: string }
type Response = { error: string } | { output: Result[]; check?: Check }

const seedTables = [
  {
    name: 'departments',
    columns: ['id', 'name'],
    rows: [
      [10, 'Engineering'],
      [20, 'Sales'],
      [30, 'Support'],
      [40, 'Operations'],
    ],
  },
  {
    name: 'employees',
    columns: ['id', 'name', 'department_id', 'manager_id', 'salary', 'hired_on'],
    rows: [
      [1, 'Ada', 10, null, 120000, '2023-01-10'],
      [2, 'Ben', 20, null, 95000, '2023-03-01'],
      [3, 'Chi', 10, 1, 100000, '2024-02-15'],
      [4, 'Dee', 20, 2, 95000, '2024-06-01'],
      [5, 'Eli', 30, null, 75000, '2024-06-01'],
      [6, 'Gia', null, 1, 72000, '2025-01-10'],
    ],
  },
  {
    name: 'orders',
    columns: ['id', 'employee_id', 'amount', 'placed_on'],
    rows: [
      [101, 2, 120, '2025-01-05'],
      [102, 4, 220, '2025-01-08'],
      [103, 2, 80, '2025-01-12'],
      [104, 3, 220, '2025-02-01'],
      [105, 4, 60, '2025-02-07'],
      [106, 3, 170, '2025-02-08'],
    ],
  },
] as const

function Exercise({ prompt, starter, solution }: { prompt: string; starter: string; solution: string }) {
  const editorId = useId()
  const [query, setQuery] = useState(starter)
  const [result, setResult] = useState<Response>()
  const [running, setRunning] = useState(false)
  const worker = useRef<Worker | undefined>(undefined)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => {
    worker.current?.terminate()
    window.clearTimeout(timer.current)
  }, [])

  function run() {
    setRunning(true)
    setResult(undefined)
    const job = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    worker.current = job
    const finish = (response: Response) => {
      if (worker.current !== job) return
      worker.current = undefined
      job.terminate()
      window.clearTimeout(timer.current)
      setResult(response)
      setRunning(false)
    }
    job.onmessage = (event: MessageEvent<Response>) => finish(event.data)
    job.onerror = () => finish({ error: 'The SQL engine could not start. Reload the lesson and try again.' })
    timer.current = window.setTimeout(() => finish({ error: 'The query exceeded five seconds. Try a smaller input or add a limit.' }), 5000)
    job.postMessage({ query, solution })
  }

  return <div className="sql-exercise">
    <label htmlFor={editorId}>{prompt}</label>
    <textarea id={editorId} name="sql" spellCheck={false} autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} rows={4} />
    <div className="sql-tools">
      <button className="complete-button" type="button" onClick={run} disabled={running || !query.trim()}>{running ? 'Running…' : 'Run Query'}</button>
      <button className="complete-button" type="button" onClick={() => { setQuery(starter); setResult(undefined) }}>Reset Query</button>
    </div>
    <div role="status">
      {result && ('error' in result ? <p className="sql-error">{result.error}</p> : <>
        {result.check && <p className={result.check.passed ? 'sql-check-pass' : 'sql-check-fail'}>{result.check.message}</p>}
        {result.output.length === 0 && <p>Statement completed. Add a SELECT to see rows.</p>}
        {result.output.map(({ columns, values, limited }, index) => <div className="table-wrap" key={index} role="region" aria-label={`Query result ${index + 1}`} tabIndex={0}>
          <table><caption>{limited ? 'Showing up to 100 rows' : `${values.length} ${values.length === 1 ? 'row' : 'rows'}`}</caption>
            <thead><tr>{columns.map((column, position) => <th key={position} scope="col">{column}</th>)}</tr></thead>
            <tbody>{values.map((row, position) => <tr key={position}>{row.map((cell, index) => <td key={index}>{cell === null ? <code>NULL</code> : cell}</td>)}</tr>)}</tbody>
          </table>
        </div>)}
      </>)}
    </div>
    <details><summary>Example Solution</summary><pre><code>{solution}</code></pre></details>
  </div>
}

createRoot(document.getElementById('root')!).render(<Course id="sql" custom={(lesson) => {
  if (lesson.id === 'outer-joins' || lesson.id === 'inner-cross-join') return { body: <Reading lesson={lesson} visual={<JoinMatcher initial={lesson.id === 'inner-cross-join' ? 'INNER' : 'LEFT'} />} /> }
  if (lesson.id === 'over-partition') return { body: <Reading lesson={lesson} visual={<PartitionLab />} /> }
  if (lesson.id === 'lag-lead-running-totals') return { body: <Reading lesson={lesson} visual={<OrderWindow />} /> }
  if (lesson.id === 'sql-logical-order' || lesson.id === 'group-by-having') return { body: <Reading lesson={lesson} visual={<LogicalPipeline aggregate={lesson.id === 'group-by-having'} />} /> }
  if (lesson.id === 'null-three-valued-logic') return { body: <Reading lesson={lesson} visual={<NullTruthWidget />} /> }
  if (lesson.id === 'order-limit-offset' || lesson.id === 'keyset-pagination') return { body: <Reading lesson={lesson} visual={<PaginationDriftVisual initial={lesson.id === 'keyset-pagination' ? 'keyset' : 'offset'} />} /> }
}} practice={(items) => <section className="lesson-section">
  <h2>SQL Practice</h2>
  <p>Each run starts with a fresh copy of <code>departments</code>, <code>employees</code> (monthly salaries in ₹), and <code>orders</code> (kirana shop orders in ₹) and checks your output automatically.</p>
  <details className="sql-schema"><summary>View Seed Tables &amp; Columns (3 tables)</summary>
    <div className="seed-grid">
      {seedTables.map(({ name, columns, rows }) => <div className="table-wrap" key={name} role="region" aria-label={`${name} seed table`} tabIndex={0}>
        <table>
          <caption><code>{name}({columns.join(', ')})</code></caption>
          <thead><tr>{columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
          <tbody>{rows.map((row, idx) => <tr key={idx}>{row.map((cell, i) => <td key={i}>{cell === null ? <code>NULL</code> : cell}</td>)}</tr>)}</tbody>
        </table>
      </div>)}
    </div>
  </details>
  {items.map(([prompt, starter, solution]) => <Exercise key={prompt} prompt={prompt} starter={starter} solution={solution} />)}
</section>} />)
