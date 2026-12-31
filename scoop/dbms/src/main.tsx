import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import type { Lesson } from '@scoops/core/catalog.mjs'
import { BPlusVisual, MvccVisual } from './btree-mvcc-visuals'
import { AriesReplay, BufferPoolVisual, BusSeatVisual, SlottedPage, WalVisual } from './extra-visuals'

function BPlusSplit({ lesson }: { lesson: Lesson }) {
  const [inserted, setInserted] = useState(25)
  const values = [10, 20, 30, inserted].sort((a, b) => a - b)
  const left = values.slice(0, 2).join(', ')
  const right = values.slice(2).join(', ')
  return <Reading lesson={lesson} narrative={{
    intro: `Your leaf page can hold only three keys, and it already holds 10, 20, and 30. Now key ${inserted} arrives and needs a sorted home without breaking future lookups.`,
    mechanics: `Insert ${inserted} into the sorted order [${values.join(', ')}] and split it into Left Leaf [${left}] and Right Leaf [${right}]. Copy ${values[2]}, the smallest key in the right leaf, up into the parent root as the separator. Searches below ${values[2]} follow the left branch, searches at or above ${values[2]} follow the right branch, and a range scan walks sideways across the linked leaves in key order.`,
  }} controls={<fieldset className="file-cache-control">
      <legend>Insert a Key Into the Full Leaf</legend>
      {[5, 15, 25, 35].map((key) => <label key={key}><input type="radio" name="btree-key" checked={key === inserted}
        onChange={() => setInserted(key)} /> {key}</label>)}
    </fieldset>} visual={<BPlusVisual inserted={inserted} sorted={values} />} override={{
      mode: 'trace', caption: `The leaf holds three keys. Insert ${inserted} and copy the smallest key of the new right leaf to the parent.`,
      columns: ['Event', 'Parent', 'Left Leaf', 'Right Leaf'],
      rows: [
        ['Leaf Is Full', 'Leaf is root', '10, 20, 30', 'None'],
        ['Split the Four Ordered Keys', 'Parent needed', left, right],
        ['Install the Separator', String(values[2]), left, right],
      ],
    }} />
}

createRoot(document.getElementById('root')!).render(<Course id="dbms" custom={(lesson) => {
  if (lesson.id === 'files-vs-dbms') return { body: <Reading lesson={lesson} visual={<BusSeatVisual />} /> }
  if (lesson.id === 'slotted-pages-heap') return { body: <Reading lesson={lesson} visual={<SlottedPage />} /> }
  if (lesson.id === 'buffer-pool') return { body: <Reading lesson={lesson} visual={<BufferPoolVisual />} /> }
  if (lesson.id === 'btree-bplus') return { body: <BPlusSplit lesson={lesson} /> }
  if (lesson.id === 'isolation-mvcc') return { body: <Reading lesson={lesson} visual={<MvccVisual />} /> }
  if (lesson.id === 'steal-no-force-wal') return { body: <Reading lesson={lesson} visual={<WalVisual />} /> }
  if (lesson.id === 'checkpoints-aries') return { body: <Reading lesson={lesson} visual={<AriesReplay />} /> }
}} />)
