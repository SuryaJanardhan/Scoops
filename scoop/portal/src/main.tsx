import { ArrowDown, ArrowDownRight, ArrowRight, Binary, Braces, Cpu, Database, Network, Boxes, Container, Server, Layers, MessagesSquare, GitBranch, BrainCircuit, Workflow, ScanEye } from 'lucide-react'
import { createRoot } from 'react-dom/client'
import { Board } from '@scoops/core/board'
import { subjects } from '@scoops/core/catalog.mjs'
import { countCompleted, readProgress } from '@scoops/core/progress.mjs'
import { Header } from '@scoops/core/ui'
import '@scoops/core/theme.css'
import './portal.css'

const icons = {
  os: Cpu, cn: Network, dbms: Database, sql: Braces, dsa: Binary,
  docker: Container, kubernetes: Boxes, backend: Server, redis: Layers,
  rabbitmq: MessagesSquare, git: GitBranch, genai: BrainCircuit,
  'deep-learning': Workflow, 'computer-vision': ScanEye,
}

function Portal() {
  const progress = readProgress(localStorage)
  const completed = countCompleted(progress, subjects[0].lessons.map(({ id }) => `os/${id}`))

  return <>
    <Header />
    <main id="main" className="portal" tabIndex={-1}>
      <section className="portal-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-subject"><span /> Visual Computer Science</p>
          <h1 id="hero-title">See how computers work.</h1>
          <p>Follow a system call, trace a packet, or watch an algorithm run. Learn computer science by seeing what happens inside.</p>
          <div className="hero-actions">
            <a href="/os/" className="primary-action">{completed ? 'Continue Operating Systems' : 'Start Operating Systems'} <ArrowRight size={18} aria-hidden="true" /></a>
            <a href="#subjects" className="text-action">Browse Subjects <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="hero-diagram">
          <Board />
          <div className="diagram-foot"><span><Cpu size={17} aria-hidden="true" /> Anatomy of a File Read</span><a href="/os/" aria-label="See the file read in the OS lesson"><ArrowDownRight size={20} aria-hidden="true" /></a></div>
        </div>
      </section>
      <section className="subject-section" aria-labelledby="subjects">
        <h2 id="subjects">Subjects</h2>
        <ul className="subject-list">
          {subjects.map((subject) => {
            const Icon = icons[subject.id]
            const total = subject.lessons.length
            const done = countCompleted(progress, subject.lessons.map(({ id }) => `${subject.id}/${id}`))
            const contents = <>
              <span className="subject-icon"><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></span>
              <span className="subject-name">{subject.name}</span>
              <span className="subject-summary">{subject.summary}</span>
              <progress aria-label={`${subject.name} progress`} max={total} value={done} /><span className="subject-status"><span>{done} of {total} complete</span><ArrowRight size={17} aria-hidden="true" /></span>
            </>
            return <li key={subject.id} className={`subject subject-${subject.id}`}><a href={`/${subject.id}/`}>{contents}</a></li>
          })}
        </ul>
      </section>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<Portal />)
