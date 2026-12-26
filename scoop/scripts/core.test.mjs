import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cycleLength, trace, traceAt } from '../packages/core/src/trace.mjs'
import { countCompleted, readProgress } from '../packages/core/src/progress.mjs'

test('file read stages hand off at the correct node and loop back to the app', () => {
  const boundaries = [0, 2300, 4900, 7400]
  for (const [index, boundary] of boundaries.entries()) {
    assert.equal(traceAt(boundary).phase, index)
    assert.equal(traceAt(boundary).position, 0)
    assert.equal(trace[index].to, trace[(index + 1) % trace.length].from)
  }
  assert.deepEqual(traceAt(cycleLength), traceAt(0))
})
test('progress treats malformed storage and non-boolean completion as incomplete', () => {
  assert.deepEqual(readProgress({ getItem: () => 'broken json' }), {})
  assert.deepEqual(readProgress({ getItem: () => '[]' }), {})
  const progress = readProgress({ getItem: () => '{"os/app":true,"os/kernel":"true","other":true}' })
  assert.equal(countCompleted(progress, ['os/app', 'os/kernel']), 1)
})

test('lesson routes cover each subject with unique slugs and preserve OS fragments', async () => {
  const { currentLesson, lessonHref, subjects } = await import('../packages/core/src/catalog.mjs')
  assert.deepEqual(subjects.map(({ lessons }) => lessons.length), [39, 25, 24, 20, 27, 8, 8, 8, 6, 6, 8, 15, 8, 8])
  for (const subject of subjects) {
    const urls = new Set()
    for (const lesson of subject.lessons) {
      const url = lessonHref(subject, lesson.id)
      assert.equal(urls.has(url), false, url)
      urls.add(url)
      assert.equal(currentLesson(subject, url).id, lesson.id)
    }
  }
  const [os] = subjects
  assert.equal(currentLesson(os, '/os/', '#hardware-and-interrupts').id, 'hardware-and-interrupts')
  assert.equal(currentLesson(os, '/os/user-and-kernel-mode', '#mastery-check').id, 'user-and-kernel-mode')
})

test('round robin admits newly arrived work before requeueing the expired job', async () => {
  const { roundRobin } = await import('../os/src/scheduler.mjs')
  const { timeline, stats } = roundRobin([
    { name: 'A', arrival: 1, burst: 3 }, { name: 'B', arrival: 2, burst: 1 },
  ], 2)
  assert.deepEqual(timeline.map(({ name, start, end }) => [name, start, end]), [
    ['Idle', 0, 1], ['A', 1, 3], ['B', 3, 4], ['A', 4, 5],
  ])
  assert.deepEqual(stats, [
    { name: 'A', response: 0, waiting: 1, turnaround: 4 },
    { name: 'B', response: 1, waiting: 1, turnaround: 2 },
  ])
})

test('every SQL group contains two runnable solutions against a fresh dataset', async () => {
  const { default: init } = await import('sql.js')
  const { sqlGroups } = await import('../sql/src/content.mjs')
  const { dataset } = await import('../sql/src/dataset.mjs')
  const SQL = await init()
  for (const group of sqlGroups) {
    assert.equal(group.practice.length, 2, group.title)
    for (const [prompt, starter, solution] of group.practice) {
      assert.ok(prompt && starter && solution, group.title)
      const db = new SQL.Database()
      try {
        db.run(dataset)
        assert.ok(db.exec(solution).length > 0, prompt)
      } finally {
        db.close()
      }
    }
  }
})
