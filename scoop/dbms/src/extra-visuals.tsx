import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  toneColor,
  toneFill,
} from '@scoops/core/illustrations'

export function BusSeatVisual() {
  const [seats, setSeats] = useState<1 | 2>(1)
  const [mode, setMode] = useState<'race' | 'atomic'>('atomic')

  const isRace = mode === 'race'
  const ashaChanged = 1
  const raviChanged = isRace ? 1 : seats === 2 ? 1 : 0
  const finalSeats = isRace ? 0 : seats - ashaChanged - raviChanged
  const oversold = isRace && seats === 1

  const legend = [
    { tone: 'sage' as const, label: 'Booking confirmed (1 row updated)' },
    { tone: 'ochre' as const, label: 'Rejected safely (0 rows updated)' },
    { tone: 'accent' as const, label: 'Race condition / oversold seat' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Pune to Mumbai Bus Checkout: Race vs Conditional Update</strong>
        <div className="viz-tabs" role="group" aria-label="Starting seats">
          {([1, 2] as const).map((n) => (
            <button
              key={n}
              type="button"
              className="viz-tab"
              aria-pressed={seats === n}
              onClick={() => setSeats(n)}
            >
              Start: {n} {n === 1 ? 'seat' : 'seats'}
            </button>
          ))}
        </div>
      </div>

      <div className="viz-tabs" role="group" aria-label="Booking strategy">
        <button
          type="button"
          className="viz-tab"
          aria-pressed={mode === 'race'}
          onClick={() => setMode('race')}
        >
          Read then write (race)
        </button>
        <button
          type="button"
          className="viz-tab"
          aria-pressed={mode === 'atomic'}
          onClick={() => setMode('atomic')}
        >
          Conditional update (safe)
        </button>
      </div>

      <p className="viz-note">
        {mode === 'race'
          ? `Both checkouts read ${seats} ${seats === 1 ? 'seat' : 'seats'} first, then overwrite the count separately.`
          : `Each checkout runs UPDATE buses SET seats = seats - 1 WHERE seats > 0 inside a transaction. Watch how many rows each request changes.`}
      </p>

      <IllustrationStage
        label={oversold ? 'Oversold! Both confirmations sent' : 'Database coordinates competing updates'}
        surface="dots"
        legend={legend}
      >
        <svg
          className="illust-svg"
          viewBox="0 0 600 225"
          role="img"
          aria-label={`Pune to Mumbai bus with ${seats} starting seats under ${mode}: Asha changed ${ashaChanged} row, Ravi changed ${raviChanged} row, final seats ${finalSeats}`}
        >
          <FlowPath
            id="bus-asha-path"
            d="M 134 106 C 178 106, 206 106, 248 106"
            tone={oversold ? 'accent' : 'sage'}
            active
            duration="1.6s"
            label="1 row"
            labelX={191}
            labelY={90}
          />

          <FlowPath
            id="bus-ravi-path"
            d="M 466 106 C 422 106, 394 106, 352 106"
            tone={oversold ? 'accent' : raviChanged ? 'sage' : 'ochre'}
            active={raviChanged > 0}
            dashed={raviChanged === 0}
            duration="1.9s"
            label={`${raviChanged} row${raviChanged === 1 ? '' : 's'}`}
            labelX={409}
            labelY={90}
          />

          <IllustNode
            x={94}
            y={108}
            icon="user"
            title="Asha (Checkout A)"
            sub={isRace ? `reads ${seats}, writes ${seats - 1}` : 'WHERE seats > 0'}
            badge="CONFIRMED"
            tone={oversold ? 'accent' : 'sage'}
            iconSize={46}
          />

          <IllustNode
            x={300}
            y={108}
            icon="database"
            title="Bus Row · Pune to Mumbai"
            sub={`start: ${seats} → end: ${finalSeats}`}
            badge={oversold ? 'OVERBOOKED' : `${finalSeats} LEFT`}
            tone={oversold ? 'accent' : 'sage'}
            iconSize={50}
          />

          <IllustNode
            x={506}
            y={108}
            icon="user"
            title="Ravi (Checkout B)"
            sub={isRace ? `reads ${seats}, writes ${seats - 1}` : raviChanged ? 'WHERE seats > 0' : 'sees 0 rows left'}
            badge={raviChanged ? 'CONFIRMED' : 'BUS FULL'}
            tone={oversold ? 'accent' : raviChanged ? 'sage' : 'ochre'}
            iconSize={46}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Starting Seats', value: String(seats), tone: 'slate' },
          { label: 'Asha Rows Changed', value: `${ashaChanged} row`, tone: oversold ? 'accent' : 'sage' },
          {
            label: 'Ravi Rows Changed',
            value: `${raviChanged} ${raviChanged === 1 ? 'row' : 'rows'}`,
            tone: oversold ? 'accent' : raviChanged ? 'sage' : 'ochre',
          },
          { label: 'Final Seats', value: String(finalSeats), tone: oversold ? 'accent' : 'sage' },
        ]}
      />

      <p role="status" className="viz-note">
        {oversold
          ? 'Both checkouts confirmed the same last seat even though the final row reads 0. Checking and writing in two separate steps hides the conflict.'
          : isRace
            ? 'With two seats, separate reads both saw 2 and both wrote 1, leaving the count wrong by one seat! Even with extra seats, uncoordinated writes lose an update.'
            : seats === 1
              ? 'Asha updates 1 row (1 → 0). Ravi runs second, matches 0 rows, and his checkout cleanly reports that the bus is full.'
              : 'Both passengers can book safely. Asha updates 1 row (2 → 1), and Ravi updates 1 row (1 → 0).'}
      </p>
    </figure>
  )
}

