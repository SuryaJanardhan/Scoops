import { useState } from 'react'

export function DijkstraGraph() {
  const [via, setVia] = useState(1)
  const cost = 2 + via
  const useB = cost <= 5
  const direct = cost >= 5
  return <figure className="viz-card">
    <figcaption>When Does the Detour Through B Win?</figcaption>
    <p className="viz-note">The number on each road is its cost. The highlighted roads give a cheapest path from A to C. Change the cost of the last road to see when the answer changes.</p>
    <label className="lab-range">B to C · {via}
      <input type="range" min="1" max="6" value={via} onChange={event => setVia(Number(event.target.value))} />
    </label>
    <svg viewBox="0 0 320 144" role="img" aria-label={`Direct route costs 5. Via B costs ${cost}.`}>
      <path d="M34 110 L160 29 L286 110" fill="none" stroke={useB ? 'var(--sage)' : 'var(--muted)'} strokeWidth={useB ? 4 : 1} />
      <path d="M34 110 H286" stroke={direct ? 'var(--sage)' : 'var(--muted)'} strokeWidth={direct ? 4 : 1} />
      <g textAnchor="middle" fontSize="14" fill="var(--strong)">
        <text x="82" y="58">2</text><text x="238" y="58">{via}</text><text x="160" y="133">5</text>
        {['A','B','C'].map((label,i) => <g key={label} transform={`translate(${34 + i*126},${i===1 ? 29 : 110})`}>
          <circle r="20" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" /><text y="5">{label}</text>
        </g>)}
      </g>
    </svg>
    <p role="status" className="viz-note">A → B → C costs 2 + {via} = {cost}. {cost === 5 ? 'Both routes tie.' : useB ? 'Replace the tentative distance of 5 with '+cost+'.' : 'Keep the direct route at 5.'} The worked example below uses B → C = 1.</p>
  </figure>
}

const winArr = [2, 3, 1, 2, 4, 3]
export function SlidingWindowBar() {
  const [step, setStep] = useState(0)
  const states = [
    { l: 0, r: 2, note: 'Sum 6 < 7: expand right pointer.' },
    { l: 0, r: 3, note: 'Sum 8 ≥ 7: record len 4, try shrinking left.' },
    { l: 1, r: 3, note: 'Sum 6 < 7: stop shrinking, expand right.' },
    { l: 1, r: 4, note: 'Add 4 to reach 10. Try dropping 3.' },
    { l: 2, r: 4, note: 'The sum is exactly 7. The best length so far is 3.' },
    { l: 3, r: 4, note: 'Removing 1 leaves 6. Expand again.' },
    { l: 3, r: 5, note: 'Adding 3 gives 9. Removing 2 still leaves 7.' },
    { l: 4, r: 5, note: 'The pair [4, 3] sums to 7. No single value reaches 7, so length 2 is optimal.' },
  ]
  const s = states[step]
  const sum = winArr.slice(s.l, s.r + 1).reduce((a, b) => a + b, 0)
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Sliding Window (Target Sum ≥ 7)</strong>
      <div className="viz-tabs" role="group" aria-label="Window step">
        {states.map(({ l, r }, i) => <button key={i} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>Indices {l}–{r}</button>)}
      </div>
    </div>
    <div className="arr-bar">
      {winArr.map((v, i) => {
        const active = i >= s.l && i <= s.r
        const pins = [i === s.l ? 'L' : '', i === s.r ? 'R' : ''].filter(Boolean)
        return <div key={i} className="arr-cell" data-zone={active ? 'mid' : 'discard'}>
          <small>idx {i}</small>
          <strong>{v}</strong>
          {pins.length > 0 && <span className="pin">{pins.join('·')}</span>}
        </div>
      })}
    </div>
    <dl className="viz-hud">
      <div><dt>Window</dt><dd>[{s.l}..{s.r}] (len {s.r - s.l + 1})</dd></div>
      <div><dt>Current Sum</dt><dd>{sum}</dd></div>
    </dl>
    <p className="viz-note">{s.note}</p>
  </figure>
}

export function FlagPartition() {
  const states = [
    { name: 'Start', values: [2, 0, 1], low: 0, scan: 0, high: 2, note: 'All three positions are unknown. Inspect index 0 first.' },
    { name: 'Swap 2 right', values: [1, 0, 2], low: 0, scan: 0, high: 1, note: 'The 2 is fixed at the right. Keep scan at 0 to inspect the incoming 1.' },
    { name: 'Accept 1', values: [1, 0, 2], low: 0, scan: 1, high: 1, note: 'The 1 belongs in the middle region. Move scan forward to inspect 0.' },
    { name: 'Swap 0 left', values: [0, 1, 2], low: 1, scan: 2, high: 1, note: 'Scan has passed high. No unknown items remain.' },
  ]
  const [selected, setSelected] = useState(0)
  const state = states[selected]
  return <figure className="viz-card">
    <figcaption>Partition the Unknown Region</figcaption>
    <div role="group" aria-label="Partition operation" className="viz-tabs">
      {states.map(({ name }, index) => <button key={name} type="button" aria-pressed={selected === index}
        onClick={() => setSelected(index)} className="viz-tab">{name}</button>)}
    </div>
    <div className="arr-bar">
      {state.values.map((value, index) => {
        const unknown = index >= state.scan && index <= state.high
        const pins = ['low', 'scan', 'high'].filter((key) => state[key as 'low' | 'scan' | 'high'] === index)
        return <div key={index} className="arr-cell" data-zone={unknown ? 'mid' : 'found'}>
          <small>Index {index}</small><strong>{value}</strong><small>{unknown ? 'Unknown' : ['Zero', 'One', 'Two'][value]}</small>
          {pins.length > 0 && <span className="pin">{pins.join(' · ')}</span>}
        </div>
      })}
    </div>
    <p aria-live="polite" className="viz-note">{state.note}</p>
  </figure>
}

export function TraversalMap() {
  const [breadth, setBreadth] = useState(true)
  const visit = breadth ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'D', 'C']
  return <figure className="viz-card">
    <figcaption>Visit the Same Four Stations</figcaption>
    <div className="viz-tabs" role="group" aria-label="Traversal strategy">
      <button className="viz-tab" type="button" aria-pressed={breadth} onClick={() => setBreadth(true)}>Breadth first</button>
      <button className="viz-tab" type="button" aria-pressed={!breadth} onClick={() => setBreadth(false)}>Depth first</button>
    </div>
    <div className="station-tree" aria-label="A connects to B and C. B connects to D.">
      {['A', 'B', 'C', 'D'].map((id) => <span key={id}>{id}<small>{visit.indexOf(id) + 1}</small></span>)}
    </div>
    <p className="viz-note" aria-live="polite"><strong>{visit.join(' → ')}</strong> · {breadth
      ? 'C was waiting in the queue before B discovered D.'
      : 'Follow B to D before returning to A to explore C.'}</p>
  </figure>
}
