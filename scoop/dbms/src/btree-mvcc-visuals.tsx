import { useState } from 'react'

export function BPlusVisual({ inserted }: { inserted: number }) {
  const leafSplit = inserted > 15 && inserted < 25
  const rightSplit = inserted >= 25
  const rootKeys = leafSplit ? [10, inserted, 25] : rightSplit ? [10, 25, inserted] : [10, 25]
  const leaves: { keys: number[]; split?: boolean }[] = leafSplit
    ? [{ keys: [5, 7] }, { keys: [10, 15] }, { keys: [inserted], split: true }, { keys: [25, 30] }]
    : rightSplit
      ? [{ keys: [5, 7] }, { keys: [10, 15] }, { keys: [25, 30] }, { keys: [inserted], split: true }]
      : inserted < 10
        ? [{ keys: [5, 7, inserted].sort((a, b) => a - b) }, { keys: [10, 15] }, { keys: [25, 30] }]
        : [{ keys: [5, 7] }, { keys: [10, 15, inserted].sort((a, b) => a - b) }, { keys: [25, 30] }]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>B+ Tree Structure (Root + Linked Leaves)</strong>
    </div>
    <div className="bpt-levels">
      <div className="bpt-row">
        <div className="bpt-node" data-role="root">
          {rootKeys.map((k) => <span className="bpt-key" key={k}>{k}</span>)}
        </div>
      </div>
      <div className="bpt-row">
        {leaves.map((leaf, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="bpt-node" data-role={leaf.split ? 'split' : 'leaf'}>
              {leaf.keys.map((k) => <span className="bpt-key" key={k}>{k}</span>)}
            </div>
            {i < leaves.length - 1 && <span className="bpt-link" aria-hidden="true">→</span>}
          </div>
        ))}
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Inserted Key</dt><dd>{inserted}</dd></div>
      <div><dt>Leaf Count</dt><dd>{leaves.length}</dd></div>
      <div><dt>Split Triggered?</dt><dd>{leafSplit || rightSplit ? 'Yes — promoted separator' : 'No — room in leaf'}</dd></div>
    </dl>
    <p className="viz-note">All actual data records live in the <strong>green leaf level</strong>, chained left-to-right (<code>→</code>) so range scans read sequentially without re-climbing the root.</p>
  </figure>
}

export function MvccVisual() {
  const [iso, setIso] = useState<'rc' | 'rr' | 'ser'>('rr')
  const info = {
    rc: {
      label: 'Read Committed',
      oldRead: '10',
      newRead: '9 (sees commit!)',
      note: 'Each statement gets a fresh snapshot. After T1 commits val=9, T2’s second SELECT sees 9 (non-repeatable read).',
      v1: false,
      v2: true,
    },
    rr: {
      label: 'Repeatable Read',
      oldRead: '10 (pinned snapshot)',
      newRead: '9 (newer tx)',
      note: 'T2 keeps the snapshot taken at its first read, so it continues seeing version v1 (10) while newer T3 sees v2 (9).',
      v1: true,
      v2: true,
    },
    ser: {
      label: 'Serializable',
      oldRead: '10 (or abort on conflict)',
      newRead: '9 (serialized after T1)',
      note: 'Tracks read/write dependencies across transactions to prevent write skew and anomalies that snapshots alone allow.',
      v1: true,
      v2: false,
    },
  }[iso]

  return <figure className="viz-card">
    <div className="viz-head">
      <strong>MVCC Version Chain &amp; Snapshot Visibility</strong>
      <div className="viz-tabs" role="group" aria-label="Isolation level">
        {(['rc', 'rr', 'ser'] as const).map((k) => (
          <button key={k} type="button" className="viz-tab" aria-pressed={iso === k} onClick={() => setIso(k)}>
            {k === 'rc' ? 'Read Committed' : k === 'rr' ? 'Repeatable Read' : 'Serializable'}
          </button>
        ))}
      </div>
    </div>
    <div className="mvcc-chain">
      <div className="mvcc-ver" data-visible={info.v1}>
        <strong>Version v1 · seats = 10</strong>
        xmin = 1 (committed)<br />xmax = 2 (superseded)
      </div>
      <span className="bpt-link" aria-hidden="true">→</span>
      <div className="mvcc-ver" data-visible={info.v2}>
        <strong>Version v2 · seats = 9</strong>
        xmin = 2 (committed)<br />xmax = ∞ (latest)
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Level</dt><dd>{info.label}</dd></div>
      <div><dt>T2 (started earlier)</dt><dd>{info.oldRead}</dd></div>
      <div><dt>T3 (started after commit)</dt><dd>{info.newRead}</dd></div>
    </dl>
    <p className="viz-note">{info.note}</p>
  </figure>
}
