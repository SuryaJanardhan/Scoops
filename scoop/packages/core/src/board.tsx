import { useEffect, useRef, useState } from 'react'
import { Box, Cpu, HardDrive, Pause, Play, Radio } from 'lucide-react'
import { trace } from './trace.mjs'
import type { Diagram } from './diagram'

const coverNodes = [
  { name: 'App', Icon: Box, color: 'ochre' },
  { name: 'Kernel', Icon: Cpu, color: 'terracotta' },
  { name: 'Storage', Icon: HardDrive, color: 'sage' },
]

export function Board({ diagram }: { diagram?: Diagram }) {
  const interactive = diagram !== undefined
  const nodes = diagram?.nodes ?? coverNodes
  const stages = diagram?.phases ?? trace
  const inspect = useRef<(index: number) => void>(() => {})
  const mount = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const motion = useRef(false)
  const setRendererMotion = useRef<(playing: boolean) => void>(() => {})
  const [playing, setPlaying] = useState(() => interactive && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phase, setPhase] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    motion.current = playing
    setRendererMotion.current(playing)
  }, [playing])

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const reduceMotion = (event: MediaQueryListEvent) => { if (event.matches) setPlaying(false) }
    preference.addEventListener('change', reduceMotion)
    let disposed = false
    let cleanUp: (() => void) | undefined

    import('./render-board').then(({ renderBoard }) => {
      if (disposed || !mount.current || !labels.current) return
      const scene = renderBoard(mount.current, labels.current, setPhase, diagram)
      inspect.current = scene.inspect
      cleanUp = scene.dispose
      setRendererMotion.current = scene.setPlaying
      setStatus('ready')
      scene.setPlaying(motion.current)
    }).catch(() => {
      if (!disposed) setStatus('fallback')
    })
    return () => {
      disposed = true
      cleanUp?.()
      preference.removeEventListener('change', reduceMotion)
    }
  }, [diagram])

  const activeStage = diagram?.phases[phase]
  const tracing = diagram?.kind === 'trace'
  const previous = diagram?.phases[phase - 1]
  const changed = (index: number) => previous && previous.readings[index] !== activeStage?.readings[index]

  return <figure className={`board ${interactive ? 'board-interactive' : 'board-cover'}`} data-diagram={diagram?.kind}>
    {interactive && <div className="board-toolbar">
      <div className="board-state"><Radio className="signal" size={16} aria-hidden="true" /><div>
        <strong>{status === 'ready' || tracing ? stages[phase].title : diagram.title}</strong>
        <span>{status === 'ready' || tracing ? stages[phase].detail : stages[0].detail}</span>
      </div></div>
      <button type="button" className="play-button" disabled={status !== 'ready'} onClick={() => setPlaying(!playing)}>
        {playing && status === 'ready' ? <><Pause size={16} aria-hidden="true" /> Pause</> : <><Play size={16} aria-hidden="true" /> Play</>}
      </button>
    </div>}
    <div className="board-stage">
      <div ref={mount} className="board-canvas" aria-hidden="true" />
      <div ref={labels} className="board-labels" data-ready={status === 'ready'} aria-hidden="true">
        {nodes.map((node, index) => <div key={node.name} className="board-label" data-color={node.color}
          data-active={tracing ? Boolean(changed(index)) : activeStage?.active === index}>
          {'Icon' in node ? <node.Icon size={15} /> : <span className="board-node-dot" />}
          <span>{node.name}</span>
        </div>)}
      </div>
      {interactive && status === 'ready' && <button className="stage-toggle" type="button" tabIndex={-1}
        aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => setPlaying(!playing)} />}
      {status === 'loading' && <span className="sr-only" role="status">Loading diagram…</span>}
      {status === 'fallback' && interactive && <span className="board-unavailable" role="status">3D unavailable. Read the diagram description below.</span>}
    </div>
    {tracing && status !== 'loading' && <div className="trace-events" role="group" aria-label="Inspect an event and pause playback">
      {diagram.phases.map((event, index) => <button type="button" key={index} aria-pressed={phase === index}
        onClick={() => {
          setPlaying(false)
          inspect.current(index)
          setPhase(index)
        }}>{event.title}</button>)}
    </div>}
    {diagram && activeStage && <dl className="diagram-registers" aria-label="Component State">
      {diagram.nodes.map((node, index) => <div key={node.name} data-active={tracing ? Boolean(changed(index)) : activeStage.active === index} data-color={node.color}>
        <dt>{node.name}</dt>
        <dd>
          {tracing && previous && changed(index) && <span className="prior-reading"><span className="sr-only">Previously </span>{previous.readings[index]} → </span>}
          {activeStage.readings[index]}
        </dd>
      </div>)}
    </dl>}
    <figcaption className={interactive && diagram.kind !== 'trace' ? 'board-caption' : 'sr-only'}>
      <span>{diagram?.title ?? 'File Read'}</span><span>{diagram?.caption ?? 'App requests data → kernel starts I/O → storage interrupts → kernel resumes the app'}</span>
    </figcaption>
  </figure>
}
