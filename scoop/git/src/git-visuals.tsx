import { useState } from 'react'

export function GitThreeAreasVisual() {
  const [step, setStep] = useState<'edit' | 'add' | 'commit' | 'unstage'>('edit')
  const state = {
    edit: {
      wt: { zone: 'mid', label: 'v2 (modified on disk)' },
      idx: { zone: 'active', label: 'v1 (last staged)' },
      head: { zone: 'found', label: 'v1 (last commit)' },
      note: 'Editing a file only touches your Working Tree. Staging Area and HEAD stay at v1 until you run git add.',
    },
    add: {
      wt: { zone: 'active', label: 'v2 (matches index)' },
      idx: { zone: 'mid', label: 'v2 (queued for commit)' },
      head: { zone: 'found', label: 'v1 (last commit)' },
      note: 'git add copies v2 into the Staging Area (Index). If you edit the file again now, that newer edit is unstaged until you add again.',
    },
    commit: {
      wt: { zone: 'found', label: 'v2 (clean)' },
      idx: { zone: 'found', label: 'v2 (clean)' },
      head: { zone: 'mid', label: 'v2 (new commit saved!)' },
      note: 'git commit permanently saves the Staging Area snapshot as a new commit and moves HEAD forward.',
    },
    unstage: {
      wt: { zone: 'active', label: 'v2 (kept safe on disk!)' },
      idx: { zone: 'mid', label: 'v1 (reset to HEAD)' },
      head: { zone: 'found', label: 'v1 (unchanged)' },
      note: 'git restore --staged removes v2 from the Staging Area without losing your file edits on disk.',
    },
  }[step]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Git Three Trees: Edit → Stage → Commit</strong>
      <div className="viz-tabs" role="group" aria-label="Three trees action">
        <button type="button" className="viz-tab" aria-pressed={step === 'edit'} onClick={() => setStep('edit')}>Edit File</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'add'} onClick={() => setStep('add')}>git add</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'commit'} onClick={() => setStep('commit')}>git commit</button>
        <button type="button" className="viz-tab" aria-pressed={step === 'unstage'} onClick={() => setStep('unstage')}>restore --staged</button>
      </div>
    </div>
    <svg viewBox="0 0 560 112" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <text x="280" y="18" textAnchor="middle" fill="var(--muted)" fontSize="10">git diff compares (1 vs 2) · git diff --staged compares (2 vs 3)</text>
      {[
        { x: 22, title: '1 · WORKING TREE', val: state.wt.label, z: state.wt.zone },
        { x: 204, title: '2 · STAGING (INDEX)', val: state.idx.label, z: state.idx.zone },
        { x: 386, title: '3 · REPO (HEAD)', val: state.head.label, z: state.head.zone },
      ].map((b, i) => (
        <g key={b.title}>
          <rect x={b.x} y="30" width="152" height="62" rx="8" fill={b.z === 'mid' ? 'var(--note-bg)' : b.z === 'found' ? 'var(--takeaway-bg)' : 'var(--bg)'} stroke={b.z === 'mid' ? 'var(--accent)' : b.z === 'found' ? 'var(--sage)' : 'var(--line)'} strokeWidth="1.6" />
          <text x={b.x + 76} y="50" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="700">{b.title}</text>
          <text x={b.x + 76} y="71" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="650">{b.val}</text>
          {i < 2 && <text x={b.x + 167} y="65" textAnchor="middle" fill="var(--accent-strong)" fontSize="14" fontWeight="700">→</text>}
        </g>
      ))}
    </svg>
    <p className="viz-note"><strong>What happened:</strong> {state.note}</p>
  </figure>
}

