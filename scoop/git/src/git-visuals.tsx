import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  toneColor,
  toneFill,
  type LegendItem,
  type Tone,
} from '@scoops/core/illustrations'

const THREE_TREES_LEGEND: readonly LegendItem[] = [
  { tone: 'accent', label: 'Working tree / active edit' },
  { tone: 'ochre', label: 'Staging area (index)' },
  { tone: 'sage', label: 'Committed in repository (HEAD)' },
]

const REFS_LEGEND: readonly LegendItem[] = [
  { tone: 'sage', label: 'main / origin/main / release tag' },
  { tone: 'accent', label: 'feat/form-ui & HEAD' },
  { tone: 'ochre', label: 'Relative hop (HEAD~1, HEAD~2)' },
]

const MERGE_LEGEND: readonly LegendItem[] = [
  { tone: 'muted', label: 'Common ancestor (A)' },
  { tone: 'sage', label: 'main branch' },
  { tone: 'accent', label: 'feat/fee-fix branch' },
  { tone: 'ochre', label: 'Merge / replayed commit' },
]

const SYNC_LEGEND: readonly LegendItem[] = [
  { tone: 'sage', label: 'Local main' },
  { tone: 'ochre', label: 'origin/main (remote-tracking ref)' },
  { tone: 'accent', label: 'New remote commit (D)' },
]

const UNDO_LEGEND: readonly LegendItem[] = [
  { tone: 'sage', label: 'Preserved safely' },
  { tone: 'ochre', label: 'Changed / moved' },
  { tone: 'accent', label: 'Discarded or overwritten' },
]

export function GitThreeAreasVisual() {
  const [step, setStep] = useState<'edit' | 'stage' | 'commit' | 'unstage'>('edit')
  const state = {
    edit: {
      wt: { fee: 'fee = "₹100"', theme: 'theme = "terracotta"', tone: 'accent' as Tone, badge: 'MODIFIED' },
      idx: { fee: 'fee = "₹50"', theme: 'theme = "plain"', tone: 'muted' as Tone, badge: 'OLD' },
      head: { fee: 'fee = "₹50"', theme: 'theme = "plain"', tone: 'sage' as Tone, badge: 'HEAD' },
      flow1: false,
      flow2: false,
      back: false,
      flow1Label: 'git add -p',
      flow2Label: 'git commit',
      note: 'Editing event-form.html changes only your working tree on disk. Both the staging tray and HEAD still hold ₹50 and plain.',
    },
    stage: {
      wt: { fee: 'fee = "₹100"', theme: 'theme = "terracotta"', tone: 'accent' as Tone, badge: 'MM' },
      idx: { fee: 'fee = "₹100"', theme: 'theme = "plain"', tone: 'ochre' as Tone, badge: 'STAGED' },
      head: { fee: 'fee = "₹50"', theme: 'theme = "plain"', tone: 'sage' as Tone, badge: 'HEAD' },
      flow1: true,
      flow2: false,
      back: false,
      flow1Label: 'fee hunk only',
      flow2Label: 'ready to commit',
      note: 'git add -p copies only the fee = "₹100" hunk into the staging tray. The theme redesign stays only in the working tree.',
    },
    commit: {
      wt: { fee: 'fee = "₹100"', theme: 'theme = "terracotta"', tone: 'accent' as Tone, badge: 'UNSTAGED' },
      idx: { fee: 'fee = "₹100"', theme: 'theme = "plain"', tone: 'sage' as Tone, badge: 'CLEAN' },
      head: { fee: 'fee = "₹100"', theme: 'theme = "plain"', tone: 'sage' as Tone, badge: 'c7d8e9b' },
      flow1: false,
      flow2: true,
      back: false,
      flow1Label: 'redesign left',
      flow2Label: 'snapshot saved',
      note: 'git commit locks the staged snapshot (fee = "₹100", theme = "plain") into commit c7d8e9b. Your terracotta draft stays safe on disk.',
    },
    unstage: {
      wt: { fee: 'fee = "₹100"', theme: 'theme = "terracotta"', tone: 'accent' as Tone, badge: 'KEPT' },
      idx: { fee: 'fee = "₹50"', theme: 'theme = "plain"', tone: 'ochre' as Tone, badge: 'RESET' },
      head: { fee: 'fee = "₹50"', theme: 'theme = "plain"', tone: 'sage' as Tone, badge: 'HEAD' },
      flow1: false,
      flow2: false,
      back: true,
      flow1Label: 'unstage',
      flow2Label: 'unchanged',
      note: 'git restore --staged resets the staging tray back to HEAD (₹50) without deleting either edit from event-form.html on disk.',
    },
  }[step]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Three Areas: event-form.html</strong>
        <div className="viz-tabs" role="group" aria-label="Three areas action">
          <button type="button" className="viz-tab" aria-pressed={step === 'edit'} onClick={() => setStep('edit')}>Edit File</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'stage'} onClick={() => setStep('stage')}>git add -p</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'commit'} onClick={() => setStep('commit')}>git commit</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'unstage'} onClick={() => setStep('unstage')}>restore --staged</button>
        </div>
      </div>

      <p className="viz-note">Watch <code>event-form.html</code> move across your folder, staging tray and repository vault. A plain commit saves only what sits in the tray.</p>

      <IllustrationStage label="Working Tree -> Index -> Repository" legend={THREE_TREES_LEGEND}>
        <svg viewBox="0 0 580 182" className="illust-svg" role="img" aria-label="event-form.html across Working Tree folder, Staging Area tray, and Repository vault">
          <FlowPath
            id="git3-wt-idx"
            d={state.back ? 'M 244 82 L 138 82' : 'M 138 82 L 244 82'}
            tone={state.back ? 'ochre' : state.flow1 ? 'ochre' : 'muted'}
            active={state.flow1 || state.back}
            dashed={!state.flow1 && !state.back}
            label={state.flow1Label}
            labelX={191}
            labelY={58}
          />
          <FlowPath
            id="git3-idx-head"
            d="M 336 82 L 442 82"
            tone={state.flow2 ? 'sage' : 'muted'}
            active={state.flow2}
            dashed={!state.flow2}
            label={state.flow2Label}
            labelX={389}
            labelY={58}
          />
          <IllustNode x={92} y={82} icon="folder" title="Working Tree" sub="live disk" badge={state.wt.badge} tone={state.wt.tone} />
          <IllustNode x={290} y={82} icon="tray" title="Staging Area" sub="index tray" badge={state.idx.badge} tone={state.idx.tone} />
          <IllustNode x={488} y={82} icon="vault" title="Repository" sub="HEAD commit" badge={state.head.badge} tone={state.head.tone} />
          <text x={290} y={162} textAnchor="middle" fill="var(--muted)" fontSize={10} fontFamily="JetBrains Mono, monospace">
            git diff (folder vs tray) | git diff --staged (tray vs vault)
          </text>
        </svg>
      </IllustrationStage>

      <div className="git-file-pills">
        <div className="git-area-box" data-tone={state.wt.tone}>
          <strong>Working Tree</strong>
          <span>{state.wt.fee}</span>
          <span>{state.wt.theme}</span>
        </div>
        <div className="git-area-box" data-tone={state.idx.tone}>
          <strong>Staging Area</strong>
          <span>{state.idx.fee}</span>
          <span>{state.idx.theme}</span>
        </div>
        <div className="git-area-box" data-tone={state.head.tone}>
          <strong>Repository (HEAD)</strong>
          <span>{state.head.fee}</span>
          <span>{state.head.theme}</span>
        </div>
      </div>

      <p className="viz-note" role="status"><strong>What changed:</strong> {state.note}</p>
    </figure>
  )
}

