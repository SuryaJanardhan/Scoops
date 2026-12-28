import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { dsaTemplates } from './templates'
import { BinarySearchBar, DpLcsGrid } from './dsa-visuals'
import { DijkstraGraph, SlidingWindowBar, FlagPartition, TraversalMap } from './extra-visuals'

const values = [1, 3, 5, 7, 9]

function TemplateCard({ id }: { id: string }) {
  const tpl = dsaTemplates[id]
  if (!tpl) return null
  return <section className="lesson-section dsa-template">
    <h2>Interview Pattern &amp; Complexity</h2>
    <dl className="complexity-bar">
      <div><dt>Time</dt><dd><code>{tpl.time}</code></dd></div>
      <div><dt>Space</dt><dd><code>{tpl.space}</code></dd></div>
      <div className="invariant-cell"><dt>Key Invariant</dt><dd>{tpl.invariant}</dd></div>
    </dl>
    <pre className="code-block"><code>{tpl.code}</code></pre>
  </section>
}

function LowerBound({ lesson }: { lesson: Lesson }) {
  const [target, setTarget] = useState('6')
  const needle = Number(target) || 0
  let low = 0
  let high = values.length
  const states: string[][] = []
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2)
    const before = `[${low}, ${high})`
    const matches = values[mid] >= needle
    if (matches) high = mid
    else low = mid + 1
    states.push([`Compare Index ${mid}: ${values[mid]} ${matches ? '≥' : '<'} ${needle}`, before, String(values[mid]), `[${low}, ${high})`])
  }
  states.push(['Return Lower Bound', `[${low}, ${high})`, '—', low === values.length ? '5 · past the end' : `${low} · value ${values[low]}`])
  return <>
    <Reading lesson={lesson} narrative={{
      intro: `Find the first value at least ${needle} in [${values.join(', ')}]. Each comparison removes part of the candidate range.`,
      mechanics: `Start with [0, ${values.length}). If the midpoint value is below ${needle}, move the low bound past that midpoint. Otherwise keep the midpoint as a possible answer by making it the high bound. When the bounds meet, return index ${low}${low === values.length ? ', which is past the end' : ` with value ${values[low]}`}.`,
    }} controls={<div className="demo-parameters"><label>Target<input name="search-target" type="number" value={target} onChange={(event) => setTarget(event.target.value)} /></label></div>} visual={<BinarySearchBar key={needle} values={values} needle={needle} />} override={{
      mode: 'trace', caption: `Search [${values.join(', ')}] for the first value at least ${needle}.`,
      columns: ['Event', 'Candidate Range', 'Midpoint Value', 'Next Range or Answer'], rows: states,
    }} />
    <TemplateCard id={lesson.id} />
  </>
}

createRoot(document.getElementById('root')!).render(<Course id="dsa" custom={(lesson) => {
  if (lesson.id === 'binary-search-answer') return { body: <LowerBound lesson={lesson} /> }
  if (lesson.id === 'two-dimensional-dp') return { body: <><Reading lesson={lesson} visual={<DpLcsGrid />} /><TemplateCard id={lesson.id} /></> }
  if (lesson.id === 'two-pointers-dutch-flag') return { body: <><Reading lesson={lesson} visual={<FlagPartition />} /><TemplateCard id={lesson.id} /></> }
  if (lesson.id === 'graph-representations-traversals') return { body: <><Reading lesson={lesson} visual={<TraversalMap />} /><TemplateCard id={lesson.id} /></> }
  if (lesson.id === 'dijkstra-bellman-ford') return { body: <><Reading lesson={lesson} visual={<DijkstraGraph />} /><TemplateCard id={lesson.id} /></> }
  if (lesson.id === 'sliding-window') return { body: <><Reading lesson={lesson} visual={<SlidingWindowBar />} /><TemplateCard id={lesson.id} /></> }
  if (dsaTemplates[lesson.id]) return { body: <><Reading lesson={lesson} /><TemplateCard id={lesson.id} /></> }
}} practice={(items) => <section className="lesson-section">
  <h2>LeetCode Practice</h2>
  <ul className="problem-links">{items.map(([title, difficulty, slug]) => <li key={slug}>
    <a href={`https://leetcode.com/problems/${slug}/`}>{title}</a><span>{difficulty}</span>
  </li>)}</ul>
</section>} />)
