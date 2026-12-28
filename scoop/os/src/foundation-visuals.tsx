export function ReadJourneyDiagram() {
  const steps = [
    { tag: 'USER APP', title: '1. open("trip.jpg")', detail: 'OS checks permissions & hands back fd = 3', zone: 'active' },
    { tag: 'SYSCALL', title: '2. read(3, buf, 4096)', detail: 'App pauses and asks the kernel for 4 KiB', zone: 'mid' },
    { tag: 'KERNEL + RAM', title: '3. Check Page Cache', detail: 'Warm → instant copy · Cold → read SSD first', zone: 'found' },
    { tag: 'USER APP', title: '4. Draw the Pixels', detail: 'App gets raw bytes & decodes JPEG', zone: 'active' },
  ] as const
  return <figure className="viz-card">
    <div className="viz-head"><strong>Visual Breakdown: Click to Pixels</strong></div>
    <div className="arr-bar" style={{ justifyContent: 'stretch' }}>
      {steps.map((s) => (
        <div key={s.title} className="arr-cell" data-zone={s.zone} style={{ flex: '1 1 130px', textAlign: 'left', padding: '10px 12px' }}>
          <small>{s.tag}</small>
          <strong style={{ fontSize: 12.5 }}>{s.title}</strong>
          <small style={{ marginTop: 4, lineHeight: 1.35, color: 'var(--text)' }}>{s.detail}</small>
        </div>
      ))}
    </div>
  </figure>
}

export function ResourceSlicesDiagram() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>One Physical Machine → Three Protected Workspaces</strong></div>
    <svg viewBox="0 0 560 150" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Three isolated applications running above the OS kernel which divides CPU, RAM, and SSD">
      {[
        { x: 24, name: 'Browser', note: 'Own RAM + tabs' },
        { x: 204, name: 'Photo App', note: 'Own RAM + fd 3' },
        { x: 384, name: 'Music Player', note: 'Own RAM + audio' },
      ].map((app) => (
        <g key={app.name}>
          <rect x={app.x} y="16" width="152" height="44" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x={app.x + 76} y="36" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{app.name}</text>
          <text x={app.x + 76} y="51" textAnchor="middle" fill="var(--muted)" fontSize="10">{app.note}</text>
          <line x1={app.x + 76} y1="60" x2={app.x + 76} y2="76" stroke="var(--muted)" strokeDasharray="3 3" />
        </g>
      ))}
      <rect x="24" y="76" width="512" height="28" rx="6" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
      <text x="280" y="94" textAnchor="middle" fill="var(--accent-strong)" fontSize="11.5" fontWeight="700">Operating System Kernel (Enforces fairness, isolation &amp; permissions)</text>
      {[
        { x: 24, label: 'CPU Cores (time slices)' },
        { x: 204, label: 'RAM (page mappings)' },
        { x: 384, label: 'SSD / Disk (files)' },
      ].map((hw) => (
        <g key={hw.label}>
          <rect x={hw.x} y="112" width="152" height="26" rx="6" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
          <text x={hw.x + 76} y="129" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">{hw.label}</text>
        </g>
      ))}
    </svg>
  </figure>
}

export function InterruptTimelineSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>CPU Timeline While the SSD Works (DMA + Interrupt)</strong></div>
    <svg viewBox="0 0 560 120" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="CPU runs Music app while SSD copies bytes to RAM via DMA, then runs interrupt handler briefly and resumes">
      <text x="16" y="42" fill="var(--muted)" fontSize="10.5" fontWeight="700">CPU</text>
      <rect x="56" y="24" width="108" height="28" rx="6" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="110" y="42" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">Start Read</text>
      <rect x="168" y="24" width="196" height="28" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="266" y="42" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">Runs Music App (Useful Work!)</text>
      <rect x="368" y="24" width="76" height="28" rx="6" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.8" />
      <text x="406" y="42" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">IRQ Handler</text>
      <rect x="448" y="24" width="94" height="28" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="495" y="42" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">Resume Work</text>

      <text x="16" y="88" fill="var(--muted)" fontSize="10.5" fontWeight="700">SSD</text>
      <rect x="168" y="70" width="196" height="28" rx="6" fill="var(--surface)" stroke="var(--ochre)" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="266" y="88" textAnchor="middle" fill="var(--ochre)" fontSize="10.5" fontWeight="600">DMA copies 4 KiB → RAM</text>

      <path d="M364 70 L364 56 L372 56 L372 52" fill="none" stroke="var(--accent-strong)" strokeWidth="2" />
      <text x="394" y="68" fill="var(--accent-strong)" fontSize="9.5" fontWeight="700">“Done!” IRQ</text>
      <text x="448" y="88" fill="var(--muted)" fontSize="10">Photo thread marked Ready</text>
    </svg>
  </figure>
}

