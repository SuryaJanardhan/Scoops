import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { dataset } from './dataset.mjs'

const ready = initSqlJs({ locateFile: () => wasmUrl })

self.addEventListener('message', async ({ data }: MessageEvent<string>) => {
  try {
    const SQL = await ready
    const database = new SQL.Database()
    try {
      database.run(dataset)
      const output = []
      for (const statement of database.iterateStatements(data)) {
        const values = []
        while (statement.step()) {
          values.push(statement.get().map((value) => value instanceof Uint8Array ? `Blob (${value.length} bytes)` : value))
          if (values.length === 100) {
            break
          }
        }
        const columns = statement.getColumnNames()
        if (columns.length) output.push({ columns, values, limited: values.length === 100 })
      }
      self.postMessage({ output })
    } finally {
      database.close()
    }
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) })
  }
})
