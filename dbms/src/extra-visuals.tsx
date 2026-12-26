import { useState } from 'react'

export function AriesReplay() {
  const [pass, setPass] = useState<'analysis' | 'redo' | 'undo'>('analysis')
  const logs = [
    { lsn: 10, text: 'BEGIN T1', role: 'analysis' },
    { lsn: 20, text: 'T1 UPDATE P1', role: 'redo' },
    { lsn: 30, text: 'T1 COMMIT', role: 'analysis' },
    { lsn: 40, text: 'BEGIN T2', role: 'analysis' },
    { lsn: 50, text: 'T2 UPDATE P2', role: 'undo' },
    { lsn: 60, text: 'CRASH ⚡', role: 'crash' },
  ]
  const notes = {
    analysis: 'Scans forward from the last checkpoint to find T1 committed and T2 active (loser) + dirty page P2.',
    redo: 'Replays logged history forward; skips pages whose disk pageLSN >= record LSN, reapplies missing updates.',
    undo: 'Walks backward for loser T2 only, undoes LSN 50 on P2, and writes a CLR so recovery stays crash-safe.',
  }
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>ARIES 3-Pass Crash Recovery</strong>
      <div className="viz-tabs" role="group" aria-label="Recovery pass">
        {(['analysis', 'redo', 'undo'] as const).map((p) => (
          <button key={p} type="button" className="viz-tab" aria-pressed={pass === p} onClick={() => setPass(p)}>
            {p === 'analysis' ? '1. Analysis' : p === 'redo' ? '2. Redo' : '3. Undo'}
          </button>
        ))}
      </div>
    </div>
    <div className="arr-bar">
      {logs.map((l) => {
        const active = (pass === 'analysis' && l.role === 'analysis') || (pass === 'redo' && (l.role === 'redo' || l.role === 'undo')) || (pass === 'undo' && l.role === 'undo')
        return <div key={l.lsn} className="arr-cell" data-zone={l.role === 'crash' ? 'mid' : active ? 'found' : 'discard'} style={{ minWidth: 92 }}>
          <small>LSN {l.lsn}</small>
          <strong style={{ fontSize: 11.5 }}>{l.text}</strong>
        </div>
      })}
    </div>
    <p className="viz-note">{notes[pass]}</p>
  </figure>
}

export function SlottedPage() {
  const [compacted, setCompacted] = useState(false)
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Slotted Page Layout (Page 17 · 4 KiB)</strong>
      <div className="viz-tabs" role="group" aria-label="Page compaction">
        <button type="button" className="viz-tab" aria-pressed={!compacted} onClick={() => setCompacted(false)}>Before Compact</button>
        <button type="button" className="viz-tab" aria-pressed={compacted} onClick={() => setCompacted(true)}>After Compact</button>
      </div>
    </div>
    <div className="arr-bar" style={{ justifyContent: 'stretch' }}>
      <div className="arr-cell" data-zone="active" style={{ flex: 1 }}>
        <small>Header</small>
        <strong style={{ fontSize: 12 }}>freePtr={compacted ? 640 : 670}</strong>
      </div>
      <div className="arr-cell" data-zone="mid" style={{ flex: 1 }}>
        <small>Slot Dir →</small>
        <strong style={{ fontSize: 12 }}>Slot 2 → {compacted ? 640 : 670}</strong>
      </div>
      <div className="arr-cell" data-zone="discard" style={{ flex: 1 }}>
        <small>Free Space</small>
        <strong style={{ fontSize: 12 }}>Grows inward</strong>
      </div>
      <div className="arr-cell" data-zone="found" style={{ flex: 1 }}>
        <small>← Row Bytes</small>
        <strong style={{ fontSize: 12 }}>RID (17, 2) stable!</strong>
      </div>
    </div>
    <p className="viz-note">Indexes store <code>RID (page, slot)</code>, not byte offsets. Compaction can slide row bytes and update Slot 2 without breaking any index.</p>
  </figure>
}
