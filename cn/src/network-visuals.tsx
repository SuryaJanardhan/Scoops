import { useId, useState } from 'react'
import { ExampleTable, Reading } from '@scoops/core/course'
import { Flowchart } from '@scoops/core/flowchart'
import type { Lesson } from '@scoops/core/catalog.mjs'
import './network-visuals.css'

const stack = [
  {
    id: 'application', name: 'Application', osi: ['7 · Application', '6 · Presentation', '5 · Session'],
    example: 'HTTP request inside a TLS record',
    detail: 'The browser creates an HTTP request. In this HTTPS-over-TCP example, TLS protects those bytes before they go to TCP. The Internet model groups these functions into its application layer.',
  },
  {
    id: 'transport', name: 'Transport', osi: ['4 · Transport'],
    example: 'TCP segment · destination port 443',
    detail: 'TCP adds ports and sequence information. On the receiving host, TCP uses the connection state to reconstruct an ordered byte stream for the server.',
  },
  {
    id: 'internet', name: 'Internet', osi: ['3 · Network'],
    example: 'IP packet · destination 198.51.100.8',
    detail: 'IP adds the source and destination addresses. Routers look at the destination IP address to choose a next hop. The IP destination identifies the final host in this ordinary routed example.',
  },
  {
    id: 'link', name: 'Link', osi: ['2 · Data Link', '1 · Physical'],
    example: 'Ethernet frame → local router',
    detail: 'Ethernet addresses the frame to the next hop on the local link. The physical medium carries its bits. At another link, a router builds a new frame for a different next hop.',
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
    <p className="lesson-intro">Your browser asks a server for a page. The request needs to reach the right computer and then the right program on it. Those are two different jobs.</p>
    <section className="lesson-basics">
      <h2>Why Split Networking Into Layers?</h2>
      <p>Each layer answers a question for the layer above it. The application decides what it wants to say. Transport delivers it to the right program. IP finds a path toward the right host. The link layer gets the bits to the next device.</p>
      <p>A protocol is a set of rules for communicating. TCP/IP names the Internet protocol family after the Transmission Control Protocol and Internet Protocol. The Open Systems Interconnection (OSI) model describes similar jobs in seven layers. The four-layer model here groups several of those jobs together. Tap a layer to follow its part in the request.</p>
    </section>
    <LayerMap />
    <section className="lesson-section">
      <h2>Send a Request and Read It at the Other End</h2>
      <p>On the sender, each lower layer wraps the bytes it gets from above. On the receiver, layers read their own headers and pass the payload back up. Here is one HTTPS request over TCP, IPv4, and Ethernet.</p>
      <Flowchart title="At the Browser · Wrap the Request" steps={[
        { name: 'Application', detail: 'HTTP creates the request. TLS wraps its bytes in a protected record.' },
        { name: 'Transport', detail: 'TCP wraps bytes with its header and destination port 443.' },
        { name: 'Internet', detail: 'IP adds the final server address 198.51.100.8.' },
        { name: 'Link', detail: 'Ethernet sends the frame toward the local router’s MAC address.' },
      ]} />
      <Flowchart title="At the Server · Unwrap the Request" steps={[
        { name: 'Link', detail: 'The server accepts the final local frame and extracts the IP packet.' },
        { name: 'Internet', detail: 'IP accepts the local destination and hands the payload to TCP.' },
        { name: 'Transport', detail: 'TCP identifies the connection and passes ordered bytes to the application.' },
        { name: 'Application', detail: 'TLS verifies and unwraps the bytes so HTTP can read the request.' },
      ]} />
      <ExampleTable example={{
        mode: 'table',
        caption: 'Which Identifier Answers Each Delivery Question?',
        columns: ['Question', 'Identifier', 'Example'],
        rows: [
          ['Which device gets this local frame?', 'Destination MAC', 'Your router on the first hop'],
          ['Which host is the final destination?', 'Destination IP', '198.51.100.8'],
          ['Which application service gets the bytes?', 'Destination transport port', 'TCP 443'],
          ['What does the application want?', 'HTTP method and path', 'GET /index.html'],
        ],
      }} />
    </section>
    <aside className="lesson-takeaway"><h2>Keep the Next Hop and the Final Host Separate</h2>
      <p>On the first Ethernet link, the frame is for the router but the IP packet is for the server. The next lesson follows what changes when a router forwards it.</p>
    </aside>
  </>
}

function LinkPlans() {
  return <figure className="link-plans">
    <figcaption>Two Ways to Share the Same 10 Mb/s Link</figcaption>
    <div>
      <h3>Reserve Two Lanes</h3>
      <div className="link-capacity" aria-label="A and B each have 5 megabits per second reserved">
        <span>A · 5 Mb/s</span><span>B · 5 Mb/s</span>
      </div>
      <p>A sends up to 5 Mb/s through its lane. B’s lane stays reserved for B, even when B sends nothing.</p>
    </div>
    <div>
      <h3>Use One Shared Lane</h3>
      <div className="link-capacity" data-shared="true"><span>A’s and B’s packets · 10 Mb/s total</span></div>
      <p>Both senders use the same lane. A packet waits in a queue if the link is busy.</p>
    </div>
  </figure>
}

export function SwitchingLesson({ lesson }: { lesson: Lesson }) {
  return <Reading lesson={lesson} visual={<LinkPlans />} narrative={{
    intro: 'Imagine two friends, A and B, sending files through the same network link. How much can each send when one is idle? What happens when both send at once?',
    mechanics: 'Start with A offering 8 Mb/s and B idle. With reserved lanes, A can send 5 Mb/s because B’s 5 Mb/s belongs to B. The shared link can send all 8 Mb/s. Then B starts offering 4 Mb/s. Together they offer 12 Mb/s to a link that can send 10 Mb/s. During one second at those rates, 10 megabits leave and 2 megabits are added to the queue, assuming it has space. When the senders stop, that queue drains.',
  }} override={{
    mode: 'trace', caption: 'Compare a reserved lane with a shared link over three moments.',
    columns: ['Event', 'Senders Offer', 'Reserved Lanes Deliver', 'Shared Link'],
    rows: [
      ['A Sends Alone', 'A 8 Mb/s, B idle', 'A 5 Mb/s', '8 Mb/s delivered'],
      ['B Starts Sending', 'A 8 + B 4 Mb/s', 'A 5 + B 4 Mb/s', '10 Mb/s leaves; queue grows by 2 Mb/s'],
      ['Both Stop Sending', '0 Mb/s', 'Both lanes idle', 'Queued data drains'],
    ],
  }} />
}
