import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { Example } from './course-data.mjs'
import { systems } from './scenes/systems'
import { networks } from './scenes/networks'
import { databases } from './scenes/data'
import { algorithms } from './scenes/algorithms'
import { applications } from './scenes/applications'
import './scenes/scenes.css'

const scenes = { ...systems, ...networks, ...databases, ...algorithms, ...applications }
const comparisons = new Set(['address-spaces-binding', 'containers-isolation', 'union-union-all', 'container-lifecycle'])

export function Trace({ example, lessonId }: { example: Example; lessonId: string }) {
  const figure = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !comparisons.has(lessonId) && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(false)
  const { rows } = example
  const draw = scenes[lessonId]

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const stopMotion = () => { if (media.matches) setPlaying(false) }
    let intersecting = false
    const sync = () => setVisible(intersecting && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      sync()
    })
    observer.observe(figure.current!)
    media.addEventListener('change', stopMotion)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', stopMotion)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    if (!visible || !playing) return
    const timer = window.setInterval(() => setIndex((event) => (event + 1) % rows.length), 4000)
    return () => window.clearInterval(timer)
  }, [visible, playing, rows.length])

  const repeated = (title: string) => rows.filter(([name]) => name === title).length > 1
  const eventLabel = ([title, value, result]: readonly string[]) => {
    if (!repeated(title)) return title
    return [title, value, result].filter(Boolean).join(' · ')
  }

  return <figure className="lesson-scene" data-lesson={lessonId} ref={figure}>
    <figcaption>{example.caption}</figcaption>
    <div className="scene-heading">
      <strong>{eventLabel(rows[index])}</strong>
      <button type="button" className="play-button" onClick={() => setPlaying(!playing)}>
        {playing ? <><Pause size={15} aria-hidden="true" />Pause</> : <><Play size={15} aria-hidden="true" />Play</>}
      </button>
    </div>
    <div className="scene-picture" aria-live={playing ? 'off' : 'polite'}>
      <button type="button" className="stage-toggle" tabIndex={-1} aria-label={playing ? 'Pause animation' : 'Play animation'}
        onClick={() => setPlaying(!playing)} />
      {draw(index, example)}
    </div>
    <div className="trace-events" role="group" aria-label="Inspect a state and pause playback">
      {rows.map((row, position) => <button key={position} type="button" aria-pressed={index === position}
        onClick={() => { setPlaying(false); setIndex(position) }}>{eventLabel(row)}</button>)}
    </div>
  </figure>
}
