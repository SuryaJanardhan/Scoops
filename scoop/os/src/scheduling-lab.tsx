import { useState } from 'react'
import { ExampleTable, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import type { Example } from '@scoops/core/course-data.mjs'
import { roundRobin } from './scheduler.mjs'

const workload = [
  { name: 'A', arrival: 0, burst: 5 },
  { name: 'B', arrival: 0, burst: 3 },
  { name: 'C', arrival: 0, burst: 1 },
]

export function SchedulingLab({ lesson }: { lesson: Lesson }) {
  const [quantum, setQuantum] = useState(2)
  const { timeline, stats } = roundRobin(workload, quantum)
  const trace: Example = {
    mode: 'trace',
    caption: `Jobs A=5, B=3, C=1. All arrive at tick 0. Quantum ${quantum}.`,
    columns: ['Event', 'Interval', 'CPU', 'Ready Queue After Dispatch'],
    rows: timeline.map(({ name, start, end, remaining, queue }) => [
      remaining ? `${name} Uses Its Slice` : `${name} Completes`,
      `${start}–${end}`,
      `${name} · ${remaining ? `${remaining} left` : 'done'}`,
      queue.join(' → ') || 'Empty',
    ]),
  }
  return (
    <>
      <Reading
        lesson={lesson}
        override={trace}
        narrative={{
          intro: `Three jobs arrive together at tick 0: A needs 5 ticks, B needs 3, and C needs 1. Before changing the quantum below (currently ${quantum} ${quantum === 1 ? 'tick' : 'ticks'}), predict when tiny job C runs first and whether total CPU work ever changes.`,
          mechanics: `${timeline.map(({ name, start, end }) => `${name} runs from ${start} to ${end}`).join('. ')}. Ties at tick 0 follow queue order A → B → C, and context-switch overhead is ignored.`,
        }}
        controls={
          <fieldset className="file-cache-control">
            <legend>Time Quantum (predict C’s first run before clicking)</legend>
            {[1, 2, 4].map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="quantum"
                  checked={quantum === value}
                  onChange={() => setQuantum(value)}
                />{' '}
                {value} {value === 1 ? 'tick' : 'ticks'}
              </label>
            ))}
          </fieldset>
        }
      />
      <div
        className="timeline-strip"
        role="img"
        aria-label={timeline.map(({ name, start, end }) => `${name} runs from ${start} to ${end}`).join('. ')}
      >
        {timeline.map(({ name, start, end }, index) => (
          <span key={index} style={{ flexGrow: end - start }} data-work={name}>
            <strong>{name}</strong>
            <small>{start}–{end}</small>
          </span>
        ))}
      </div>
      <ExampleTable
        example={{
          mode: 'table',
          caption: `Calculated scheduling metrics at quantum ${quantum} (ticks)`,
          columns: ['Job', 'Response', 'Waiting', 'Turnaround'],
          rows: stats.map(({ name, response, waiting, turnaround }) => [
            name,
            String(response),
            String(waiting),
            String(turnaround),
          ]),
        }}
      />
    </>
  )
}
