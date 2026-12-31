import { useState } from 'react'
import { IllustrationStage, toneColor, toneFill } from '@scoops/core/illustrations'

export function DijkstraGraph() {
  const [mode, setMode] = useState<'dijkstra' | 'negative'>('dijkstra')
  const [via, setVia] = useState(1)

  const cost = mode === 'dijkstra' ? 2 + via : 5 + -4
  const useB = mode === 'dijkstra' && cost <= 5
  const direct = mode === 'dijkstra' && cost >= 5

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Campus Route Graph: Shortest Path from Gate A</strong>
        <div className="viz-tabs" role="group" aria-label="Edge weight mode">
          <button type="button" className="viz-tab" aria-pressed={mode === 'dijkstra'} onClick={() => setMode('dijkstra')}>
            Non-negative (Dijkstra)
          </button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'negative'} onClick={() => setMode('negative')}>
            Negative edge C→B (-4)
          </button>
        </div>
      </div>

      {mode === 'dijkstra' ? (
        <label className="lab-range">
          Walkway B → C cost · <strong>{via} min</strong>
          <input type="range" min="1" max="6" value={via} onChange={(event) => setVia(Number(event.target.value))} />
        </label>
      ) : (
        <p className="viz-note">
          Edge <code>C → B = -4</code> lowers the path <code>A → C → B</code> to <strong>5 + (-4) = 1</strong>, beating direct <code>A → B = 2</code>. Dijkstra locks B early at 2; Bellman-Ford relaxes it down to 1.
        </p>
      )}

      <IllustrationStage
        label={mode === 'dijkstra' ? 'Dijkstra relaxation (Gate A → Lab C)' : 'Bellman-Ford negative-edge case'}
        animated={false}
        legend={
          mode === 'dijkstra'
            ? [
                { tone: 'sage', label: 'Shortest route chosen' },
                { tone: 'muted', label: 'Alternative edge' },
              ]
            : [
                { tone: 'accent', label: 'Improved path via negative edge' },
                { tone: 'ochre', label: 'Locked too early by Dijkstra' },
              ]
        }
      >
        <svg className="illust-svg" viewBox="0 0 380 180" role="img" aria-label={mode === 'dijkstra' ? `Direct A to C costs 5. Via B costs ${cost}.` : 'A to B is 2, A to C is 5, C to B is minus 4, giving A to C to B cost 1.'}>
          <defs>
            <marker id="dg-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--sage)" />
            </marker>
            <marker id="dg-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--muted)" />
            </marker>
            <marker id="dg-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent-strong)" />
            </marker>
            <marker id="dg-ochre" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--ochre)" />
            </marker>
          </defs>

          {/* A -> B */}
          <line
            x1="82"
            y1="118"
            x2="168"
            y2="56"
            stroke={mode === 'dijkstra' ? (useB ? 'var(--sage)' : 'var(--muted)') : 'var(--ochre)'}
            strokeWidth={mode === 'dijkstra' ? (useB ? 3.2 : 1.6) : 2.2}
            strokeDasharray={mode === 'negative' ? '5 4' : undefined}
            markerEnd={mode === 'dijkstra' ? (useB ? 'url(#dg-sage)' : 'url(#dg-muted)') : 'url(#dg-ochre)'}
          />

          {/* B <-> C */}
          {mode === 'dijkstra' ? (
            <line
              x1="212"
              y1="56"
              x2="298"
              y2="118"
              stroke={useB ? 'var(--sage)' : 'var(--muted)'}
              strokeWidth={useB ? 3.2 : 1.6}
              markerEnd={useB ? 'url(#dg-sage)' : 'url(#dg-muted)'}
            />
          ) : (
            <line
              x1="298"
              y1="118"
              x2="212"
              y2="56"
              stroke="var(--accent-strong)"
              strokeWidth={3.2}
              markerEnd="url(#dg-accent)"
            />
          )}

          {/* A -> C */}
          <line
            x1="90"
            y1="134"
            x2="290"
            y2="134"
            stroke={mode === 'dijkstra' ? (direct ? 'var(--sage)' : 'var(--muted)') : 'var(--accent-strong)'}
            strokeWidth={mode === 'dijkstra' ? (direct ? 3.2 : 1.6) : 3.2}
            markerEnd={mode === 'dijkstra' ? (direct ? 'url(#dg-sage)' : 'url(#dg-muted)') : 'url(#dg-accent)'}
          />

          {/* Edge labels */}
          <g fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" textAnchor="middle">
            <rect x="100" y="70" width="28" height="20" rx="6" fill="var(--surface)" stroke="var(--line)" />
            <text x="114" y="84" fill="var(--strong)">2</text>

            <rect x="242" y="70" width="34" height="20" rx="6" fill="var(--surface)" stroke={mode === 'negative' ? 'var(--accent-strong)' : 'var(--line)'} />
            <text x="259" y="84" fill={mode === 'negative' ? 'var(--accent-strong)' : 'var(--strong)'}>
              {mode === 'dijkstra' ? via : '-4'}
            </text>

            <rect x="176" y="142" width="28" height="20" rx="6" fill="var(--surface)" stroke="var(--line)" />
            <text x="190" y="156" fill="var(--strong)">5</text>
          </g>

          {/* Nodes */}
          {[
            { id: 'A', sub: 'Gate', dist: '0', x: 64, y: 132, tone: 'sage' as const },
            {
              id: 'B',
              sub: 'Library',
              dist: mode === 'dijkstra' ? 'dist 2' : '2 → 1',
              x: 190,
              y: 42,
              tone: mode === 'negative' ? ('accent' as const) : useB ? ('sage' as const) : ('slate' as const),
            },
            {
              id: 'C',
              sub: 'Lab',
              dist: mode === 'dijkstra' ? `dist ${Math.min(5, cost)}` : 'dist 5',
              x: 316,
              y: 132,
              tone: mode === 'negative' ? ('accent' as const) : ('sage' as const),
            },
          ].map((n) => (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <circle r="24" fill={toneFill(n.tone)} stroke={toneColor(n.tone)} strokeWidth="2.2" />
              <text y="-1" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="750">{n.id}</text>
              <text y="12" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontWeight="600">{n.sub}</text>
              <rect x="-24" y="-38" width="48" height="15" rx="7" fill="var(--surface)" stroke={toneColor(n.tone)} strokeWidth="1" />
              <text y="-27.5" textAnchor="middle" fill="var(--strong)" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">{n.dist}</text>
            </g>
          ))}
        </svg>
      </IllustrationStage>

      <dl className="viz-hud">
        <div><dt>Direct A → C</dt><dd>5 min</dd></div>
        <div><dt>{mode === 'dijkstra' ? 'Detour A → B → C' : 'Detour A → C → B'}</dt><dd>{mode === 'dijkstra' ? `2 + ${via} = ${cost}` : '5 + (-4) = 1'}</dd></div>
        <div><dt>Decision</dt><dd>{mode === 'dijkstra' ? (cost === 5 ? 'Tie at 5' : useB ? `Relax C → ${cost}` : 'Keep direct 5') : 'Use Bellman-Ford'}</dd></div>
      </dl>
      <p role="status" className="viz-note">
        {mode === 'dijkstra'
          ? `A → B → C costs 2 + ${via} = ${cost}. ${cost === 5 ? 'Both routes tie.' : useB ? `Update tentative distance of 5 down to ${cost}.` : 'Keep the direct route at 5.'} The worked trace below uses B → C = 1.`
          : 'With C → B = -4, Dijkstra settles B at 2 on its first pop and misses the shorter route A → C → B = 1. Bellman-Ford checks every edge up to V-1 passes so B updates to 1.'}
      </p>
    </figure>
  )
}

