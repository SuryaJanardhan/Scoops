import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
} from '@scoops/core/illustrations'

export function ForkExecWaitVisual() {
  const [mode, setMode] = useState<'normal' | 'orphan'>('normal')
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Two Process Lanes: Shell PID 410 &amp; Child PID 411</strong>
        <div className="viz-tabs" role="group" aria-label="Child exit timing">
          <button type="button" className="viz-tab" aria-pressed={mode === 'normal'} onClick={() => setMode('normal')}>
            Shell Waits (Normal)
          </button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'orphan'} onClick={() => setMode('orphan')}>
            Shell Exits Early (Orphan)
          </button>
        </div>
      </div>
      <IllustrationStage
        label={mode === 'normal' ? 'fork() → exec(wc) → exit(0) → wait() reaps PID 411' : 'Shell exits early → PID 1 adopts & reaps PID 411'}
        surface="blueprint"
        legend={[
          { tone: 'sage', label: 'Shell PID 410 (or init PID 1)' },
          { tone: 'ochre', label: 'Child PID 411 (same PID after exec)' },
          { tone: 'accent', label: 'Zombie slot awaiting wait()' },
        ]}
      >
        <svg
          viewBox="0 0 600 186"
          className="illust-svg"
          role="img"
          aria-label={mode === 'normal'
            ? 'Shell PID 410 forks child PID 411, child runs exec wc and exits 0, shell wait reaps PID 411'
            : 'Shell PID 410 exits before child PID 411 finishes, so init PID 1 adopts and reaps PID 411'}
        >
          {/* Lane headers */}
          <text x="14" y="42" fill="var(--muted)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">PID 410</text>
          <text x="14" y="54" fill="var(--muted)" fontSize="8.8">Shell</text>
          <text x="14" y="126" fill="var(--muted)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">PID 411</text>
          <text x="14" y="138" fill="var(--muted)" fontSize="8.8">Child</text>

          {/* Horizontal lane guides */}
          <line x1="74" y1="45" x2="578" y2="45" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="74" y1="129" x2="578" y2="129" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />

          {/* Shell lane */}
          <rect x="78" y="28" width="96" height="34" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="126" y="43" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700">fork()</text>
          <text x="126" y="55" textAnchor="middle" fill="var(--sage)" fontSize="8.6" fontFamily="JetBrains Mono, monospace">returns 411</text>

          {mode === 'normal' ? (
            <>
              <rect x="192" y="28" width="230" height="34" rx="7" fill="var(--bg)" stroke="var(--slate)" strokeWidth="1.4" strokeDasharray="4 3" />
              <text x="307" y="48" textAnchor="middle" fill="var(--slate)" fontSize="10" fontWeight="650">Blocked inside wait() for PID 411</text>

              <rect x="440" y="28" width="132" height="34" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.6" />
              <text x="506" y="43" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700">Reaps status 0</text>
              <text x="506" y="55" textAnchor="middle" fill="var(--sage)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">back to prompt</text>

              <FlowPath id="os-few-fork" d="M 142 62 L 192 112" tone="ochre" label="copy-on-write" labelX={148} labelY={88} duration="1.9s" />
              <FlowPath id="os-few-reap" d="M 412 112 L 456 62" tone="accent" label="exit 0" labelX={452} labelY={88} duration="1.7s" />
            </>
          ) : (
            <>
              <rect x="192" y="28" width="110" height="34" rx="7" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x="247" y="43" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">Shell exits!</text>
              <text x="247" y="55" textAnchor="middle" fill="var(--muted)" fontSize="8.4" fontFamily="JetBrains Mono, monospace">410 gone</text>

              <rect x="330" y="28" width="242" height="34" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.6" />
              <text x="451" y="43" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700">init (PID 1) adopts PID 411</text>
              <text x="451" y="55" textAnchor="middle" fill="var(--sage)" fontSize="8.4" fontFamily="JetBrains Mono, monospace">calls wait() when wc ends</text>

              <FlowPath id="os-few-ofork" d="M 142 62 L 192 112" tone="ochre" label="fork() = 0" labelX={152} labelY={88} duration="1.9s" />
              <FlowPath id="os-few-adopt" d="M 412 112 L 456 62" tone="sage" label="reaped by 1" labelX={460} labelY={88} duration="1.7s" />
            </>
          )}

          {/* Child lane */}
          <rect x="180" y="112" width="116" height="34" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="238" y="127" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700">exec(&quot;wc&quot;)</text>
          <text x="238" y="139" textAnchor="middle" fill="var(--ochre)" fontSize="8.4" fontFamily="JetBrains Mono, monospace">PID stays 411</text>

          <FlowPath id="os-few-c1" d="M 296 129 L 322 129" tone="ochre" duration="1.4s" />

          <rect x="324" y="112" width="108" height="34" rx="7" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="378" y="127" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">exit(0)</text>
          <text x="378" y="139" textAnchor="middle" fill="var(--muted)" fontSize="8.2" fontFamily="JetBrains Mono, monospace">zombie slot kept</text>

          <FlowPath id="os-few-c2" d="M 432 129 L 458 129" tone="sage" duration="1.4s" />

          <rect x="460" y="112" width="112" height="34" rx="7" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.4" />
          <text x="516" y="127" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="650">Slot released</text>
          <text x="516" y="139" textAnchor="middle" fill="var(--muted)" fontSize="8.2" fontFamily="JetBrains Mono, monospace">no PID leak</text>

          <text x="326" y="172" textAnchor="middle" fill="var(--muted)" fontSize="9">
            {mode === 'normal'
              ? 'fork() creates PID 411. exec() replaces only its program image. wait() clears its exit entry.'
              : 'An orphan keeps running normally. Reparenting to PID 1 guarantees its exit slot is still reaped.'}
          </text>
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Parent PID', value: mode === 'normal' ? '410 (waits)' : '1 (init adopts)', tone: 'sage' },
          { label: 'Child PID', value: '411 (unchanged by exec)', tone: 'ochre' },
          { label: 'Exit Status', value: '0 (held until reaped)', tone: 'accent' },
        ]}
      />
    </figure>
  )
}

