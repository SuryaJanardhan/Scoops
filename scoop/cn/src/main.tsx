import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { NetworkModelsLesson, SwitchingLesson } from './network-visuals'
import { CidrSplitter, TcpLadder } from './tcp-cidr-visuals'
import { CongestionSawtooth, DnsTree } from './extra-visuals'

function Handshake({ lesson }: { lesson: Lesson }) {
  const [first, setFirst] = useState('100')
  const [second, setSecond] = useState('700')
  const initial = (value: string) => Math.max(0, Math.min(Math.trunc(Number(value) || 0), 4294967295))
  const client = initial(first)
  const server = initial(second)
  const ack = (sequence: number) => (sequence + 1) >>> 0
  return <Reading lesson={lesson} narrative={{
    intro: `The client starts at sequence ${client} and the server starts at ${server}. Change either number to see how the peer acknowledges it.`,
    mechanics: `The client sends SYN ${client}. The server sends its own SYN ${server} and ACK ${ack(client)}. The client replies with ACK ${ack(server)}. After connection setup, acknowledgments track the next byte expected. TCP can retransmit missing data, and a FIN consumes one sequence number while closing one direction.`,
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
  if (lesson.id === 'tcp-handshake') return { body: <Handshake lesson={lesson} /> }
  if (lesson.id === 'ipv4-cidr' || lesson.id === 'subnetting-vlsm') return { body: <Reading lesson={lesson} visual={<CidrSplitter />} /> }
  if (lesson.id === 'tcp-congestion-control') return { body: <Reading lesson={lesson} visual={<CongestionSawtooth />} /> }
  if (lesson.id === 'dns-resolution') return { body: <Reading lesson={lesson} visual={<DnsTree />} /> }
}} />)
