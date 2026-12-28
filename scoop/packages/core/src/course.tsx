import { ArrowLeft, ArrowRight, Check, ChevronDown, PanelLeft, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { readingQuestions } from './reading-questions'
import { subjectIntros } from './subject-intros'
import { Header } from './ui'
import { currentLesson, lessonHref, subjects, type Lesson, type SubjectId } from './catalog.mjs'
import { countCompleted, progressKey, readProgress } from './progress.mjs'
import type { Example, Question } from './course-data.mjs'
import { Trace } from './trace-view'
import { Flowchart } from './flowchart'
import { lessonFlow, starts } from './learning-path'
import './theme.css'
import './lesson.css'
import './visuals.css'
import './illustrations.css'

export function MasteryCheck({ questions }: { questions: readonly Question[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  return <section id="mastery-check" className="lesson-section mastery" aria-labelledby="mastery-title">
    <h2 id="mastery-title">Mastery Check</h2>
    {questions.map(({ title, options, answer, reason, interview }, index) => {
      const picked = answers[index]
      const answered = picked !== undefined
      const isRight = picked === answer
      return <div key={title} className="question" role="radiogroup" aria-labelledby={`q-title-${index}`}>
        <div className="question-head">
          <span className="question-num">Q{index + 1}</span>
          {interview && <span className="interview-badge">Interview</span>}
        </div>
        <p id={`q-title-${index}`} className="question-title">{title}</p>
        <div className="question-options">
          {options.map((option, position) => {
            const state = !answered ? 'idle' : position === picked ? (isRight ? 'correct' : 'wrong') : (!isRight && position === answer ? 'reveal' : 'dim')
            return <label key={option} className="question-option" data-state={state}>
              <input type="radio" name={`question-${index}`} checked={picked === position} onChange={() => setAnswers((current) => ({ ...current, [index]: position }))} />
              <span>{option}</span>
            </label>
          })}
        </div>
        {answered && <p className="answer-feedback" data-correct={isRight} role="status">
          <strong>{isRight ? 'Correct.' : 'Not quite.'}</strong> {!isRight && <>Correct answer: <em>{options[answer]}</em>. </>}{reason}
        </p>}
      </div>
    })}
  </section>
}

export function ExampleTable({ example }: { example: Example }) {
  return <div className="table-wrap" tabIndex={0} role="region" aria-label={example.caption}>
    <table>
      <caption>{example.caption}</caption>
      <thead><tr>{example.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{example.rows.map(([title, ...values], index) => <tr key={index}>
        <th scope="row">{title}</th>{values.map((value, cell) => <td key={cell}>{value}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

export function Reading({ lesson, override, controls, narrative, visual }: {
  lesson: Lesson
  override?: Example
  controls?: ReactNode
  visual?: ReactNode
  narrative?: { intro: string; mechanics: string }
}) {
  const { paragraphs } = lesson
  const example = override ?? lesson.example
  if (!paragraphs || !example) return null
  const [intro, definition, mechanics, caveat] = paragraphs
  const flow = lessonFlow(lesson.id)
  const question = readingQuestions[`${lesson.subjectId}/${lesson.id}`] ?? readingQuestions[lesson.id]
  const animated = example.mode === 'trace' && !visual
  return <>
    <p className="lesson-intro">{narrative?.intro ?? intro}</p>
    <section className="lesson-basics"><h2>The Basic Idea</h2><p>{definition}</p></section>
    {question && <p className="reading-question">{question}</p>}
    {controls}
    {visual}
    {flow && !visual && <Flowchart {...flow} />}
    {animated && <Trace key={JSON.stringify(example)} example={example} lessonId={lesson.id} />}
    <section className="lesson-section"><h2>Walk Through the Example</h2><p>{narrative?.mechanics ?? mechanics}</p>
      {animated ? <details className="trace-history">
          <summary>Compare All Events</summary>
          <ExampleTable example={example} />
        </details> : <ExampleTable example={example} />}
    </section>
    {lesson.sections?.map(({ title, text }) => <section className="lesson-section" key={title}><h2>{title}</h2><p>{text}</p></section>)}
    <aside className="lesson-takeaway"><h2>What to Watch For</h2><p>{caveat}</p></aside>
  </>
}

export function Course({ id, custom, practice }: {
  id: SubjectId
  custom?: (lesson: Lesson) => { body?: ReactNode; questions?: readonly Question[] } | undefined
  practice?: (items: readonly (readonly string[])[]) => ReactNode
}) {
  const subject = subjects.find((entry) => entry.id === id)!
  const { groups, lessons } = subject
  const [current, setCurrent] = useState(() => currentLesson(subject, location.pathname, location.hash))
  const [progress, setProgress] = useState(() => readProgress(localStorage))
  const [filter, setFilter] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const keyFor = (lessonId: string) => `${id}/${lessonId}`
  const ids = lessons.map(({ id: lessonId }) => keyFor(lessonId))
  const completed = countCompleted(progress, ids)
  const selected = lessons.indexOf(current)
  const currentGroup = groups.find((group) => group.lessons.some(({ id }) => id === current.id))!
  const previous = lessons[selected - 1]
  const next = lessons[selected + 1]
  const endOfGroup = !currentGroup.lessons.some(({ id }) => id === next?.id)
  const customized = custom?.(current)
  const questions = customized?.questions ?? currentGroup.questions
  const start = starts[`${id}/${current.id}`]
  const checked = progress[keyFor(current.id)] === true

  useEffect(() => {
    document.title = `${current.title} | Cloves`
  }, [current])

  useEffect(() => {
    const syncHash = () => setCurrent(currentLesson(subject, location.pathname, location.hash))
    const syncStorage = (event: StorageEvent) => {
      if (event.key === progressKey || event.key === null) setProgress(readProgress(localStorage))
    }
    const mobile = matchMedia('(max-width: 800px)')
    const closeOnDesktop = () => { if (!mobile.matches) drawer.current?.close() }
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('storage', syncStorage)
    mobile.addEventListener('change', closeOnDesktop)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('storage', syncStorage)
      mobile.removeEventListener('change', closeOnDesktop)
    }
  }, [subject])

  function mark(keys: readonly string[], complete: boolean) {
    const updated = { ...progress, ...readProgress(localStorage) }
    for (const key of keys) {
      if (complete) updated[key] = true
      else delete updated[key]
    }
    try { localStorage.setItem(progressKey, JSON.stringify(updated)) } catch { /* Keep progress for this visit. */ }
    setProgress(updated)
  }

  function syllabus(insideDrawer = false) {
    const term = filter.trim().toLowerCase()
    const visibleGroups = groups.map(group => ({
      ...group,
      lessons: group.lessons.filter(entry =>
        [group.topic, group.title, entry.title].join(' ').toLowerCase().includes(term)),
    })).filter(group => group.lessons.length)
    const topics = [...new Set(visibleGroups.map(({ topic }) => topic))]
    return <>
      <div className="syllabus-top"><a href="/"><ArrowLeft size={15} aria-hidden="true" /> All Subjects</a>
        {insideDrawer && <button className="icon-button" type="button" aria-label="Close syllabus" onClick={() => drawer.current?.close()}><X size={19} aria-hidden="true" /></button>}
      </div>
      <input className="syllabus-filter" type="search" name="syllabus-filter" autoComplete="off"
        aria-label="Filter this syllabus" placeholder="Find a lesson…" value={filter}
        onChange={event => setFilter(event.target.value)} />
      <nav aria-label={`${subject.name} syllabus`}>
        {!topics.length && <p role="status">No matches. Try a shorter term.</p>}
        {topics.map((topic) => {
          const topicGroups = visibleGroups.filter((group) => group.topic === topic)
          const topicIds = topicGroups.flatMap((group) => group.lessons.map((entry) => keyFor(entry.id)))
          const topicCount = countCompleted(progress, topicIds)
          return <details key={topic} open={Boolean(term) || current.topic === topic}>
            <summary><span>{topic}</span><span className="topic-count">{term ? topicIds.length : `${topicCount}/${topicIds.length}`}</span><ChevronDown size={15} aria-hidden="true" /></summary>
            {topicGroups.map((group) => {
              const keys = group.lessons.map((entry) => keyFor(entry.id))
              const count = countCompleted(progress, keys)
              return <div className="syllabus-chapter" key={group.title}>
                {term ? <strong className="filtered-group">{group.title}</strong> : <label className="chapter-check">
                  <input type="checkbox" checked={count === keys.length}
                    ref={(element) => { if (element) element.indeterminate = count > 0 && count < keys.length }}
                    onChange={(event) => mark(keys, event.target.checked)} />
                  {group.title}
                </label>}
                <ul>{group.lessons.map((entry) => <li key={entry.id} data-active={current.id === entry.id}>
                  <label className="leaf-check">
                    <input type="checkbox" checked={progress[keyFor(entry.id)] === true}
                      onChange={(event) => mark([keyFor(entry.id)], event.target.checked)} />
                    <span className="sr-only">Mark {entry.title} complete</span>
                  </label>
                  <a href={lessonHref(subject, entry.id)} aria-current={current.id === entry.id ? 'page' : undefined}>{entry.title}</a>
                </li>)}</ul>
              </div>
            })}
          </details>
        })}
      </nav>
      <div className="syllabus-progress"><div><label>Subject Progress <progress value={completed} max={ids.length} /></label><span>{completed}/{ids.length}</span></div></div>
    </>
  }

  return <>
    <Header subject={subject.name}>
      <button className="icon-button syllabus-toggle" type="button" aria-label="Toggle syllabus"
        aria-controls="syllabus-sidebar" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        <PanelLeft size={19} aria-hidden="true" />
      </button>
      <button className="icon-button drawer-toggle" ref={menuButton} type="button" aria-label="Open syllabus"
        aria-controls="syllabus-drawer" aria-expanded={drawerOpen}
        onClick={() => { drawer.current?.showModal(); setDrawerOpen(true) }}>
        <PanelLeft size={19} aria-hidden="true" />
      </button>
    </Header>
    <div className="workbench" data-collapsed={collapsed}>
      <aside id="syllabus-sidebar" className="syllabus">{syllabus()}</aside>
      <dialog ref={drawer} id="syllabus-drawer" className="syllabus-drawer" aria-label={`${subject.name} syllabus`}
        onClose={() => { setDrawerOpen(false); menuButton.current?.focus() }}
        onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close() }}>
        <div className="drawer-body">{syllabus(true)}</div>
      </dialog>
      <main id="main" className="lesson" tabIndex={-1}>
        <article key={current.id}>
          <details className="topic-map">
            <summary>{current.topic} / {current.group}</summary>
            <nav aria-label="Topic map">
              {groups.filter(({ topic }) => topic === current.topic).map((group) => <section key={group.title}>
                <strong>{group.title}</strong>
                {group.lessons.map((entry) => <a href={lessonHref(subject, entry.id)} key={entry.id}
                  aria-current={entry.id === current.id ? 'page' : undefined}>
                  <span className="map-node" aria-hidden="true">{progress[keyFor(entry.id)] && <Check size={12} />}</span>
                  {entry.title}
                  {progress[keyFor(entry.id)] && <span className="sr-only">Completed</span>}
                </a>)}
              </section>)}
            </nav>
          </details>
          <h1 id={current.id}>{current.title}</h1>
          {selected === 0 ? <p className="subject-opening">{subjectIntros[id]}</p> : start && <aside className="topic-start"><h2>{start[0]}</h2><p>{start[1]}</p></aside>}
          {customized?.body ?? <Reading lesson={current} />}
          {endOfGroup && currentGroup.practice && practice?.(currentGroup.practice)}
          {endOfGroup && questions && <MasteryCheck questions={questions} />}
          <div className="lesson-actions"><button type="button" className="complete-button" aria-pressed={checked} onClick={() => mark([keyFor(current.id)], !checked)}>
            <Check size={16} aria-hidden="true" />{checked ? 'Completed' : 'Mark as Complete'}
          </button></div>
          <nav aria-label="Lesson navigation" className="lesson-nav">
            {previous && <a href={lessonHref(subject, previous.id)}><ArrowLeft size={18} aria-hidden="true" /><span><small>Previous Lesson</small>{previous.title}</span></a>}
            {next && <a className="next-lesson" href={lessonHref(subject, next.id)}><span><small>Next Lesson</small>{next.title}</span><ArrowRight size={18} aria-hidden="true" /></a>}
          </nav>
        </article>
      </main>
    </div>
  </>
}