export function GitDiffLab() {
  const [mode, setMode] = useState<'working' | 'staged' | 'both'>('staged')
  const config = {
    working: {
      pathD: 'M 138 78 L 244 78',
      tone: 'accent' as Tone,
      pairLabel: 'Folder vs Tray',
      activeA: true,
      activeB: true,
      activeC: false,
      lines: [
        { cls: 'diff-line-ctx', text: '  fee = "₹100"' },
        { cls: 'diff-line-del', text: '- theme = "plain"' },
        { cls: 'diff-line-add', text: '+ theme = "terracotta"' },
      ],
      note: 'git diff compares Working Tree against Index. It shows only the theme redesign because the fee fix is already staged.',
    },
    staged: {
      pathD: 'M 336 78 L 442 78',
      tone: 'sage' as Tone,
      pairLabel: 'Tray vs HEAD',
      activeA: false,
      activeB: true,
      activeC: true,
      lines: [
        { cls: 'diff-line-del', text: '- fee = "₹50"' },
        { cls: 'diff-line-add', text: '+ fee = "₹100"' },
        { cls: 'diff-line-ctx', text: '  theme = "plain"' },
      ],
      note: 'git diff --staged compares Index against HEAD. This is the exact change your next git commit saves.',
    },
    both: {
      pathD: 'M 134 114 C 220 156 360 156 446 114',
      tone: 'ochre' as Tone,
      pairLabel: 'Folder vs HEAD',
      activeA: true,
      activeB: false,
      activeC: true,
      lines: [
        { cls: 'diff-line-del', text: '- fee = "₹50"' },
        { cls: 'diff-line-add', text: '+ fee = "₹100"' },
        { cls: 'diff-line-del', text: '- theme = "plain"' },
        { cls: 'diff-line-add', text: '+ theme = "terracotta"' },
      ],
      note: 'git diff HEAD compares Working Tree directly to the last commit. It combines both the staged fee fix and the unstaged redesign.',
    },
  }[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Diff Lab: Which Changes Enter the Commit?</strong>
        <div className="viz-tabs" role="group" aria-label="Diff command">
          <button type="button" className="viz-tab" aria-pressed={mode === 'working'} onClick={() => setMode('working')}><code>git diff</code></button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'staged'} onClick={() => setMode('staged')}><code>git diff --staged</code></button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'both'} onClick={() => setMode('both')}><code>git diff HEAD</code></button>
        </div>
      </div>

      <p className="viz-note">HEAD has <code>₹50 / plain</code>. You staged only <code>fee = "₹100"</code> with <code>git add -p</code>, while <code>theme = "terracotta"</code> stayed on disk.</p>

      <IllustrationStage label={config.pairLabel} surface="blueprint" legend={THREE_TREES_LEGEND}>
        <svg viewBox="0 0 580 176" className="illust-svg" role="img" aria-label="Comparison arrow between Working Tree, Staging Area, and HEAD for selected git diff command">
          <FlowPath
            id="git-diff-pair"
            d={config.pathD}
            tone={config.tone}
            active={true}
            bidirectional={true}
            label={config.pairLabel}
            labelX={mode === 'working' ? 191 : mode === 'staged' ? 389 : 290}
            labelY={mode === 'both' ? 156 : 54}
          />
          <IllustNode x={92} y={78} icon="folder" title="Working Tree" sub="₹100, terracotta" tone="accent" active={config.activeA} />
          <IllustNode x={290} y={78} icon="tray" title="Staging Area" sub="₹100, plain" tone="ochre" active={config.activeB} />
          <IllustNode x={488} y={78} icon="vault" title="HEAD" sub="₹50, plain" tone="sage" active={config.activeC} />
        </svg>
      </IllustrationStage>

      <pre className="diff-output" role="status" aria-live="polite">
        <code>
          {config.lines.map((line, i) => (
            <span key={i} className={line.cls}>{line.text}</span>
          ))}
        </code>
      </pre>

      <p className="viz-note"><strong>Result:</strong> {config.note}</p>
    </figure>
  )
}

