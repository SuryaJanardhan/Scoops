import { useEffect, useId, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course } from '@scoops/core/course'

type Result = { columns: string[]; values: (string | number | null)[][]; limited: boolean }
type Response = { error: string } | { output: Result[] }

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
    job.postMessage(query)
  }

  return <div className="sql-exercise">
    <label htmlFor={editorId}>{prompt}</label>
    <textarea id={editorId} name="sql" spellCheck={false} autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} rows={4} />
    <div className="sql-tools">
      <button className="complete-button" type="button" onClick={run} disabled={running || !query.trim()}>{running ? 'Running…' : 'Run Query'}</button>
      <button className="complete-button" type="button" onClick={() => setQuery(starter)}>Reset Query</button>
    </div>
    <div role="status">
      {result && ('error' in result ? <p className="sql-error">{result.error}</p> : <>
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

createRoot(document.getElementById('root')!).render(<Course id="sql" practice={(items) => <section className="lesson-section">
  <h2>SQL Practice</h2>
  <p>Each run starts with a fresh copy of employees, departments, and orders.</p>
  <details className="sql-schema"><summary>Dataset Columns</summary>
    <ul>
      <li><code>departments(id, name)</code></li>
      <li><code>employees(id, name, department_id, manager_id, salary, hired_on)</code></li>
      <li><code>orders(id, employee_id, amount, placed_on)</code></li>
    </ul>
  </details>
  {items.map(([prompt, starter, solution]) => <Exercise key={prompt} prompt={prompt} starter={starter} solution={solution} />)}
</section>} />)