export function RaceConditionVisual() {
  const [locked, setLocked] = useState(false)
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Two Threads Updating shared count = 10</strong>
        <div className="viz-tabs" role="group" aria-label="Synchronization mode">
          <button type="button" className="viz-tab" aria-pressed={!locked} onClick={() => setLocked(false)}>
            No Lock (Lost Update)
          </button>
          <button type="button" className="viz-tab" aria-pressed={locked} onClick={() => setLocked(true)}>
            With Mutex (Safe)
          </button>
        </div>
      </div>
      <IllustrationStage
        label={locked ? 'Mutex forces B to wait until A writes 11' : 'Both A and B read stale 10 before either writes'}
        animated={false}
        legend={[
          { tone: 'sage', label: 'Valid read/write step' },
          { tone: 'ochre', label: 'Stale local copy or waiting' },
          { tone: 'accent', label: 'Overwritten / lost increment' },
        ]}
      >
        <svg
          viewBox="0 0 600 184"
          className="illust-svg"
          role="img"
          aria-label={locked
            ? 'With a mutex, Thread A reads 10 and writes 11 before Thread B reads 11 and writes 12'
            : 'Without a lock, Thread A and Thread B both load 10 and both write 11, losing one increment'}
        >
          {/* Step columns */}
          {['Step 1', 'Step 2', 'Step 3', 'Step 4'].map((s, i) => (
            <text key={s} x={158 + i * 116} y="20" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              {s}
            </text>
          ))}

          {/* Row labels */}
          <text x="16" y="54" fill="var(--strong)" fontSize="10.2" fontWeight="700">Thread A</text>
          <text x="16" y="102" fill="var(--strong)" fontSize="10.2" fontWeight="700">Thread B</text>
          <text x="16" y="152" fill="var(--strong)" fontSize="10.2" fontWeight="700">RAM count</text>

          {!locked ? (
            <>
              {/* Thread A */}
              <rect x="104" y="34" width="108" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.4" />
              <text x="158" y="54" textAnchor="middle" fill="var(--strong)" fontSize="9.8" fontWeight="650">Load 10</text>
              <rect x="336" y="34" width="108" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.4" />
              <text x="390" y="54" textAnchor="middle" fill="var(--strong)" fontSize="9.8" fontWeight="650">Write 11</text>

              {/* Thread B */}
              <rect x="220" y="82" width="108" height="32" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.6" />
              <text x="274" y="102" textAnchor="middle" fill="var(--ochre)" fontSize="9.8" fontWeight="700">Load 10 (stale)</text>
              <rect x="452" y="82" width="108" height="32" rx="7" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="506" y="102" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.8" fontWeight="700">Write 11 (loss)</text>

              {/* Shared count */}
              {[
                { val: '10', tone: 'var(--bg)', stroke: 'var(--line)', text: 'var(--strong)' },
                { val: '10', tone: 'var(--basics-bg)', stroke: 'var(--ochre)', text: 'var(--ochre)' },
                { val: '11', tone: 'var(--takeaway-bg)', stroke: 'var(--sage)', text: 'var(--sage)' },
                { val: '11 (!)', tone: 'var(--note-bg)', stroke: 'var(--accent)', text: 'var(--accent-strong)' },
              ].map((c, i) => (
                <g key={i}>
                  <rect x={118 + i * 116} y="132" width="80" height="30" rx="8" fill={c.tone} stroke={c.stroke} strokeWidth="1.5" />
                  <text x={158 + i * 116} y="151" textAnchor="middle" fill={c.text} fontSize="10.8" fontWeight="750" fontFamily="JetBrains Mono, monospace">
                    {c.val}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              {/* Thread A */}
              <rect x="104" y="34" width="108" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
              <text x="158" y="54" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="650">Lock &amp; Load 10</text>
              <rect x="336" y="34" width="108" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
              <text x="390" y="54" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="650">Write 11, Unlock</text>

              {/* Thread B */}
              <rect x="220" y="82" width="108" height="32" rx="7" fill="var(--bg)" stroke="var(--slate)" strokeWidth="1.4" strokeDasharray="4 3" />
              <text x="274" y="102" textAnchor="middle" fill="var(--slate)" fontSize="9.5" fontWeight="650">Waits on mutex</text>
              <rect x="452" y="82" width="108" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.7" />
              <text x="506" y="102" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700">Load 11 → Write 12</text>

              {/* Shared count */}
              {[
                { val: '10', tone: 'var(--bg)', stroke: 'var(--line)', text: 'var(--strong)' },
                { val: '10 (locked)', tone: 'var(--bg)', stroke: 'var(--slate)', text: 'var(--slate)' },
                { val: '11', tone: 'var(--takeaway-bg)', stroke: 'var(--sage)', text: 'var(--sage)' },
                { val: '12 (OK)', tone: 'var(--takeaway-bg)', stroke: 'var(--sage)', text: 'var(--sage)' },
              ].map((c, i) => (
                <g key={i}>
                  <rect x={110 + i * 116} y="132" width="96" height="30" rx="8" fill={c.tone} stroke={c.stroke} strokeWidth="1.5" />
                  <text x={158 + i * 116} y="151" textAnchor="middle" fill={c.text} fontSize="10.2" fontWeight="750" fontFamily="JetBrains Mono, monospace">
                    {c.val}
                  </text>
                </g>
              ))}
            </>
          )}
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Starting Count', value: '10', tone: 'muted' },
          { label: 'Expected Result', value: '12 (+2 sales)', tone: 'sage' },
          { label: 'Actual Result', value: locked ? '12 (both saved)' : '11 (1 lost!)', tone: locked ? 'sage' : 'accent' },
        ]}
      />
    </figure>
  )
}