export function SlottedPage() {
  const [compacted, setCompacted] = useState(false)

  const legend = [
    { tone: 'accent' as const, label: 'Slot 2 pointer (changes offset)' },
    { tone: 'sage' as const, label: 'Actual row bytes for (17, 2)' },
    { tone: 'muted' as const, label: 'Free space gap inside page' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Slotted Page Layout (Page 17 · 4 KiB)</strong>
        <div className="viz-tabs" role="group" aria-label="Page compaction">
          <button type="button" className="viz-tab" aria-pressed={!compacted} onClick={() => setCompacted(false)}>
            Before Compact
          </button>
          <button type="button" className="viz-tab" aria-pressed={compacted} onClick={() => setCompacted(true)}>
            After Compact
          </button>
        </div>
      </div>

      <p className="viz-note">
        Watch the slot number versus the byte offset when row bytes slide left inside Page 17 to close a deleted gap.
      </p>

      <IllustrationStage
        label={compacted ? 'Compacted: free space merged, ID unchanged' : 'Before compact: gap sits between rows'}
        surface="blueprint"
        animated={false}
        legend={legend}
      >
        <svg
          role="img"
          className="illust-svg"
          viewBox="0 0 600 205"
          aria-label={`Page 17, slot 2 points to byte ${compacted ? 670 : 800}`}
        >
          {/* Outer page container */}
          <rect
            x="24"
            y="16"
            width="552"
            height="172"
            rx="12"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="1.6"
          />
          <text x="42" y="39" fill="var(--strong)" fontSize="12.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            PAGE 17 · HEADER &amp; SLOT DIRECTORY (grows →)
          </text>

          {/* Slot directory entries */}
          <rect x="42" y="50" width="96" height="36" rx="6" fill="var(--bg)" stroke="var(--line)" />
          <text x="90" y="72" textAnchor="middle" fill="var(--muted)" fontSize="11" fontFamily="JetBrains Mono, monospace">
            Slot 1 → 420
          </text>

          <rect x="148" y="50" width="128" height="36" rx="6" fill={toneFill('accent')} stroke={toneColor('accent')} strokeWidth="1.8" />
          <text x="212" y="72" textAnchor="middle" fill="var(--accent-strong)" fontSize="11.5" fontWeight="750" fontFamily="JetBrains Mono, monospace">
            Slot 2 → {compacted ? '670' : '800'}
          </text>

          {/* Pointer from Slot 2 down to row bytes */}
          <path
            d={`M 212 86 V 112 H ${compacted ? 214 : 352} V 126`}
            fill="none"
            stroke={toneColor('accent')}
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />
          <circle cx={compacted ? 214 : 352} cy="126" r="4" fill={toneColor('accent')} />

          {/* Row 1 stays fixed at byte 420 */}
          <rect
            x="42"
            y="128"
            width="98"
            height="42"
            rx="6"
            fill="var(--sunken)"
            stroke="var(--line)"
          />
          <text
            x="91"
            y="148"
            textAnchor="middle"
            fill="var(--muted)"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            Row (17, 1)
          </text>
          <text
            x="91"
            y="163"
            textAnchor="middle"
            fill="var(--muted)"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            at byte 420
          </text>

          {/* Deleted gap before compaction */}
          {!compacted && (
            <>
              <rect x="148" y="128" width="130" height="42" rx="6" fill="var(--bg)" stroke="var(--muted)" strokeDasharray="4 4" />
              <text x="213" y="153" textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                Deleted gap
              </text>
            </>
          )}

          {/* Row 2 slides left from 800 to 670 */}
          <rect
            x={compacted ? 148 : 286}
            y="128"
            width="132"
            height="42"
            rx="6"
            fill={toneFill('sage')}
            stroke={toneColor('sage')}
            strokeWidth="2"
          />
          <text
            x={compacted ? 214 : 352}
            y="148"
            textAnchor="middle"
            fill="var(--sage)"
            fontSize="11.5"
            fontWeight="750"
            fontFamily="JetBrains Mono, monospace"
          >
            Row (17, 2)
          </text>
          <text
            x={compacted ? 214 : 352}
            y="163"
            textAnchor="middle"
            fill="var(--strong)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            at byte {compacted ? '670' : '800'}
          </text>

          {/* Free space block on the right */}
          <rect
            x={compacted ? 288 : 426}
            y="128"
            width={compacted ? 270 : 132}
            height="42"
            rx="6"
            fill="var(--bg)"
            stroke="var(--muted)"
            strokeDasharray="4 4"
          />
          <text
            x={compacted ? 423 : 492}
            y="153"
            textAnchor="middle"
            fill="var(--muted)"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            {compacted ? '1 contiguous free block' : 'Free space'}
          </text>
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Record ID', value: '(17, 2)', tone: 'sage' },
          { label: 'Slot 2 Offset', value: compacted ? '670' : '800', tone: 'accent' },
          { label: 'Free Space', value: compacted ? '1 contiguous block' : 'Split into 2 gaps', tone: compacted ? 'sage' : 'ochre' },
        ]}
      />

      <p role="status" className="viz-note">
        The record ID stays <code>(17, 2)</code>. Only the byte offset inside Slot 2 changes from 800 to 670 when the page compacts, so indexes pointing to <code>(17, 2)</code> stay valid.
      </p>
    </figure>
  )
}

