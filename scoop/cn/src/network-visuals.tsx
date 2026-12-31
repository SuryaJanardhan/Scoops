import { useId, useState } from 'react'
import { ExampleTable, Reading } from '@scoops/core/course'
import { Flowchart } from '@scoops/core/flowchart'
import { FlowPath, IllustNode, IllustrationStage, TelemetryStrip } from '@scoops/core/illustrations'
import type { Lesson } from '@scoops/core/catalog.mjs'
import './network-visuals.css'

const stack = [
  {
    id: 'application', name: 'Application', osi: ['7 · Application', '6 · Presentation', '5 · Session'],
    example: 'HTTP request inside a TLS record',
    detail: 'The browser builds an HTTP request. In this HTTPS-over-TCP example, TLS protects those bytes before passing them to TCP. The Internet model groups these jobs into its application layer.',
  },
  {
    id: 'transport', name: 'Transport', osi: ['4 · Transport'],
    example: 'TCP segment · destination port 443',
    detail: 'TCP adds port numbers and sequence numbers. On the server, TCP uses the connection state to rebuild an ordered stream of bytes for the web program.',
  },
  {
    id: 'internet', name: 'Internet', osi: ['3 · Network'],
    example: 'IP packet · destination 198.51.100.8',
    detail: 'IP adds the source and destination host addresses. Each router checks the destination IP to choose a next hop. In ordinary routing, that destination IP stays fixed to the final host.',
  },
  {
    id: 'link', name: 'Link', osi: ['2 · Data Link', '1 · Physical'],
    example: 'Ethernet frame → local router',
    detail: 'Ethernet addresses the frame to the next device on the local link. The cable or radio carries its bits. On the next link, the router wraps the packet inside a fresh frame.',
  },
]

function LayerMap() {
  const [active, setActive] = useState(0)
  const info = useId()
  return <figure className="layer-map">
    <figcaption>Map the 7 OSI Layers to the 4 TCP/IP Layers</figcaption>
    <table aria-describedby={info}>
      <thead><tr><th scope="col">OSI Layer</th><th scope="col">TCP/IP Layer</th></tr></thead>
      {stack.map(({ id, name, osi, example }, index) => <tbody key={id} data-layer={id} data-selected={active === index}>
        {osi.map((layer, row) => <tr key={layer}>
          <th scope="row">{layer}</th>
          {row === 0 && <td rowSpan={osi.length}>
            <button type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
              <strong>{name}</strong><span>{example}</span>
            </button>
          </td>}
        </tr>)}
      </tbody>)}
    </table>
    <p id={info} className="layer-detail" aria-live="polite"><strong>{stack[active].name}</strong> {stack[active].detail}</p>
  </figure>
}

