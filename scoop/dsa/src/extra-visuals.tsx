import { useState } from 'react'

export function DijkstraGraph() {
  const [step, setStep] = useState(0)
  const states = [
    { pop: 'A (0)', dist: { A: '0', B: '∞', C: '∞', D: '∞' }, note: 'Start at source A. Distance to A is 0; all others start at ∞.' },
    { pop: 'A → relax B, C', dist: { A: '0', B: '4', C: '1', D: '∞' }, note: 'Edges A→B (4) and A→C (1) improve B and C. Push (1, C) and (4, B).' },
    { pop: 'C (1) → relax B, D', dist: { A: '0', B: '3', C: '1', D: '6' }, note: 'Pop C (smallest = 1). Path A→C→B (1+2=3) beats A→B (4)!' },
    { pop: 'B (3) → relax D', dist: { A: '0', B: '3', C: '1', D: '4' }, note: 'Pop B (3). Path A→C→B→D (3+1=4) beats A→C→D (6). All settled!' },
  ]
  const s = states[step]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Dijkstra Shortest-Path Relaxation</strong>
      <div className="viz-tabs" role="group" aria-label="Dijkstra step">
        {states.map((_, i) => <button key={i} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>Step {i + 1}</button>)}
      </div>
    </div>
    <svg viewBox="0 0 560 130" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      {[
        { x1: 80, y1: 65, x2: 240, y2: 30, w: 4 },
        { x1: 80, y1: 65, x2: 240, y2: 100, w: 1 },
        { x1: 240, y1: 100, x2: 240, y2: 30, w: 2 },
        { x1: 240, y1: 30, x2: 460, y2: 65, w: 1 },
        { x1: 240, y1: 100, x2: 460, y2: 65, w: 5 },
      ].map((e, i) => <g key={i}>
        <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="var(--line)" strokeWidth="2" />
        <text x={(e.x1 + e.x2) / 2} y={(e.y1 + e.y2) / 2 - 5} textAnchor="middle" fill="var(--ochre)" fontSize="11" fontWeight="700">{e.w}</text>
      </g>)}
      {[
        { k: 'A', x: 80, y: 65 }, { k: 'B', x: 240, y: 30 },
        { k: 'C', x: 240, y: 100 }, { k: 'D', x: 460, y: 65 },
      ].map((n) => <g key={n.k}>
        <circle cx={n.x} cy={n.y} r="20" fill="var(--bg)" stroke={s.dist[n.k as keyof typeof s.dist] === '∞' ? 'var(--line)' : 'var(--sage)'} strokeWidth="2.5" />
        <text x={n.x} y={n.y + 4} textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="700">{n.k}:{s.dist[n.k as keyof typeof s.dist]}</text>
      </g>)}
    </svg>
    <dl className="viz-hud">
      <div><dt>Action</dt><dd>{s.pop}</dd></div>
      <div><dt>dist[A,B,C,D]</dt><dd>{`${s.dist.A}, ${s.dist.B}, ${s.dist.C}, ${s.dist.D}`}</dd></div>
    </dl>
    <p className="viz-note">{s.note}</p>
  </figure>
}

const winArr = [2, 3, 1, 2, 4, 3]
export function SlidingWindowBar() {
  const [step, setStep] = useState(2)
  const states = [
    { l: 0, r: 2, note: 'Sum 6 < 7 — expand right pointer.' },
    { l: 0, r: 3, note: 'Sum 8 ≥ 7 — record len 4, try shrinking left.' },
    { l: 1, r: 3, note: 'Sum 6 < 7 — stop shrinking, expand right.' },
    { l: 4, r: 5, note: 'Best window [4, 3] has sum 7 and length 2!' },
  ]
  const s = states[step]
  const sum = winArr.slice(s.l, s.r + 1).reduce((a, b) => a + b, 0)
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Sliding Window (Target Sum ≥ 7)</strong>
      <div className="viz-tabs" role="group" aria-label="Window step">
        {states.map((_, i) => <button key={i} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>Step {i + 1}</button>)}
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