export function GitRefsTreeSvg() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Commit Graph: Branches, Tag, Remote Ref &amp; HEAD~2</strong>
      </div>
      <p className="viz-note">Branches move when you commit. Tags stay pinned to one commit. Follow the moving orange hops from <code>HEAD</code> back two parents to locate <code>HEAD~2</code>.</p>

      <IllustrationStage label="event-form commit graph" legend={REFS_LEGEND}>
        <svg viewBox="0 0 580 198" className="illust-svg" role="img" aria-label="Commit graph showing main and origin/main at C, tag v1.0 at B, feat/form-ui at E with HEAD, and HEAD~2 pointing to B">
          {/* Main history */}
          <line x1="76" y1="126" x2="366" y2="126" stroke={toneColor('sage')} strokeWidth="2.5" />
          {/* Feature branch split from B */}
          <path d="M 196 126 C 232 126 238 66 278 66 L 406 66" fill="none" stroke={toneColor('accent')} strokeWidth="2.5" />
          {/* HEAD~1 and HEAD~2 hops */}
          <FlowPath id="ref-hop-1" d="M 402 48 C 368 20 326 20 292 48" tone="ochre" label="HEAD~1" labelX={348} labelY={18} duration="2.2s" />
          <FlowPath id="ref-hop-2" d="M 274 48 C 242 26 210 54 198 102" tone="ochre" label="HEAD~2" labelX={216} labelY={38} duration="2.4s" />

          {/* Commits on main */}
          {[
            { x: 76, y: 126, id: 'A', hash: 'a1b2c3d', tone: 'sage' as Tone },
            { x: 196, y: 126, id: 'B', hash: 'b4e5f6a', tone: 'ochre' as Tone },
            { x: 366, y: 126, id: 'C', hash: 'c7d8e9b', tone: 'sage' as Tone },
          ].map((c) => (
            <g key={c.id}>
              <circle cx={c.x} cy={c.y} r="18" fill={toneFill(c.tone)} stroke={toneColor(c.tone)} strokeWidth="2" />
              <text x={c.x} y={c.y + 4} textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{c.id}</text>
              <text x={c.x} y={c.y + 32} textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">{c.hash}</text>
            </g>
          ))}

          {/* Commits on feat/form-ui */}
          {[
            { x: 286, y: 66, id: 'D', hash: 'd0e1f2c' },
            { x: 406, y: 66, id: 'E', hash: 'e3f4a5b' },
          ].map((c) => (
            <g key={c.id}>
              <circle cx={c.x} cy={c.y} r="18" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2" />
              <text x={c.x} y={c.y + 4} textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{c.id}</text>
              <text x={c.x} y={c.y + 30} textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">{c.hash}</text>
            </g>
          ))}

          {/* Tag pill on B */}
          <rect x="160" y="164" width="72" height="22" rx="6" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="1.4" />
          <text x="196" y="179" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">tag: v1.0</text>

          {/* main & origin/main pills on C */}
          <line x1="384" y1="126" x2="412" y2="126" stroke={toneColor('sage')} strokeWidth="1.5" />
          <rect x="412" y="106" width="144" height="40" rx="7" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="1.5" />
          <text x="484" y="123" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">main</text>
          <text x="484" y="138" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">origin/main</text>

          {/* HEAD -> feat/form-ui pill on E */}
          <line x1="424" y1="66" x2="444" y2="66" stroke={toneColor('accent')} strokeWidth="1.5" />
          <rect x="444" y="48" width="126" height="36" rx="7" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="1.5" />
          <text x="507" y="64" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">HEAD -&gt;</text>
          <text x="507" y="77" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">feat/form-ui</text>
        </svg>
      </IllustrationStage>
    </figure>
  )
}

