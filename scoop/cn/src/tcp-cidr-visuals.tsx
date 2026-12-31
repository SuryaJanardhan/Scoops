import { useState } from 'react'
import { FlowPath, IllustNode, IllustrationStage, TelemetryStrip } from '@scoops/core/illustrations'

function toIp(n: number) {
  return `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`
}

export function CidrSplitter() {
  const [prefix, setPrefix] = useState(25)
  const base = (192 << 24) | (0 << 16) | (2 << 8) | 0
  const count = 1 << (prefix - 24)
  const size = 1 << (32 - prefix)
  const target = 140
  const blocks = Array.from({ length: count }, (_, i) => {
    const start = base + i * size
    const end = start + size - 1
    const hasTarget = target >= (start & 255) && target <= (end & 255)
    return { index: i, net: toIp(start), bcast: toIp(end), start, end, hasTarget }
  })
  const [selected, setSelected] = useState(1)
  const active = blocks[Math.min(selected, blocks.length - 1)]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive CIDR Splitter: <code>192.0.2.0/24</code></strong>
      <div className="viz-tabs" role="group" aria-label="Subnet prefix length">
        {[24, 25, 26, 27, 28].map((p) => (
          <button key={p} type="button" className="viz-tab" aria-pressed={prefix === p} onClick={() => { setPrefix(p); setSelected(0) }}>
            /{p}
          </button>
        ))}
      </div>
    </div>
    <div className="cidr-bar">
      {blocks.map((b) => (
        <button key={b.index} type="button" className="cidr-block" data-selected={active.index === b.index} aria-pressed={active.index === b.index} onClick={() => setSelected(b.index)}>
          .{b.start & 255}–.{b.end & 255}
          <small>/{prefix} ({size} IPs){b.hasTarget ? ' · .140' : ''}</small>
        </button>
      ))}
    </div>
    <dl className="viz-hud">
      <div><dt>Subnets Created</dt><dd>{count}</dd></div>
      <div><dt>Network ID</dt><dd>{active.net}/{prefix}</dd></div>
      <div><dt>Usable Hosts</dt><dd>{size >= 4 ? size - 2 : 0}</dd></div>
      <div><dt>Broadcast</dt><dd>{active.bcast}</dd></div>
    </dl>
    <p className="viz-note">Each extra prefix bit doubles the number of equal subnets and halves each block. Notice which block holds <code>192.0.2.140</code>. Standard LAN subnets reserve the first address (network) and last address (broadcast).</p>
  </figure>
}

export function VlsmAllocator() {
  const [order, setOrder] = useState<'largest' | 'smallest'>('largest')
  const segments = order === 'largest'
    ? [
      { kind: '60', label: '/26 (64)', sub: '.0–.63', pct: 25, need: '60 hosts (.1–.62)' },
      { kind: '28', label: '/27 (32)', sub: '.64–.95', pct: 12.5, need: '28 hosts (.65–.94)' },
      { kind: '12', label: '/28 (16)', sub: '.96–.111', pct: 6.25, need: '12 hosts (.97–.110)' },
      { kind: 'free', label: 'Free (.112–.255)', sub: '144 IPs left', pct: 56.25, need: 'Unused aligned space' },
    ]
    : [
      { kind: '12', label: '/28', sub: '.0–.15', pct: 6.25, need: '12 hosts (.1–.14)' },
      { kind: 'gap', label: 'Gap', sub: '.16–.31', pct: 6.25, need: 'Skipped to align /27' },
      { kind: '28', label: '/27', sub: '.32–.63', pct: 12.5, need: '28 hosts (.33–.62)' },
      { kind: '60', label: '/26 (64)', sub: '.64–.127', pct: 25, need: '60 hosts (.65–.126)' },
      { kind: 'free', label: 'Free (.128–.255)', sub: '128 IPs left', pct: 50, need: '16 fewer free IPs' },
    ]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>VLSM Allocator: 60, 28, and 12 Hosts Inside <code>192.0.2.0/24</code></strong>
      <div className="viz-tabs" role="group" aria-label="Allocation order">
        <button type="button" className="viz-tab" aria-pressed={order === 'largest'} onClick={() => setOrder('largest')}>Largest First (Clean)</button>
        <button type="button" className="viz-tab" aria-pressed={order === 'smallest'} onClick={() => setOrder('smallest')}>12-Host First (Gap)</button>
      </div>
    </div>
    <div className="vlsm-bar" role="img" aria-label="Proportional allocation inside 192.0.2.0/24">
      {segments.map((seg) => (
        <div key={seg.label + seg.sub} className="vlsm-seg" data-kind={seg.kind} style={{ width: `${seg.pct}%` }}>
          <strong>{seg.label}</strong>
          <small>{seg.sub}</small>
        </div>
      ))}
    </div>
    <div className="vlsm-list">
      {segments.map((seg) => (
        <div key={seg.label + seg.sub} className="vlsm-card" data-kind={seg.kind}>
          <strong>{seg.label} · {seg.sub}</strong>
          <span>{seg.need}</span>
        </div>
      ))}
    </div>
    <p className="viz-note" role="status">{
      order === 'largest'
        ? 'Allocating largest first places /26 at .0, /27 at .64, and /28 at .96 with zero gaps. All 144 addresses from .112 to .255 remain clean and contiguous.'
        : 'Putting the /28 first forces the /27 to jump to .32 (its next multiple of 32) and the /26 to .64, stranding 16 addresses (.16–.31) in the middle.'
    }</p>
  </figure>
}

