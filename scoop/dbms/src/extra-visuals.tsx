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
    analysis: 'Read the log in order. T1 committed. T2 was still active at the crash. Both updates may need recovery.',
    redo: 'Replays logged history forward; skips pages whose disk pageLSN >= record LSN, reapplies missing updates.',
    undo: 'Walk backward through T2. Undo its change at log sequence number 50 and write a compensation log record to mark that undo.',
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
    <svg role="img" className="illust-svg" viewBox="0 0 360 168" aria-label={`Page 17, slot 2 points to byte ${compacted ? 670 : 800}`}>
      <rect x="10" y="12" width="340" height="144" rx="10" fill="var(--section-well)" stroke="var(--line)" />
      <text x="24" y="35" fill="var(--strong)" fontSize="13">Page 17 · slot directory</text>
      <rect x="24" y="46" width="139" height="30" rx="5" fill="var(--note-bg)" stroke="var(--accent)" />
      <text x="34" y="65" fill="var(--strong)" fontSize="12">Slot 2 → {compacted ? 670 : 800}</text>
      <path d={`M94 76 V96 H${compacted ? 163 : 273} V115`} fill="none" stroke="var(--accent)" strokeWidth="2" />
      <rect x={compacted ? 110 : 220} y="115" width="106" height="29" rx="4" fill="var(--takeaway-bg)" stroke="var(--sage)"/>
      <text x={compacted ? 163 : 273} y="134" textAnchor="middle" fontSize="12" fill="var(--strong)">Row bytes</text>
    </svg>
    <p className="viz-note">The record ID stays <code>(17, 2)</code>. The slot points to byte {compacted ? 670 : 800}. The drawing shows the move at an enlarged scale.</p>
  </figure>
}