export function GitRefsTreeSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Commit Graph, Branches, Tags &amp; Relative Refs</strong></div>
    <svg viewBox="0 0 560 156" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Git commit graph showing main, feature branch, HEAD pointer, and v1.0 tag">
      {/* Main line */}
      <line x1="70" y1="86" x2="360" y2="86" stroke="var(--sage)" strokeWidth="2.5" />
      {/* Feature branch curve */}
      <path d="M190 86 Q220 42 260 42 L390 42" fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" />
      {[
        { x: 70, y: 86, id: 'A', sub: 'HEAD~2' },
        { x: 190, y: 86, id: 'B', sub: 'v1.0 tag' },
        { x: 310, y: 86, id: 'D', sub: 'main' },
      ].map((c) => (
        <g key={c.id}>
          <circle cx={c.x} cy={c.y} r="17" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="2" />
          <text x={c.x} y={c.y + 4} textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{c.id}</text>
          <text x={c.x} y={c.y + 34} textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="600">{c.sub}</text>
        </g>
      ))}
      {[
        { x: 265, y: 42, id: 'C1' },
        { x: 390, y: 42, id: 'C2' },
      ].map((c) => (
        <g key={c.id}>
          <circle cx={c.x} cy={c.y} r="17" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="2" />
          <text x={c.x} y={c.y + 4} textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">{c.id}</text>
        </g>
      ))}
      {/* Labels */}
      <rect x="424" y="28" width="114" height="28" rx="6" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="481" y="46" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">HEAD → feat</text>
      <line x1="408" y1="42" x2="424" y2="42" stroke="var(--accent-strong)" strokeWidth="1.5" />

      <rect x="348" y="72" width="76" height="28" rx="6" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="386" y="90" textAnchor="middle" fill="var(--sage)" fontSize="10.5" fontWeight="700">main</text>
      <line x1="328" y1="86" x2="348" y2="86" stroke="var(--sage)" strokeWidth="1.5" />

      <text x="280" y="142" textAnchor="middle" fill="var(--muted)" fontSize="10">Branches are just movable sticky notes pointing at a commit. HEAD marks which branch you are currently on.</text>
    </svg>
  </figure>
}

export function BranchHistory() {
  const [operation, setOperation] = useState<'start' | 'merge' | 'rebase'>('start')
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Repo Graph: Merge vs Rebase</strong>
      <div className="viz-tabs" role="group" aria-label="History after integration">
        <button className="viz-tab" type="button" aria-pressed={operation === 'start'} onClick={() => setOperation('start')}>Before</button>
        <button className="viz-tab" type="button" aria-pressed={operation === 'merge'} onClick={() => setOperation('merge')}>git merge main</button>
        <button className="viz-tab" type="button" aria-pressed={operation === 'rebase'} onClick={() => setOperation('rebase')}>git rebase main</button>
      </div>
    </div>
    <svg viewBox="0 0 560 124" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <line x1="70" y1="78" x2="210" y2="78" stroke="var(--sage)" strokeWidth="2.5" />
      <circle cx="70" cy="78" r="16" fill="var(--bg)" stroke="var(--line)" strokeWidth="2" />
      <text x="70" y="82" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">A</text>
      <circle cx="210" cy="78" r="16" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="2" />
      <text x="210" y="82" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">B</text>
      <text x="210" y="108" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700">main</text>

      {operation === 'start' && <>
        <path d="M70 78 Q120 34 190 34 L250 34" fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" />
        <circle cx="250" cy="34" r="16" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="2" />
        <text x="250" y="38" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C</text>
        <text x="250" y="14" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">feature</text>
      </>}
      {operation === 'merge' && <>
        <path d="M70 78 Q120 34 190 34 L250 34" fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" />
        <circle cx="250" cy="34" r="16" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="2" />
        <text x="250" y="38" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C</text>
        <path d="M266 34 L360 56" fill="none" stroke="var(--accent-strong)" strokeWidth="2.2" />
        <path d="M226 78 L360 56" fill="none" stroke="var(--sage)" strokeWidth="2.2" />
        <circle cx="372" cy="56" r="18" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="2.2" />
        <text x="372" y="60" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">M</text>
        <text x="372" y="28" textAnchor="middle" fill="var(--ochre)" fontSize="10" fontWeight="700">Merge (feature)</text>
      </>}
      {operation === 'rebase' && <>
        <line x1="226" y1="78" x2="346" y2="78" stroke="var(--accent-strong)" strokeWidth="2.5" />
        <circle cx="362" cy="78" r="17" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="2" />
        <text x="362" y="82" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C′</text>
        <text x="362" y="108" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">feature (new ID)</text>
      </>}
    </svg>
    <p role="status" className="viz-note"><strong>How to read this:</strong> {operation === 'merge'
      ? 'Merge creates a new commit M with TWO parents (B and C). Old commit C stays untouched, so merge is always safe on shared branches.'
      : operation === 'rebase'
        ? 'Rebase replays C on top of B as a brand-new commit C′. History stays a clean straight line, but C′ gets a new commit hash: only rebase your own unpushed/feature branch.'
        : 'Both branches split off from A. main moved forward to B while feature added C.'}</p>
  </figure>
}