export function NetworkModelsLesson() {
  return <>
    <p className="lesson-intro">A student opens a course page on hostel Wi-Fi. The request must cross the local router, reach the right server across the Internet, and land in the right program on that server. Splitting those jobs into layers keeps each one small and replaceable.</p>
    <section className="lesson-basics">
      <h2>Why Split Networking Into Layers?</h2>
      <p>Each layer answers one question for the layer above it. The application chooses what to say. Transport picks the program on the host. IP steers toward the right host across networks. The link layer carries bits across one local hop.</p>
      <p>A protocol is an agreed set of rules for sending messages. TCP/IP names the Internet family after TCP and IP. The Open Systems Interconnection (OSI) model describes the same jobs in seven layers, while the TCP/IP model groups them into four. Tap any TCP/IP layer below to inspect its job.</p>
    </section>
    <LayerMap />
    <section className="lesson-section">
      <h2>Send a Request and Read It at the Other End</h2>
      <p>At the browser, each lower layer wraps the bytes handed down from above. At the server, each layer reads its own header and hands the inner bytes upward. Here is one HTTPS request over TCP, IPv4, and Ethernet.</p>
      <Flowchart title="At the Browser · Wrap the Request" steps={[
        { name: 'Application', detail: 'HTTP writes the request. TLS wraps those bytes in a protected record.' },
        { name: 'Transport', detail: 'TCP adds ports and sequence numbers with destination port 443.' },
        { name: 'Internet', detail: 'IP adds the final server address 198.51.100.8.' },
        { name: 'Link', detail: 'Ethernet addresses the frame to the local router MAC.' },
      ]} />
      <Flowchart title="At the Server · Unwrap the Request" steps={[
        { name: 'Link', detail: 'The server accepts the final local frame and strips the Ethernet header.' },
        { name: 'Internet', detail: 'IP matches destination 198.51.100.8 and passes the payload to TCP.' },
        { name: 'Transport', detail: 'TCP matches the connection and delivers ordered bytes upward.' },
        { name: 'Application', detail: 'TLS verifies and decrypts the record so HTTP reads the request.' },
      ]} />
      <ExampleTable example={{
        mode: 'table',
        caption: 'Which Identifier Answers Each Delivery Question?',
        columns: ['Question', 'Identifier', 'Example'],
        rows: [
          ['Which device gets this local frame?', 'Destination MAC', 'Hostel router on the first hop'],
          ['Which host is the final destination?', 'Destination IP', '198.51.100.8'],
          ['Which program gets the bytes?', 'Destination port', 'TCP 443'],
          ['What does the program want?', 'HTTP method and path', 'GET /index.html'],
        ],
      }} />
    </section>
    <aside className="lesson-takeaway"><h2>Keep the Next Hop and the Final Host Separate</h2>
      <p>On the first Ethernet link, the frame goes to the hostel router while the IP packet is addressed to 198.51.100.8. The next lesson tracks which headers change when that router forwards it.</p>
    </aside>
  </>
}

const seconds = [
  {
    tab: 'Sec 1 · A alone',
    offerA: 8, offerB: 0, startQ: 0,
    note: 'Asha (A) uploads at 8 Mb/s while Rohan (B) is quiet. The reserved lane caps Asha at 5 Mb/s, leaving 3 Mb waiting. The shared link gives her all 8 Mb/s with zero queue.',
  },
  {
    tab: 'Sec 2 · Both start',
    offerA: 8, offerB: 4, startQ: 0,
    note: 'Rohan (B) starts uploading at 4 Mb/s. Together they offer 12 Mb/s on a 10 Mb/s shared link, so 10 Mb leaves and 2 Mb waits in the 4 Mb buffer.',
  },
  {
    tab: 'Sec 3 · Buffer fills',
    offerA: 8, offerB: 4, startQ: 2,
    note: 'Both keep uploading at 12 Mb/s combined. With 2 Mb already waiting, 10 Mb leaves and the queue climbs to 4 of 4 Mb. The buffer is now completely full.',
  },
  {
    tab: 'Sec 4 · Drops begin',
    offerA: 8, offerB: 4, startQ: 4,
    note: 'Overload continues for a third busy second. Because the 4 Mb buffer has zero room left, the link sends 10 Mb and drops the extra 2 Mb.',
  },
  {
    tab: 'Sec 5 · Both stop',
    offerA: 0, offerB: 0, startQ: 4,
    note: 'Both uploads pause (0 Mb/s offered). The shared link clears the 4 Mb backlog in 0.4 seconds at 10 Mb/s. Reserved lanes have no backlog shown here.',
  },
] as const

const BUFFER_CAP = 4

