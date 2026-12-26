import { createRoot } from 'react-dom/client'
import { Board } from '@scoops/core/board'
import { Course, ExampleTable } from '@scoops/core/course'
import { osLessons } from '@scoops/core/os-lessons.mjs'
import { Architecture } from './architecture'
import { FileReadDemo } from './file-read-demo'
import { architectureQuestions, basicsQuestions } from './questions'
import { theory } from './theory'
import { SchedulingLab } from './scheduling-lab'
import { VmTranslator } from './vm-translator'
import { DeadlockGraph, DiskTrack } from './extra-visuals'
import { Reading } from '@scoops/core/course'

createRoot(document.getElementById('root')!).render(<Course id="os" custom={(entry) => {
  if (entry.id === 'round-robin') return { body: <SchedulingLab lesson={entry} /> }
  if (['paging-page-tables', 'translation-lookaside-buffer', 'demand-paging'].includes(entry.id)) {
    return { body: <Reading lesson={entry} visual={<VmTranslator />} /> }
  }
  if (entry.id === 'deadlock-conditions' || entry.id === 'deadlock-strategies') {
    return { body: <Reading lesson={entry} visual={<DeadlockGraph />} /> }
  }
  if (entry.id === 'disk-scheduling') {
    return { body: <Reading lesson={entry} visual={<DiskTrack />} /> }
  }
  const foundation = osLessons.find(({ id }) => id === entry.id)
  if (!foundation) return
  const lesson = theory[foundation.id]
  return {
    questions: foundation.group === 'OS Basics' ? basicsQuestions : architectureQuestions,
    body: <>
      <p className="lesson-intro">{lesson.intro}</p>
      {foundation.id === 'what-is-an-os' ? <FileReadDemo /> : lesson.diagram ? <Board diagram={lesson.diagram} /> : <Architecture />}
      <div className="reading-grid">
        <section className="intuition"><h2>{lesson.story.title}</h2><p>{lesson.story.text}</p></section>
        <section className="definition"><h2>{lesson.definition.term}</h2><p>{lesson.definition.text}</p></section>
      </div>
      {lesson.sections.map(({ title, body }) => <section key={title} className="lesson-section"><h2>{title}</h2>{body}</section>)}
      <section className="lesson-section">
        <h2>{lesson.table.label}</h2>
        <ExampleTable example={{ mode: 'table', caption: lesson.table.label, columns: lesson.table.columns, rows: lesson.table.rows }} />
      </section>
      <aside className="lesson-takeaway"><h2>Takeaway</h2><p>{lesson.takeaway}</p></aside>
    </>,
  }
}} />)