export function GitStashVisual() {
  const [mode, setMode] = useState<'plain' | 'include' | 'pop'>('plain')
  const state = {
    plain: {
      wtSub: 'notes.txt left!',
      wtBadge: 'UNTRACKED',
      wtTone: 'accent' as Tone,
      stashSub: 'event-form.html',
      stashBadge: '1 SAVED',
      stashTone: 'ochre' as Tone,
      flowDir: 'M 140 82 L 246 82',
      flowLabel: 'tracked only',
      wtBox: ['(tracked clean)', '?? notes.txt'],
      stashBox: ['M event-form.html', '(notes.txt omitted)'],
      note: 'Plain git stash moves tracked edits (event-form.html) into the stash tray, leaving untracked notes.txt sitting in your working tree.',
    },
    include: {
      wtSub: 'clean folder',
      wtBadge: 'CLEAN',
      wtTone: 'sage' as Tone,
      stashSub: 'form + notes.txt',
      stashBadge: 'ALL SAVED',
      stashTone: 'ochre' as Tone,
      flowDir: 'M 140 82 L 246 82',
      flowLabel: 'stash -u',
      wtBox: ['(matches HEAD)', '(ready to switch)'],
      stashBox: ['M event-form.html', '?? notes.txt'],
      note: 'git stash -u shelves both tracked edits and untracked files, leaving a completely clean working tree before you switch to main.',
    },
    pop: {
      wtSub: 'draft restored',
      wtBadge: 'RESTORED',
      wtTone: 'accent' as Tone,
      stashSub: 'empty stack',
      stashBadge: 'EMPTY',
      stashTone: 'muted' as Tone,
      flowDir: 'M 246 82 L 140 82',
      flowLabel: 'stash pop',
      wtBox: ['M event-form.html', '?? notes.txt'],
      stashBox: ['(stack empty)', ''],
      note: 'Back on feat/form-ui, git stash pop moves both event-form.html and notes.txt back onto disk so you can continue the redesign.',
    },
  }[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Stash Stack: Tracked Edit vs Untracked File</strong>
        <div className="viz-tabs" role="group" aria-label="Stash command">
          <button type="button" className="viz-tab" aria-pressed={mode === 'plain'} onClick={() => setMode('plain')}><code>git stash</code></button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'include'} onClick={() => setMode('include')}><code>git stash -u</code></button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'pop'} onClick={() => setMode('pop')}><code>git stash pop</code></button>
        </div>
      </div>

      <p className="viz-note">You edited tracked <code>event-form.html</code> and created untracked <code>notes.txt</code>. Test which files move off your working tree.</p>

      <IllustrationStage label="Working Tree <-> Stash Tray" legend={THREE_TREES_LEGEND}>
        <svg viewBox="0 0 580 176" className="illust-svg" role="img" aria-label="Stash moving tracked and untracked files between Working Tree folder, Stash tray, and Repository vault">
          <FlowPath
            id="git-stash-flow"
            d={state.flowDir}
            tone="ochre"
            active={true}
            label={state.flowLabel}
            labelX={193}
            labelY={56}
          />
          <FlowPath
            id="git-stash-repo"
            d="M 334 82 L 440 82"
            tone="muted"
            active={false}
            dashed={true}
            label="untouched"
            labelX={387}
            labelY={56}
          />
          <IllustNode x={94} y={82} icon="folder" title="Working Tree" sub={state.wtSub} badge={state.wtBadge} tone={state.wtTone} />
          <IllustNode x={290} y={82} icon="tray" title="Stash Stack" sub={state.stashSub} badge={state.stashBadge} tone={state.stashTone} />
          <IllustNode x={486} y={82} icon="vault" title="Repository" sub="feat/form-ui" tone="sage" />
        </svg>
      </IllustrationStage>

      <div className="git-file-pills" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <div className="git-area-box" data-tone={state.wtTone}>
          <strong>Working Tree</strong>
          <span>{state.wtBox[0]}</span>
          <span>{state.wtBox[1]}</span>
        </div>
        <div className="git-area-box" data-tone={state.stashTone}>
          <strong>Stash Tray</strong>
          <span>{state.stashBox[0]}</span>
          <span>{state.stashBox[1] || '\u00a0'}</span>
        </div>
      </div>

      <p className="viz-note" role="status"><strong>What changed:</strong> {state.note}</p>
    </figure>
  )
}