const winArr = [2, 3, 1, 2, 4, 3]
export function SlidingWindowBar() {
  const [step, setStep] = useState(0)
  const states = [
    { l: 0, r: 2, best: 'None', note: 'Current sum is 6 (< 7). Expand R to add more rupees.' },
    { l: 0, r: 3, best: '4', note: 'Current sum is 8 (≥ 7). Record best length 4, then try dropping index 0 (2).' },
    { l: 1, r: 3, best: '4', note: 'Dropping 2 leaves sum 6 (< 7). Stop shrinking and expand R.' },
    { l: 1, r: 4, best: '4', note: 'Adding 4 brings sum to 10 (≥ 7). Best length is still 4; try dropping 3.' },
    { l: 2, r: 4, best: '3', note: 'Current sum is exactly 7. Shrink succeeds and lowers best length to 3.' },
    { l: 3, r: 4, best: '3', note: 'Dropping 1 leaves sum 6 (< 7). Keep best length 3 and expand R.' },
    { l: 3, r: 5, best: '3', note: 'Adding 3 brings sum to 9 (≥ 7). Try dropping 2 from the left.' },
    { l: 4, r: 5, best: '2', note: 'Pair [4, 3] sums to 7. No single value reaches 7, so best length 2 is optimal.' },
  ]
  const s = states[step]
  const sum = winArr.slice(s.l, s.r + 1).reduce((a, b) => a + b, 0)
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Sliding Window on [2, 3, 1, 2, 4, 3] (Target Sum ≥ ₹7)</strong>
        <div className="viz-tabs" role="group" aria-label="Window step">
          {states.map(({ l, r }, i) => (
            <button key={i} type="button" className="viz-tab" aria-pressed={step === i} onClick={() => setStep(i)}>
              [{l}..{r}]
            </button>
          ))}
        </div>
      </div>
      <div className="arr-bar">
        {winArr.map((v, i) => {
          const active = i >= s.l && i <= s.r
          const pins = [i === s.l ? 'L' : '', i === s.r ? 'R' : ''].filter(Boolean)
          return (
            <div key={i} className="arr-cell" data-zone={active ? (sum >= 7 ? 'found' : 'mid') : 'discard'}>
              <small>idx {i}</small>
              <strong>₹{v}</strong>
              {pins.length > 0 && <span className="pin">{pins.join('·')}</span>}
            </div>
          )
        })}
      </div>
      <dl className="viz-hud">
        <div><dt>Current Window</dt><dd>[{s.l}..{s.r}] (len {s.r - s.l + 1})</dd></div>
        <div><dt>Current Sum</dt><dd>₹{sum} ({sum >= 7 ? 'Valid' : 'Too small'})</dd></div>
        <div><dt>Best Length So Far</dt><dd>{s.best}</dd></div>
      </dl>
      <p className="viz-note">{s.note}</p>
    </figure>
  )
}