export function DeadlockGraph() {
  const [mode, setMode] = useState<'cycle' | 'ordered'>('cycle')
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Resource-Allocation &amp; Wait-For Graph</strong>
        <div className="viz-tabs" role="group" aria-label="Lock ordering mode">
          <button type="button" className="viz-tab" aria-pressed={mode === 'cycle'} onClick={() => setMode('cycle')}>
            Opposite Order (Deadlock)
          </button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'ordered'} onClick={() => setMode('ordered')}>
            Global Order (Safe)
          </button>
        </div>
      </div>
      <IllustrationStage
        label={mode === 'cycle' ? 'Cycle A → B → A blocks both threads forever' : 'Both request Lock X before Lock Y: no cycle can form'}
        animated={false}
        legend={[
          { tone: 'accent', label: 'Wait edge forming deadlock cycle' },
          { tone: 'sage', label: 'Held lock / safe wait edge' },
          { tone: 'ochre', label: 'Exclusive lock resource' },
        ]}
      >
        <svg
          viewBox="0 0 600 182"
          className="illust-svg"
          role="img"
          aria-label={mode === 'cycle' ? 'Deadlock cycle between Thread A and Thread B' : 'Acyclic lock ordering'}
        >
          <defs>
            <marker id="os-arr-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--accent-strong)" />
            </marker>
            <marker id="os-arr-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--sage)" />
            </marker>
          </defs>

          <IllustNode x={100} y={56} icon="worker" title="Thread A" sub={mode === 'cycle' ? 'Holds X' : 'Holds X, Y'} tone={mode === 'cycle' ? 'accent' : 'sage'} iconSize={40} />
          <IllustNode x={500} y={56} icon="worker" title="Thread B" sub={mode === 'cycle' ? 'Holds Y' : 'Waits for X'} tone={mode === 'cycle' ? 'accent' : 'sage'} iconSize={40} />

          <rect x="200" y="122" width="84" height="36" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="242" y="144" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Lock X</text>

          <rect x="316" y="122" width="84" height="36" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="358" y="144" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Lock Y</text>

          {mode === 'cycle' ? (
            <>
              <line x1="138" y1="42" x2="462" y2="42" stroke="var(--accent-strong)" strokeWidth="2.2" markerEnd="url(#os-arr-hot)" />
              <text x="300" y="33" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.2" fontWeight="700">A waits for Y (held by B)</text>
              <line x1="462" y1="64" x2="138" y2="64" stroke="var(--accent-strong)" strokeWidth="2.2" markerEnd="url(#os-arr-hot)" />
              <text x="300" y="81" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.2" fontWeight="700">B waits for X (held by A)</text>
              <line x1="224" y1="122" x2="132" y2="86" stroke="var(--sage)" strokeWidth="1.6" markerEnd="url(#os-arr-ok)" />
              <line x1="376" y1="122" x2="468" y2="86" stroke="var(--sage)" strokeWidth="1.6" markerEnd="url(#os-arr-ok)" />
            </>
          ) : (
            <>
              <line x1="462" y1="54" x2="138" y2="54" stroke="var(--sage)" strokeWidth="2.2" markerEnd="url(#os-arr-ok)" />
              <text x="300" y="42" textAnchor="middle" fill="var(--sage)" fontSize="10.2" fontWeight="700">B waits for A to finish X → Y (no cycle)</text>
              <line x1="224" y1="122" x2="132" y2="86" stroke="var(--sage)" strokeWidth="1.6" markerEnd="url(#os-arr-ok)" />
              <line x1="342" y1="122" x2="152" y2="88" stroke="var(--sage)" strokeWidth="1.6" markerEnd="url(#os-arr-ok)" />
            </>
          )}
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'State', value: mode === 'cycle' ? 'DEADLOCK (Cycle)' : 'SAFE (Acyclic)', tone: mode === 'cycle' ? 'accent' : 'sage' },
          { label: 'Circular Wait', value: mode === 'cycle' ? 'A → B → A' : 'Broken by X < Y order', tone: mode === 'cycle' ? 'accent' : 'sage' },
        ]}
      />
    </figure>
  )
}