export type BranchHistoryMode = 'start' | 'ff' | 'merge' | 'conflict' | 'rebase' | 'cherry'

export function BranchHistory({ initial = 'start' }: { initial?: BranchHistoryMode }) {
  const [op, setOp] = useState<BranchHistoryMode>(initial)
  const [resolved, setResolved] = useState(false)

  const summary: Record<BranchHistoryMode, string> = {
    start: 'Common ancestor A had fee = "₹50". main moved to B (₹80) while feat/fee-fix moved to C (₹100). Both commits share parent A.',
    ff: 'If main had stayed at A with no new commits, merging feat/fee-fix would simply slide main forward to C with zero extra merge commit.',
    merge: '3-way merge creates commit M with TWO parents (B and C). Old commit C keeps its ID, making merge safe for shared branches.',
    conflict: resolved
      ? 'You chose fee = "₹100" and deleted all three conflict markers. Run git add event-form.html and git commit to finish M.'
      : 'Both B and C edited the fee line differently. Git pauses and writes conflict markers into event-form.html until you decide.',
    rebase: 'Rebase replays C on top of B as a brand-new commit C′ (c9f0a12). History becomes linear, but C′ gets a new ID because its parent changed to B.',
    cherry: 'Cherry-pick copies only the single patch from C onto release/fest as C′ (e5d4c3b), leaving other commits on feat/fee-fix behind.',
  }

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Branch Integration: Merge, Conflict, Rebase &amp; Cherry-Pick</strong>
        <div className="viz-tabs" role="group" aria-label="Branch integration operation">
          <button className="viz-tab" type="button" aria-pressed={op === 'start'} onClick={() => setOp('start')}>Before</button>
          <button className="viz-tab" type="button" aria-pressed={op === 'ff'} onClick={() => setOp('ff')}>Fast-forward</button>
          <button className="viz-tab" type="button" aria-pressed={op === 'merge'} onClick={() => setOp('merge')}>3-Way Merge</button>
          <button className="viz-tab" type="button" aria-pressed={op === 'conflict'} onClick={() => { setOp('conflict'); setResolved(false) }}>Conflict</button>
          <button className="viz-tab" type="button" aria-pressed={op === 'rebase'} onClick={() => setOp('rebase')}>Rebase</button>
          <button className="viz-tab" type="button" aria-pressed={op === 'cherry'} onClick={() => setOp('cherry')}>Cherry-pick</button>
        </div>
      </div>

      <IllustrationStage label="commit parent graph" surface="blueprint" legend={MERGE_LEGEND}>
        <svg viewBox="0 0 580 174" className="illust-svg" role="img" aria-label="Commit graph showing common ancestor A, branch tips B and C, and resulting merge, rebase, or cherry-pick graph">
          {/* Ancestor A */}
          <circle cx="80" cy="108" r="19" fill={toneFill('muted')} stroke={toneColor('muted')} strokeWidth="2" />
          <text x="80" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">A</text>
          <text x="80" y="142" textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">ancestor (₹50)</text>

          {op === 'ff' && (
            <>
              <FlowPath id="bh-ff" d="M 100 108 L 222 108" tone="accent" label="slide main -> C" labelX={161} labelY={84} />
              <circle cx="242" cy="108" r="19" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2" />
              <text x="242" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C</text>
              <text x="242" y="142" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">main, feat/fee-fix</text>
              <text x="242" y="156" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">1 parent: A</text>
            </>
          )}

          {op === 'start' && (
            <>
              <line x1="99" y1="108" x2="220" y2="108" stroke={toneColor('sage')} strokeWidth="2.4" />
              <circle cx="240" cy="108" r="19" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="2" />
              <text x="240" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">B</text>
              <text x="240" y="142" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">main (₹80)</text>

              <path d="M 96 97 C 130 52 175 48 262 48" fill="none" stroke={toneColor('accent')} strokeWidth="2.4" />
              <circle cx="282" cy="48" r="19" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2" />
              <text x="282" y="52" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C</text>
              <text x="366" y="52" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">feat/fee-fix (₹100)</text>
              <text x="282" y="18" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">parent: A</text>
            </>
          )}

          {(op === 'merge' || op === 'conflict') && (
            <>
              <line x1="99" y1="108" x2="220" y2="108" stroke={toneColor('sage')} strokeWidth="2.4" />
              <circle cx="240" cy="108" r="19" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="2" />
              <text x="240" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">B</text>
              <text x="240" y="142" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">parent 1 (main)</text>

              <path d="M 96 97 C 130 52 175 48 262 48" fill="none" stroke={toneColor('accent')} strokeWidth="2.4" />
              <circle cx="282" cy="48" r="19" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2" />
              <text x="282" y="52" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C</text>
              <text x="282" y="18" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">parent 2 (feat)</text>

              <FlowPath id="bh-m1" d="M 260 104 L 392 80" tone="sage" active={op === 'merge' || resolved} dashed={op === 'conflict' && !resolved} />
              <FlowPath id="bh-m2" d="M 301 52 L 392 74" tone="accent" active={op === 'merge' || resolved} dashed={op === 'conflict' && !resolved} />
              <circle cx="414" cy="76" r="21" fill={toneFill('ochre')} stroke={toneColor('ochre')} strokeWidth="2.2" />
              <text x="414" y="80" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{op === 'conflict' && !resolved ? '!' : 'M'}</text>
              <text x="502" y="72" textAnchor="middle" fill="var(--ochre)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                {op === 'conflict' && !resolved ? 'PAUSED' : '2 parents: B, C'}
              </text>
              <text x="502" y="86" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                {op === 'conflict' && !resolved ? 'resolve fee line' : 'main -> M'}
              </text>
            </>
          )}

          {op === 'rebase' && (
            <>
              <line x1="99" y1="108" x2="220" y2="108" stroke={toneColor('sage')} strokeWidth="2.4" />
              <circle cx="240" cy="108" r="19" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="2" />
              <text x="240" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">B</text>
              <text x="240" y="142" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">main (b4e5f6a)</text>

              {/* Old C faded */}
              <path d="M 96 97 C 130 52 175 48 242 48" fill="none" stroke={toneColor('muted')} strokeWidth="1.4" strokeDasharray="4 4" opacity="0.55" />
              <circle cx="262" cy="48" r="16" fill={toneFill('muted')} stroke={toneColor('muted')} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.6" />
              <text x="262" y="52" textAnchor="middle" fill="var(--muted)" fontSize="11">C</text>
              <text x="262" y="22" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">old c7d8e9b</text>

              <FlowPath id="bh-rb" d="M 278 48 C 330 48 360 66 382 88" tone="ochre" label="replay" labelX={348} labelY={48} />
              <line x1="259" y1="108" x2="375" y2="108" stroke={toneColor('accent')} strokeWidth="2.5" />
              <circle cx="395" cy="108" r="20" fill={toneFill('ochre')} stroke={toneColor('ochre')} strokeWidth="2.2" />
              <text x="395" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C′</text>
              <text x="492" y="104" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">feat/fee-fix</text>
              <text x="492" y="118" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">new ID: c9f0a12</text>
            </>
          )}

          {op === 'cherry' && (
            <>
              <line x1="99" y1="108" x2="220" y2="108" stroke={toneColor('sage')} strokeWidth="2.4" />
              <circle cx="240" cy="108" r="19" fill={toneFill('sage')} stroke={toneColor('sage')} strokeWidth="2" />
              <text x="240" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">R</text>
              <text x="240" y="142" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">release/fest</text>

              <path d="M 96 97 C 130 52 175 48 242 48" fill="none" stroke={toneColor('accent')} strokeWidth="2" />
              <circle cx="262" cy="48" r="17" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="2" />
              <text x="262" y="52" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">C</text>
              <text x="262" y="20" textAnchor="middle" fill="var(--accent-strong)" fontSize="9" fontFamily="JetBrains Mono, monospace">c7d8e9b (kept)</text>

              <FlowPath id="bh-cp" d="M 279 48 C 330 48 360 66 382 88" tone="ochre" label="copy 1" labelX={348} labelY={48} />
              <line x1="259" y1="108" x2="375" y2="108" stroke={toneColor('ochre')} strokeWidth="2.4" />
              <circle cx="395" cy="108" r="20" fill={toneFill('ochre')} stroke={toneColor('ochre')} strokeWidth="2.2" />
              <text x="395" y="112" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">C′</text>
              <text x="492" y="104" textAnchor="middle" fill="var(--ochre)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">release/fest</text>
              <text x="492" y="118" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">new ID: e5d4c3b</text>
            </>
          )}
        </svg>
      </IllustrationStage>

      {op === 'conflict' && (
        <div className="git-conflict-grid">
          <pre className="diff-output">
            <code>
              {resolved ? (
                <span className="diff-line-add">fee = "₹100"   # markers removed, ready for git add &amp; git commit</span>
              ) : (
                <>
                  <span className="diff-line-marker">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</span>
                  <span className="diff-line-del">fee = "₹80"</span>
                  <span className="diff-line-marker">=======</span>
                  <span className="diff-line-add">fee = "₹100"</span>
                  <span className="diff-line-marker">&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/fee-fix</span>
                </>
              )}
            </code>
          </pre>
          <div className="lab-actions">
            <button type="button" className="lab-action-btn" data-active={resolved} onClick={() => setResolved((r) => !r)}>
              {resolved ? 'Show Conflict Markers' : 'Pick ₹100 & Remove Markers'}
            </button>
          </div>
        </div>
      )}

      <p role="status" className="viz-note"><strong>What changed:</strong> {summary[op]}</p>
    </figure>
  )
}

