import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { BPlusVisual, MvccVisual } from './btree-mvcc-visuals'
import { AriesReplay, SlottedPage } from './extra-visuals'

function BPlusSplit({ lesson }: { lesson: Lesson }) {
  const [inserted, setInserted] = useState(25)
  const values = [10, 20, 30, inserted].sort((a, b) => a - b)
  const left = values.slice(0, 2).join(', ')
  const right = values.slice(2).join(', ')
  return <Reading lesson={lesson} narrative={{
    intro: `Insert ${inserted} into a leaf that already holds 10, 20, and 30. The leaf can hold only three keys.`,
    mechanics: `After inserting ${inserted}, split the ordered keys into [${left}] and [${right}]. Copy ${values[2]}, the first key in the right leaf, to the parent. Through that separator the search reaches the correct leaf, and a range scan can continue between leaves in key order.`,
  }} controls={<fieldset className="file-cache-control">
      <legend>Insert a Key Into the Full Leaf</legend>
      {[5, 15, 25, 35].map((key) => <label key={key}><input type="radio" name="btree-key" checked={key === inserted}
        onChange={() => setInserted(key)} /> {key}</label>)}
    </fieldset>} visual={<BPlusVisual inserted={inserted} sorted={values} />} override={{
      mode: 'trace', caption: `The leaf holds three keys. Insert ${inserted} and copy the least key of the new right leaf to the parent.`,
      columns: ['Event', 'Parent', 'Left Leaf', 'Right Leaf'],
      rows: [
        ['Leaf Is Full', 'Leaf is root', '10, 20, 30', '—'],
        ['Split the Four Ordered Keys', 'Parent needed', left, right],
        ['Install the Separator', String(values[2]), left, right],
      ],
    }} />
}

createRoot(document.getElementById('root')!).render(<Course id="dbms" custom={(lesson) => {
  if (lesson.id === 'btree-bplus') return { body: <BPlusSplit lesson={lesson} /> }
  if (lesson.id === 'isolation-mvcc') return { body: <Reading lesson={lesson} visual={<MvccVisual />} /> }
  if (lesson.id === 'checkpoints-aries') return { body: <Reading lesson={lesson} visual={<AriesReplay />} /> }
  if (lesson.id === 'slotted-pages-heap') return { body: <Reading lesson={lesson} visual={<SlottedPage />} /> }
}} />)