export function GitResetModesVisual() {
  const [mode, setMode] = useState<'soft' | 'mixed' | 'hard' | 'revert'>('mixed')
  const info = {
    soft: { head: ['mid', 'Moves back 1 commit'], idx: ['found', 'Stays staged'], wt: ['found', 'Files kept on disk'], safe: 'Local only · Great for redoing a commit message or squashing.' },
    mixed: { head: ['mid', 'Moves back 1 commit'], idx: ['mid', 'Unstaged (reset to HEAD)'], wt: ['found', 'Files kept on disk'], safe: 'Default mode · Lets you re-stage lines cleanly with git add -p.' },
    hard: { head: ['mid', 'Moves back 1 commit'], idx: ['discard', 'Wiped to match HEAD'], wt: ['discard', 'OVERWRITTEN on disk!'], safe: 'Destructive · Only committed snapshots can be rescued via git reflog.' },
    revert: { head: ['active', 'Adds +1 inverse commit'], idx: ['active', 'Inverse staged'], wt: ['active', 'Inverse applied'], safe: 'Always safe on shared branches like main: never rewrites history.' },
  }[mode] as Record<string, any>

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
      <div className="arr-cell" data-zone={info.head[0]} style={{ textAlign: 'left', padding: '10px 12px' }}><small>HEAD</small><strong style={{ fontSize: 12.5 }}>{info.head[1]}</strong></div>
      <div className="arr-cell" data-zone={info.idx[0]} style={{ textAlign: 'left', padding: '10px 12px' }}><small>INDEX</small><strong style={{ fontSize: 12.5 }}>{info.idx[1]}</strong></div>
      <div className="arr-cell" data-zone={info.wt[0]} style={{ textAlign: 'left', padding: '10px 12px' }}><small>WORKING TREE</small><strong style={{ fontSize: 12.5 }}>{info.wt[1]}</strong></div>
    </div>
    <dl className="viz-hud"><div><dt>When to Use</dt><dd>{info.safe}</dd></div></dl>
  </figure>
}

export function GitDiffLab() {
  const [mode, setMode] = useState<'working' | 'staged' | 'both'>('working')
  const versions = [
    { label: 'HEAD', value: 'blue' },
    { label: 'Index', value: 'green' },
    { label: 'Working tree', value: 'gold' },
  ]
  const from = mode === 'working' ? 1 : 0
  const to = mode === 'staged' ? 1 : 2
  return <figure className="viz-card">
    <figcaption>Which Edit Will the Commit Include?</figcaption>
    <p className="viz-note">The last commit used blue. You staged green, then changed the file again to gold. Choose a command to see which two versions Git compares.</p>
    <div className="viz-tabs" role="group" aria-label="Diff command">
      {([['working', 'git diff'], ['staged', 'git diff --staged'], ['both', 'git diff HEAD']] as const).map(([id, command]) =>
        <button className="viz-tab" type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}><code>{command}</code></button>)}
    </div>
    <div className="diff-versions">{versions.map(({ label, value }, index) =>
      <div className="arr-cell" key={label} data-zone={index === from ? 'mid' : index === to ? 'found' : 'discard'}>
        <small>{label}</small><strong>{value}</strong>
      </div>)}</div>
    <div role="status">
      <pre className="diff-output"><code><span>- color = "{versions[from].value}"</span><span>+ color = "{versions[to].value}"</span></code></pre>
      <p className="viz-note">{versions[from].label} → {versions[to].label}. A plain <code>git commit</code> saves green. Gold stays on disk until you stage it.</p>
    </div>
  </figure>
}