function LinkPlans() {
  const [step, setStep] = useState(0)
  const s = seconds[step]
  const totalOffer = s.offerA + s.offerB
  const totalAvailable = totalOffer + s.startQ
  const sharedSent = Math.min(10, totalAvailable)
  const rawAfter = totalAvailable - sharedSent
  const dropped = Math.max(0, rawAfter - BUFFER_CAP)
  const endQ = Math.min(BUFFER_CAP, rawAfter)
  const resA = Math.min(5, s.offerA)
  const resB = Math.min(5, s.offerB)
  const reservedSent = resA + resB

  return <figure className="viz-card">
    <figcaption>Hostel Wi-Fi (10 Mb/s): Reserved Lanes vs Shared Link With a 4 Mb Buffer</figcaption>
    <p className="viz-note">Asha (A) needs 8 Mb/s for her project video. Rohan (B) adds 4 Mb/s when he starts uploading. Pick a second to compare data arriving, waiting, leaving, and dropping.</p>
    <div className="viz-tabs" role="group" aria-label="Upload second">
      {seconds.map((item, index) =>
        <button key={item.tab} className="viz-tab" type="button" aria-pressed={step === index} onClick={() => setStep(index)}>{item.tab}</button>)}
    </div>
    <div className="capacity-demo">
      <div className="capacity-row-head">
        <strong>Reserved lanes (5 Mb/s each)</strong>
        <small>Sent {reservedSent} of 10 Mb</small>
      </div>
      <div className="reserved-link">
        <span className="lane"><i style={{ width: resA * 20 + '%' }} />A: {resA}/5 Mb</span>
        <span className="lane"><i style={{ width: resB * 20 + '%' }} />B: {resB}/5 Mb</span>
      </div>

      <div className="capacity-row-head">
        <strong>Shared packet link (10 Mb/s)</strong>
        <small>Offered {totalOffer} Mb · Sent {sharedSent} Mb</small>
      </div>
      <div className="shared-link">
        <span className="lane"><i style={{ width: sharedSent * 10 + '%' }} />Sent {sharedSent}/10 Mb</span>
      </div>

      <div className="capacity-row-head">
        <strong>Shared queue buffer (cap {BUFFER_CAP} Mb)</strong>
        {dropped > 0 ? <span className="drop-pill">Dropped {dropped} Mb</span> : <small>Start {s.startQ} Mb → End {endQ} Mb</small>}
      </div>
      <div className="buffer-track">
        <span className="lane" data-full={endQ === BUFFER_CAP}>
          <i style={{ width: (endQ / BUFFER_CAP) * 100 + '%' }} />
          Queue holds {endQ} / {BUFFER_CAP} Mb
        </span>
      </div>
    </div>
    <TelemetryStrip metrics={[
      { label: 'Combined Offer', value: `${totalOffer} Mb/s`, tone: totalOffer > 10 ? 'accent' : 'sage' },
      { label: 'Shared Sent', value: `${sharedSent} Mb`, tone: 'sage', meter: sharedSent * 10 },
      { label: 'Queue After Sec', value: `${endQ} / ${BUFFER_CAP} Mb`, tone: endQ === BUFFER_CAP ? 'accent' : 'ochre', meter: (endQ / BUFFER_CAP) * 100 },
      { label: 'Dropped', value: `${dropped} Mb`, tone: dropped > 0 ? 'accent' : 'muted' },
    ]} />
    <p className="viz-note" role="status">{s.note}</p>
  </figure>
}

export function SwitchingLesson({ lesson }: { lesson: Lesson }) {
  return <Reading lesson={lesson} visual={<LinkPlans />} />
}