export function FlagPartition() {
  const states = [
    { name: 'Start', values: [2, 0, 1], low: 0, scan: 0, high: 2, note: 'All three positions are unknown. Inspect scan = index 0 (value 2).' },
    { name: 'Swap 2 right', values: [1, 0, 2], low: 0, scan: 0, high: 1, note: 'The 2 is placed in the suffix (index 2). Keep scan at 0 to inspect the incoming 1.' },
    { name: 'Accept 1', values: [1, 0, 2], low: 0, scan: 1, high: 1, note: 'The 1 belongs in the middle region. Advance scan to inspect index 1 (value 0).' },
    { name: 'Swap 0 left', values: [0, 1, 2], low: 1, scan: 2, high: 1, note: 'The 0 swaps into low (index 0). Now scan > high, so zero unknown items remain.' },
  ]
  const [selected, setSelected] = useState(0)
  const state = states[selected]
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Dutch National Flag on [2, 0, 1]</strong>
        <div role="group" aria-label="Partition operation" className="viz-tabs">
          {states.map(({ name }, index) => (
            <button key={name} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)} className="viz-tab">
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="arr-bar">
        {state.values.map((value, index) => {
          const unknown = index >= state.scan && index <= state.high
          const pins = ['low', 'scan', 'high'].filter((key) => state[key as 'low' | 'scan' | 'high'] === index)
          return (
            <div key={index} className="arr-cell" data-zone={unknown ? 'mid' : value === 0 ? 'found' : 'active'}>
              <small>idx {index}</small>
              <strong>{value}</strong>
              <small>{unknown ? 'Unknown' : ['0s (< low)', '1s (mid)', '2s (> high)'][value]}</small>
              {pins.length > 0 && <span className="pin">{pins.join(' · ')}</span>}
            </div>
          )
        })}
      </div>
      <dl className="viz-hud">
        <div><dt>low</dt><dd>{state.low}</dd></div>
        <div><dt>scan</dt><dd>{state.scan}</dd></div>
        <div><dt>high</dt><dd>{state.high}</dd></div>
        <div><dt>Unknown Slice</dt><dd>{state.scan <= state.high ? `[${state.scan}, ${state.high}]` : 'Empty'}</dd></div>
      </dl>
      <p aria-live="polite" className="viz-note">{state.note}</p>
    </figure>
  )
}

interface CampusStep {
  readonly label: string
  readonly visited: readonly string[]
  readonly active?: string
  readonly worklist: readonly string[]
  readonly dist: Record<string, string>
  readonly note: string
}

const bfsSteps: readonly CampusStep[] = [
  { label: 'Start A', visited: ['A'], active: 'A', worklist: ['A'], dist: { A: '0', B: '?', C: '?', D: '?' }, note: 'Enqueue Gate A and mark it visited at distance 0.' },
  { label: 'Pop A', visited: ['A', 'B', 'C'], active: 'A', worklist: ['B', 'C'], dist: { A: '0', B: '1', C: '1', D: '?' }, note: 'Expand A: discover B and C at distance 1, placing them at the back of the queue.' },
  { label: 'Pop B', visited: ['A', 'B', 'C', 'D'], active: 'B', worklist: ['C', 'D'], dist: { A: '0', B: '1', C: '1', D: '2' }, note: 'Pop B: discover Lab D at distance 2. Notice Hostel C still waits ahead of D in the queue.' },
  { label: 'Pop C & D', visited: ['A', 'B', 'C', 'D'], active: 'D', worklist: [], dist: { A: '0', B: '1', C: '1', D: '2' }, note: 'Visit C, then D. Frontier is empty. Shortest hop path A → B → D has 2 edges.' },
]