export function BankerVisual() {
  const [scenario, setScenario] = useState<'safe' | 'unsafe'>('safe')
  const isSafe = scenario === 'safe'
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Banker’s Safety Check (5 Total Identical Units)</strong>
        <div className="viz-tabs" role="group" aria-label="Banker allocation scenario">
          <button type="button" className="viz-tab" aria-pressed={isSafe} onClick={() => setScenario('safe')}>
            Safe State (B max 3)
          </button>
          <button type="button" className="viz-tab" aria-pressed={!isSafe} onClick={() => setScenario('unsafe')}>
            Unsafe Grant (B max 4, +1)
          </button>
        </div>
      </div>
      <IllustrationStage
        label={isSafe ? 'A finishes first, releasing 4 units so B completes' : 'Granting B +1 leaves Free = 1; neither job can reach max'}
        surface="dots"
        animated={false}
        legend={[
          { tone: 'sage', label: 'Enough free units to complete' },
          { tone: 'ochre', label: 'Units currently held by job' },
          { tone: 'accent', label: 'Unmet worst-case remaining need' },
        ]}
      >
        <svg
          viewBox="0 0 600 176"
          className="illust-svg"
          role="img"
          aria-label={isSafe
            ? 'Safe Banker state where Free 2 satisfies Job A need 2, releasing 4 so Job B finishes'
            : 'Unsafe Banker state where granting B one extra unit leaves Free 1 while both A and B need 2'}
        >
          {/* Free pool */}
          <rect x="20" y="20" width="144" height="122" rx="10" fill={isSafe ? 'var(--takeaway-bg)' : 'var(--note-bg)'} stroke={isSafe ? 'var(--sage)' : 'var(--accent)'} strokeWidth="1.6" />
          <text x="92" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">FREE POOL</text>
          <text x="92" y="88" textAnchor="middle" fill={isSafe ? 'var(--sage)' : 'var(--accent-strong)'} fontSize="34" fontWeight="800" fontFamily="JetBrains Mono, monospace">
            {isSafe ? '2' : '1'}
          </text>
          <text x="92" y="114" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="650">of 5 total units</text>

          {/* Job A bar */}
          <text x="192" y="42" fill="var(--strong)" fontSize="10.8" fontWeight="700">Job A (holds 2 / max 4, needs 2)</text>
          <rect x="192" y="50" width="380" height="22" rx="6" fill="var(--sunken)" stroke="var(--line)" />
          <rect x="192" y="50" width="190" height="22" rx="6" fill="var(--ochre)" opacity="0.85" />
          <text x="287" y="65" textAnchor="middle" fill="var(--on-accent)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">Held: 2</text>
          <text x="477" y="65" textAnchor="middle" fill={isSafe ? 'var(--sage)' : 'var(--accent-strong)'} fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            Needs: 2 {isSafe ? '≤ Free (2)' : '> Free (1)'}
          </text>

          {/* Job B bar */}
          <text x="192" y="102" fill="var(--strong)" fontSize="10.8" fontWeight="700">
            {isSafe ? 'Job B (holds 1 / max 3, needs 2)' : 'Job B (holds 2 / max 4, needs 2)'}
          </text>
          <rect x="192" y="110" width="380" height="22" rx="6" fill="var(--sunken)" stroke="var(--line)" />
          <rect x="192" y="110" width={isSafe ? 126 : 190} height="22" rx="6" fill="var(--ochre)" opacity="0.85" />
          <text x={isSafe ? 255 : 287} y="125" textAnchor="middle" fill="var(--on-accent)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            Held: {isSafe ? '1' : '2'}
          </text>
          <text x={isSafe ? 445 : 477} y="125" textAnchor="middle" fill={isSafe ? 'var(--muted)' : 'var(--accent-strong)'} fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            Needs: 2 {isSafe ? '(runs after A)' : '> Free (1)'}
          </text>

          <text x="300" y="164" textAnchor="middle" fill={isSafe ? 'var(--sage)' : 'var(--accent-strong)'} fontSize="10" fontWeight="700">
            {isSafe
              ? 'Safe sequence exists: A finishes → Free 4 → B finishes → Free 5.'
              : 'Unsafe state! Not deadlocked yet, so the allocator defers B’s request.'}
          </text>
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Free Units', value: isSafe ? '2' : '1', tone: isSafe ? 'sage' : 'accent' },
          { label: 'Safe Sequence', value: isSafe ? 'A → B' : 'None guaranteed', tone: isSafe ? 'sage' : 'accent' },
          { label: 'Decision', value: isSafe ? 'Approve request' : 'Defer request', tone: isSafe ? 'sage' : 'accent' },
        ]}
      />
    </figure>
  )
}

