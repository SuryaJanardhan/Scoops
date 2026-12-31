import {
  FlowPath,
  IllustNode,
  IllustrationStage,
} from '@scoops/core/illustrations'

export function ReadJourneyDiagram() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Visual Breakdown: From Photo Click to Pixels</strong>
      </div>
      <IllustrationStage
        label="File read story · open() → read() → cache → draw"
        legend={[
          { tone: 'sage', label: 'User-space app & returned bytes' },
          { tone: 'accent', label: 'System call crossing into Kernel' },
          { tone: 'ochre', label: 'RAM page cache (or SSD on cold miss)' },
        ]}
      >
        <svg viewBox="0 0 600 196" className="illust-svg" role="img" aria-label="User clicks a photo app, sends a read system call through the kernel shield, checks RAM page cache or SSD disk, and draws pixels">
          <FlowPath id="os-rj-1" d="M 102 74 Q 152 44 202 74" tone="accent" label="1. read file" labelX={152} labelY={45} duration="2.1s" />
          <FlowPath id="os-rj-2" d="M 272 74 L 346 74" tone="ochre" label="2. check" labelX={309} labelY={56} duration="1.7s" />
          <FlowPath id="os-rj-3" d="M 382 134 L 382 151" tone="ochre" dashed />
          <FlowPath id="os-rj-4" d="M 418 74 Q 468 44 510 74" tone="sage" label="3. Decode" labelX={464} labelY={45} duration="1.9s" />

          <IllustNode x={66} y={76} icon="user" title="Photo App" sub="Open photo" badge="App" tone="sage" iconSize={44} />
          <IllustNode x={236} y={76} icon="shield" title="OS Kernel" sub="Checks rights" badge="OS" tone="accent" iconSize={44} />
          <IllustNode x={382} y={76} icon="ram" title="Page Cache" sub="Warm = in RAM" badge="RAM" tone="ochre" iconSize={42} />
          <IllustNode x={540} y={76} icon="photo" title="Display" sub="Draws JPEG" badge="Done" tone="sage" iconSize={44} />

          {/* Small SSD note beneath RAM */}
          <g transform="translate(382, 168)">
            <rect x="-78" y="-13" width="156" height="24" rx="12" fill="var(--surface)" stroke="var(--ochre)" strokeWidth="1" strokeDasharray="3 3" />
            <text y="3" textAnchor="middle" fill="var(--ochre)" fontSize="9.2" fontWeight="650" fontFamily="JetBrains Mono, monospace">Cold miss → read SSD first</text>
          </g>
        </svg>
      </IllustrationStage>
      <p className="viz-note">
        <strong>How to read this:</strong> The app asks the kernel for file bytes. Follow the dashed path to the SSD only when the cache is missing those bytes. The kernel returns them to the photo app, which decodes the image for display.
      </p>
    </figure>
  )
}

export function ResourceSlicesDiagram() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>One Physical Machine, Three Protected Workspaces</strong>
      </div>
      <IllustrationStage
        label="How three apps share one machine"
        legend={[
          { tone: 'sage', label: 'Isolated user apps (separate memory)' },
          { tone: 'accent', label: 'Kernel enforces time slices & rights' },
          { tone: 'ochre', label: 'Shared physical hardware' },
        ]}
      >
        <svg viewBox="0 0 600 264" className="illust-svg" role="img" aria-label="Browser, Photo App, and Music Player run isolated above the OS kernel which shares CPU cores, RAM, and SSD">
          {/* Connecting dashed flows */}
          <FlowPath id="os-rs-1" d="M 120 86 L 120 104" tone="sage" duration="2.2s" />
          <FlowPath id="os-rs-2" d="M 300 86 L 300 104" tone="sage" duration="1.9s" />
          <FlowPath id="os-rs-3" d="M 480 86 L 480 104" tone="sage" duration="2.5s" />

          <FlowPath id="os-rs-4" d="M 120 144 L 120 172" tone="ochre" duration="2.4s" />
          <FlowPath id="os-rs-5" d="M 300 144 L 300 172" tone="ochre" duration="2.0s" />
          <FlowPath id="os-rs-6" d="M 480 144 L 480 172" tone="ochre" duration="2.6s" />

          {/* User-space apps */}
          <IllustNode x={120} y={30} icon="client" title="Browser" sub="Own tabs & RAM" tone="sage" iconSize={38} />
          <IllustNode x={300} y={30} icon="photo" title="Photo App" sub="Own RAM & fd 3" tone="sage" iconSize={38} />
          <IllustNode x={480} y={30} icon="app" title="Music Player" sub="Own audio buffer" tone="sage" iconSize={38} />

          {/* Kernel divider bar */}
          <rect x="44" y="106" width="512" height="36" rx="10" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="300" y="128" textAnchor="middle" fill="var(--accent-strong)" fontSize="11.2" fontWeight="750">
            OS Kernel Shield (Time Slices · Memory Protection · File Permissions)
          </text>

          {/* Hardware row */}
          <IllustNode x={120} y={196} icon="cpu" title="CPU Cores" sub="Shared turns" tone="ochre" iconSize={36} />
          <IllustNode x={300} y={196} icon="ram" title="RAM Sticks" sub="Mapped pages" tone="ochre" iconSize={36} />
          <IllustNode x={480} y={196} icon="disk" title="SSD Drive" sub="Stored blocks" tone="ochre" iconSize={36} />
        </svg>
      </IllustrationStage>
    </figure>
  )
}