export function BufferPoolVisual() {
  const [stage, setStage] = useState<'before' | 'evict' | 'loaded'>('before')
  const [page3Dirty, setPage3Dirty] = useState(true)

  const legend = [
    { tone: 'ochre' as const, label: 'Pinned frame (cannot evict)' },
    { tone: 'sage' as const, label: 'Unpinned or freshly loaded frame' },
    { tone: 'accent' as const, label: 'Dirty flush to disk before reuse' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Two-Frame Buffer Pool: Pinning &amp; Eviction</strong>
        <div className="viz-tabs" role="group" aria-label="Page 3 dirty state">
          <button type="button" className="viz-tab" aria-pressed={!page3Dirty} onClick={() => setPage3Dirty(false)}>
            Page 3: Clean
          </button>
          <button type="button" className="viz-tab" aria-pressed={page3Dirty} onClick={() => setPage3Dirty(true)}>
            Page 3: Dirty
          </button>
        </div>
      </div>

      <div className="viz-tabs" role="group" aria-label="Buffer pool event">
        <button type="button" className="viz-tab" aria-pressed={stage === 'before'} onClick={() => setStage('before')}>
          Before request
        </button>
        <button type="button" className="viz-tab" aria-pressed={stage === 'evict'} onClick={() => setStage('evict')}>
          Choose victim
        </button>
        <button type="button" className="viz-tab" aria-pressed={stage === 'loaded'} onClick={() => setStage('loaded')}>
          Load Page 12
        </button>
      </div>

      <p className="viz-note">
        Both RAM frames are full. Page 9 is actively pinned (pin = 1) while Page 3 is idle (pin = 0). A query now requests Page 12 from disk.
      </p>

      <IllustrationStage
        label={stage === 'before' ? 'RAM full: request arrives for Page 12' : stage === 'evict' ? 'Evict unpinned Page 3' : 'Page 12 pinned in Frame B'}
        surface="dots"
        legend={legend}
      >
        <svg
          className="illust-svg"
          viewBox="0 0 600 220"
          role="img"
          aria-label={`Buffer pool with Frame A holding pinned Page 9 and Frame B holding ${stage === 'loaded' ? 'Page 12' : 'Page 3'}`}
        >
          {/* Disk transfer arrows */}
          <FlowPath
            id="bp-flush"
            d="M 332 96 C 378 72, 424 72, 464 96"
            tone="accent"
            active={stage === 'evict' && page3Dirty}
            dashed={!(stage === 'evict' && page3Dirty)}
            label={page3Dirty ? 'flush dirty 3' : 'skip flush'}
            labelX={398}
            labelY={66}
          />
          <FlowPath
            id="bp-load"
            d="M 464 132 C 424 158, 378 158, 332 132"
            tone="sage"
            active={stage === 'loaded'}
            dashed={stage !== 'loaded'}
            label="read Page 12"
            labelX={398}
            labelY={164}
          />

          <IllustNode
            x={108}
            y={114}
            icon="ram"
            title="Frame A · Page 9"
            sub="protected (pin = 1)"
            badge="PINNED"
            tone="ochre"
            iconSize={46}
          />

          <IllustNode
            x={288}
            y={114}
            icon="ram"
            title={stage === 'loaded' ? 'Frame B · Page 12' : 'Frame B · Page 3'}
            sub={
              stage === 'loaded'
                ? 'loaded & pinned (pin = 1)'
                : stage === 'evict'
                  ? page3Dirty
                    ? 'victim · flush first'
                    : 'victim · drop safely'
                  : `unpinned (pin = 0, ${page3Dirty ? 'dirty' : 'clean'})`
            }
            badge={stage === 'loaded' ? 'PINNED' : stage === 'evict' ? 'VICTIM' : page3Dirty ? 'DIRTY' : 'CLEAN'}
            tone={stage === 'evict' && page3Dirty ? 'accent' : 'sage'}
            iconSize={46}
          />

          <IllustNode
            x={504}
            y={114}
            icon="disk"
            title="Disk Storage"
            sub={stage === 'loaded' ? 'Page 3 saved · 12 read' : 'holds Page 12'}
            badge="DURABLE"
            tone="slate"
            iconSize={48}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Frame A', value: 'Page 9 (pin 1)', tone: 'ochre' },
          {
            label: 'Frame B',
            value: stage === 'loaded' ? 'Page 12 (pin 1)' : `Page 3 (${page3Dirty ? 'dirty' : 'clean'})`,
            tone: stage === 'evict' && page3Dirty ? 'accent' : 'sage',
          },
          {
            label: 'Disk Write?',
            value: stage === 'before' ? 'Deciding' : page3Dirty ? 'Yes, flush Page 3' : 'No, clean copy',
            tone: page3Dirty ? 'accent' : 'sage',
          },
        ]}
      />

      <p role="status" className="viz-note">
        {stage === 'before'
          ? 'Because Page 9 has pin = 1, the buffer manager must skip Frame A and inspect Frame B (Page 3).'
          : stage === 'evict'
            ? page3Dirty
              ? 'Page 3 is dirty, so its WAL records must be durable first, then Page 3 flushes to disk before Frame B can be reused.'
              : 'Page 3 is clean, so the disk copy already matches RAM. Frame B can be overwritten immediately with zero disk write.'
            : 'Frame B now holds Page 12 with pin = 1 so the waiting query can read safely while Page 9 stays untouched in Frame A.'}
      </p>
    </figure>
  )
}