export function ArpVisual() {
  const [step, setStep] = useState<'bcast' | 'reply' | 'send'>('bcast')
  const [dest, setDest] = useState<'remote' | 'local'>('remote')
  const targetShort = dest === 'remote' ? '192.0.2.1' : '192.0.2.30'
  const cached = step !== 'bcast'

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>ARP Resolution on the Local Subnet</strong>
      <div className="viz-tabs" role="group" aria-label="Destination type">
        <button type="button" className="viz-tab" aria-pressed={dest === 'remote'} onClick={() => { setDest('remote'); setStep('bcast') }}>Remote 198.51.100.8</button>
        <button type="button" className="viz-tab" aria-pressed={dest === 'local'} onClick={() => { setDest('local'); setStep('bcast') }}>Local 192.0.2.30</button>
      </div>
    </div>
    <div className="viz-tabs" role="group" aria-label="ARP step" style={{ marginBottom: 8 }}>
      <button type="button" className="viz-tab" aria-pressed={step === 'bcast'} onClick={() => setStep('bcast')}>Empty Cache (Broadcast)</button>
      <button type="button" className="viz-tab" aria-pressed={step === 'reply'} onClick={() => setStep('reply')}>Target Replies (Unicast)</button>
      <button type="button" className="viz-tab" aria-pressed={step === 'send'} onClick={() => setStep('send')}>Send Queued Packet</button>
    </div>
    <IllustrationStage
      label={step === 'bcast' ? `Who has ${targetShort}?` : step === 'reply' ? `${targetShort} shares its MAC` : `IP packet sent to ${targetShort} MAC`}
      legend={[
        { tone: 'ochre', label: 'Broadcast ARP request' },
        { tone: 'sage', label: 'Unicast reply / data frame' },
        { tone: 'slate', label: 'Switch forwards on LAN' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 198" role="img" aria-label="ARP broadcast, reply, and cached send between laptop, switch, gateway, and local neighbor.">
        <FlowPath id="arp-host" d="M84 96 H178" tone={step === 'bcast' ? 'ochre' : 'sage'} label={step === 'bcast' ? 'Broadcast' : step === 'reply' ? 'Unicast reply' : 'IP frame'} labelX={131} labelY={78} bidirectional={step === 'reply'} />
        <FlowPath id="arp-gw" d="M238 84 L350 48" active={step === 'bcast' || dest === 'remote'} dashed={step !== 'bcast' && dest !== 'remote'} tone={step === 'bcast' ? 'ochre' : 'sage'} label={dest === 'remote' && step === 'reply' ? 'I am .1' : undefined} labelX={292} labelY={50} />
        <FlowPath id="arp-nb" d="M238 112 L350 148" active={step === 'bcast' || dest === 'local'} dashed={step !== 'bcast' && dest !== 'local'} tone={step === 'bcast' ? 'ochre' : 'sage'} label={dest === 'local' && step === 'reply' ? 'I am .30' : undefined} labelX={292} labelY={146} />
        <IllustNode x={54} y={96} icon="client" title="Laptop" sub="192.0.2.12" tone="accent" iconSize={34} />
        <IllustNode x={208} y={96} icon="router" title="Switch" sub="LAN hub" tone="slate" iconSize={34} />
        <IllustNode x={386} y={44} icon="router" title="Gateway" sub="192.0.2.1" active={step === 'bcast' || dest === 'remote'} tone={dest === 'remote' ? 'sage' : 'muted'} iconSize={32} />
        <IllustNode x={386} y={152} icon="client" title="Neighbor" sub="192.0.2.30" active={step === 'bcast' || dest === 'local'} tone={dest === 'local' ? 'sage' : 'muted'} iconSize={32} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'ARP Question', value: `Who has ${targetShort}?`, tone: 'ochre' },
      { label: 'ARP Cache', value: cached ? `${targetShort} → MAC` : 'Empty', tone: cached ? 'sage' : 'accent' },
      { label: 'Ethernet Dest', value: step === 'bcast' ? 'FF:FF:FF:FF:FF:FF' : step === 'reply' ? 'Laptop MAC' : dest === 'remote' ? 'Gateway MAC' : 'Neighbor MAC', tone: 'slate' },
    ]} />
  </figure>
}

