import { useState } from 'react'

export function BinarySearchBar({ values, needle }: { values: number[]; needle: number }) {
  let lo = 0
  let hi = values.length
  const steps: { lo: number; hi: number; mid: number; cmp: string }[] = []
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const ok = values[mid] >= needle
    steps.push({ lo, hi, mid, cmp: ok ? `${values[mid]} ≥ ${needle} → hi = ${mid}` : `${values[mid]} < ${needle} → lo = ${mid + 1}` })
    if (ok) hi = mid
    else lo = mid + 1
  }
  const [stepIdx, setStepIdx] = useState(0)
  const clamped = Math.min(stepIdx, steps.length - 1)
  const s = steps[clamped]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Array Bar &amp; Half-Open Bounds <code>[{s.lo}, {s.hi})</code></strong>
      <div className="viz-tabs" role="group" aria-label="Search step">
        {steps.map((_, i) => (
          <button key={i} type="button" className="viz-tab" aria-pressed={clamped === i} onClick={() => setStepIdx(i)}>
            Step {i + 1}
          </button>
        ))}
      </div>
    </div>
    <div className="arr-bar">
      {values.map((v, i) => {
        const zone = i === s.mid ? 'mid' : i >= s.lo && i < s.hi ? 'active' : 'discard'
        const pins = [i === s.lo ? 'lo' : '', i === s.mid ? 'mid' : '', i === s.hi - 1 && i >= s.lo ? 'hi-1' : ''].filter(Boolean)
        return <div key={i} className="arr-cell" data-zone={zone}>
          <small>idx {i}</small>
          <strong>{v}</strong>
          {pins.length > 0 && <span className="pin">{pins.join(' · ')}</span>}
        </div>
      })}
    </div>
    <dl className="viz-hud">
      <div><dt>Active Range</dt><dd>[{s.lo}, {s.hi})</dd></div>
      <div><dt>Midpoint</dt><dd>idx {s.mid} ({values[s.mid]})</dd></div>
      <div><dt>Decision</dt><dd>{s.cmp}</dd></div>
      <div><dt>Final Answer</dt><dd>{lo === values.length ? `${lo} (end)` : `idx ${lo} (${values[lo]})`}</dd></div>
    </dl>
    <p className="viz-note">Dimmed cells are mathematically impossible answers and stay permanently excluded.</p>
  </figure>
}

const wordA = 'AC'
const wordB = 'ABC'

export function DpLcsGrid() {
  const m = wordA.length
  const n = wordB.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = wordA[i - 1] === wordB[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1])
    }
  }
  const [cell, setCell] = useState<[number, number]>([2, 3])
  const [r, c] = cell
  const match = r > 0 && c > 0 && wordA[r - 1] === wordB[c - 1]
  const isDep = (i: number, j: number) => {
    if (r === 0 || c === 0) return false
    if (match) return i === r - 1 && j === c - 1
    return (i === r - 1 && j === c) || (i === r && j === c - 1)
  }

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive 2D DP Dependency Grid — LCS(<code>"{wordA}"</code>, <code>"{wordB}"</code>)</strong>
    </div>
    <div style={{ overflowX: 'auto' }}>
      <table className="dp-grid">
        <thead>
          <tr><th></th><th>""</th>{wordB.split('').map((ch, j) => <th key={j}>{ch}</th>)}</tr>
        </thead>
        <tbody>
          {dp.map((row, i) => (
            <tr key={i}>
              <th>{i === 0 ? '""' : wordA[i - 1]}</th>
              {row.map((val, j) => (
                <td key={j}>
                  <button
                    type="button"
                    data-role={i === r && j === c ? 'cur' : isDep(i, j) ? 'dep' : 'idle'}
                    onClick={() => setCell([i, j])}
                    aria-label={`dp[${i}][${j}] = ${val}`}
                  >
                    {val}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <dl className="viz-hud">
      <div><dt>Selected Cell</dt><dd>dp[{r}][{c}] = {dp[r][c]}</dd></div>
      <div><dt>Rule</dt><dd>{r === 0 || c === 0 ? 'Base case = 0' : match ? `Match '${wordA[r - 1]}' → ↖ + 1` : `Mismatch → max(↑, ←)`}</dd></div>
    </dl>
    <p className="viz-note">Click any cell to highlight its exact dependency cells in green (<code>↖</code> diagonal on match, <code>↑ / ←</code> top &amp; left on mismatch).</p>
  </figure>
}
