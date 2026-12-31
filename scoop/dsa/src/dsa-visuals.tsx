import { useState } from 'react'

export function BinarySearchBar({
  values,
  needle,
  label = 'College Admissions Roll Numbers',
}: {
  values: number[]
  needle: number
  label?: string
}) {
  let lo = 0
  let hi = values.length
  const steps: { lo: number; hi: number; mid: number; cmp: string; ok: boolean }[] = []
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const ok = values[mid] >= needle
    steps.push({
      lo,
      hi,
      mid,
      ok,
      cmp: ok ? `${values[mid]} ≥ ${needle} → hi = ${mid}` : `${values[mid]} < ${needle} → lo = ${mid + 1}`,
    })
    if (ok) hi = mid
    else lo = mid + 1
  }
  const [stepIdx, setStepIdx] = useState(0)
  const clamped = Math.min(stepIdx, Math.max(0, steps.length - 1))
  const s = steps[clamped]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>{label} · <code>[{s ? s.lo : lo}, {s ? s.hi : hi})</code></strong>
        <div className="viz-tabs" role="group" aria-label="Search step">
          {steps.map((st, i) => (
            <button
              key={i}
              type="button"
              className="viz-tab"
              aria-pressed={clamped === i}
              onClick={() => setStepIdx(i)}
            >
              Mid {st.mid} ({values[st.mid]})
            </button>
          ))}
        </div>
      </div>
      <div className="arr-bar" aria-label={`Array of roll numbers ${values.join(', ')}`}>
        {values.map((v, i) => {
          const zone = s
            ? i === s.mid
              ? 'mid'
              : i >= s.lo && i < s.hi
                ? 'active'
                : 'discard'
            : 'discard'
          const pins = s
            ? [i === s.lo ? 'lo' : '', i === s.mid ? 'mid' : '', i === s.hi - 1 && i >= s.lo ? 'hi-1' : ''].filter(Boolean)
            : []
          const ok = v >= needle
          return (
            <div key={i} className="arr-cell" data-zone={zone}>
              <small>idx {i}</small>
              <strong>{v}</strong>
              <small>{ok ? '≥ target' : '< target'}</small>
              {pins.length > 0 && <span className="pin">{pins.join(' · ')}</span>}
            </div>
          )
        })}
      </div>
      <div aria-label="Monotone feasibility strip" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>
        {values.map((v, i) => {
          const ok = v >= needle
          return (
            <span
              key={i}
              style={{
                padding: '2px 7px',
                borderRadius: 999,
                border: `1px solid ${ok ? 'var(--sage)' : 'var(--line)'}`,
                background: ok ? 'var(--takeaway-bg)' : 'var(--section-well)',
                color: ok ? 'var(--sage)' : 'var(--muted)',
              }}
            >
              {v}: {ok ? 'Yes' : 'No'}
            </span>
          )
        })}
      </div>
      <dl className="viz-hud">
        <div><dt>Active Range</dt><dd>{s ? `[${s.lo}, ${s.hi})` : `[${lo}, ${hi})`}</dd></div>
        <div><dt>Midpoint</dt><dd>{s ? `idx ${s.mid} (${values[s.mid]})` : 'Done'}</dd></div>
        <div><dt>Decision</dt><dd>{s ? s.cmp : 'Bounds met'}</dd></div>
        <div><dt>Lower Bound</dt><dd>{lo === values.length ? `${lo} (past end)` : `idx ${lo} (${values[lo]})`}</dd></div>
      </dl>
      <p className="viz-note">
        The strip turns monotonically from <strong>No</strong> (&lt; {needle}) to <strong>Yes</strong> (≥ {needle}), matching the same rule used in search-on-answer problems. Dimmed cells stay permanently excluded.
      </p>
    </figure>
  )
}

const wordA = 'AC'
const wordB = 'ABC'

