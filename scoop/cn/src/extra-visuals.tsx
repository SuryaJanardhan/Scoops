import { useState } from 'react'
import { FlowPath, IllustNode, IllustrationStage, TelemetryStrip } from '@scoops/core/illustrations'

export function SlidingWindowVisual() {
  const [mode, setMode] = useState<'init' | 'ack' | 'full' | 'cong'>('init')
  const cfg = {
    init: { acked: 0, flight: 2000, rwnd: 3000, cwnd: 4000, note: '2,000 bytes are sent and unacknowledged. Receiver advertises rwnd = 3,000 B while the path allows cwnd = 4,000 B, so 1,000 B of room remain.' },
    ack: { acked: 1000, flight: 1000, rwnd: 3000, cwnd: 4000, note: 'An ACK arrives for the first 1,000 B. Flight drops to 1,000 B, so open send room grows to 2,000 B because rwnd (3,000 B) is the tighter limit.' },
    full: { acked: 1000, flight: 3000, rwnd: 3000, cwnd: 4000, note: 'Two more 1,000 B chunks go out. All 3,000 B of receiver space are now in flight, leaving 0 B room until the next ACK.' },
    cong: { acked: 1000, flight: 1000, rwnd: 3000, cwnd: 1500, note: 'Hostel Wi-Fi tightens so cwnd drops to 1,500 B even though rwnd is still 3,000 B. Now cwnd caps the sender, leaving only 500 B of open room.' },
  }[mode]

  const effectiveLimit = Math.min(cfg.rwnd, cfg.cwnd)
  const room = Math.max(0, effectiveLimit - cfg.flight)
  const binding = cfg.cwnd < cfg.rwnd ? 'cwnd' : 'rwnd'

  const chunks = Array.from({ length: 8 }, (_, i) => {
    const start = i * 500
    const end = start + 500
    const label = `${start / 1000}k–${end / 1000}k`
    if (end <= cfg.acked) return { label, state: 'acked', status: 'ACKed' }
    if (end <= cfg.acked + cfg.flight) return { label, state: 'flight', status: 'In flight' }
    if (end <= cfg.acked + effectiveLimit) return { label, state: 'open', status: 'Open' }
    return { label, state: 'blocked', status: 'Held' }
  })

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Two Separate Limits: Receiver Space (<code>rwnd</code>) vs Congestion (<code>cwnd</code>)</strong>
      <div className="viz-tabs" role="group" aria-label="Window scenario">
        <button type="button" className="viz-tab" aria-pressed={mode === 'init'} onClick={() => setMode('init')}>Send 2,000 B</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'ack'} onClick={() => setMode('ack')}>ACK first 1,000 B</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'full'} onClick={() => setMode('full')}>Fill 3,000 B</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'cong'} onClick={() => setMode('cong')}>Network Tight (cwnd 1.5k)</button>
      </div>
    </div>
    <div className="win-grid">
      <div className="win-track" aria-label="Byte stream split into 500-byte chunks">
        {chunks.map((c) => (
          <div key={c.label} className="win-cell" data-state={c.state}>
            {c.label}<small>{c.status}</small>
          </div>
        ))}
      </div>
      <div className="win-limit-bars">
        <div className="win-bar-row">
          <div className="win-bar-label">
            <span>rwnd = {cfg.rwnd.toLocaleString()} B</span>
            <small>{binding === 'rwnd' ? 'Active limit (protects receiver RAM)' : 'Receiver has spare space'}</small>
          </div>
          <div className="win-bar-track">
            <div className="win-bar-fill" data-binding={binding === 'rwnd'} style={{ width: `${(cfg.rwnd / 4000) * 100}%` }} />
          </div>
        </div>
        <div className="win-bar-row">
          <div className="win-bar-label">
            <span>cwnd = {cfg.cwnd.toLocaleString()} B</span>
            <small>{binding === 'cwnd' ? 'Active limit (protects hostel link)' : 'Link allows more than receiver'}</small>
          </div>
          <div className="win-bar-track">
            <div className="win-bar-fill" data-tone="ochre" data-binding={binding === 'cwnd'} style={{ width: `${(cfg.cwnd / 4000) * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
    <TelemetryStrip metrics={[
      { label: 'In Flight', value: `${cfg.flight.toLocaleString()} B`, tone: 'ochre' },
      { label: 'min(rwnd, cwnd)', value: `${effectiveLimit.toLocaleString()} B`, tone: 'accent' },
      { label: 'Tighter Cap', value: binding, tone: binding === 'cwnd' ? 'accent' : 'sage' },
      { label: 'Open Send Room', value: `${room.toLocaleString()} B`, tone: room === 0 ? 'accent' : 'sage' },
    ]} />
    <p className="viz-note" role="status">{cfg.note}</p>
  </figure>
}

export function CongestionSawtooth() {
  const [loss, setLoss] = useState<'dupack' | 'timeout'>('dupack')
  const pts = loss === 'dupack'
    ? [[0, 1], [1, 2], [2, 4], [3, 8], [4, 9], [5, 10], [6, 11], [7, 12], [8, 6], [9, 7], [10, 8], [11, 9]]
    : [[0, 1], [1, 2], [2, 4], [3, 8], [4, 9], [5, 10], [6, 11], [7, 12], [8, 1], [9, 2], [10, 4], [11, 6]]
  const px = (r: number) => 36 + r * 44
  const py = (w: number) => 150 - w * 10
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>TCP Congestion Window (<code>cwnd</code> vs RTT) During Hostel Video Upload</strong>
      <div className="viz-tabs" role="group" aria-label="Loss signal">
        <button type="button" className="viz-tab" aria-pressed={loss === 'dupack'} onClick={() => setLoss('dupack')}>3 Dup ACKs (Fast Recovery)</button>
        <button type="button" className="viz-tab" aria-pressed={loss === 'timeout'} onClick={() => setLoss('timeout')}>Timeout (Hard Reset)</button>
      </div>
    </div>
    <svg viewBox="0 0 560 178" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="TCP congestion window growing exponentially to 8, linearly to 12, then reacting to packet loss at RTT 8.">
      <line x1="36" y1="150" x2="530" y2="150" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="36" y1="18" x2="36" y2="150" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="36" y1={py(8)} x2={px(7)} y2={py(8)} stroke="var(--ochre)" strokeDasharray="5 4" />
      <line x1={px(7)} y1={py(6)} x2="530" y2={py(6)} stroke="var(--accent)" strokeDasharray="5 4" />
      <polyline fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" points={pts.map(([r, w]) => `${px(r)},${py(w)}`).join(' ')} />
      {pts.map(([r, w]) => <circle key={r} cx={px(r)} cy={py(w)} r="3.6" fill={r === 8 ? 'var(--accent-strong)' : r <= 3 ? 'var(--ochre)' : 'var(--sage)'} />)}
      <text x="44" y={py(8) - 6} fill="var(--ochre)" fontSize="10.5" fontWeight="600">initial ssthresh = 8</text>
      <text x={px(8) + 8} y={py(6) - 6} fill="var(--accent-strong)" fontSize="10.5" fontWeight="600">new ssthresh = 6</text>
      <text x={px(8)} y={py(pts[8][1]) + 16} textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">loss @ RTT 8</text>
      <text x={px(1.5)} y="166" textAnchor="middle" fill="var(--muted)" fontSize="10">Slow Start (×2)</text>
      <text x={px(5.5)} y="166" textAnchor="middle" fill="var(--muted)" fontSize="10">AIMD (+1/RTT)</text>
      <text x={px(9.8)} y="166" textAnchor="middle" fill="var(--muted)" fontSize="10">{loss === 'dupack' ? 'AIMD from 6' : 'Slow Start from 1'}</text>
    </svg>
    <TelemetryStrip metrics={[
      { label: 'Peak Before Loss', value: '12 MSS (RTT 7)', tone: 'ochre' },
      { label: 'Loss Signal', value: loss === 'dupack' ? '3 Duplicate ACKs' : 'RTO Timeout', tone: 'accent' },
      { label: 'New ssthresh', value: '6 MSS (12 / 2)', tone: 'accent' },
      { label: 'New cwnd', value: loss === 'dupack' ? '6 MSS (halved)' : '1 MSS (reset)', tone: loss === 'dupack' ? 'sage' : 'accent' },
    ]} />
  </figure>
}

export function DnsTree() {
  const [cache, setCache] = useState<'cold' | 'warm' | 'expired'>('cold')
  const cold = cache !== 'warm'
  const ttl = cache === 'cold' ? 300 : cache === 'warm' ? 240 : 0
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>DNS Lookup Path: <code>www.example.test</code> → <code>198.51.100.8</code></strong>
      <div className="viz-tabs" role="group" aria-label="DNS cache state">
        <button type="button" className="viz-tab" aria-pressed={cache === 'cold'} onClick={() => setCache('cold')}>Cold (TTL 300s)</button>
        <button type="button" className="viz-tab" aria-pressed={cache === 'warm'} onClick={() => setCache('warm')}>Warm +60s (TTL 240s)</button>
        <button type="button" className="viz-tab" aria-pressed={cache === 'expired'} onClick={() => setCache('expired')}>Expired +301s (TTL 0)</button>
      </div>
    </div>
    <IllustrationStage
      label={cache === 'warm' ? 'Cache hit: skip hierarchy' : cache === 'expired' ? 'TTL reached 0: look up again' : 'Cold cache: walk the hierarchy'}
      legend={[
        { tone: 'sage', label: 'Browser to resolver' },
        { tone: 'ochre', label: 'Iterative referrals' },
        { tone: 'accent', label: 'Recursive resolver cache' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 420 278" role="img" aria-label={cold ? 'Resolver contacts root, .test TLD, and authoritative server.' : 'Resolver returns cached 198.51.100.8 directly.'}>
        <FlowPath id="browser-query" d="M78 122 H146" bidirectional label="DNS" labelX={111} labelY={105} />
        <IllustNode x={48} y={122} icon="client" title="Browser" iconSize={36} tone="sage" />
        <IllustNode x={178} y={122} icon="server" title="Resolver" sub={cold ? 'Cache miss' : 'Cache hit'} iconSize={38} tone="accent" />
        {['Root', '.test', 'Authoritative'].map((title, i) => {
          const y = 36 + i * 96
          return <g key={title}>
            <FlowPath id={'lookup-' + i} d={`M209 122 C255 122 268 ${y} 326 ${y}`} active={cold} dashed={!cold} tone="ochre"
              label={cold ? ['1 · ask root', '2 · ask .test', '3 · get IP'][i] : 'Skip'} labelX={267} labelY={[66, 112, 192][i]} />
            <IllustNode x={360} y={y} icon="server" title={title} sub={i === 2 ? '198.51.100.8' : undefined} tone="ochre" active={cold} iconSize={32} />
          </g>
        })}
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Answer', value: '198.51.100.8', tone: 'sage' },
      { label: 'Queries Sent', value: cold ? '4 total' : '1 to resolver', tone: cold ? 'ochre' : 'sage' },
      { label: 'TTL Countdown', value: cache === 'expired' ? '0s → refetched 300s' : `${ttl}s left`, tone: ttl > 0 ? 'sage' : 'accent', meter: (ttl / 300) * 100 },
    ]} />
    <p role="status" className="viz-note">{
      cache === 'cold'
        ? 'The root refers the resolver to .test. That server names the authoritative server, which returns 198.51.100.8 with TTL 300 s.'
        : cache === 'warm'
          ? 'Sixty seconds later, 240 s remain on the cached record. The resolver answers right away and skips root, .test, and authoritative.'
          : 'At second 301, the cached copy has expired (TTL = 0). The resolver must repeat the lookup and store a fresh record.'
    }</p>
  </figure>
}

export function HttpVersionsVisual() {
  const [dropImg, setDropImg] = useState(true)
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Fetch <code>style.css</code> + <code>hero.png</code>: Effect of One Lost Image Packet</strong>
      <div className="viz-tabs" role="group" aria-label="Packet loss">
        <button type="button" className="viz-tab" aria-pressed={dropImg} onClick={() => setDropImg(true)}>Drop hero.png Packet</button>
        <button type="button" className="viz-tab" aria-pressed={!dropImg} onClick={() => setDropImg(false)}>No Loss</button>
      </div>
    </div>
    <IllustrationStage
      label={dropImg ? 'Compare head-of-line blocking' : 'All versions deliver cleanly'}
      legend={[
        { tone: 'sage', label: 'style.css delivered' },
        { tone: 'accent', label: 'Lost / blocked on gap' },
        { tone: 'ochre', label: 'Separate connection or stream' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 198" role="img" aria-label="HTTP/1.1, HTTP/2 over TCP, and HTTP/3 over QUIC when an image packet drops.">
        <text x="58" y="42" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700">HTTP/1.1</text>
        <text x="58" y="55" textAnchor="middle" fill="var(--muted)" fontSize="9">1 conn ordered</text>
        <FlowPath id="h1-img" d="M108 44 H260" tone={dropImg ? 'accent' : 'sage'} label={dropImg ? 'hero.png lost' : 'hero.png'} labelX={184} labelY={29} />
        <FlowPath id="h1-css" d="M276 44 H420" active={!dropImg} dashed={dropImg} tone={dropImg ? 'accent' : 'sage'} label={dropImg ? 'CSS waits' : 'style.css'} labelX={348} labelY={29} />

        <text x="58" y="106" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700">HTTP/2</text>
        <text x="58" y="119" textAnchor="middle" fill="var(--muted)" fontSize="9">Mux on 1 TCP</text>
        <FlowPath id="h2-tcp" d="M108 108 H420" active={!dropImg} dashed={dropImg} tone={dropImg ? 'accent' : 'sage'} label={dropImg ? 'TCP gap stalls CSS too' : 'CSS + img interleaved'} labelX={264} labelY={92} />

        <text x="58" y="168" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700">HTTP/3</text>
        <text x="58" y="181" textAnchor="middle" fill="var(--muted)" fontSize="9">QUIC streams</text>
        <FlowPath id="h3-img" d="M108 158 H310" active={!dropImg} dashed={dropImg} tone={dropImg ? 'accent' : 'ochre'} label={dropImg ? 'img stream waits' : 'hero.png'} labelX={210} labelY={144} />
        <FlowPath id="h3-css" d="M108 184 H420" tone="sage" label="style.css delivers" labelX={264} labelY={184} />
      </svg>
    </IllustrationStage>
    <p className="viz-note" role="status">{
      dropImg
        ? 'On HTTP/2, one lost hero.png byte freezes the shared TCP byte stream, holding style.css back until retransmission. On HTTP/3, QUIC isolates ordering per stream so style.css arrives right away.'
        : 'With zero packet loss, both HTTP/2 and HTTP/3 multiplex style.css and hero.png cleanly on one connection without extra round trips.'
    }</p>
  </figure>
}

export function TlsHandshakeVisual() {
  const [step, setStep] = useState<'hello' | 'cert' | 'fin' | 'http'>('hello')
  const info = {
    hello: { label: 'ClientHello: offer ciphers + key share + SNI', state: 'Plaintext negotiation', verified: 'Not yet', http: 'Waiting' },
    cert: { label: 'Server sends X.509 cert + private-key proof', state: 'Handshake encrypted', verified: 'Yes (domain checked)', http: 'Waiting' },
    fin: { label: 'Finished: both confirm transcript hash', state: 'App keys installed', verified: 'Yes', http: 'Ready' },
    http: { label: 'GET /index.html travels encrypted end to end', state: 'Application encrypted', verified: 'Yes', http: 'Sent securely' },
  }[step]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>TLS 1.3 Handshake Before HTTP Begins</strong>
      <div className="viz-tabs" role="group" aria-label="TLS stage">
        <button type="button" className="viz-tab" aria-pressed={step === 'hello'} onClick={() => setStep('hello')}>ClientHello</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'cert'} onClick={() => setStep('cert')}>Server Cert</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'fin'} onClick={() => setStep('fin')}>Finished</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'http'} onClick={() => setStep('http')}>HTTP GET</button>
      </div>
    </div>
    <IllustrationStage
      label={info.label}
      legend={[
        { tone: 'ochre', label: 'Unencrypted setup' },
        { tone: 'slate', label: 'Handshake protected' },
        { tone: 'sage', label: 'Encrypted HTTP data' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 124" role="img" aria-label="TLS 1.3 handshake between browser and www.example.test.">
        <FlowPath id="tls-c2s" d="M90 48 H370" active={step === 'hello' || step === 'fin' || step === 'http'} dashed={step === 'cert'} tone={step === 'http' ? 'sage' : step === 'hello' ? 'ochre' : 'slate'} label={step === 'hello' ? 'ClientHello + SNI' : step === 'fin' ? 'Finished' : step === 'http' ? 'Encrypted GET' : 'Verifies cert'} labelX={230} labelY={31} />
        <FlowPath id="tls-s2c" d="M370 84 H90" active={step === 'cert' || step === 'fin'} dashed={step === 'hello'} tone={step === 'cert' ? 'slate' : 'sage'} label={step === 'cert' ? 'Cert + Proof' : step === 'fin' ? 'Finished' : step === 'http' ? '200 OK encrypted' : 'Picks cipher'} labelX={230} labelY={102} />
        <IllustNode x={56} y={64} icon="client" title="Browser" sub={step === 'cert' || step === 'fin' || step === 'http' ? 'Checks CA' : 'Starts TLS'} tone="accent" iconSize={34} />
        <IllustNode x={404} y={64} icon="lock" title="Server" sub="www.example.test" tone={step === 'http' ? 'sage' : 'slate'} iconSize={34} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Wire State', value: info.state, tone: step === 'http' ? 'sage' : step === 'hello' ? 'ochre' : 'slate' },
      { label: 'Server Verified', value: info.verified, tone: info.verified.startsWith('Yes') ? 'sage' : 'muted' },
      { label: 'HTTP Request', value: info.http, tone: step === 'http' ? 'sage' : 'ochre' },
    ]} />
  </figure>
}

export function EdgePathVisual() {
  const [req, setReq] = useState<'miss' | 'hit' | 'stale' | 'blocked'>('miss')
  const originActive = req === 'miss' || req === 'stale'
  const edgeActive = req !== 'blocked'
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Request Path for <code>/images/logo.png</code> at the Edge</strong>
      <div className="viz-tabs" role="group" aria-label="Edge scenario">
        <button type="button" className="viz-tab" aria-pressed={req === 'miss'} onClick={() => setReq('miss')}>1st Req (Miss)</button>
        <button type="button" className="viz-tab" aria-pressed={req === 'hit'} onClick={() => setReq('hit')}>2nd Req (Hit)</button>
        <button type="button" className="viz-tab" aria-pressed={req === 'stale'} onClick={() => setReq('stale')}>Expired (Refresh)</button>
        <button type="button" className="viz-tab" aria-pressed={req === 'blocked'} onClick={() => setReq('blocked')}>Blocked Port</button>
      </div>
    </div>
    <IllustrationStage
      label={req === 'hit' ? 'Served at CDN edge · origin untouched' : req === 'blocked' ? 'Dropped by firewall rule' : req === 'stale' ? 'Edge revalidates stale copy' : 'Cache miss fetches from origin'}
      legend={[
        { tone: 'accent', label: 'Firewall check' },
        { tone: 'sage', label: 'CDN cache hit / served' },
        { tone: 'ochre', label: 'Origin fetch through L7 LB' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 124" role="img" aria-label="Client request passing firewall, CDN edge, layer 7 load balancer, and origin server.">
        <FlowPath id="ed-1" d="M72 60 H134" tone={req === 'blocked' ? 'accent' : 'sage'} label={req === 'blocked' ? 'Deny' : '443'} labelX={103} labelY={43} />
        <FlowPath id="ed-2" d="M188 60 H236" active={edgeActive} dashed={!edgeActive} tone="sage" />
        <FlowPath id="ed-3" d="M292 60 H342" active={originActive} dashed={!originActive} tone="ochre" label={req === 'hit' ? 'Skipped' : req === 'stale' ? 'Check' : 'Fetch'} labelX={317} labelY={43} />
        <FlowPath id="ed-4" d="M396 60 H420" active={originActive} dashed={!originActive} tone="ochre" />
        <IllustNode x={46} y={60} icon="client" title="User" iconSize={28} tone="sage" />
        <IllustNode x={160} y={60} icon="shield" title="Firewall" sub={req === 'blocked' ? 'Dropped' : 'Allow 443'} tone={req === 'blocked' ? 'accent' : 'slate'} iconSize={30} />
        <IllustNode x={264} y={60} icon="cloud" title="CDN Edge" sub={req === 'hit' ? 'HIT' : req === 'stale' ? 'STALE' : req === 'miss' ? 'MISS' : 'Unreached'} active={edgeActive} tone={req === 'hit' ? 'sage' : 'ochre'} iconSize={30} />
        <IllustNode x={368} y={60} icon="router" title="L7 LB" sub="/images/*" active={originActive} tone="ochre" iconSize={30} />
        <IllustNode x={436} y={60} icon="server" title="Origin" active={originActive} tone="ochre" iconSize={26} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Firewall', value: req === 'blocked' ? 'Dropped' : 'Allowed (443)', tone: req === 'blocked' ? 'accent' : 'sage' },
      { label: 'CDN Edge', value: req === 'hit' ? 'Hit (answered)' : req === 'miss' ? 'Miss (stored)' : req === 'stale' ? 'Conditional check' : 'Not reached', tone: req === 'hit' ? 'sage' : 'ochre' },
      { label: 'Origin Hits', value: originActive ? '1 request' : '0 requests', tone: originActive ? 'ochre' : 'sage' },
    ]} />
  </figure>
}
