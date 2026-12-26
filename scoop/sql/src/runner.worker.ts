import initSqlJs, { type Database } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { dataset } from './dataset.mjs'

type Result = { columns: string[]; values: (string | number | null)[][]; limited: boolean }
type Request = string | { query: string; solution?: string }

const ready = initSqlJs({ locateFile: () => wasmUrl })

function runStatements(database: Database, sql: string): Result[] {
  const output: Result[] = []
  for (const statement of database.iterateStatements(sql)) {
    const values: (string | number | null)[][] = []
    while (statement.step()) {
      values.push(statement.get().map((value) => value instanceof Uint8Array ? `Blob (${value.length} bytes)` : value))
      if (values.length === 101) break
    }
    const columns = statement.getColumnNames()
    const limited = values.length === 101
    if (columns.length) output.push({ columns, values: limited ? values.slice(0, 100) : values, limited })
  }
  return output
}

function sameResult(actual: Result | undefined, expected: Result | undefined): { passed: boolean; message: string } {
  if (!expected) return { passed: true, message: 'Executed successfully.' }
  if (!actual) return { passed: false, message: 'No result rows returned. Make sure your query ends with a SELECT.' }
  if (actual.columns.length !== expected.columns.length) {
    return { passed: false, message: `Expected ${expected.columns.length} columns, got ${actual.columns.length}.` }
  }
  if (actual.values.length !== expected.values.length) {
    return { passed: false, message: `Expected ${expected.values.length} ${expected.values.length === 1 ? 'row' : 'rows'}, got ${actual.values.length}.` }
  }
  const norm = (row: (string | number | null)[]) => row.map((v) => v === null ? '__NULL__' : String(v)).join('\u0000')
  const aRows = actual.values.map(norm)
  const eRows = expected.values.map(norm)
  const exact = aRows.every((r, i) => r === eRows[i])
  if (exact) return { passed: true, message: `PASS — matches expected output (${actual.values.length} ${actual.values.length === 1 ? 'row' : 'rows'}).` }
  const aSorted = [...aRows].sort()
  const eSorted = [...eRows].sort()
  if (aSorted.every((r, i) => r === eSorted[i])) {
    return { passed: false, message: 'Right rows, different order. Check your ORDER BY clause.' }
  }
  return { passed: false, message: 'Result values do not match the expected output yet.' }
}

self.addEventListener('message', async ({ data }: MessageEvent<Request>) => {
  const query = typeof data === 'string' ? data : data.query
  const solution = typeof data === 'string' ? undefined : data.solution
  try {
    const SQL = await ready
    const userDb = new SQL.Database()
    try {
      userDb.run(dataset)
      const output = runStatements(userDb, query)
      let check: { passed: boolean; message: string } | undefined
      if (solution) {
        const expectedDb = new SQL.Database()
        try {
          expectedDb.run(dataset)
          const expectedOutput = runStatements(expectedDb, solution)
          check = sameResult(output.at(-1), expectedOutput.at(-1))
        } finally {
          expectedDb.close()
        }
      }
      self.postMessage({ output, check })
    } finally {
      userDb.close()
    }
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) })
  }
})