export function DpLcsGrid() {
  const m = wordA.length
  const n = wordB.length
  const dp = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = wordA[i - 1] === wordB[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1])
    }
  }

  const pathKeys = new Set<string>()
  const matchKeys = new Set<string>()
  let ti = m
  let tj = n
  const recovered: string[] = []
  while (ti > 0 && tj > 0) {
    pathKeys.add(`${ti},${tj}`)
    if (wordA[ti - 1] === wordB[tj - 1]) {
      matchKeys.add(`${ti},${tj}`)
      recovered.unshift(wordA[ti - 1])
      ti -= 1
      tj -= 1
    } else if (dp[ti - 1][tj] >= dp[ti][tj - 1]) {
      ti -= 1
    } else {
      tj -= 1
    }
  }
  pathKeys.add(`${ti},${tj}`)

  const [cell, setCell] = useState<[number, number]>([2, 3])
  const [showPath, setShowPath] = useState(true)
  const [r, c] = cell
  const match = r > 0 && c > 0 && wordA[r - 1] === wordB[c - 1]
  const isDep = (i: number, j: number) => {
    if (r === 0 || c === 0) return false
    if (match) return i === r - 1 && j === c - 1
    return (i === r - 1 && j === c) || (i === r && j === c - 1)
  }

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>2D DP Dependency &amp; Traceback Grid: LCS(<code>"{wordA}"</code>, <code>"{wordB}"</code>)</strong>
        <div className="viz-tabs" role="group" aria-label="Grid overlay">
          <button type="button" className="viz-tab" aria-pressed={showPath} onClick={() => setShowPath((p) => !p)}>
            {showPath ? 'Traceback path: On' : 'Traceback path: Off'}
          </button>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="dp-grid">
          <thead>
            <tr><th aria-label="row prefix" /><th>""</th>{wordB.split('').map((ch, j) => <th key={j}>{ch}</th>)}</tr>
          </thead>
          <tbody>
            {dp.map((row, i) => (
              <tr key={i}>
                <th>{i === 0 ? '""' : wordA[i - 1]}</th>
                {row.map((val, j) => {
                  const key = `${i},${j}`
                  const isCurrent = i === r && j === c
                  const role = isCurrent ? 'cur' : isDep(i, j) ? 'dep' : 'idle'
                  const onPath = showPath && pathKeys.has(key)
                  const isMatchCell = i > 0 && j > 0 && wordA[i - 1] === wordB[j - 1]
                  return (
                    <td key={j}>
                      <button
                        type="button"
                        data-role={role}
                        onClick={() => setCell([i, j])}
                        aria-label={`dp[${i}][${j}] = ${val}${isMatchCell ? ' match' : ''}`}
                        style={{
                          width: 54,
                          height: 48,
                          display: 'grid',
                          placeItems: 'center',
                          outline: onPath && !isCurrent ? '2px dashed var(--accent-strong)' : undefined,
                          outlineOffset: -3,
                        }}
                      >
                        <span style={{ lineHeight: 1 }}>{val}</span>
                        <small style={{ fontSize: 8.5, lineHeight: 1, color: 'var(--muted)' }}>
                          {i === 0 || j === 0 ? 'base' : isMatchCell ? '↖+1' : '↑/←'}
                        </small>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="viz-hud">
        <div><dt>Selected Cell</dt><dd>dp[{r}][{c}] = {dp[r][c]}</dd></div>
        <div><dt>Rule</dt><dd>{r === 0 || c === 0 ? 'Base case = 0' : match ? `Match '${wordA[r - 1]}' → ↖ + 1` : 'Skip → max(↑, ←)'}</dd></div>
        <div><dt>Recovered LCS</dt><dd>"{recovered.join('')}" (len {dp[m][n]})</dd></div>
      </dl>
      <p className="viz-note">
        Click any cell to inspect its dependencies (green). Dashed cells trace backward from <code>dp[2][3]</code>, collecting matched characters <code>{Array.from(matchKeys).join(' → ')}</code> to rebuild <strong>"{recovered.join('')}"</strong>.
      </p>
    </figure>
  )
}