export function TcpLadder({ cSeq, sSeq }: { cSeq: number; sSeq: number }) {
  const [view, setView] = useState<'handshake' | 'gap' | 'close'>('handshake')
  const rows = view === 'handshake'
    ? [
      { dir: 'c2s', label: `SYN · seq=${cSeq}`, c: 'SYN-SENT', s: 'LISTEN → SYN-RCVD' },
      { dir: 's2c', label: `SYN-ACK · seq=${sSeq}, ack=${(cSeq + 1) >>> 0}`, c: 'ESTABLISHED', s: 'SYN-RCVD' },
      { dir: 'c2s', label: `ACK · ack=${(sSeq + 1) >>> 0}`, c: 'ESTABLISHED', s: 'ESTABLISHED' },
      { dir: 'c2s', label: `DATA (100 B) · seq=${(cSeq + 1) >>> 0}`, c: 'Data in flight', s: `Expects ${(cSeq + 101) >>> 0}` },
      { dir: 's2c', label: `ACK · ack=${(cSeq + 101) >>> 0}`, c: '100 B confirmed', s: 'Delivered to app' },
    ]
    : view === 'gap'
      ? [
        { dir: 'c2s', label: 'DATA 1400–1499 (100 B)', c: 'Sent in order', s: 'Delivered · ACK 1500' },
        { dir: 'c2s', label: 'DATA 1600–1699 (out of order)', c: '1500–1599 missing', s: 'Buffered · still ACK 1500' },
        { dir: 's2c', label: 'DUP ACK · ack=1500', c: 'Gap spotted', s: 'Holds 1600–1699' },
        { dir: 'c2s', label: 'RETX 1500–1599 (100 B)', c: 'Hole filled', s: 'Contiguous to 1699' },
        { dir: 's2c', label: 'ACK · ack=1700', c: 'All bytes confirmed', s: 'Delivers 1500–1699' },
      ]
      : [
        { dir: 'c2s', label: 'FIN · seq=501', c: 'FIN-WAIT-1', s: 'CLOSE-WAIT' },
        { dir: 's2c', label: 'ACK · ack=502', c: 'FIN-WAIT-2 (can still read)', s: 'May still send data' },
        { dir: 's2c', label: 'FIN · seq=902', c: 'TIME-WAIT', s: 'LAST-ACK' },
        { dir: 'c2s', label: 'ACK · ack=903', c: 'TIME-WAIT (cooldown)', s: 'CLOSED on receipt' },
      ]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>TCP Segment Ladder</strong>
      <div className="viz-tabs" role="group" aria-label="TCP scenario">
        <button type="button" className="viz-tab" aria-pressed={view === 'handshake'} onClick={() => setView('handshake')}>Handshake + 100 B</button>
        <button type="button" className="viz-tab" aria-pressed={view === 'gap'} onClick={() => setView('gap')}>Out-of-Order Gap</button>
        <button type="button" className="viz-tab" aria-pressed={view === 'close'} onClick={() => setView('close')}>FIN + TIME-WAIT</button>
      </div>
    </div>
    <div className="tcp-ladder">
      <div className="tcp-ladder-head"><span>Client</span><span>Server</span></div>
      {rows.map((r) => (
        <div key={r.label} className="tcp-msg" data-dir={r.dir}>
          <span className="tcp-msg-state">{r.c}</span>
          <div>
            <div className="tcp-msg-label">{r.label}</div>
            <div className="tcp-arrow" />
          </div>
          <span className="tcp-msg-state">{r.s}</span>
        </div>
      ))}
    </div>
    <p className="viz-note">{
      view === 'handshake'
        ? <>SYN and FIN each consume <strong>1 sequence number</strong> with 0 payload bytes, so the peer acknowledges <code>ISN + 1</code>. Data consumes its byte length.</>
        : view === 'gap'
          ? <>Cumulative ACKs name the <strong>next missing byte</strong> (1500), never skipping past a hole. Once 1500–1599 arrive, the ACK jumps straight to 1700.</>
          : <>Closing is one direction at a time. The active closer waits in <code>TIME-WAIT</code> so delayed old segments expire and a lost final ACK can be resent.</>
    }</p>
  </figure>
}