export function GitRemoteSyncVisual() {
  const [step, setStep] = useState<'before' | 'fetch' | 'pull' | 'lease'>('before')
  const state = {
    before: {
      localMain: 'B (b4e5f6a)',
      originMain: 'B (b4e5f6a)',
      originBadge: 'origin/main: B',
      remoteMain: 'D (d0e1f2c)',
      localTone: 'sage' as Tone,
      remoteTone: 'accent' as Tone,
      fetchActive: false,
      pushActive: false,
      label: 'ahead on origin',
      note: 'A teammate pushed commit D (fest date update) to origin. Your laptop still sees both main and origin/main at B.',
    },
    fetch: {
      localMain: 'B (unchanged)',
      originMain: 'D (updated)',
      originBadge: 'origin/main: D',
      remoteMain: 'D (d0e1f2c)',
      localTone: 'sage' as Tone,
      remoteTone: 'ochre' as Tone,
      fetchActive: true,
      pushActive: false,
      label: 'git fetch origin',
      note: 'git fetch downloads D and moves origin/main to D. Your local main and working tree stay completely untouched at B.',
    },
    pull: {
      localMain: 'D (slid forward)',
      originMain: 'D (d0e1f2c)',
      originBadge: 'origin/main: D',
      remoteMain: 'D (d0e1f2c)',
      localTone: 'sage' as Tone,
      remoteTone: 'sage' as Tone,
      fetchActive: true,
      pushActive: false,
      label: 'pull --ff-only',
      note: 'git pull --ff-only updates local main and your working tree files to D only because there was no divergence.',
    },
    lease: {
      localMain: 'E′ (rebased)',
      originMain: 'E′ (updated)',
      originBadge: 'lease verified',
      remoteMain: 'checks lease first',
      localTone: 'ochre' as Tone,
      remoteTone: 'accent' as Tone,
      fetchActive: false,
      pushActive: true,
      label: '--force-with-lease',
      note: 'When pushing a rebased personal branch, --force-with-lease checks that no teammate pushed unseen commits before overwriting.',
    },
  }[step]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Local vs Remote (origin): fetch, pull &amp; force-with-lease</strong>
        <div className="viz-tabs" role="group" aria-label="Remote sync command">
          <button type="button" className="viz-tab" aria-pressed={step === 'before'} onClick={() => setStep('before')}>Before</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'fetch'} onClick={() => setStep('fetch')}><code>git fetch</code></button>
          <button type="button" className="viz-tab" aria-pressed={step === 'pull'} onClick={() => setStep('pull')}><code>pull --ff-only</code></button>
          <button type="button" className="viz-tab" aria-pressed={step === 'lease'} onClick={() => setStep('lease')}><code>--force-with-lease</code></button>
        </div>
      </div>

      <IllustrationStage label={state.label} legend={SYNC_LEGEND}>
        <svg viewBox="0 0 580 176" className="illust-svg" role="img" aria-label="Local repository and remote origin repository comparing main and origin/main pointers">
          <FlowPath
            id="sync-down"
            d="M 412 68 C 340 30 240 30 168 68"
            tone="ochre"
            active={state.fetchActive}
            dashed={!state.fetchActive}
            label="download D"
            labelX={290}
            labelY={28}
          />
          <FlowPath
            id="sync-up"
            d="M 168 98 C 240 136 340 136 412 98"
            tone="accent"
            active={state.pushActive}
            dashed={!state.pushActive}
            label="lease check"
            labelX={290}
            labelY={138}
          />
          <IllustNode x={122} y={82} icon="vault" title="Local Repo" sub={`main: ${state.localMain}`} badge={state.originBadge} tone={state.localTone} />
          <IllustNode x={458} y={82} icon="cloud" title="Remote (origin)" sub={`main: ${state.remoteMain}`} badge="GitHub" tone={state.remoteTone} />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Local main', value: state.localMain, tone: state.localTone },
          { label: 'origin/main', value: state.originMain, tone: step === 'fetch' ? 'ochre' : 'sage' },
          { label: 'Working Tree', value: step === 'pull' ? 'Updated to D' : 'Untouched', tone: step === 'pull' ? 'ochre' : 'sage' },
        ]}
      />

      <p className="viz-note" role="status"><strong>What changed:</strong> {state.note}</p>
    </figure>
  )
}