export function InterruptTimelineSvg() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>CPU Timeline While the SSD Works (DMA + Interrupt)</strong>
      </div>
      <IllustrationStage
        label="Overlap compute & disk I/O"
        surface="blueprint"
        legend={[
          { tone: 'ochre', label: 'Kickoff / DMA transfer on SSD' },
          { tone: 'sage', label: 'CPU stays busy running other apps' },
          { tone: 'accent', label: 'Brief hardware interrupt handler' },
        ]}
      >
        <svg viewBox="0 0 600 142" className="illust-svg" role="img" aria-label="CPU runs Music app while SSD copies bytes to RAM via DMA, then runs interrupt handler briefly and resumes">
          <text x="16" y="42" fill="var(--muted)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">CPU</text>
          <rect x="62" y="22" width="104" height="32" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="114" y="36" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="700">Photo blocks</text>
          <text x="114" y="48" textAnchor="middle" fill="var(--muted)" fontSize="8" fontFamily="JetBrains Mono, monospace">start read()</text>

          <rect x="172" y="22" width="204" height="32" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="274" y="42" textAnchor="middle" fill="var(--strong)" fontSize="10.2" fontWeight="650">Runs Music App (No Waiting)</text>

          <rect x="382" y="22" width="84" height="32" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.8" />
          <text x="424" y="36" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.3" fontWeight="750">IRQ Handler</text>
          <text x="424" y="48" textAnchor="middle" fill="var(--muted)" fontSize="7.6" fontFamily="JetBrains Mono, monospace">marks Ready</text>

          <rect x="472" y="22" width="108" height="32" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="526" y="36" textAnchor="middle" fill="var(--strong)" fontSize="9.3" fontWeight="700">Scheduler picks</text>
          <text x="526" y="48" textAnchor="middle" fill="var(--sage)" fontSize="7.8" fontFamily="JetBrains Mono, monospace">next Ready task</text>

          <text x="16" y="102" fill="var(--muted)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">SSD</text>
          <rect x="172" y="82" width="204" height="32" rx="8" fill="var(--surface)" stroke="var(--ochre)" strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="274" y="102" textAnchor="middle" fill="var(--ochre)" fontSize="10.2" fontWeight="650">DMA copies 4 KiB into RAM</text>

          <FlowPath id="os-irq-pulse" d="M 376 82 Q 396 68 416 54" tone="accent" label="Done! IRQ" labelX={436} labelY={76} duration="1.6s" />
          <text x="526" y="102" textAnchor="middle" fill="var(--muted)" fontSize="9.2">Photo wakes when dispatched</text>
        </svg>
      </IllustrationStage>
    </figure>
  )
}