const replacementPolicies = {
  FIFO: {
    victim: 1,
    after: [4, 2, 3],
    detail: 'Arrival order was 1, 2, 3. Page 1 arrived earliest, so FIFO evicts Page 1.',
    meta: ['Loaded 1st', 'Loaded 2nd', 'Loaded 3rd'],
  },
  LRU: {
    victim: 2,
    after: [1, 4, 3],
    detail: 'Recency order (oldest untouched first) is 2, 3, 1. Page 2 sat idle longest, so LRU evicts Page 2.',
    meta: ['Most recent', 'Oldest used', 'Middle'],
  },
  OPT: {
    victim: 3,
    after: [1, 2, 4],
    detail: 'Next-use order (soonest to furthest) is 1, 2, 3. Page 3 is needed furthest in the future, so OPT evicts Page 3.',
    meta: ['Used next', 'Used 2nd', 'Furthest use'],
  },
  Clock: {
    victim: 2,
    after: [1, 4, 3],
    detail: 'Hand starts at Page 1 (ref=1): clears it to 0, advances to Page 2 (ref=0), and evicts Page 2.',
    meta: ['Ref 1 → 0', 'Ref 0 (victim)', 'Ref 1'],
  },
} as const

export function PageReplacementVisual() {
  const [policy, setPolicy] = useState<keyof typeof replacementPolicies>('Clock')
  const p = replacementPolicies[policy]
  const current = [1, 2, 3]
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>3 Frames Holding [1, 2, 3] · Page 4 Arrives</strong>
        <div className="viz-tabs" role="group" aria-label="Page replacement policy">
          {(Object.keys(replacementPolicies) as (keyof typeof replacementPolicies)[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={policy === k} onClick={() => setPolicy(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <IllustrationStage
        label={`${policy} compares pages 1, 2, and 3 independently`}
        animated={false}
        legend={[
          { tone: 'muted', label: 'Page kept in frame' },
          { tone: 'accent', label: 'Victim evicted to make room' },
          { tone: 'sage', label: 'Incoming Page 4 placed in frame' },
        ]}
      >
        <svg
          viewBox="0 0 600 156"
          className="illust-svg"
          role="img"
          aria-label={`${policy} replacement evicts Page ${p.victim} and leaves frames ${p.after.join(', ')}`}
        >
          <text x="148" y="22" textAnchor="middle" fill="var(--muted)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">BEFORE (FULL RAM)</text>
          <text x="452" y="22" textAnchor="middle" fill="var(--muted)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">AFTER PAGE 4 LOADS</text>

          {current.map((page, i) => {
            const isVictim = page === p.victim
            const x = 36 + i * 76
            return (
              <g key={page}>
                <rect
                  x={x}
                  y="36"
                  width="64"
                  height="64"
                  rx="10"
                  fill={isVictim ? 'var(--note-bg)' : 'var(--bg)'}
                  stroke={isVictim ? 'var(--accent)' : 'var(--line)'}
                  strokeWidth={isVictim ? '2.2' : '1.4'}
                />
                <text x={x + 32} y="64" textAnchor="middle" fill={isVictim ? 'var(--accent-strong)' : 'var(--strong)'} fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  P{page}
                </text>
                <text x={x + 32} y="84" textAnchor="middle" fill={isVictim ? 'var(--accent-strong)' : 'var(--muted)'} fontSize="8.2" fontWeight="650">
                  {p.meta[i]}
                </text>
                {isVictim && (
                  <text x={x + 32} y="118" textAnchor="middle" fill="var(--accent-strong)" fontSize="8.8" fontWeight="750">
                    EVICT
                  </text>
                )}
              </g>
            )
          })}

          <FlowPath id="os-pr-arrow" d="M 272 68 L 328 68" tone="accent" label="P4 in" labelX={300} labelY={50} active dashed={false} />

          {p.after.map((page, i) => {
            const isNew = page === 4
            const x = 340 + i * 76
            return (
              <g key={`${page}-${i}`}>
                <rect
                  x={x}
                  y="36"
                  width="64"
                  height="64"
                  rx="10"
                  fill={isNew ? 'var(--takeaway-bg)' : 'var(--bg)'}
                  stroke={isNew ? 'var(--sage)' : 'var(--line)'}
                  strokeWidth={isNew ? '2.2' : '1.4'}
                />
                <text x={x + 32} y="73" textAnchor="middle" fill={isNew ? 'var(--sage)' : 'var(--strong)'} fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  P{page}
                </text>
                {isNew && (
                  <text x={x + 32} y="118" textAnchor="middle" fill="var(--sage)" fontSize="8.8" fontWeight="750">
                    NEW
                  </text>
                )}
              </g>
            )
          })}

          <text x="300" y="142" textAnchor="middle" fill="var(--muted)" fontSize="9.6">{p.detail}</text>
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Policy', value: policy, tone: 'ochre' },
          { label: 'Victim Evicted', value: `Page ${p.victim}`, tone: 'accent' },
          { label: 'Frames After', value: `[${p.after.join(', ')}]`, tone: 'sage' },
        ]}
      />
    </figure>
  )
}

const diskPaths = {
  FCFS: {
    seq: [50, 10, 34, 82],
    math: '40 + 24 + 48',
    dist: 112,
    note: 'Serves in arrival order (10, 34, 82). The first move jumps 40 cylinders down to 10.',
  },
  SSTF: {
    seq: [50, 34, 10, 82],
    math: '16 + 24 + 72',
    dist: 112,
    note: 'Picks closest pending request first (34, only 16 away). Here it ties FCFS at 112 total, and can starve far tracks.',
  },
  SCAN: {
    seq: [50, 82, 99, 34, 10],
    math: '32 + 17 + 65 + 24',
    dist: 138,
    note: 'Elevator sweep upward to edge 99, then reverses to serve 34 and 10 on the way back.',
  },
  'C-SCAN': {
    seq: [50, 82, 99, 0, 10, 34],
    math: '32 + 17 + 99 + 10 + 24',
    dist: 182,
    note: 'Sweeps upward to 99, wraps back to cylinder 0 without serving, and sweeps upward for uniform wait times.',
  },
  LOOK: {
    seq: [50, 82, 34, 10],
    math: '32 + 48 + 24',
    dist: 104,
    note: 'Variant of SCAN that reverses at the last pending request (82) instead of traveling to edge 99.',
  },
} as const

export function DiskTrack() {
  const [algo, setAlgo] = useState<keyof typeof diskPaths>('SCAN')
  const { seq, math, dist, note } = diskPaths[algo]
  const x = (c: number) => 24 + (c / 99) * 512
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Disk Head Movement (Start: 50 ↑ · Pending: 10, 34, 82)</strong>
        <div className="viz-tabs" role="group" aria-label="Disk scheduling algorithm">
          {(Object.keys(diskPaths) as (keyof typeof diskPaths)[]).map((k) => (
            <button key={k} type="button" className="viz-tab" aria-pressed={algo === k} onClick={() => setAlgo(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <svg
        viewBox="0 0 560 132"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          background: 'var(--section-well)',
          borderRadius: 9,
          border: '1px solid var(--line)',
        }}
        role="img"
        aria-label={`${algo} head movement path ${seq.join(' to ')} totaling ${dist} cylinders`}
      >
        <line x1="24" y1="22" x2="536" y2="22" stroke="var(--line)" strokeWidth="2" />
        {[0, 10, 34, 50, 82, 99].map((c) => (
          <g key={c}>
            <line x1={x(c)} y1="16" x2={x(c)} y2="28" stroke="var(--muted)" />
            <text x={x(c)} y="12" textAnchor="middle" fill="var(--muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
              {c}
            </text>
          </g>
        ))}
        <polyline
          fill="none"
          stroke="var(--accent-strong)"
          strokeWidth="2.5"
          points={seq.map((c, i) => `${x(c)},${36 + i * 16}`).join(' ')}
        />
        {seq.map((c, i) => (
          <circle key={i} cx={x(c)} cy={36 + i * 16} r="4.5" fill={i === 0 ? 'var(--sage)' : 'var(--accent-strong)'} />
        ))}
      </svg>
      <TelemetryStrip
        metrics={[
          { label: 'Policy', value: algo, tone: 'ochre' },
          { label: 'Order', value: seq.join(' → '), tone: 'slate' },
          { label: 'Total Seek', value: `${math} = ${dist}`, tone: 'accent' },
        ]}
      />
      <p className="viz-note">{note}</p>
    </figure>
  )
}

const crashPoints = [
  {
    id: 'log',
    label: 'After Log Write',
    journal: 'Uncommitted',
    home: 'Original',
    recovery: 'Ignore incomplete entry',
    tone: 'ochre' as const,
    note: 'Power cut before the commit record hit disk. On reboot, the filesystem drops the partial log entry and keeps the untouched original home blocks.',
  },
  {
    id: 'commit',
    label: 'After Commit',
    journal: 'Committed',
    home: 'Original',
    recovery: 'Replay journal',
    tone: 'accent' as const,
    note: 'The commit record is durable in the log, though the real directory/inode blocks were not updated yet. Reboot replays the journal to finish the change cleanly.',
  },
  {
    id: 'home',
    label: 'After Home Write',
    journal: 'Committed',
    home: 'New',
    recovery: 'Replay safely (idempotent)',
    tone: 'sage' as const,
    note: 'Home blocks already hold the new state, yet checkpointing did not clear the log yet. Replaying the same committed record produces the exact same result.',
  },
  {
    id: 'checkpoint',
    label: 'After Checkpoint',
    journal: 'Reclaimable',
    home: 'New',
    recovery: 'Already applied',
    tone: 'sage' as const,
    note: 'All home blocks are safely on disk and the journal slot is marked free for reuse. Reboot needs zero recovery work.',
  },
] as const

export function JournalingWalVisual() {
  const [point, setPoint] = useState<(typeof crashPoints)[number]['id']>('commit')
  const active = crashPoints.find((c) => c.id === point)!
  const activeIdx = crashPoints.findIndex((c) => c.id === point)
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Crash Consistency: Pick Where Power Fails</strong>
        <div className="viz-tabs" role="group" aria-label="Crash point in journaling timeline">
          {crashPoints.map((c) => (
            <button key={c.id} type="button" className="viz-tab" aria-pressed={point === c.id} onClick={() => setPoint(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <IllustrationStage
        label={`Power cut ${active.label.toLowerCase()} → ${active.recovery}`}
        animated={false}
        legend={[
          { tone: 'ochre', label: 'Journal (write-ahead log)' },
          { tone: 'accent', label: 'Selected crash point' },
          { tone: 'sage', label: 'Home blocks safely consistent' },
        ]}
      >
        <svg
          viewBox="0 0 600 154"
          className="illust-svg"
          role="img"
          aria-label={`Journaling crash at ${active.label}: journal is ${active.journal}, home blocks are ${active.home}, recovery action is ${active.recovery}`}
        >
          {[
            { x: 24, title: '1. Log Write', sub: 'Uncommitted' },
            { x: 168, title: '2. Commit', sub: 'Durable record' },
            { x: 312, title: '3. Home Blocks', sub: 'Apply update' },
            { x: 456, title: '4. Checkpoint', sub: 'Free log slot' },
          ].map((s, i) => {
            const done = i <= activeIdx
            const isCrash = i === activeIdx
            return (
              <g key={s.title}>
                <rect
                  x={s.x}
                  y="34"
                  width="120"
                  height="52"
                  rx="9"
                  fill={isCrash ? 'var(--note-bg)' : done ? 'var(--takeaway-bg)' : 'var(--bg)'}
                  stroke={isCrash ? 'var(--accent)' : done ? 'var(--sage)' : 'var(--line)'}
                  strokeWidth={isCrash ? '2.2' : '1.4'}
                />
                <text x={s.x + 60} y="56" textAnchor="middle" fill={isCrash ? 'var(--accent-strong)' : 'var(--strong)'} fontSize="10.2" fontWeight="700">
                  {s.title}
                </text>
                <text x={s.x + 60} y="73" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
                  {s.sub}
                </text>
                {isCrash && (
                  <text x={s.x + 60} y="22" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.2" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                    CRASH HERE
                  </text>
                )}
                {i < 3 && (
                  <line x1={s.x + 120} y1="60" x2={s.x + 144} y2="60" stroke={i < activeIdx ? 'var(--sage)' : 'var(--line)'} strokeWidth="2" />
                )}
              </g>
            )
          })}

          <rect x="24" y="106" width="552" height="32" rx="8" fill="var(--section-well)" stroke="var(--line)" />
          <text x="300" y="126" textAnchor="middle" fill="var(--strong)" fontSize="10.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            On Reboot → {active.recovery}
          </text>
        </svg>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Journal Log', value: active.journal, tone: 'ochre' },
          { label: 'Home Blocks', value: active.home, tone: active.home === 'New' ? 'sage' : 'slate' },
          { label: 'Recovery', value: active.recovery, tone: active.tone },
        ]}
      />
      <p className="viz-note">{active.note}</p>
    </figure>
  )
}
