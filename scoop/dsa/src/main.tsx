import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { dsaTemplates } from './templates'
import { BinarySearchBar, DpLcsGrid } from './dsa-visuals'
import { DijkstraGraph, SlidingWindowBar, FlagPartition, TraversalMap } from './extra-visuals'
import { BstBoundsVisual, CallStackVisual, HashProbeVisual, KahnCycleVisual, MinHeapVisual } from './illustration-visuals'

const uniqueRolls = [101, 103, 105, 107, 109]
const duplicateRolls = [101, 105, 105, 107, 109]

function TemplateCard({ id }: { id: string }) {
  const tpl = dsaTemplates[id]
  if (!tpl) return null
  return (
    <section className="lesson-section dsa-template">
      <h2>Interview Pattern &amp; Complexity</h2>
      <dl className="complexity-bar">
        <div><dt>Time</dt><dd><code>{tpl.time}</code></dd></div>
        <div><dt>Space</dt><dd><code>{tpl.space}</code></dd></div>
        <div className="invariant-cell"><dt>Key Invariant</dt><dd>{tpl.invariant}</dd></div>
      </dl>
      <pre className="code-block"><code>{tpl.code}</code></pre>
    </section>
  )
}

function LowerBound({ lesson }: { lesson: Lesson }) {
  const [listMode, setListMode] = useState<'unique' | 'duplicate'>('unique')
  const [target, setTarget] = useState('106')
  const values = listMode === 'unique' ? uniqueRolls : duplicateRolls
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
    states.push([
      `Compare idx ${mid}: ${values[mid]} ${matches ? '≥' : '<'} ${needle}`,
      before,
      String(values[mid]),
      `[${low}, ${high})`,
    ])
  }
  states.push([
    'Return lower bound',
    `[${low}, ${high})`,
    'Done',
    low === values.length ? '5 · past the end' : `idx ${low} · roll ${values[low]}`,
  ])

  function switchMode(next: 'unique' | 'duplicate') {
    setListMode(next)
    setTarget(next === 'unique' ? '106' : '105')
  }

  return (
    <>
      <Reading
        lesson={lesson}
        narrative={{
          intro: `Search the sorted college admissions roll-number list [${values.join(', ')}] for the first roll number at least ${needle}. Each comparison removes half of the remaining candidate range.`,
          mechanics: `Start with half-open range [0, ${values.length}). If the midpoint roll is strictly below ${needle}, discard it and everything left by setting lo = mid + 1. Otherwise keep mid as a possible answer by setting hi = mid. When lo and hi meet, return index ${low}${low === values.length ? ' (past the end of the list)' : ` with roll number ${values[low]}`}.`,
        }}
        controls={
          <div className="demo-parameters" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div className="viz-tabs" role="group" aria-label="Admissions list preset">
              <button type="button" className="viz-tab" aria-pressed={listMode === 'unique'} onClick={() => switchMode('unique')}>
                Unique rolls
              </button>
              <button type="button" className="viz-tab" aria-pressed={listMode === 'duplicate'} onClick={() => switchMode('duplicate')}>
                Duplicate roll 105
              </button>
            </div>
            <label>
              Target roll
              <input name="search-target" type="number" value={target} onChange={(event) => setTarget(event.target.value)} />
            </label>
          </div>
        }
        visual={<BinarySearchBar key={`${listMode}-${needle}`} values={values} needle={needle} />}
        override={{
          mode: 'trace',
          caption: `Lower bound of ${needle} in sorted roll numbers [${values.join(', ')}].`,
          columns: ['Event', 'Candidate Range', 'Midpoint Value', 'Next Range or Answer'],
          rows: states,
        }}
      />
      <TemplateCard id={lesson.id} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <Course
    id="dsa"
    custom={(lesson) => {
      if (lesson.id === 'binary-search-answer') return { body: <LowerBound lesson={lesson} /> }
      if (lesson.id === 'recursion-call-stack') return { body: <><Reading lesson={lesson} visual={<CallStackVisual />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'hash-tables') return { body: <><Reading lesson={lesson} visual={<HashProbeVisual />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'binary-search-trees') return { body: <><Reading lesson={lesson} visual={<BstBoundsVisual />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'binary-heaps') return { body: <><Reading lesson={lesson} visual={<MinHeapVisual />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'kahn-topological-order') return { body: <><Reading lesson={lesson} visual={<KahnCycleVisual />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'two-dimensional-dp') return { body: <><Reading lesson={lesson} visual={<DpLcsGrid />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'two-pointers-dutch-flag') return { body: <><Reading lesson={lesson} visual={<FlagPartition />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'graph-representations-traversals') return { body: <><Reading lesson={lesson} visual={<TraversalMap />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'dijkstra-bellman-ford') return { body: <><Reading lesson={lesson} visual={<DijkstraGraph />} /><TemplateCard id={lesson.id} /></> }
      if (lesson.id === 'sliding-window') return { body: <><Reading lesson={lesson} visual={<SlidingWindowBar />} /><TemplateCard id={lesson.id} /></> }
      if (dsaTemplates[lesson.id]) return { body: <><Reading lesson={lesson} /><TemplateCard id={lesson.id} /></> }
    }}
    practice={(items) => (
      <section className="lesson-section">
        <h2>LeetCode Practice</h2>
        <ul className="problem-links">
          {items.map(([title, difficulty, slug]) => (
            <li key={slug}>
              <a href={`https://leetcode.com/problems/${slug}/`}>{title}</a>
              <span>{difficulty}</span>
            </li>
          ))}
        </ul>
      </section>
    )}
  />,
)
