import { useState } from 'react'

export function GitThreeAreasVisual() {
  const [step, setStep] = useState<'edit' | 'add' | 'commit' | 'unstage'>('edit')
  const state = {
    edit: {
      wt: { zone: 'mid', label: 'v2 (modified on disk)' },
      idx: { zone: 'active', label: 'v1 (last staged)' },
      head: { zone: 'found', label: 'v1 (last commit)' },
      note: 'Editing a file only changes your Working Tree. Staging Area and HEAD are untouched until you run git add.',
    },
    add: {
      wt: { zone: 'active', label: 'v2 (clean vs index)' },
      idx: { zone: 'mid', label: 'v2 (queued for commit)' },
      head: { zone: 'found', label: 'v1 (last commit)' },
      note: 'git add copies the snapshot into the Staging Area (Index). Edit again now and that newer edit will not be committed unless staged.',
    },
    commit: {
      wt: { zone: 'found', label: 'v2 (clean)' },
      idx: { zone: 'found', label: 'v2 (clean)' },
      head: { zone: 'mid', label: 'v2 (new commit saved!)' },
      note: 'git commit records the staged snapshot and advances the branch. All three areas match in this example.',
    },
    unstage: {
      wt: { zone: 'active', label: 'v2 (kept safe on disk)' },
      idx: { zone: 'mid', label: 'v1 (reset to HEAD)' },
      head: { zone: 'found', label: 'v1 (unchanged)' },
      note: 'Starting from the staged edit, git restore --staged app.js resets the index to v1. The edited file stays at v2.',
    },
  }[step]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Git Three Trees: Edit → Stage → Commit</strong>
      <div className="viz-tabs" role="group" aria-label="Three trees action">
        <button type="button" className="viz-tab" aria-pressed={step === 'edit'} onClick={() => setStep('edit')}>Edit File</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'add'} onClick={() => setStep('add')}>git add</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'commit'} onClick={() => setStep('commit')}>git commit</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'unstage'} onClick={() => setStep('unstage')}>git restore --staged</button>
      </div>
    </div>
    <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      <div className="arr-cell" data-zone={state.wt.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>1 · WORKING TREE</small>
        <strong style={{ fontSize: 12.5 }}>{state.wt.label}</strong>
      </div>
      <div className="arr-cell" data-zone={state.idx.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>2 · STAGING AREA (INDEX)</small>
        <strong style={{ fontSize: 12.5 }}>{state.idx.label}</strong>
      </div>
      <div className="arr-cell" data-zone={state.head.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>3 · REPOSITORY (HEAD)</small>
        <strong style={{ fontSize: 12.5 }}>{state.head.label}</strong>
      </div>
    </div>
    <p className="viz-note">{state.note}</p>
  </figure>
}

export function GitResetModesVisual() {
  const [mode, setMode] = useState<'soft' | 'mixed' | 'hard' | 'revert'>('mixed')
  const info = {
    soft: {
      head: { zone: 'mid', text: 'Moves back 1 commit' },
      idx: { zone: 'found', text: 'Unchanged (changes stay staged)' },
      wt: { zone: 'found', text: 'Unchanged (files kept on disk)' },
      safe: 'Local only · Great for redoing a commit message or squashing',
    },
    mixed: {
      head: { zone: 'mid', text: 'Moves back 1 commit' },
      idx: { zone: 'mid', text: 'Reset to match HEAD (unstaged)' },
      wt: { zone: 'found', text: 'Unchanged (files kept on disk)' },
      safe: 'Default mode · Unstages changes so you can re-stage selectively',
    },
    hard: {
      head: { zone: 'mid', text: 'Moves back 1 commit' },
      idx: { zone: 'discard', text: 'Reset to match HEAD' },
      wt: { zone: 'discard', text: 'OVERWRITTEN — uncommitted edits lost' },
      safe: 'Destructive · Recoverable only for committed snapshots via reflog',
    },
    revert: {
      head: { zone: 'active', text: 'Advances +1 (new inverse commit)' },
      idx: { zone: 'active', text: 'Updated to inverse snapshot' },
      wt: { zone: 'active', text: 'Inverse applied cleanly' },
      safe: 'Safe for shared branches · Never rewrites existing history',
    },
  }[mode]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Undo Modes: reset vs revert</strong>
      <div className="viz-tabs" role="group" aria-label="Undo command">
        <button type="button" className="viz-tab" aria-pressed={mode === 'soft'} onClick={() => setMode('soft')}>--soft</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'mixed'} onClick={() => setMode('mixed')}>--mixed</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'hard'} onClick={() => setMode('hard')}>--hard</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'revert'} onClick={() => setMode('revert')}>git revert</button>
      </div>
    </div>
    <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      <div className="arr-cell" data-zone={info.head.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>HEAD</small>
        <strong style={{ fontSize: 12.5 }}>{info.head.text}</strong>
      </div>
      <div className="arr-cell" data-zone={info.idx.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>INDEX (STAGING)</small>
        <strong style={{ fontSize: 12.5 }}>{info.idx.text}</strong>
      </div>
      <div className="arr-cell" data-zone={info.wt.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
        <small>WORKING TREE</small>
        <strong style={{ fontSize: 12.5 }}>{info.wt.text}</strong>
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Safety Guidance</dt><dd>{info.safe}</dd></div>
    </dl>
  </figure>
}

export function BranchHistory() {
  const [operation, setOperation] = useState<'start' | 'merge' | 'rebase'>('start')
  const merged = operation === 'merge'
  const rebased = operation === 'rebase'
  return <figure className="viz-card">
    <figcaption>Integrate Main Into a Feature Branch</figcaption>
    <div className="viz-tabs" role="group" aria-label="History after integration">
      <button className="viz-tab" type="button" aria-pressed={operation === 'start'} onClick={() => setOperation('start')}>Before</button>
      <button className="viz-tab" type="button" aria-pressed={merged} onClick={() => setOperation('merge')}>git merge main</button>
      <button className="viz-tab" type="button" aria-pressed={rebased} onClick={() => setOperation('rebase')}>git rebase main</button>
    </div>
    <div className="commit-lanes" aria-hidden="true">
      <span className="commit-base">A</span>
      <span className="commit-main">B<small>main</small></span>
      {rebased ? <span className="commit-copy">C′<small>feature</small></span> : <>
        <span className="commit-work">C{!merged && <small>feature</small>}</span>
        {merged && <span className="commit-merge">M<small>feature</small></span>}
      </>}
    </div>
    <p role="status" className="viz-note">{merged
      ? 'M has two parents, C and B. The original feature commit C is still in the branch history.'
      : rebased
        ? 'Git replays the change from C on top of B as C′. Its parent changed, so its commit ID changes too.'
        : 'Both branches began at A. Main advanced to B while the checked-out feature branch added C.'}</p>
  </figure>
}
