import { useState } from 'react'

function toIp(n: number) {
  return `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`
}

export function CidrSplitter() {
  const [prefix, setPrefix] = useState(26)
  const base = (192 << 24) | (0 << 16) | (2 << 8) | 0
  const count = 1 << (prefix - 24)
  const size = 1 << (32 - prefix)
  const blocks = Array.from({ length: count }, (_, i) => {
    const start = base + i * size
    return { index: i, net: toIp(start), bcast: toIp(start + size - 1), start, end: start + size - 1 }
  })
  const [selected, setSelected] = useState(0)
  const active = blocks[Math.min(selected, blocks.length - 1)]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive CIDR Splitter — <code>192.0.2.0/24</code></strong>
      <div className="viz-tabs" role="group" aria-label="Subnet prefix length">
        {[24, 25, 26, 27, 28].map((p) => (
          <button key={p} type="button" className="viz-tab" aria-pressed={prefix === p} onClick={() => { setPrefix(p); setSelected(0) }}>
            /{p}
          </button>
        ))}
      </div>
    </div>
    <div className="cidr-bar">
      {blocks.slice(0, 8).map((b) => (
        <button key={b.index} type="button" className="cidr-block" data-selected={active.index === b.index} onClick={() => setSelected(b.index)}>
          .{b.start & 255}–.{b.end & 255}
          <small>/{prefix} ({size} IPs)</small>
        </button>
      ))}
      {blocks.length > 8 && <div className="cidr-block"><small>+{blocks.length - 8} more /{prefix} blocks</small></div>}
    </div>
    <dl className="viz-hud">
      <div><dt>Subnets Created</dt><dd>{count}</dd></div>
      <div><dt>Network ID</dt><dd>{active.net}/{prefix}</dd></div>
      <div><dt>Usable Hosts</dt><dd>{size >= 4 ? size - 2 : 0}</dd></div>
      <div><dt>Broadcast</dt><dd>{active.bcast}</dd></div>
    </dl>
    <p className="viz-note">Each extra prefix bit doubles the number of subnets and halves each block’s IP count. Standard host subnets reserve the first address (network) and last address (broadcast).</p>
  </figure>
}

export function TcpLadder({ cSeq, sSeq }: { cSeq: number; sSeq: number }) {
  const rows = [
    { dir: 'c2s', label: `SYN · seq=${cSeq}`, c: 'SYN-SENT', s: 'LISTEN → SYN-RCVD' },
    { dir: 's2c', label: `SYN-ACK · seq=${sSeq}, ack=${cSeq + 1}`, c: 'ESTABLISHED', s: 'SYN-RCVD' },
    { dir: 'c2s', label: `ACK · ack=${sSeq + 1}`, c: 'ESTABLISHED', s: 'ESTABLISHED' },
    { dir: 'c2s', label: `DATA (100 B) · seq=${cSeq + 1}`, c: 'Data in flight', s: `Expects ${cSeq + 101}` },
    { dir: 's2c', label: `ACK · ack=${cSeq + 101}`, c: '100 B confirmed', s: 'Delivered to app' },
  ] as const
  return <figure className="viz-card">
    <div className="viz-head"><strong>TCP 3-Way Handshake &amp; First Data Flight</strong></div>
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
    <p className="viz-note">SYN and FIN each consume <strong>1 sequence number</strong> even with 0 payload bytes, which is why the first ACK is <code>ISN + 1</code>. Data consumes <code>len(bytes)</code> sequence numbers.</p>
  </figure>
}
