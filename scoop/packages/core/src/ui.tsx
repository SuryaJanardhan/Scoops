import { ArrowUpRight, Moon, Search, Sun, X } from 'lucide-react'
import clovesIcon from './assets/cloves-icon.png'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FontPicker } from './font-picker'
import { lessonHref, subjects } from './catalog.mjs'

export function Header({ subject, children }: { subject?: string; children?: ReactNode }) {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [query, setQuery] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  function openSearch() {
    setQuery('')
    if (!dialog.current?.open) dialog.current?.showModal()
    search.current?.focus()
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
        event.preventDefault()
        openSearch()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  function toggleTheme() {
    const next = !light
    setLight(next)
    document.documentElement.dataset.theme = next ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#fef4ec' : '#1a1817')
    try { localStorage.setItem('scoops_theme', next ? 'light' : 'dark') } catch { /* Theme still applies. */ }
  }

  const results = subjects.flatMap((course) => course.lessons
    .filter(({ title, topic, group, keywords }) => {
      const searchable = `${course.id} ${course.name} ${topic} ${group} ${title} ${keywords ?? ''}`.toLowerCase()
      return query.toLowerCase().trim().split(/\s+/).every((term) => searchable.includes(term))
    })
    .map((lesson) => ({ ...lesson, href: lessonHref(course, lesson.id), subjectName: course.name })))
    .slice(0, 12)

  return <>
    <a className="skip-link" href="#main">Skip to Content</a>
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand">
          {children}
          <a className="wordmark" href="/" aria-label="Cloves home" translate="no"><img src={clovesIcon} alt="" className="brand-icon" width={26} height={26} /> <span>Cloves</span></a>
          {subject && <span className="header-subject">{subject}</span>}
        </div>
        <div className="header-tools">
          <FontPicker />
          <button className="search-trigger" type="button" onClick={openSearch} ref={trigger} aria-label="Search lessons" aria-keyshortcuts="Control+K Meta+K">
            <Search size={17} aria-hidden="true" /><span>Search Lessons</span><kbd>Ctrl&nbsp;K</kbd>
          </button>
          <button type="button" className="icon-button" aria-label={light ? 'Use dark theme' : 'Use light theme'} onClick={toggleTheme}>
            {light ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
    <dialog className="search-dialog" ref={dialog} aria-label="Search lessons" onClose={() => trigger.current?.focus()}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="search-field">
        <Search size={19} aria-hidden="true" />
        <label className="sr-only" htmlFor="lesson-search">Search lessons</label>
        <input id="lesson-search" name="query" ref={search} value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" placeholder="Search lessons…" type="search" />
        <button className="icon-button" aria-label="Close search" type="button" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
      </div>
      <ul className="search-results" aria-label="Lessons">
        {results.map(({ href, title, subjectName }) => <li key={href}><a href={href} onClick={() => dialog.current?.close()}><span>{title}<small>{subjectName}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a></li>)}
      </ul>
      {results.length === 0 && <p className="search-empty" role="status">No lessons match. Try “kernel” or “interrupts”.</p>}
    </dialog>
  </>
}