export function GitResetModesVisual() {
  const [mode, setMode] = useState<'restore' | 'restore-staged' | 'soft' | 'mixed' | 'hard' | 'revert'>('soft')
  const info = {
    restore: {
      head: { text: 'Stays at C', tone: 'sage' as Tone, badge: 'C' },
      idx: { text: 'Unchanged', tone: 'sage' as Tone, badge: 'SAME' },
      wt: { text: 'Unstaged discarded', tone: 'accent' as Tone, badge: 'WIPED' },
      safe: 'Local only. Throws away unstaged working tree edits in event-form.html.',
      backTo: null,
    },
    'restore-staged': {
      head: { text: 'Stays at C', tone: 'sage' as Tone, badge: 'C' },
      idx: { text: 'Reset to HEAD', tone: 'ochre' as Tone, badge: 'UNSTAGED' },
      wt: { text: 'Edits kept safe', tone: 'sage' as Tone, badge: 'KEPT' },
      safe: 'Local only. Unstages a file without losing your edits on disk.',
      backTo: 'idx' as const,
    },
    soft: {
      head: { text: 'Moves to B', tone: 'ochre' as Tone, badge: 'B' },
      idx: { text: 'fee ₹100 staged', tone: 'sage' as Tone, badge: 'STAGED' },
      wt: { text: 'fee ₹100 kept', tone: 'sage' as Tone, badge: 'KEPT' },
      safe: 'Local only. Preserves your changes inside the staging area to re-commit cleanly.',
      backTo: 'head' as const,
    },
    mixed: {
      head: { text: 'Moves to B', tone: 'ochre' as Tone, badge: 'B' },
      idx: { text: 'Reset to B (₹50)', tone: 'ochre' as Tone, badge: 'UNSTAGED' },
      wt: { text: 'fee ₹100 kept', tone: 'sage' as Tone, badge: 'KEPT' },
      safe: 'Default reset mode. Unstages changes back into the working tree.',
      backTo: 'head' as const,
    },
    hard: {
      head: { text: 'Moves to B', tone: 'ochre' as Tone, badge: 'B' },
      idx: { text: 'Wiped to B (₹50)', tone: 'accent' as Tone, badge: 'WIPED' },
      wt: { text: 'Wiped to B (₹50)', tone: 'accent' as Tone, badge: 'WIPED' },
      safe: 'Destructive. Uncommitted edits vanish; committed C stays rescuable via git reflog.',
      backTo: 'head' as const,
    },
    revert: {
      head: { text: 'Adds commit R', tone: 'sage' as Tone, badge: 'R (new)' },
      idx: { text: 'Matches R (₹50)', tone: 'sage' as Tone, badge: 'CLEAN' },
      wt: { text: 'Matches R (₹50)', tone: 'sage' as Tone, badge: 'CLEAN' },
      safe: 'Always safe on shared branches like main. Never erases committed history.',
      backTo: null,
    },
  }[mode]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Undo Modes: restore, reset &amp; revert</strong>
        <div className="viz-tabs" role="group" aria-label="Undo command">
          <button type="button" className="viz-tab" aria-pressed={mode === 'restore'} onClick={() => setMode('restore')}>restore</button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'restore-staged'} onClick={() => setMode('restore-staged')}>--staged</button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'soft'} onClick={() => setMode('soft')}>--soft</button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'mixed'} onClick={() => setMode('mixed')}>--mixed</button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'hard'} onClick={() => setMode('hard')}>--hard</button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'revert'} onClick={() => setMode('revert')}>revert</button>
        </div>
      </div>

      <p className="viz-note">Starting point in a disposable repo: commit <code>C</code> saved <code>fee = "₹100"</code> on top of commit <code>B</code> (<code>₹50</code>). Pick a command to check all three trees.</p>

      <IllustrationStage label="Effect on all three trees" legend={UNDO_LEGEND}>
        <svg viewBox="0 0 580 176" className="illust-svg" role="img" aria-label="Effect of selected undo command on Repository HEAD, Staging Area tray, and Working Tree folder">
          <FlowPath
            id="undo-head-idx"
            d="M 442 82 L 336 82"
            tone={info.idx.tone}
            active={info.idx.tone !== 'sage' || mode === 'revert'}
            dashed={info.idx.tone === 'sage' && mode !== 'revert'}
            label={mode === 'revert' ? 'new commit R' : info.backTo === 'head' ? 'from B' : 'from HEAD'}
            labelX={389}
            labelY={56}
          />
          <FlowPath
            id="undo-idx-wt"
            d="M 244 82 L 138 82"
            tone={info.wt.tone}
            active={info.wt.tone !== 'sage'}
            dashed={info.wt.tone === 'sage'}
            label={mode === 'hard' ? 'overwrite' : mode === 'restore' ? 'discard' : 'keep disk'}
            labelX={191}
            labelY={56}
          />
          <IllustNode x={92} y={82} icon="folder" title="Working Tree" sub={info.wt.text} badge={info.wt.badge} tone={info.wt.tone} />
          <IllustNode x={290} y={82} icon="tray" title="Staging Area" sub={info.idx.text} badge={info.idx.badge} tone={info.idx.tone} />
          <IllustNode x={488} y={82} icon="vault" title="Repository" sub={info.head.text} badge={info.head.badge} tone={info.head.tone} />
        </svg>
      </IllustrationStage>

      <dl className="viz-hud" role="status">
        <div><dt>When to Use</dt><dd>{info.safe}</dd></div>
      </dl>
    </figure>
  )
}