export function ModeVsContextDiagram() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Mode Switch vs Context Switch (Don’t Confuse Them!)</strong></div>
    <svg viewBox="0 0 560 128" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Mode switch stays on the same thread while context switch swaps Thread A for Thread B">
      <text x="140" y="22" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">Mode Switch (Same Thread A)</text>
      <rect x="26" y="34" width="68" height="36" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="60" y="56" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">A · Ring 3</text>
      <text x="101" y="56" textAnchor="middle" fill="var(--muted)" fontSize="12">→</text>
      <rect x="108" y="34" width="68" height="36" rx="6" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="142" y="56" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">A · Ring 0</text>
      <text x="183" y="56" textAnchor="middle" fill="var(--muted)" fontSize="12">→</text>
      <rect x="190" y="34" width="68" height="36" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="224" y="56" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">A · Ring 3</text>
      <text x="140" y="96" textAnchor="middle" fill="var(--muted)" fontSize="10">Fast privilege flip — cache hit syscall</text>

      <line x1="280" y1="16" x2="280" y2="112" stroke="var(--line)" strokeDasharray="4 4" />

      <text x="420" y="22" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">Context Switch (Swap Threads)</text>
      <rect x="302" y="34" width="70" height="36" rx="6" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="337" y="56" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">Save A</text>
      <text x="379" y="56" textAnchor="middle" fill="var(--muted)" fontSize="12">→</text>
      <rect x="386" y="34" width="70" height="36" rx="6" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="421" y="56" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">Scheduler</text>
      <text x="463" y="56" textAnchor="middle" fill="var(--muted)" fontSize="12">→</text>
      <rect x="470" y="34" width="70" height="36" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="505" y="56" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="600">Run B</text>
      <text x="420" y="96" textAnchor="middle" fill="var(--muted)" fontSize="10">Heavier — saves registers, stack &amp; PC</text>
    </svg>
  </figure>
}

export function BoundaryCrossingsSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>How Many Boundary Crossings for One File Read?</strong></div>
    <svg viewBox="0 0 560 128" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Comparison of privilege boundary crossings in monolithic versus microkernel architectures">
      <text x="20" y="32" fill="var(--strong)" fontSize="11.5" fontWeight="700">Monolithic (Linux)</text>
      <rect x="165" y="16" width="84" height="24" rx="5" fill="var(--takeaway-bg)" stroke="var(--sage)" />
      <text x="207" y="32" textAnchor="middle" fill="var(--strong)" fontSize="10">App</text>
      <text x="261" y="32" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="700">⇄</text>
      <rect x="273" y="16" width="210" height="24" rx="5" fill="var(--note-bg)" stroke="var(--accent)" />
      <text x="378" y="32" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="600">VFS → FS → Driver (all in Ring 0)</text>
      <text x="515" y="32" textAnchor="middle" fill="var(--sage)" fontSize="10.5" fontWeight="700">1 hop</text>

      <text x="20" y="76" fill="var(--strong)" fontSize="11.5" fontWeight="700">Microkernel</text>
      <rect x="165" y="60" width="54" height="24" rx="5" fill="var(--takeaway-bg)" stroke="var(--sage)" />
      <text x="192" y="76" textAnchor="middle" fill="var(--strong)" fontSize="10">App</text>
      <text x="229" y="76" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="700">⇄</text>
      <rect x="239" y="60" width="60" height="24" rx="5" fill="var(--note-bg)" stroke="var(--accent)" />
      <text x="269" y="76" textAnchor="middle" fill="var(--accent-strong)" fontSize="10">Core</text>
      <text x="309" y="76" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="700">⇄</text>
      <rect x="319" y="60" width="66" height="24" rx="5" fill="var(--basics-bg)" stroke="var(--ochre)" />
      <text x="352" y="76" textAnchor="middle" fill="var(--strong)" fontSize="10">FS Srv</text>
      <text x="395" y="76" textAnchor="middle" fill="var(--accent-strong)" fontSize="11" fontWeight="700">⇄</text>
      <rect x="405" y="60" width="78" height="24" rx="5" fill="var(--basics-bg)" stroke="var(--ochre)" />
      <text x="444" y="76" textAnchor="middle" fill="var(--strong)" fontSize="10">Driver Srv</text>
      <text x="515" y="76" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">3+ hops</text>

      <text x="280" y="108" textAnchor="middle" fill="var(--muted)" fontSize="10">Fewer hops = faster calls · More isolated user-space servers = smaller crash blast radius</text>
    </svg>
  </figure>
}