export function ModeVsContextDiagram() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Mode Switch vs Context Switch</strong>
      </div>
      <IllustrationStage
        label="Same thread vs swapping threads"
        animated={false}
        legend={[
          { tone: 'sage', label: 'Running in unprivileged Ring 3' },
          { tone: 'accent', label: 'Kernel work in Ring 0' },
          { tone: 'ochre', label: 'Saving old thread state' },
        ]}
      >
        <svg viewBox="0 0 600 144" className="illust-svg" role="img" aria-label="Mode switch stays on Thread A while context switch saves Thread A and switches to Thread B">
          <text x="148" y="20" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Mode Switch (Same Thread A)</text>
          <FlowPath id="os-mc-1" d="M 88 54 L 116 54" tone="accent" active dashed={false} />
          <FlowPath id="os-mc-2" d="M 184 54 L 212 54" tone="sage" active dashed={false} />
          <rect x="20" y="34" width="68" height="40" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="54" y="58" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="650">A · Ring 3</text>
          <rect x="116" y="34" width="68" height="40" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="150" y="58" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">A · Ring 0</text>
          <rect x="212" y="34" width="68" height="40" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="246" y="58" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="650">A · Ring 3</text>
          <text x="148" y="102" textAnchor="middle" fill="var(--muted)" fontSize="10">Fast privilege flip (cache-hit syscall)</text>
          <text x="148" y="118" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="650" fontFamily="JetBrains Mono, monospace">Thread A continues</text>

          <line x1="300" y1="12" x2="300" y2="128" stroke="var(--line)" strokeDasharray="4 4" />

          <text x="452" y="20" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Context Switch (Swap Threads)</text>
          <FlowPath id="os-mc-3" d="M 388 54 L 416 54" tone="ochre" active dashed={false} />
          <FlowPath id="os-mc-4" d="M 484 54 L 512 54" tone="sage" active dashed={false} />
          <rect x="320" y="34" width="68" height="40" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="354" y="58" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="650">Save A</text>
          <rect x="416" y="34" width="68" height="40" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="450" y="58" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">Scheduler</text>
          <rect x="512" y="34" width="68" height="40" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="546" y="58" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="650">Run B</text>
          <text x="452" y="102" textAnchor="middle" fill="var(--muted)" fontSize="10">Heavier: swaps registers, stack &amp; PC</text>
          <text x="452" y="118" textAnchor="middle" fill="var(--ochre)" fontSize="9.5" fontWeight="650" fontFamily="JetBrains Mono, monospace">Thread B continues</text>
        </svg>
      </IllustrationStage>
    </figure>
  )
}

export function BoundaryCrossingsSvg() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>How Many Boundary Crossings for One File Read?</strong>
      </div>
      <IllustrationStage
        label="Monolithic speed vs microkernel isolation"
        legend={[
          { tone: 'sage', label: 'User application' },
          { tone: 'accent', label: 'Kernel ring (Ring 0)' },
          { tone: 'ochre', label: 'Isolated user-space servers' },
        ]}
      >
        <svg viewBox="0 0 600 148" className="illust-svg" role="img" aria-label="Comparison of privilege boundary crossings in monolithic versus microkernel architectures">
          <text x="18" y="38" fill="var(--strong)" fontSize="11.2" fontWeight="700">Monolithic</text>
          <text x="18" y="52" fill="var(--muted)" fontSize="9.5">Linux style</text>
          <rect x="116" y="20" width="84" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="158" y="40" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="650">App</text>
          <FlowPath id="os-bc-1" d="M 200 36 L 266 36" tone="sage" bidirectional duration="1.9s" />
          <rect x="266" y="20" width="242" height="32" rx="7" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="387" y="40" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.2" fontWeight="700">VFS → FS → Driver (all inside Ring 0)</text>
          <text x="548" y="40" textAnchor="middle" fill="var(--sage)" fontSize="10.5" fontWeight="750" fontFamily="JetBrains Mono, monospace">1 hop</text>

          <text x="18" y="96" fill="var(--strong)" fontSize="11.2" fontWeight="700">Microkernel</text>
          <text x="18" y="110" fill="var(--muted)" fontSize="9.5">IPC messages</text>
          <rect x="116" y="78" width="60" height="32" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="146" y="98" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="650">App</text>
          <FlowPath id="os-bc-2" d="M 176 94 L 218 94" tone="accent" duration="1.5s" />
          <rect x="218" y="78" width="66" height="32" rx="7" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="251" y="98" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">Core</text>
          <FlowPath id="os-bc-3" d="M 284 94 L 326 94" tone="accent" duration="1.5s" />
          <rect x="326" y="78" width="70" height="32" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="361" y="98" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="650">FS Srv</text>
          <FlowPath id="os-bc-4" d="M 396 94 L 434 94" tone="accent" duration="1.5s" />
          <rect x="434" y="78" width="74" height="32" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="471" y="98" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="650">Driver</text>
          <text x="548" y="98" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="750" fontFamily="JetBrains Mono, monospace">3+ hops</text>

          <text x="300" y="135" textAnchor="middle" fill="var(--muted)" fontSize="9.4">Each IPC hop crosses an address-space boundary; actual speed depends on hardware &amp; driver design.</text>
        </svg>
      </IllustrationStage>
    </figure>
  )
}