const dfsSteps: readonly CampusStep[] = [
  { label: 'Start A', visited: ['A'], active: 'A', worklist: ['A'], dist: { A: '1st', B: '?', C: '?', D: '?' }, note: 'Push Gate A onto the stack.' },
  { label: 'Push B, C', visited: ['A', 'B'], active: 'B', worklist: ['C', 'B'], dist: { A: '1st', B: '2nd', C: '?', D: '?' }, note: 'Explore branch B first while C waits lower on the stack.' },
  { label: 'Go to D', visited: ['A', 'B', 'D'], active: 'D', worklist: ['C', 'D'], dist: { A: '1st', B: '2nd', C: '?', D: '3rd' }, note: 'Follow B all the way down to Lab D before returning toward C.' },
  { label: 'Backtrack C', visited: ['A', 'B', 'D', 'C'], active: 'C', worklist: [], dist: { A: '1st', B: '2nd', C: '4th', D: '3rd' }, note: 'Dead end at D. Backtrack and finally visit Hostel C (order A → B → D → C).' },
]

const campusNodes = [
  { id: 'A', name: 'Gate', x: 190, y: 38 },
  { id: 'B', name: 'Library', x: 96, y: 108 },
  { id: 'C', name: 'Hostel', x: 284, y: 108 },
  { id: 'D', name: 'Lab', x: 96, y: 176 },
] as const

export function TraversalMap() {
  const [breadth, setBreadth] = useState(true)
  const [stepIdx, setStepIdx] = useState(3)
  const steps = breadth ? bfsSteps : dfsSteps
  const s = steps[Math.min(stepIdx, steps.length - 1)]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Campus Route Graph: Frontier &amp; Visit Order</strong>
        <div className="viz-tabs" role="group" aria-label="Traversal strategy">
          <button className="viz-tab" type="button" aria-pressed={breadth} onClick={() => { setBreadth(true); setStepIdx(0) }}>
            Breadth first (Queue)
          </button>
          <button className="viz-tab" type="button" aria-pressed={!breadth} onClick={() => { setBreadth(false); setStepIdx(0) }}>
            Depth first (Stack)
          </button>
        </div>
      </div>

      <div className="viz-tabs" role="group" aria-label="Traversal snapshot">
        {steps.map((st, idx) => (
          <button key={st.label} type="button" className="viz-tab" aria-pressed={stepIdx === idx} onClick={() => setStepIdx(idx)}>
            {st.label}
          </button>
        ))}
      </div>

      <IllustrationStage
        label={breadth ? 'BFS explores ring by ring (hop distance)' : 'DFS follows one branch deep first'}
        animated={false}
        legend={[
          { tone: 'accent', label: 'Current node' },
          { tone: 'sage', label: 'Visited / marked' },
          { tone: 'ochre', label: 'Waiting in frontier' },
          { tone: 'muted', label: 'Unvisited' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 214" role="img" aria-label="Campus route graph: Gate A connects to Library B and Hostel C. Library B connects to Lab D.">
          {[
            ['A', 'B', 190, 38, 96, 108],
            ['A', 'C', 190, 38, 284, 108],
            ['B', 'D', 96, 108, 96, 176],
          ].map(([u, v, x1, y1, x2, y2]) => {
            const both = s.visited.includes(String(u)) && s.visited.includes(String(v))
            return (
              <line
                key={`${u}-${v}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={both ? 'var(--sage)' : 'var(--line)'}
                strokeWidth={both ? 2.8 : 1.6}
              />
            )
          })}

          {campusNodes.map((n) => {
            const isCur = s.active === n.id
            const inWork = s.worklist.includes(n.id)
            const isVis = s.visited.includes(n.id)
            const tone = isCur ? 'accent' : inWork ? 'ochre' : isVis ? 'sage' : 'muted'
            return (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                <circle r="24" fill={toneFill(tone)} stroke={toneColor(tone)} strokeWidth={isCur ? 2.6 : 1.8} />
                <text y="-1" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="750">{n.id}</text>
                <text y="12" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontWeight="600">{n.name}</text>
                <rect x="14" y="-26" width="28" height="15" rx="7" fill="var(--surface)" stroke={toneColor(tone)} strokeWidth="1" />
                <text x="28" y="-15.5" textAnchor="middle" fill="var(--strong)" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">{s.dist[n.id]}</text>
              </g>
            )
          })}
        </svg>
      </IllustrationStage>

      <dl className="viz-hud">
        <div><dt>{breadth ? 'Queue Frontier' : 'Stack Worklist'}</dt><dd>{s.worklist.length ? `[${s.worklist.join(', ')}]` : 'Empty'}</dd></div>
        <div><dt>Marked Visited</dt><dd>{s.visited.join(', ')}</dd></div>
        <div><dt>Full Order</dt><dd>{breadth ? 'A → B → C → D' : 'A → B → D → C'}</dd></div>
      </dl>
      <p className="viz-note" aria-live="polite">{s.note}</p>
    </figure>
  )
}
