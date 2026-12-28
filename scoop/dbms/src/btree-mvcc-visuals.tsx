import { useState } from 'react'

export function BPlusVisual({ inserted, sorted }: { inserted: number; sorted: number[] }) {
  const separator = sorted[2]
  const [lookup, setLookup] = useState(20)
  const direction = lookup < separator ? 0 : 1
  const leaves = [sorted.slice(0, 2), sorted.slice(2)]
  return <figure className="viz-card">
    <figcaption>Where Does a Search Go After the Split?</figcaption>
    <p className="viz-note">The highlighted key was just inserted. The root copies the first key of the right leaf. Try searching for that exact value.</p>
    <div className="viz-tabs" role="group" aria-label="Lookup key">
      {[10, 20, 25, 30].map(key => <button key={key} type="button" className="viz-tab" aria-pressed={lookup === key} onClick={() => setLookup(key)}>Find {key}</button>)}
    </div>
    <div className="scene-tree">
      <strong>Root · {separator}</strong>
      <div>{leaves.map((keys, index) => <span key={index} data-selected={direction === index}>
        {index === 0 ? 'Less than ' : 'At least '}{separator}
        <em className="leaf-keys">{keys.map(key => <b key={key} data-inserted={key === inserted}>{key}</b>)}</em>
      </span>)}</div>
    </div>
    <p role="status" className="viz-note">{lookup} {direction ? '≥' : '<'} {separator}. Follow the {direction ? 'right' : 'left'} branch.
      {' '}{leaves[direction].includes(lookup) ? 'The leaf contains the key.' : 'The key is absent from this leaf.'}</p>
  </figure>
}

export function MvccVisual() {
  const [iso, setIso] = useState<'rc' | 'rr' | 'ser'>('rr')
  const info = {
    rc: {
      label: 'Read Committed',
      oldRead: '9 on second read',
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
      v2: false,
    },
    ser: {
      label: 'Serializable',
      oldRead: '10 in this schedule',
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
    <p className="viz-note">T2 reads 10 seats. Another transaction commits a change to 9. The highlighted version shows what T2 sees on its second read in this PostgreSQL example. T3 begins after the change.</p>
    <div className="mvcc-chain">
      <div className="mvcc-ver" data-visible={info.v1}>
        <strong>Version v1 · seats = 10</strong>
        Original committed value
      </div>
      <span className="bpt-link" aria-hidden="true">→</span>
      <div className="mvcc-ver" data-visible={info.v2}>
        <strong>Version v2 · seats = 9</strong>
        Latest committed value
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Level</dt><dd>{info.label}</dd></div>
      <div><dt>T2 · second read</dt><dd>{info.oldRead}</dd></div>
      <div><dt>T3 (started after commit)</dt><dd>{info.newRead}</dd></div>
    </dl>
    <p className="viz-note">{info.note}</p>
  </figure>
}
