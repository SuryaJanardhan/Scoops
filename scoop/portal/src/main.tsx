import { FeaturedLabs } from './featured-labs'
import { ArrowDown, ArrowDownRight, ArrowRight, Binary, Braces, Cpu, Database, Network, Boxes, Container, Server, Layers, MessagesSquare, GitBranch, BrainCircuit, Workflow, ScanEye, Github } from 'lucide-react'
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

const tracks = [
  { id: 'core', title: 'Core Computer Science', subtitle: 'How machines run, talk, store data, and solve problems.', ids: ['os', 'cn', 'dbms', 'sql', 'dsa'] },
  { id: 'infra', title: 'Systems, Cloud & Backend', subtitle: 'Ship, scale, cache, message, and version real production software.', ids: ['backend', 'docker', 'kubernetes', 'redis', 'rabbitmq', 'git'] },
  { id: 'ai', title: 'AI, ML & Vision', subtitle: 'From pixels and backpropagation to Transformers, RAG, and Agents.', ids: ['genai', 'deep-learning', 'computer-vision'] },
] as const

function Portal() {
  const progress = readProgress(localStorage)
  const completed = countCompleted(progress, subjects[0].lessons.map(({ id }) => `os/${id}`))
  const totalLessons = subjects.reduce((sum, s) => sum + s.lessons.length, 0)
  const totalDone = subjects.reduce((sum, s) => sum + countCompleted(progress, s.lessons.map(({ id }) => `${s.id}/${id}`)), 0)

  return <>
    <Header />
    <main id="main" className="portal" tabIndex={-1}>
      <section className="portal-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-subject"><span /> Cloves · Visual Computer Science</p>
          <h1 id="hero-title">See how computers work.</h1>
          <p>Follow a system call, trace a packet, inspect a Git branch graph, or watch a neural network learn across {subjects.length} subjects and {totalLessons} illustrated lessons.</p>
          <div className="hero-actions">
            <a href="/os/" className="primary-action">{completed ? 'Continue Operating Systems' : 'Start Operating Systems'} <ArrowRight size={18} aria-hidden="true" /></a>
            <a href="#subjects" className="text-action">Browse All {subjects.length} Subjects <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          {totalDone > 0 && <p className="hero-progress-note">Overall progress: <strong>{totalDone} / {totalLessons}</strong> lessons complete</p>}
        </div>
        <div className="hero-diagram">
          <Board />
          <div className="diagram-foot"><span><Cpu size={17} aria-hidden="true" /> Anatomy of a File Read</span><a href="/os/" aria-label="See the file read in the OS lesson"><ArrowDownRight size={20} aria-hidden="true" /></a></div>
        </div>
      </section>

      <FeaturedLabs />
      <section className="subject-section" aria-labelledby="subjects">
        <div className="section-heading">
          <h2 id="subjects">Explore by Track</h2>
          <span>{subjects.length} subjects · {totalLessons} lessons</span>
        </div>

        {tracks.map((track) => {
          const items = track.ids.map((id) => subjects.find((s) => s.id === id)!).filter(Boolean)
          return <div className="track-block" key={track.id}>
            <div className="track-head">
              <h3>{track.title}</h3>
              <p>{track.subtitle}</p>
            </div>
            <ul className="subject-cards">
              {items.map((subject) => {
                const Icon = icons[subject.id]
                const total = subject.lessons.length
                const groupCount = new Set(subject.groups.map(group => group.topic)).size
                const done = countCompleted(progress, subject.lessons.map(({ id }) => `${subject.id}/${id}`))
                return <li key={subject.id} className={`subject subject-${subject.id}`}>
                  <a href={`/${subject.id}/`}>
                    <div className="subject-top">
                      <span className="subject-icon"><Icon size={22} strokeWidth={1.65} aria-hidden="true" /></span>
                      <span className="subject-count">{groupCount} topics · {total} lessons</span>
                    </div>
                    <span className="subject-name">{subject.name}</span>
                    <span className="subject-summary">{subject.summary}</span>
                    <progress aria-label={`${subject.name} progress`} max={total} value={done} />
                    <span className="subject-status"><span>{done > 0 ? `${done} of ${total} complete` : 'Start learning'}</span><ArrowRight size={16} aria-hidden="true" /></span>
                  </a>
                </li>
              })}
            </ul>
          </div>
        })}
      </section>
    </main>

    <footer className="portal-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <strong>Cloves</strong>
          <span>Visual CS notes, diagrams, and interactive labs.</span>
        </div>
        <a className="footer-github" href="https://github.com/SuryaJanardhan" target="_blank" rel="noreferrer">
          <Github size={18} aria-hidden="true" />
          <span>github.com/SuryaJanardhan</span>
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  </>
}

createRoot(document.getElementById('root')!).render(<Portal />)
