import { useState } from 'react'

export function DeadlockGraph() {
  const [mode, setMode] = useState<'cycle' | 'ordered'>('cycle')
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Resource-Allocation &amp; Wait-For Graph</strong>
      <div className="viz-tabs" role="group" aria-label="Lock ordering mode">
        <button type="button" className="viz-tab" aria-pressed={mode === 'cycle'} onClick={() => setMode('cycle')}>Opposite Order (Deadlock)</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'ordered'} onClick={() => setMode('ordered')}>Global Order (Safe)</button>
      </div>
    </div>
    <svg viewBox="0 0 560 155" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label={mode === 'cycle' ? 'Deadlock cycle between Thread A and Thread B' : 'Acyclic lock ordering'}>
      <defs>
        <marker id="arr-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent-strong)" /></marker>
        <marker id="arr-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--sage)" /></marker>
      </defs>
      <rect x="44" y="26" width="120" height="40" rx="8" fill="var(--bg)" stroke={mode === 'cycle' ? 'var(--accent)' : 'var(--sage)'} strokeWidth="2" />
      <text x="104" y="51" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="700">Thread A</text>
      <rect x="396" y="26" width="120" height="40" rx="8" fill="var(--bg)" stroke={mode === 'cycle' ? 'var(--accent)' : 'var(--sage)'} strokeWidth="2" />
      <text x="456" y="51" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="700">Thread B</text>
      <rect x="190" y="96" width="76" height="36" rx="6" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="228" y="119" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">Lock X</text>
      <rect x="294" y="96" width="76" height="36" rx="6" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="332" y="119" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">Lock Y</text>
      {mode === 'cycle' ? <>
        <line x1="164" y1="40" x2="392" y2="40" stroke="var(--accent-strong)" strokeWidth="2" markerEnd="url(#arr-hot)" />
        <text x="280" y="32" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="600">A waits for Y (held by B)</text>
        <line x1="396" y1="54" x2="168" y2="54" stroke="var(--accent-strong)" strokeWidth="2" markerEnd="url(#arr-hot)" />
        <text x="280" y="72" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="600">B waits for X (held by A)</text>
        <line x1="205" y1="96" x2="132" y2="68" stroke="var(--sage)" strokeWidth="1.5" markerEnd="url(#arr-ok)" />
        <line x1="355" y1="96" x2="428" y2="68" stroke="var(--sage)" strokeWidth="1.5" markerEnd="url(#arr-ok)" />
      </> : <>
        <line x1="396" y1="46" x2="168" y2="46" stroke="var(--sage)" strokeWidth="2" markerEnd="url(#arr-ok)" />
        <text x="280" y="36" textAnchor="middle" fill="var(--sage)" fontSize="11" fontWeight="600">Both request X before Y — B waits for A (no cycle)</text>
        <line x1="205" y1="96" x2="132" y2="68" stroke="var(--sage)" strokeWidth="1.5" markerEnd="url(#arr-ok)" />
        <line x1="315" y1="96" x2="160" y2="68" stroke="var(--sage)" strokeWidth="1.5" markerEnd="url(#arr-ok)" />
      </>}
    </svg>
    <dl className="viz-hud">
      <div><dt>State</dt><dd>{mode === 'cycle' ? 'DEADLOCK (Cycle)' : 'SAFE (Acyclic)'}</dd></div>
      <div><dt>Circular Wait</dt><dd>{mode === 'cycle' ? 'A → B → A' : 'Broken'}</dd></div>
    </dl>
  </figure>
}

const diskPaths = {
  FCFS: { seq: [50, 90, 66, 18], dist: 40 + 24 + 48, note: 'Serves in arrival order — swings back and forth across the platter.' },
  SSTF: { seq: [50, 66, 90, 18], dist: 16 + 24 + 72, note: 'Picks closest request next — low average seek, but can starve far tracks.' },
  SCAN: { seq: [50, 66, 90, 99, 18], dist: 49 + 81, note: 'Elevator sweep: moves to end (99), reverses, serves everything on return.' },
  'C-SCAN': { seq: [50, 66, 90, 99, 0, 18], dist: 49 + 99 + 18, note: 'Sweeps one way only and wraps to 0 for more uniform wait times.' },
} as const

export function DiskTrack() {
  const [algo, setAlgo] = useState<keyof typeof diskPaths>('SCAN')
  const { seq, dist, note } = diskPaths[algo]
  const x = (c: number) => 24 + (c / 99) * 512
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Disk Head Movement (Start: 50 · Pending: 90, 66, 18)</strong>
      <div className="viz-tabs" role="group" aria-label="Disk scheduling algorithm">
        {(Object.keys(diskPaths) as (keyof typeof diskPaths)[]).map((k) => (
          <button key={k} type="button" className="viz-tab" aria-pressed={algo === k} onClick={() => setAlgo(k)}>{k}</button>
        ))}
      </div>
    </div>
    <svg viewBox="0 0 560 120" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <line x1="24" y1="22" x2="536" y2="22" stroke="var(--line)" strokeWidth="2" />
      {[0, 18, 50, 66, 90, 99].map((c) => <g key={c}>
        <line x1={x(c)} y1="16" x2={x(c)} y2="28" stroke="var(--muted)" />
        <text x={x(c)} y="12" textAnchor="middle" fill="var(--muted)" fontSize="10">{c}</text>
      </g>)}
      <polyline fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" points={seq.map((c, i) => `${x(c)},${36 + i * 16}`).join(' ')} />
      {seq.map((c, i) => <circle key={i} cx={x(c)} cy={36 + i * 16} r="4.5" fill={i === 0 ? 'var(--sage)' : 'var(--accent-strong)'} />)}
    </svg>
    <dl className="viz-hud">
      <div><dt>Policy</dt><dd>{algo}</dd></div>
      <div><dt>Order</dt><dd>{seq.join(' → ')}</dd></div>
      <div><dt>Total Seek</dt><dd>{dist} cylinders</dd></div>
    </dl>
    <p className="viz-note">{note}</p>
  </figure>
}