export function WalVisual() {
  const [phase, setPhase] = useState<'ram' | 'flushed' | 'crash' | 'synced'>('flushed')

  const legend = [
    { tone: 'ochre' as const, label: 'Volatile RAM (lost on power cut)' },
    { tone: 'sage' as const, label: 'Durable WAL log on disk' },
    { tone: 'accent' as const, label: 'Missing page update (needs redo)' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Write-Ahead Logging &amp; No-Force Commit (Page 7)</strong>
      </div>

      <div className="viz-tabs" role="group" aria-label="WAL stage">
        <button type="button" className="viz-tab" aria-pressed={phase === 'ram'} onClick={() => setPhase('ram')}>
          Update in RAM
        </button>
        <button type="button" className="viz-tab" aria-pressed={phase === 'flushed'} onClick={() => setPhase('flushed')}>
          Flush WAL &amp; Commit
        </button>
        <button type="button" className="viz-tab" aria-pressed={phase === 'crash'} onClick={() => setPhase('crash')}>
          Power Cut
        </button>
        <button type="button" className="viz-tab" aria-pressed={phase === 'synced'} onClick={() => setPhase('synced')}>
          Flush Page Later
        </button>
      </div>

      <p className="viz-note">
        Asha reserves her Pune to Mumbai bus seat on Page 7. With No-Force commits, watch why the database can confirm her ticket as soon as the WAL log reaches disk, even while Page 7 on disk is still old.
      </p>

      <IllustrationStage
        label={phase === 'crash' ? 'RAM wiped! Redo rebuilds Page 7 from WAL' : 'WAL leads data page writes'}
        surface="dots"
        legend={legend}
      >
        <svg
          className="illust-svg"
          viewBox="0 0 600 225"
          role="img"
          aria-label={`WAL state ${phase} for Page 7`}
        >
          <FlowPath
            id="wal-to-log"
            d="M 148 106 L 254 106"
            tone={phase === 'ram' ? 'ochre' : 'sage'}
            active={phase !== 'crash'}
            dashed={phase === 'ram'}
            label="1. append LSN"
            labelX={201}
            labelY={90}
          />
          <FlowPath
            id="wal-to-page"
            d="M 346 106 L 452 106"
            tone={phase === 'synced' ? 'sage' : phase === 'crash' ? 'accent' : 'muted'}
            active={phase === 'synced' || phase === 'crash'}
            dashed={phase === 'ram' || phase === 'flushed'}
            label={phase === 'crash' ? 'redo replays' : '2. flush later'}
            labelX={399}
            labelY={90}
          />

          <IllustNode
            x={102}
            y={112}
            icon="ram"
            title="RAM · Page 7"
            sub={phase === 'crash' ? 'lost on crash' : 'has Asha booking'}
            badge={phase === 'crash' ? 'WIPED' : 'NEW'}
            tone={phase === 'crash' ? 'accent' : 'ochre'}
            active={phase !== 'crash'}
            iconSize={46}
          />

          <IllustNode
            x={300}
            y={112}
            icon="vault"
            title="WAL Log (Disk)"
            sub={phase === 'ram' ? 'flush pending' : 'update + commit durable'}
            badge={phase === 'ram' ? 'PENDING' : 'DURABLE'}
            tone={phase === 'ram' ? 'ochre' : 'sage'}
            iconSize={48}
          />

          <IllustNode
            x={498}
            y={112}
            icon="disk"
            title="Data Page 7 (Disk)"
            sub={phase === 'synced' ? 'matches WAL' : 'still old copy'}
            badge={phase === 'synced' ? 'NEW' : phase === 'crash' ? 'REDO' : 'OLD'}
            tone={phase === 'synced' ? 'sage' : phase === 'crash' ? 'accent' : 'muted'}
            iconSize={48}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'RAM Page 7', value: phase === 'crash' ? 'Lost' : 'New', tone: phase === 'crash' ? 'accent' : 'ochre' },
          { label: 'WAL on Disk', value: phase === 'ram' ? 'Pending' : 'Durable', tone: phase === 'ram' ? 'ochre' : 'sage' },
          { label: 'Disk Page 7', value: phase === 'synced' ? 'New' : 'Old', tone: phase === 'synced' ? 'sage' : 'accent' },
          {
            label: 'On Restart',
            value: phase === 'ram' ? 'Not committed' : phase === 'synced' ? 'Already current' : 'Redo from WAL',
            tone: phase === 'ram' ? 'ochre' : 'sage',
          },
        ]}
      />

      <p role="status" className="viz-note">
        {phase === 'ram'
          ? 'Only RAM has the update. No commit confirmation has been sent yet, so a crash now cleanly loses the unfinished write.'
          : phase === 'flushed'
            ? 'Both the update and commit records are flushed to the WAL. Asha gets her confirmation immediately even though Data Page 7 on disk is still old.'
            : phase === 'crash'
              ? 'Power cut wipes RAM, leaving Data Page 7 stale. Because the WAL is durable, recovery replays the committed update onto Page 7.'
              : 'A background writer later flushes Page 7 to disk. Now both the WAL and the data page carry the new state.'}
      </p>
    </figure>
  )
}

