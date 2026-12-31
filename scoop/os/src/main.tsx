import { createRoot } from 'react-dom/client'
import { Board } from '@scoops/core/board'
import { Course, ExampleTable, Reading } from '@scoops/core/course'
import { osLessons } from '@scoops/core/os-lessons.mjs'
import { Architecture } from './architecture'
import { FileReadDemo } from './file-read-demo'
import { architectureQuestions, basicsQuestions } from './questions'
import { theory } from './theory'
import { SchedulingLab } from './scheduling-lab'
import { VmTranslator } from './vm-translator'
import {
  BankerVisual,
  DeadlockGraph,
  DiskTrack,
  ForkExecWaitVisual,
  JournalingWalVisual,
  PageReplacementVisual,
  RaceConditionVisual,
} from './extra-visuals'
import { ProcessStatesVisual } from './process-states-visual'

createRoot(document.getElementById('root')!).render(<Course id="os" custom={(entry) => {
  if (entry.id === 'process-states-context-switch') {
    return { body: <Reading lesson={entry} visual={<ProcessStatesVisual />} /> }
  }
  if (entry.id === 'fork-exec-wait') {
    return { body: <Reading lesson={entry} visual={<ForkExecWaitVisual />} /> }
  }
  if (entry.id === 'round-robin') return { body: <SchedulingLab lesson={entry} /> }
  if (entry.id === 'race-conditions') {
    return { body: <Reading lesson={entry} visual={<RaceConditionVisual />} /> }
  }
  if (entry.id === 'deadlock-conditions') {
    return { body: <Reading lesson={entry} visual={<DeadlockGraph />} /> }
  }
  if (entry.id === 'deadlock-strategies') {
    return { body: <Reading lesson={entry} visual={<BankerVisual />} /> }
  }
  if (['paging-page-tables', 'translation-lookaside-buffer', 'demand-paging'].includes(entry.id)) {
    return { body: <Reading lesson={entry} visual={<VmTranslator />} /> }
  }
  if (entry.id === 'page-replacement') {
    return { body: <Reading lesson={entry} visual={<PageReplacementVisual />} /> }
  }
  if (entry.id === 'disk-scheduling') {
    return { body: <Reading lesson={entry} visual={<DiskTrack />} /> }
  }
  if (entry.id === 'journaling-wal') {
    return { body: <Reading lesson={entry} visual={<JournalingWalVisual />} /> }
  }
  const foundation = osLessons.find(({ id }) => id === entry.id)
  if (!foundation) return
  const lesson = theory[foundation.id]
  return {
    questions: foundation.group === 'OS Basics' ? basicsQuestions : architectureQuestions,
    body: <>
      {foundation.id !== 'what-is-an-os' && <p className="lesson-intro">{lesson.intro}</p>}
      <section className="lesson-basics"><h2>{lesson.definition.term}</h2><p>{lesson.definition.text}</p></section>
      <aside className="topic-start"><h2>{lesson.story.title}</h2><p>{lesson.story.text}</p></aside>
      {foundation.id === 'what-is-an-os' ? <FileReadDemo /> : lesson.diagram ? <Board diagram={lesson.diagram} /> : <Architecture />}
      {lesson.sections.map(({ title, body }) => <section key={title} className="lesson-section"><h2>{title}</h2>{body}</section>)}
      <section className="lesson-section">
        <h2>{lesson.table.label}</h2>
        <ExampleTable example={{ mode: 'table', caption: lesson.table.label, columns: lesson.table.columns, rows: lesson.table.rows }} />
      </section>
      <aside className="lesson-takeaway"><h2>Takeaway</h2><p>{lesson.takeaway}</p></aside>
    </>,
  }
}} />)
