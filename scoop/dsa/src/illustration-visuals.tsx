import { useState } from 'react'
import { IllustrationStage, toneColor, toneFill } from '@scoops/core/illustrations'

/* ---------- 1. Recursion Call Stack (factorial(4)) ---------- */
export function CallStackVisual() {
  const states = [
    { label: 'Descend 4→2', frames: ['fact(4): 4 × ?', 'fact(3): 3 × ?', 'fact(2): 2 × ?'], ret: 'Waiting', note: 'Calls descend until reaching base case fact(1). Three frames stay paused on the stack.' },
    { label: 'Base case 1', frames: ['fact(4): 4 × ?', 'fact(3): 3 × ?', 'fact(2): 2 × ?', 'fact(1) → 1'], ret: '1', note: 'fact(1) needs no deeper call and immediately returns 1 to fact(2).' },
    { label: 'Return 2', frames: ['fact(4): 4 × ?', 'fact(3): 3 × ?', 'fact(2): 2 × 1 = 2'], ret: '2', note: 'Top frame fact(2) finishes first, multiplies 2 × 1 = 2, and pops off.' },
    { label: 'Return 6', frames: ['fact(4): 4 × ?', 'fact(3): 3 × 2 = 6'], ret: '6', note: 'fact(3) multiplies 3 × 2 = 6 and pops off.' },
    { label: 'Return 24', frames: ['fact(4): 4 × 6 = 24'], ret: '24', note: 'fact(4) completes 4 × 6 = 24 and empties the call stack.' },
  ]
  const [idx, setIdx] = useState(0)
  const s = states[idx]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Call Stack Frames for <code>factorial(4)</code></strong>
        <div className="viz-tabs" role="group" aria-label="Call stack moment">
          {states.map((st, i) => (
            <button key={st.label} type="button" className="viz-tab" aria-pressed={idx === i} onClick={() => setIdx(i)}>
              {st.label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label="LIFO call stack: bottom waits longest, top returns first"
        animated={false}
        legend={[
          { tone: 'ochre', label: 'Paused waiting frame' },
          { tone: 'sage', label: 'Active returning frame' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 184" role="img" aria-label={`Call stack with ${s.frames.length} active frames. Returned value ${s.ret}.`}>
          {/* Stack container walls */}
          <path d="M90 18 V164 H290 V18" fill="none" stroke="var(--line)" strokeWidth="2.5" strokeLinecap="round" />
          <text x="190" y="177" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">bottom of stack (pushed first)</text>

          {s.frames.map((frame, i) => {
            const isTop = i === s.frames.length - 1
            const y = 128 - i * 32
            const tone = isTop && s.ret !== 'Waiting' ? 'sage' : 'ochre'
            return (
              <g key={frame} transform={`translate(106, ${y})`}>
                <rect width="168" height="26" rx="6" fill={toneFill(tone)} stroke={toneColor(tone)} strokeWidth="1.6" />
                <text x="84" y="17" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="650" fontFamily="JetBrains Mono, monospace">
                  {frame}
                </text>
              </g>
            )
          })}
          <text x="330" y="42" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">return</text>
          <text x="330" y="60" textAnchor="middle" fill="var(--strong)" fontSize="14" fontWeight="750" fontFamily="JetBrains Mono, monospace">{s.ret}</text>
        </svg>
      </IllustrationStage>

      <dl className="viz-hud">
        <div><dt>Active Stack Depth</dt><dd>{s.frames.length} {s.frames.length === 1 ? 'frame' : 'frames'}</dd></div>
        <div><dt>Top Frame</dt><dd>{s.frames[s.frames.length - 1]}</dd></div>
        <div><dt>Returned Value</dt><dd>{s.ret}</dd></div>
      </dl>
      <p className="viz-note" aria-live="polite">{s.note}</p>
    </figure>
  )
}

/* ---------- 2. Hash Table Linear Probing (key mod 10) ---------- */
export function HashProbeVisual() {
  const actions = [
    {
      label: 'Insert 12',
      slots: { 2: '12' } as Record<number, string>,
      probed: [2],
      matchSlot: 2,
      outcome: '12 mod 10 = 2. Slot 2 is empty, so store 12 directly.',
    },
    {
      label: 'Insert 22',
      slots: { 2: '12', 3: '22' } as Record<number, string>,
      probed: [2, 3],
      matchSlot: 3,
      outcome: '22 mod 10 = 2 collides with 12. Probe forward to slot 3 and store 22.',
    },
    {
      label: 'Find 22',
      slots: { 2: '12', 3: '22' } as Record<number, string>,
      probed: [2, 3],
      matchSlot: 3,
      outcome: 'Check slot 2 (12 ≠ 22), step to slot 3 (22 == 22). Match found.',
    },
    {
      label: 'Find 32 (miss)',
      slots: { 2: '12', 3: '22' } as Record<number, string>,
      probed: [2, 3, 4],
      matchSlot: -1,
      outcome: 'Check slot 2 (12), slot 3 (22), then empty slot 4. Stop and report missing.',
    },
  ]
  const [idx, setIdx] = useState(1)
  const a = actions[idx]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Linear Probing Table (<code>index = key mod 10</code>)</strong>
        <div className="viz-tabs" role="group" aria-label="Hash table operation">
          {actions.map((act, i) => (
            <button key={act.label} type="button" className="viz-tab" aria-pressed={idx === i} onClick={() => setIdx(i)}>
              {act.label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label="Probe slots 2 → 3 → 4 on collision"
        animated={false}
        legend={[
          { tone: 'ochre', label: 'Collision / checked mismatch' },
          { tone: 'sage', label: 'Placed / matched key' },
          { tone: 'accent', label: 'Empty stop slot (miss)' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 112" role="img" aria-label={a.outcome}>
          {[0, 1, 2, 3, 4, 5, 6].map((slot) => {
            const x = 14 + slot * 52
            const val = a.slots[slot]
            const wasProbed = a.probed.includes(slot)
            const isMatch = slot === a.matchSlot
            const isMissStop = a.matchSlot === -1 && slot === 4
            const tone = isMatch ? 'sage' : isMissStop ? 'accent' : wasProbed ? 'ochre' : 'muted'
            return (
              <g key={slot} transform={`translate(${x}, 30)`}>
                <rect width="46" height="44" rx="7" fill={toneFill(tone)} stroke={toneColor(tone)} strokeWidth={wasProbed ? 2.2 : 1.2} />
                <text x="23" y="16" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">slot {slot}</text>
                <text x="23" y="34" textAnchor="middle" fill={val ? 'var(--strong)' : 'var(--muted)'} fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {val ?? '·'}
                </text>
              </g>
            )
          })}
          {a.probed.length > 1 && (
            <path
              d={`M ${14 + 2 * 52 + 23} 28 Q ${14 + 2.5 * 52 + 23} 6 ${14 + 3 * 52 + 23} 28`}
              fill="none"
              stroke="var(--accent-strong)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}
          {a.probed.length > 2 && (
            <path
              d={`M ${14 + 3 * 52 + 23} 28 Q ${14 + 3.5 * 52 + 23} 6 ${14 + 4 * 52 + 23} 28`}
              fill="none"
              stroke="var(--accent-strong)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}
          <text x="190" y="98" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            showing buckets 0..6 of 10 (buckets 7..9 empty)
          </text>
        </svg>
      </IllustrationStage>

      <p className="viz-note" aria-live="polite">{a.outcome}</p>
    </figure>
  )
}

/* ---------- 3. Binary Min-Heap Tree + Array Mapping (Top-2 from [7,2,9,5]) ---------- */
export function MinHeapVisual() {
  const states = [
    { label: 'Init [7, 2]', arr: [2, 7], cutoff: 2, incoming: '2', note: 'First two scores placed as min-heap: root index 0 holds the smaller score (2) as cutoff.' },
    { label: 'Read 9 (evict 2)', arr: [7, 9], cutoff: 7, incoming: '9', note: '9 > 2, so 2 is evicted and 9 enters. The array re-orders so index 0 holds new cutoff 7.' },
    { label: 'Read 5 (ignore)', arr: [7, 9], cutoff: 7, incoming: '5', note: '5 < 7 (below root cutoff). Ignore 5; the top 2 winners stay [7, 9].' },
  ]
  const [idx, setIdx] = useState(0)
  const s = states[idx]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Size-2 Min-Heap for Top-2 Largest (<code>[7, 2, 9, 5]</code>)</strong>
        <div className="viz-tabs" role="group" aria-label="Heap stream step">
          {states.map((st, i) => (
            <button key={st.label} type="button" className="viz-tab" aria-pressed={idx === i} onClick={() => setIdx(i)}>
              {st.label}
            </button>
          ))}
        </div>
      </div>

      <IllustrationStage
        label="Parent at index 0, left child at 2(0)+1 = 1"
        animated={false}
        legend={[
          { tone: 'accent', label: 'Root cutoff (index 0)' },
          { tone: 'sage', label: 'Larger kept child (index 1)' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 140" role="img" aria-label={`Min-heap with root ${s.arr[0]} at index 0 and child ${s.arr[1]} at index 1.`}>
          {/* Tree view on left */}
          <line x1="115" y1="38" x2="72" y2="96" stroke="var(--sage)" strokeWidth="2.2" />
          <circle cx="115" cy="38" r="22" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2.2" />
          <text x="115" y="36" textAnchor="middle" fill="var(--strong)" fontSize="14" fontWeight="750">{s.arr[0]}</text>
          <text x="115" y="49" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">idx 0</text>

          <circle cx="72" cy="96" r="22" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="2" />
          <text x="72" y="94" textAnchor="middle" fill="var(--strong)" fontSize="14" fontWeight="750">{s.arr[1]}</text>
          <text x="72" y="107" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">idx 1</text>

          <circle cx="158" cy="96" r="20" fill="var(--section-well)" stroke="var(--line)" strokeDasharray="4 3" />
          <text x="158" y="99" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">idx 2</text>

          {/* Array mapping on right */}
          <text x="280" y="34" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">Backing Array</text>
          {[0, 1].map((slot) => {
            const x = 216 + slot * 68
            const tone = slot === 0 ? 'accent' : 'sage'
            return (
              <g key={slot} transform={`translate(${x}, 46)`}>
                <rect width="58" height="48" rx="8" fill={toneFill(tone)} stroke={toneColor(tone)} strokeWidth="1.8" />
                <text x="29" y="16" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">idx {slot}</text>
                <text x="29" y="36" textAnchor="middle" fill="var(--strong)" fontSize="16" fontWeight="750" fontFamily="JetBrains Mono, monospace">{s.arr[slot]}</text>
              </g>
            )
          })}
          <text x="280" y="114" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">parent(i) = ⌊(i-1)/2⌋ · left = 2i+1</text>
        </svg>
      </IllustrationStage>

      <dl className="viz-hud">
        <div><dt>Latest Input</dt><dd>{s.incoming}</dd></div>
        <div><dt>Root Cutoff</dt><dd>{s.cutoff}</dd></div>
        <div><dt>Kept Top-2</dt><dd>[{s.arr.join(', ')}]</dd></div>
      </dl>
      <p className="viz-note" aria-live="polite">{s.note}</p>
    </figure>
  )
}

/* ---------- 4. BST Ancestor Bounds Counterexample ---------- */
export function BstBoundsVisual() {
  const [valid, setValid] = useState(true)
  const leaf = valid ? 6 : 9

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>BST Ancestor Bounds Check: Root 8, Left Child 4</strong>
        <div className="viz-tabs" role="group" aria-label="BST case">
          <button type="button" className="viz-tab" aria-pressed={valid} onClick={() => setValid(true)}>
            Valid leaf: 6
          </button>
          <button type="button" className="viz-tab" aria-pressed={!valid} onClick={() => setValid(false)}>
            Trap leaf: 9
          </button>
        </div>
      </div>

      <IllustrationStage
        label={valid ? '6 satisfies (4, 8) bounds' : '9 passes parent 4 but breaks ancestor limit 8'}
        animated={false}
        legend={[
          { tone: 'sage', label: 'Valid within (low, high)' },
          { tone: 'accent', label: 'Violates ancestor bound' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 166" role="img" aria-label={valid ? 'BST with root 8, left 4, right of 4 is 6.' : 'Invalid BST with root 8, left 4, right of 4 is 9.'}>
          <line x1="210" y1="36" x2="140" y2="86" stroke="var(--sage)" strokeWidth="2.2" />
          <line x1="140" y1="86" x2="195" y2="136" stroke={valid ? 'var(--sage)' : 'var(--accent-strong)'} strokeWidth="2.4" strokeDasharray={valid ? undefined : '5 3'} />

          {[
            { val: '8', bounds: '(-∞, +∞)', x: 210, y: 36, tone: 'sage' as const },
            { val: '4', bounds: '(-∞, 8)', x: 140, y: 86, tone: 'sage' as const },
            { val: String(leaf), bounds: '(4, 8)', x: 195, y: 136, tone: valid ? ('sage' as const) : ('accent' as const) },
          ].map((n) => (
            <g key={n.val} transform={`translate(${n.x}, ${n.y})`}>
              <circle r="21" fill={toneFill(n.tone)} stroke={toneColor(n.tone)} strokeWidth="2" />
              <text y="5" textAnchor="middle" fill="var(--strong)" fontSize="14" fontWeight="750">{n.val}</text>
              <text x="58" y="4" textAnchor="start" fill={n.tone === 'accent' ? 'var(--accent-strong)' : 'var(--muted)'} fontSize="10" fontFamily="JetBrains Mono, monospace">
                {n.bounds}
              </text>
            </g>
          ))}
        </svg>
      </IllustrationStage>

      <p className="viz-note" aria-live="polite">
        {valid
          ? 'At node 6, 4 < 6 < 8 is true, so every ancestor rule passes. Searching for 6 goes left at 8, right at 4, and matches 6.'
          : 'Node 9 > 4 fools a parent-only check, yet it sits inside 8\'s left subtree where every key must stay below 8. Checking (low, high) catches 9 < 8 failing immediately.'}
      </p>
    </figure>
  )
}

/* ---------- 5. Kahn's Topological Sort + Cycle Stall ---------- */
export function KahnCycleVisual() {
  const [cyclic, setCyclic] = useState(false)

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Course Prerequisite Graph: Ready Queue &amp; Cycle Check</strong>
        <div className="viz-tabs" role="group" aria-label="Prerequisite graph mode">
          <button type="button" className="viz-tab" aria-pressed={!cyclic} onClick={() => setCyclic(false)}>
            Valid DAG
          </button>
          <button type="button" className="viz-tab" aria-pressed={cyclic} onClick={() => setCyclic(true)}>
            Add cycle (D → B)
          </button>
        </div>
      </div>

      <IllustrationStage
        label={cyclic ? 'Cycle blocks B and D from reaching indegree 0' : 'Every node reaches indegree 0 and emits cleanly'}
        animated={false}
        legend={[
          { tone: 'sage', label: 'Emitted safely' },
          { tone: 'accent', label: 'Blocked inside cycle' },
        ]}
      >
        <svg className="illust-svg" viewBox="0 0 380 156" role="img" aria-label={cyclic ? 'Cyclic prerequisite graph where D points back to B, stalling Kahn algorithm.' : 'Valid prerequisite DAG A to B, A to C, B to D, C to D.'}>
          <defs>
            <marker id="kn-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--sage)" />
            </marker>
            <marker id="kn-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent-strong)" />
            </marker>
          </defs>

          <line x1="86" y1="68" x2="164" y2="38" stroke="var(--sage)" strokeWidth="2.2" markerEnd="url(#kn-sage)" />
          <line x1="86" y1="88" x2="164" y2="118" stroke="var(--sage)" strokeWidth="2.2" markerEnd="url(#kn-sage)" />
          <line x1="216" y1="38" x2="294" y2="68" stroke={cyclic ? 'var(--accent-strong)' : 'var(--sage)'} strokeWidth="2.2" markerEnd={cyclic ? 'url(#kn-accent)' : 'url(#kn-sage)'} />
          <line x1="216" y1="118" x2="294" y2="88" stroke="var(--sage)" strokeWidth="2.2" markerEnd="url(#kn-sage)" />
          {cyclic && (
            <path d="M 304 56 Q 260 6 206 24" fill="none" stroke="var(--accent-strong)" strokeWidth="2.4" strokeDasharray="5 3" markerEnd="url(#kn-accent)" />
          )}

          {[
            { id: 'A', indeg: 'in 0', x: 64, y: 78, tone: 'sage' as const },
            { id: 'B', indeg: cyclic ? 'in 2→1' : 'in 1→0', x: 190, y: 34, tone: cyclic ? ('accent' as const) : ('sage' as const) },
            { id: 'C', indeg: 'in 1→0', x: 190, y: 122, tone: 'sage' as const },
            { id: 'D', indeg: cyclic ? 'in 2→1' : 'in 2→0', x: 316, y: 78, tone: cyclic ? ('accent' as const) : ('sage' as const) },
          ].map((n) => (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <circle r="22" fill={toneFill(n.tone)} stroke={toneColor(n.tone)} strokeWidth="2" />
              <text y="0" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="750">{n.id}</text>
              <text y="12" textAnchor="middle" fill="var(--muted)" fontSize="8" fontFamily="JetBrains Mono, monospace">{n.indeg}</text>
            </g>
          ))}
        </svg>
      </IllustrationStage>

      <dl className="viz-hud">
        <div><dt>Emitted Order</dt><dd>{cyclic ? 'A, C (2 of 4)' : 'A, B, C, D (4 of 4)'}</dd></div>
        <div><dt>Final Ready Queue</dt><dd>{cyclic ? 'Empty (stalled!)' : 'Empty (done)'}</dd></div>
      </dl>
      <p className="viz-note" aria-live="polite">
        {cyclic
          ? 'Adding D → B traps B and D waiting on each other. Even after A and C finish, both stay at indegree 1, so the queue empties early and detects the cycle.'
          : 'A starts ready. Removing A unlocks B and C; D drops from 2 to 1 after B and only enters the ready queue after C finishes.'}
      </p>
    </figure>
  )
}