export function AriesReplay() {
  const [pass, setPass] = useState<'analysis' | 'redo' | 'undo'>('analysis')
  const logs = [
    { lsn: 10, text: 'BEGIN T1', sub: 'Asha', role: 'analysis' },
    { lsn: 20, text: 'T1 UPD P1', sub: 'Seat booked', role: 'redo' },
    { lsn: 30, text: 'T1 COMMIT', sub: 'Winner', role: 'analysis' },
    { lsn: 40, text: 'BEGIN T2', sub: 'Ravi', role: 'analysis' },
    { lsn: 50, text: 'T2 UPD P2', sub: 'Uncommitted', role: 'undo' },
    { lsn: 60, text: 'CRASH', sub: 'Power lost', role: 'crash' },
  ]
  const notes = {
    analysis: 'Scan forward to classify transactions: T1 (Asha) committed, so she is a winner. T2 (Ravi) was still active at LSN 60, so he is a loser.',
    redo: 'Repeat logged history forward for both T1 (LSN 20) and T2 (LSN 50) on any page whose disk pageLSN is older than the record LSN.',
    undo: 'Walk backward through loser transactions only. Undo T2 at LSN 50 and append a Compensation Log Record (CLR) so a second crash never undoes it twice.',
  }
  const legend = [
    { tone: 'sage' as const, label: 'Scanned or replayed in this pass' },
    { tone: 'accent' as const, label: 'Crash point / rollback target' },
    { tone: 'ochre' as const, label: 'CLR written during Undo' },
  ]

  return (
    <figure className="viz-card">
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

      <p className="viz-note">
        T1 (Asha) committed at LSN 30. T2 (Ravi) was still running at LSN 60 when the server crashed. Switch between the three passes to see which records each pass touches.
      </p>

      <IllustrationStage
        label={pass === 'analysis' ? 'Pass 1 · Forward scan' : pass === 'redo' ? 'Pass 2 · Forward repeat history' : 'Pass 3 · Backward rollback + CLR'}
        surface="blueprint"
        animated={false}
        legend={legend}
      >
        <div className="arr-bar" style={{ paddingBlock: 6 }}>
          {logs.map((l) => {
            const active =
              (pass === 'analysis' && l.role === 'analysis') ||
              (pass === 'redo' && (l.role === 'redo' || l.role === 'undo')) ||
              (pass === 'undo' && l.role === 'undo')
            const zone = l.role === 'crash' ? 'mid' : active ? 'found' : 'discard'
            return (
              <div key={l.lsn} className="arr-cell" data-zone={zone} style={{ minWidth: 92 }}>
                <small>LSN {l.lsn}</small>
                <strong style={{ fontSize: 11.5 }}>{l.text}</strong>
                <small>{l.sub}</small>
              </div>
            )
          })}
          {pass === 'undo' && (
            <div className="arr-cell" data-zone="active" style={{ minWidth: 96 }}>
              <small>LSN 70</small>
              <strong style={{ fontSize: 11.5 }}>CLR UNDO 50</strong>
              <small>Logged undo</small>
            </div>
          )}
        </div>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'T1 (Asha)', value: pass === 'analysis' ? 'Winner' : 'Kept', tone: 'sage' },
          { label: 'T2 (Ravi)', value: pass === 'undo' ? 'Rolled back' : 'Loser', tone: 'accent' },
          { label: 'Direction', value: pass === 'undo' ? 'Backward' : 'Forward', tone: 'slate' },
          { label: 'CLR Written?', value: pass === 'undo' ? 'Yes (LSN 70)' : 'No', tone: pass === 'undo' ? 'ochre' : 'muted' },
        ]}
      />

      <p role="status" className="viz-note">{notes[pass]}</p>
    </figure>
  )
}