export function TopologySwitchVisual() {
  const [fault, setFault] = useState<'ok' | 'link' | 'hub'>('ok')
  const linkCut = fault === 'link'
  const hubDown = fault === 'hub'
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Star Access vs Routed Core Mesh Under Failure</strong>
      <div className="viz-tabs" role="group" aria-label="Failure scenario">
        <button type="button" className="viz-tab" aria-pressed={fault === 'ok'} onClick={() => setFault('ok')}>All Healthy</button>
        <button type="button" className="viz-tab" aria-pressed={fault === 'link'} onClick={() => setFault('link')}>Cut One Link</button>
        <button type="button" className="viz-tab" aria-pressed={fault === 'hub'} onClick={() => setFault('hub')}>Switch Fails</button>
      </div>
    </div>
    <IllustrationStage
      label={fault === 'ok' ? 'All paths healthy' : fault === 'link' ? 'Single cable cut' : 'Central switch offline'}
      legend={[
        { tone: 'sage', label: 'Working path' },
        { tone: 'ochre', label: 'Backup detour' },
        { tone: 'accent', label: 'Failed link or device' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 218" role="img" aria-label="Side-by-side access star and routed mesh comparing link and switch failures.">
        <text x="108" y="18" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700">Access Star (Hostel Room)</text>
        <text x="346" y="18" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700">Routed Mesh (Core)</text>
        <line x1="226" y1="12" x2="226" y2="206" stroke="var(--line)" strokeDasharray="4 4" />

        <FlowPath id="star-a" d="M68 68 L108 118" active={!linkCut && !hubDown} dashed={linkCut || hubDown} tone={linkCut || hubDown ? 'accent' : 'sage'} label={linkCut ? 'Cut' : undefined} labelX={76} labelY={98} />
        <FlowPath id="star-b" d="M150 68 L108 118" active={!hubDown} dashed={hubDown} tone={hubDown ? 'accent' : 'sage'} />
        <FlowPath id="star-c" d="M108 180 L108 136" active={!hubDown} dashed={hubDown} tone={hubDown ? 'accent' : 'sage'} />
        <IllustNode x={52} y={56} icon="client" title="PC 1" active={!linkCut && !hubDown} tone={linkCut || hubDown ? 'accent' : 'sage'} iconSize={30} />
        <IllustNode x={164} y={56} icon="client" title="PC 2" active={!hubDown} tone={hubDown ? 'accent' : 'sage'} iconSize={30} />
        <IllustNode x={108} y={124} icon="router" title="Switch" sub={hubDown ? 'Offline' : 'Single hub'} active={!hubDown} tone={hubDown ? 'accent' : 'ochre'} iconSize={34} />
        <IllustNode x={108} y={182} icon="client" title="PC 3" active={!hubDown} tone={hubDown ? 'accent' : 'sage'} iconSize={30} />

        <FlowPath id="mesh-ab" d="M294 64 L398 64" active={!linkCut} dashed={linkCut} tone={linkCut ? 'accent' : 'sage'} label={linkCut ? 'Cut' : 'Direct'} labelX={346} labelY={48} />
        <FlowPath id="mesh-ac" d="M290 80 L338 158" active tone={linkCut ? 'ochre' : 'sage'} label={linkCut ? 'Detour' : undefined} labelX={292} labelY={126} />
        <FlowPath id="mesh-cb" d="M354 158 L402 80" active tone={linkCut ? 'ochre' : 'sage'} />
        <IllustNode x={282} y={64} icon="router" title="R1" iconSize={32} tone="sage" />
        <IllustNode x={410} y={64} icon="router" title="R2" iconSize={32} tone="sage" />
        <IllustNode x={346} y={168} icon="router" title="R3" sub={linkCut ? 'Carries detour' : 'Core node'} iconSize={32} tone={linkCut ? 'ochre' : 'sage'} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Star Impact', value: hubDown ? 'PC 1, 2, 3 lost' : linkCut ? 'Only PC 1 lost' : 'All online', tone: hubDown ? 'accent' : linkCut ? 'ochre' : 'sage' },
      { label: 'Mesh Impact', value: linkCut ? 'Detours via R3' : 'Direct R1 → R2', tone: linkCut ? 'ochre' : 'sage' },
    ]} />
  </figure>
}

export function EncapsulationVisual() {
  const [stage, setStage] = useState<'host' | 'router' | 'server'>('host')
  const layers = stage === 'host'
    ? [
      { label: 'Link (Eth)', val: 'Client MAC → Router MAC', tone: 'slate' as const, changed: false, stripped: false },
      { label: 'IP (TTL 64)', val: '192.0.2.12 → 198.51.100.8', tone: 'ochre' as const, changed: false, stripped: false },
      { label: 'TCP', val: '50010 → 443', tone: 'sage' as const, changed: false, stripped: false },
      { label: 'TLS + HTTP', val: 'GET /index.html', tone: 'accent' as const, changed: false, stripped: false },
    ]
    : stage === 'router'
      ? [
        { label: 'Link (New Eth)', val: 'Router MAC → Next-hop MAC', tone: 'slate' as const, changed: true, stripped: false },
        { label: 'IP (TTL 63)', val: '192.0.2.12 → 198.51.100.8', tone: 'ochre' as const, changed: true, stripped: false },
        { label: 'TCP (Intact)', val: '50010 → 443', tone: 'sage' as const, changed: false, stripped: false },
        { label: 'TLS + HTTP', val: 'Untouched payload', tone: 'accent' as const, changed: false, stripped: false },
      ]
      : [
        { label: 'Link (Removed)', val: 'Frame peeled off', tone: 'slate' as const, changed: false, stripped: true },
        { label: 'IP (Matched)', val: '198.51.100.8 accepted', tone: 'ochre' as const, changed: false, stripped: true },
        { label: 'TCP (Delivered)', val: 'Socket on port 443', tone: 'sage' as const, changed: false, stripped: false },
        { label: 'TLS + HTTP', val: 'GET /index.html read', tone: 'accent' as const, changed: false, stripped: false },
      ]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Track One HTTPS Packet Across a Router</strong>
      <div className="viz-tabs" role="group" aria-label="Packet position">
        <button type="button" className="viz-tab" aria-pressed={stage === 'host'} onClick={() => setStage('host')}>At Laptop (Wrap)</button>
        <button type="button" className="viz-tab" aria-pressed={stage === 'router'} onClick={() => setStage('router')}>At Router (Forward)</button>
        <button type="button" className="viz-tab" aria-pressed={stage === 'server'} onClick={() => setStage('server')}>At Server (Unwrap)</button>
      </div>
    </div>
    <IllustrationStage
      label={stage === 'host' ? 'Wrapping headers down the stack' : stage === 'router' ? 'Hop-local frame rewritten · TTL 64 → 63' : 'Peeling headers up to HTTP'}
      legend={[
        { tone: 'slate', label: 'Hop-local MAC frame' },
        { tone: 'ochre', label: 'End-to-end IP (+ TTL)' },
        { tone: 'sage', label: 'TCP port pair' },
        { tone: 'accent', label: 'HTTP inside TLS' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 120" role="img" aria-label="Packet moving from laptop through router to server 198.51.100.8.">
        <FlowPath id="enc-1" d="M84 56 H194" active={stage === 'host'} dashed={stage !== 'host'} tone="ochre" label={stage === 'host' ? 'Frame 1 · TTL 64' : 'Done'} labelX={139} labelY={38} />
        <FlowPath id="enc-2" d="M264 56 H374" active={stage === 'router'} dashed={stage !== 'router'} tone="sage" label={stage === 'router' ? 'Frame 2 · TTL 63' : stage === 'server' ? 'Arrived' : 'Next hop'} labelX={319} labelY={38} />
        <IllustNode x={54} y={56} icon="client" title="Laptop" sub="192.0.2.12" active={stage === 'host'} tone="accent" iconSize={34} />
        <IllustNode x={230} y={56} icon="router" title="Router" sub="MAC swapped" active={stage === 'router'} tone="ochre" iconSize={36} />
        <IllustNode x={406} y={56} icon="server" title="Server" sub="198.51.100.8" active={stage === 'server'} tone="sage" iconSize={34} />
      </svg>
    </IllustrationStage>
    <div className="envelope-stack" aria-label="Packet headers at this stop">
      {layers.map((l) => (
        <div key={l.label} className="envelope-chip" data-tone={l.tone} data-changed={l.changed} data-stripped={l.stripped}>
          <strong>{l.label}</strong>
          <span>{l.val}</span>
        </div>
      ))}
    </div>
    <p className="viz-note" role="status">{
      stage === 'host'
        ? 'The laptop puts its own MAC and the router MAC on the outside, while IP already points to 198.51.100.8 with TTL = 64.'
        : stage === 'router'
          ? 'The router strips Frame 1, subtracts 1 from TTL (64 to 63), keeps destination IP 198.51.100.8 and TCP ports untouched, and builds Frame 2 for the next hop.'
          : 'The server peels off the final Ethernet frame and checks destination IP 198.51.100.8 before passing ordered bytes to TCP port 443 and TLS.'
    }</p>
  </figure>
}

export function DelayPathVisual() {
  const [cond, setCond] = useState<'idle' | 'queue' | 'fiber'>('idle')
  const queueMs = cond === 'queue' ? 4.0 : 0.0
  const propMs = cond === 'fiber' ? 20.0 : 1.0
  const totalTx = 1.2 + 2.4
  const totalMs = totalTx + queueMs + propMs
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>1,500-Byte (12,000-Bit) Chunk Across Two Links</strong>
      <div className="viz-tabs" role="group" aria-label="Path condition">
        <button type="button" className="viz-tab" aria-pressed={cond === 'idle'} onClick={() => setCond('idle')}>Idle Queue</button>
        <button type="button" className="viz-tab" aria-pressed={cond === 'queue'} onClick={() => setCond('queue')}>Busy Queue (+4 ms)</button>
        <button type="button" className="viz-tab" aria-pressed={cond === 'fiber'} onClick={() => setCond('fiber')}>Long Cable (+20 ms prop)</button>
      </div>
    </div>
    <IllustrationStage
      label={cond === 'queue' ? 'Waiting behind another upload' : cond === 'fiber' ? 'Signal travel time dominates' : 'Bottleneck sets steady rate at 5 Mb/s'}
      legend={[
        { tone: 'sage', label: 'Link A: 10 Mb/s (1.2 ms tx)' },
        { tone: 'ochre', label: 'Queue wait at router' },
        { tone: 'accent', label: 'Link B: 5 Mb/s (2.4 ms tx)' },
      ]}
    >
      <svg className="illust-svg" viewBox="0 0 460 122" role="img" aria-label="12,000-bit packet traversing Link A at 10 Mb/s, a router queue, and Link B at 5 Mb/s.">
        <FlowPath id="del-a" d="M84 56 H196" tone="sage" duration="1.1s" label="10 Mb/s · 1.2 ms" labelX={140} labelY={38} />
        <FlowPath id="del-b" d="M262 56 H376" tone="accent" duration="2.2s" label="5 Mb/s · 2.4 ms" labelX={319} labelY={38} />
        <IllustNode x={54} y={56} icon="client" title="Asha" sub="1,500 B" tone="sage" iconSize={34} />
        <IllustNode x={230} y={56} icon="router" title="Router" sub={queueMs > 0 ? `Queue +${queueMs} ms` : 'Queue 0 ms'} badge={queueMs > 0 ? 'Waiting' : undefined} tone={queueMs > 0 ? 'ochre' : 'slate'} iconSize={36} />
        <IllustNode x={406} y={56} icon="server" title="Server" sub={`Prop ${propMs} ms`} tone="accent" iconSize={34} />
      </svg>
    </IllustrationStage>
    <TelemetryStrip metrics={[
      { label: 'Transmission (A+B)', value: `${totalTx.toFixed(1)} ms`, tone: 'sage' },
      { label: 'Queue Wait', value: `${queueMs.toFixed(1)} ms`, tone: queueMs > 0 ? 'ochre' : 'muted' },
      { label: 'Propagation', value: `${propMs.toFixed(1)} ms`, tone: propMs > 1 ? 'accent' : 'slate' },
      { label: 'One-Way Total', value: `${totalMs.toFixed(1)} ms`, tone: 'accent' },
      { label: 'Steady Cap', value: '5 Mb/s', tone: 'ochre' },
    ]} />
  </figure>
}
