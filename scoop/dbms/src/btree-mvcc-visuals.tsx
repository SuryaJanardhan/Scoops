import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  toneColor,
  toneFill,
} from '@scoops/core/illustrations'

export function BPlusVisual({ inserted, sorted }: { inserted: number; sorted: number[] }) {
  const separator = sorted[2]
  const leftKeys = sorted.slice(0, 2)
  const rightKeys = sorted.slice(2)
  const lookupChoices = Array.from(new Set([10, 20, inserted, 30])).sort((a, b) => a - b)
  const [lookup, setLookup] = useState(25)
  const [rangeScan, setRangeScan] = useState(false)

  const activeLookup = lookupChoices.includes(lookup) ? lookup : separator
  const direction = activeLookup < separator ? 0 : 1
  const leaves = [leftKeys, rightKeys]
  const rangeHits = sorted.filter((k) => k >= 20 && k <= 30)
  const scanLeft = leftKeys.some((k) => k >= 20 && k <= 30)
  const scanRight = rightKeys.some((k) => k >= 20 && k <= 30)

  const legend = [
    { tone: 'ochre' as const, label: 'Root separator key' },
    { tone: 'sage' as const, label: 'Active leaf or range scan' },
    { tone: 'accent' as const, label: `Newly inserted key (${inserted})` },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>B+ Tree Split, Lookup &amp; Linked Range Scan</strong>
        <div className="viz-tabs" role="group" aria-label="B+ tree action">
          {lookupChoices.map((key) => (
            <button
              key={key}
              type="button"
              className="viz-tab"
              aria-pressed={!rangeScan && activeLookup === key}
              onClick={() => {
                setRangeScan(false)
                setLookup(key)
              }}
            >
              Find {key}
            </button>
          ))}
          <button
            type="button"
            className="viz-tab"
            aria-pressed={rangeScan}
            onClick={() => setRangeScan(true)}
          >
            Scan 20..30
          </button>
        </div>
      </div>

      <p className="viz-note">
        {rangeScan
          ? `A range query starts at the first leaf containing 20, then follows the sideways leaf pointer without climbing back to the root.`
          : `The root stores ${separator} (copied from the start of the right leaf). Keys below ${separator} go left; keys ${separator} and above go right.`}
      </p>

      <IllustrationStage
        label={rangeScan ? 'Range scan: follow leaf link' : `Lookup path for key ${activeLookup}`}
        surface="blueprint"
        animated={false}
        legend={legend}
      >
        <svg
          className="illust-svg"
          viewBox="0 0 600 220"
          role="img"
          aria-label={`B+ tree with root separator ${separator}, left leaf [${leftKeys.join(', ')}], right leaf [${rightKeys.join(', ')}]`}
        >
          {/* Branch arrows from root to leaves */}
          <FlowPath
            id="bpt-left"
            d="M 272 78 C 228 96, 178 110, 152 132"
            tone={(!rangeScan && direction === 0) || (rangeScan && scanLeft) ? 'sage' : 'muted'}
            active={(!rangeScan && direction === 0) || (rangeScan && scanLeft)}
            dashed={rangeScan ? !scanLeft : direction !== 0}
            label={`< ${separator}`}
            labelX={194}
            labelY={98}
          />
          <FlowPath
            id="bpt-right"
            d="M 328 78 C 372 96, 422 110, 448 132"
            tone={(!rangeScan && direction === 1) || (rangeScan && !scanLeft && scanRight) ? 'sage' : 'muted'}
            active={(!rangeScan && direction === 1) || (rangeScan && !scanLeft && scanRight)}
            dashed={rangeScan ? scanLeft || !scanRight : direction !== 1}
            label={`≥ ${separator}`}
            labelX={406}
            labelY={98}
          />

          {/* Sideways linked leaf pointer */}
          <FlowPath
            id="bpt-leaf-link"
            d="M 244 168 L 356 168"
            tone={rangeScan && scanLeft && scanRight ? 'sage' : 'slate'}
            active={rangeScan && scanLeft && scanRight}
            dashed={!(rangeScan && scanLeft && scanRight)}
            label="next leaf"
            labelX={300}
            labelY={154}
          />

          {/* Root node */}
          <g transform="translate(230, 26)">
            <rect
              width="140"
              height="52"
              rx="10"
              fill={toneFill('ochre')}
              stroke={toneColor('ochre')}
              strokeWidth="1.8"
            />
            <text
              x="70"
              y="20"
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="10"
              fontWeight="650"
              fontFamily="JetBrains Mono, monospace"
            >
              ROOT SEPARATOR
            </text>
            <text
              x="70"
              y="41"
              textAnchor="middle"
              fill="var(--strong)"
              fontSize="18"
              fontWeight="750"
              fontFamily="JetBrains Mono, monospace"
            >
              {separator}
            </text>
          </g>

          {/* Left and Right Leaf Nodes */}
          {leaves.map((keys, leafIdx) => {
            const boxX = leafIdx === 0 ? 58 : 356
            const selected = rangeScan ? (leafIdx === 0 ? scanLeft : scanRight) : direction === leafIdx
            return (
              <g key={leafIdx} transform={`translate(${boxX}, 134)`}>
                <rect
                  width="186"
                  height="68"
                  rx="10"
                  fill={selected ? toneFill('sage') : 'var(--surface)'}
                  stroke={selected ? toneColor('sage') : 'var(--line)'}
                  strokeWidth={selected ? 2 : 1.3}
                />
                <text
                  x="93"
                  y="19"
                  textAnchor="middle"
                  fill={selected ? 'var(--sage)' : 'var(--muted)'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {leafIdx === 0 ? 'LEFT LEAF' : 'RIGHT LEAF'}
                </text>
                {keys.map((key, keyIdx) => {
                  const kx = 18 + keyIdx * 80
                  const isNew = key === inserted
                  const isFound = rangeScan
                    ? key >= 20 && key <= 30
                    : direction === leafIdx && key === activeLookup
                  return (
                    <g key={key} transform={`translate(${kx}, 29)`}>
                      <rect
                        width="70"
                        height="29"
                        rx="6"
                        fill={isNew ? toneFill('accent') : 'var(--bg)'}
                        stroke={isFound ? toneColor('sage') : isNew ? toneColor('accent') : 'var(--line)'}
                        strokeWidth={isFound || isNew ? 1.8 : 1.1}
                      />
                      <text
                        x="35"
                        y="19"
                        textAnchor="middle"
                        fill={isNew ? 'var(--accent-strong)' : 'var(--strong)'}
                        fontSize="13.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {key}
                      </text>
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Inserted Key', value: String(inserted), tone: 'accent' },
          { label: 'Root Separator', value: String(separator), tone: 'ochre' },
          rangeScan
            ? { label: 'Keys Returned', value: rangeHits.join(', '), tone: 'sage' }
            : {
                label: 'Result',
                value: leaves[direction].includes(activeLookup) ? 'Found' : 'Not found',
                tone: leaves[direction].includes(activeLookup) ? 'sage' : 'muted',
              },
        ]}
      />

      <p role="status" className="viz-note">
        {rangeScan
          ? `Scan visits [${rangeHits.join(', ')}] in order. ${scanLeft && scanRight ? 'It jumps across the sideways leaf pointer directly to the right leaf.' : 'All matching keys sit in one leaf.'}`
          : `${activeLookup} ${direction ? '≥' : '<'} ${separator}, so the search takes the ${direction ? 'right' : 'left'} branch. ${leaves[direction].includes(activeLookup) ? `Key ${activeLookup} is found in the ${direction ? 'right' : 'left'} leaf.` : `Key ${activeLookup} is absent.`}`}
      </p>
    </figure>
  )
}

export function MvccVisual() {
  const [iso, setIso] = useState<'rc' | 'rr' | 'ser'>('rr')
  const info = {
    rc: {
      label: 'Read Committed',
      raviRead: '9 seats (changes mid-tx)',
      priyaRead: '9 seats',
      anomaly: 'Non-repeatable read',
      raviTarget: 'v2' as const,
      note: 'Each SELECT takes a fresh snapshot. After Asha (T1) commits seats = 9, Ravi (T2) reads 9 on his second SELECT instead of the 10 he saw moments ago.',
    },
    rr: {
      label: 'Repeatable Read',
      raviRead: '10 seats (pinned)',
      priyaRead: '9 seats',
      anomaly: 'Stable snapshot',
      raviTarget: 'v1' as const,
      note: 'Ravi (T2) keeps the snapshot taken at his first query, so he still sees v1 (10 seats). Priya (T3), who started after Asha committed, sees v2 (9 seats).',
    },
    ser: {
      label: 'Serializable',
      raviRead: '10 seats (serial order)',
      priyaRead: '9 seats (after T1)',
      anomaly: 'None (write skew blocked)',
      raviTarget: 'v1' as const,
      note: 'In PostgreSQL, Serializable tracks read and write dependencies across transactions. For read-only observers here Ravi still sees 10, while conflicting updates would abort and retry.',
    },
  }[iso]

  const legend = [
    { tone: 'ochre' as const, label: 'Version v1 (seats = 10, xmin = T0)' },
    { tone: 'sage' as const, label: 'Version v2 (seats = 9, committed by Asha T1)' },
    { tone: 'accent' as const, label: 'Reader snapshot pointer' },
  ]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>MVCC Bus Seat Versions &amp; Reader Snapshots</strong>
        <div className="viz-tabs" role="group" aria-label="Isolation level">
          {(['rc', 'rr', 'ser'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className="viz-tab"
              aria-pressed={iso === k}
              onClick={() => setIso(k)}
            >
              {k === 'rc' ? 'Read Committed' : k === 'rr' ? 'Repeatable Read' : 'Serializable'}
            </button>
          ))}
        </div>
      </div>

      <p className="viz-note">
        The Pune to Mumbai bus starts with 10 seats (v1). Ravi (T2) checks the count and sees 10. Asha (T1) then books 1 seat and commits version v2 (9 seats). Priya (T3) opens the page after Asha commits.
      </p>

      <IllustrationStage
        label={`PostgreSQL ${info.label}: who sees which version?`}
        surface="dots"
        legend={legend}
      >
        <svg
          className="illust-svg"
          viewBox="0 0 600 265"
          role="img"
          aria-label={`Under ${info.label}, Ravi T2 sees ${info.raviTarget === 'v1' ? '10 seats (v1)' : '9 seats (v2)'} and Priya T3 sees 9 seats (v2)`}
        >
          {/* Row version chain at the top */}
          <g transform="translate(88, 22)">
            <rect
              width="176"
              height="68"
              rx="10"
              fill={info.raviTarget === 'v1' ? toneFill('ochre') : 'var(--surface)'}
              stroke={info.raviTarget === 'v1' ? toneColor('ochre') : 'var(--line)'}
              strokeWidth={info.raviTarget === 'v1' ? 2 : 1.3}
            />
            <text x="88" y="21" textAnchor="middle" fill="var(--ochre)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              VERSION v1 · OLD COMMIT
            </text>
            <text x="88" y="42" textAnchor="middle" fill="var(--strong)" fontSize="16" fontWeight="750" fontFamily="JetBrains Mono, monospace">
              seats = 10
            </text>
            <text x="88" y="57" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              xmin = T0 · xmax = T1
            </text>
          </g>

          <FlowPath
            id="mvcc-chain-link"
            d="M 264 56 L 336 56"
            tone="muted"
            active={false}
            dashed
            label="newer"
            labelX={300}
            labelY={44}
          />

          <g transform="translate(336, 22)">
            <rect
              width="176"
              height="68"
              rx="10"
              fill={toneFill('sage')}
              stroke={toneColor('sage')}
              strokeWidth="2"
            />
            <text x="88" y="21" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              VERSION v2 · ASHA (T1)
            </text>
            <text x="88" y="42" textAnchor="middle" fill="var(--strong)" fontSize="16" fontWeight="750" fontFamily="JetBrains Mono, monospace">
              seats = 9
            </text>
            <text x="88" y="57" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              xmin = T1 · committed
            </text>
          </g>

          {/* Reader arrows */}
          <FlowPath
            id="mvcc-ravi-path"
            d={
              info.raviTarget === 'v1'
                ? 'M 176 160 L 176 94'
                : 'M 192 162 C 250 132, 336 122, 386 94'
            }
            tone="accent"
            active
            duration="2.1s"
            label={info.raviTarget === 'v1' ? 'reads 10' : 'reads 9'}
            labelX={info.raviTarget === 'v1' ? 140 : 284}
            labelY={info.raviTarget === 'v1' ? 126 : 122}
          />

          <FlowPath
            id="mvcc-priya-path"
            d="M 432 160 L 432 94"
            tone="sage"
            active
            duration="1.9s"
            label="reads 9"
            labelX={468}
            labelY={126}
          />

          {/* Readers at bottom */}
          <IllustNode
            x={176}
            y={192}
            icon="user"
            title="Ravi (T2)"
            sub="started before commit"
            badge="2nd SELECT"
            tone="accent"
            iconSize={44}
          />

          <IllustNode
            x={432}
            y={192}
            icon="user"
            title="Priya (T3)"
            sub="started after commit"
            badge="1st SELECT"
            tone="sage"
            iconSize={44}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Level', value: info.label, tone: 'ochre' },
          { label: 'Ravi (T2) 2nd Read', value: info.raviRead, tone: info.raviTarget === 'v1' ? 'sage' : 'accent' },
          { label: 'Priya (T3) Read', value: info.priyaRead, tone: 'sage' },
          { label: 'Behavior', value: info.anomaly, tone: iso === 'rc' ? 'accent' : 'sage' },
        ]}
      />

      <p role="status" className="viz-note">{info.note}</p>
    </figure>
  )
}
