import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { subjects } from '../packages/core/src/catalog.mjs'

test('every planned topic, subtopic, and lesson slot exists in the live syllabus', async () => {
  const masterPlan = await readFile(new URL('../../MASTER_PLAN.md', import.meta.url), 'utf8')
  const outline = masterPlan.split(/^### Subject \d+:/m).slice(1)
  assert.equal(outline.length, subjects.length)

  for (const [index, subject] of subjects.entries()) {
    const section = outline[index]
    assert.ok(section.split('\n')[0].includes(`(\`/${subject.id}\`)`), subject.id)
    const expected = []
    let topic
    for (const line of section.split('\n')) {
      const heading = line.match(/^\d+\. \*\*(.+)\*\*$/)
      if (heading) topic = heading[1]
      const entry = line.match(/^\s+- \*([^*]+):\* (.+)$/)
      if (entry) expected.push([topic, entry[1], entry[2].split(' · ').length])
    }
    const actual = subject.groups.map(({ topic, title, lessons }) => [topic, title, lessons.length])
    assert.deepEqual(actual, expected, subject.name)

    for (const group of subject.groups) {
      if (subject.id === 'dsa') assert.ok(group.practice.length > 0, group.title)
      if (group.questions) {
        assert.equal(group.questions.length, 3, group.title)
        assert.equal(group.questions.filter(({ interview }) => interview).length, 1, group.title)
      }
    }
  }
})
