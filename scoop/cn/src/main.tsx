import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { DelayPathVisual, EncapsulationVisual, NetworkModelsLesson, SwitchingLesson, TopologySwitchVisual } from './network-visuals'
import { ArpVisual, CidrSplitter, TcpLadder, VlsmAllocator } from './tcp-cidr-visuals'
import { CongestionSawtooth, DnsTree, EdgePathVisual, HttpVersionsVisual, SlidingWindowVisual, TlsHandshakeVisual } from './extra-visuals'

function Handshake({ lesson }: { lesson: Lesson }) {
  const [first, setFirst] = useState('100')
  const [second, setSecond] = useState('700')
  const initial = (value: string) => Math.max(0, Math.min(Math.trunc(Number(value) || 0), 4294967295))
  const client = initial(first)
  const server = initial(second)
  const ack = (sequence: number) => (sequence + 1) >>> 0
  return <Reading lesson={lesson} narrative={{
    intro: `Two programs want a reliable, ordered stream of bytes over unreliable IP packets. Here the client picks starting sequence number ${client} and the server picks ${server}. Change either number below and predict how the peer replies before reading the ladder.`,
    mechanics: `The client sends SYN ${client}. Because SYN uses one sequence number, the server replies with its own SYN ${server} and ACK ${ack(client)}. The client sends ACK ${ack(server)}, and both sides enter ESTABLISHED. Next, a 100-byte payload advances the client stream to ${ack(client)} through ${(client + 100) >>> 0}, so the server expects ${(client + 101) >>> 0}. Switch the ladder tabs to inspect an out-of-order gap and FIN teardown.`,
  }} controls={<div className="demo-parameters">
      <label>Client Initial Sequence<input type="number" name="client-isn" min="0" max="4294967295" step="1" value={first}
        onChange={(event) => setFirst(event.target.value)} /></label>
      <label>Server Initial Sequence<input type="number" name="server-isn" min="0" max="4294967295" step="1" value={second}
        onChange={(event) => setSecond(event.target.value)} /></label>
    </div>} visual={<TcpLadder cSeq={client} sSeq={server} />} override={{
      mode: 'trace', caption: 'SYN consumes one number in each independent 32-bit sequence space.',
      columns: ['Event', 'Client', 'TCP Segment', 'Server'],
      rows: [
        ['Client Sends SYN', 'SYN-SENT', `→ SYN seq=${client}`, 'LISTEN'],
        ['Server Responds', 'SYN-SENT', `← SYN seq=${server}, ACK=${ack(client)}`, 'SYN-RECEIVED'],
        ['Client Acknowledges', 'ESTABLISHED', `→ ACK=${ack(server)}`, 'ESTABLISHED on receipt'],
      ],
    }} />
}

createRoot(document.getElementById('root')!).render(<Course id="cn" custom={(lesson) => {
  if (lesson.id === 'osi-tcp-ip') return { body: <NetworkModelsLesson /> }
  if (lesson.id === 'circuit-packet-switching') return { body: <SwitchingLesson lesson={lesson} /> }
  if (lesson.id === 'topologies-edge-core') return { body: <Reading lesson={lesson} visual={<TopologySwitchVisual />} /> }
  if (lesson.id === 'encapsulation') return { body: <Reading lesson={lesson} visual={<EncapsulationVisual />} /> }
  if (lesson.id === 'delay-loss-throughput') return { body: <Reading lesson={lesson} visual={<DelayPathVisual />} /> }
  if (lesson.id === 'arp') return { body: <Reading lesson={lesson} visual={<ArpVisual />} /> }
  if (lesson.id === 'ipv4-cidr') return { body: <Reading lesson={lesson} visual={<CidrSplitter />} /> }
  if (lesson.id === 'subnetting-vlsm') return { body: <Reading lesson={lesson} visual={<VlsmAllocator />} /> }
  if (lesson.id === 'tcp-handshake') return { body: <Handshake lesson={lesson} /> }
  if (lesson.id === 'sliding-window') return { body: <Reading lesson={lesson} visual={<SlidingWindowVisual />} /> }
  if (lesson.id === 'tcp-congestion-control') return { body: <Reading lesson={lesson} visual={<CongestionSawtooth />} /> }
  if (lesson.id === 'dns-resolution') return { body: <Reading lesson={lesson} visual={<DnsTree />} /> }
  if (lesson.id === 'http-versions') return { body: <Reading lesson={lesson} visual={<HttpVersionsVisual />} /> }
  if (lesson.id === 'tls-https') return { body: <Reading lesson={lesson} visual={<TlsHandshakeVisual />} /> }
  if (lesson.id === 'firewalls-load-balancers-cdn') return { body: <Reading lesson={lesson} visual={<EdgePathVisual />} /> }
}} />)
