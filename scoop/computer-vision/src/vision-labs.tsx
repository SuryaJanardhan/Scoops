import { useState } from 'react'
import { IllustrationStage, StageLegend } from '@scoops/core/illustrations'

const pixels: readonly { rgb: readonly [number, number, number]; spot: string }[] = [
  { rgb: [0, 0, 0], spot: 'Shadow corner' },
  { rgb: [50, 80, 110], spot: 'Shade on net' },
  { rgb: [80, 105, 135], spot: 'Morning sky' },
  { rgb: [70, 85, 90], spot: 'Net post' },
  { rgb: [140, 155, 160], spot: 'Sunlit net' },
  { rgb: [255, 0, 0], spot: 'Cricket ball' },
  { rgb: [180, 140, 90], spot: 'Wooden stump' },
  { rgb: [255, 255, 255], spot: 'Crease line' },
  { rgb: [230, 205, 150], spot: 'Pitch dirt' },
]

export function PixelPicker() {
  const [selected, setSelected] = useState(5)
  const [bgr, setBgr] = useState(false)
  const item = pixels[selected]
  const row = Math.floor(selected / 3)
  const col = selected % 3
  return (
    <figure className="viz-card">
      <figcaption>Inspect One Pixel in the Cricket Practice Patch</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> the red cricket ball is selected at column 2, row 1. Before clicking another square, predict whether moving right changes the first or second index inside <code>image[row, col]</code>.
      </p>
      <div className="matrix-pair">
        <div className="pixel-pick" role="group" aria-label="3 by 3 cricket practice pixel grid">
          {pixels.map(({ rgb, spot }, i) => (
            <button
              type="button"
              key={i}
              onClick={() => setSelected(i)}
              aria-pressed={selected === i}
              aria-label={`${spot} at x ${i % 3}, y ${Math.floor(i / 3)}`}
              style={{ background: `rgb(${rgb.join(' ')})`, color: rgb[1] > 130 ? '#111' : '#fff' }}
            >
              {i % 3}, {Math.floor(i / 3)}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gap: '8px', minWidth: 0 }}>
          <div>
            <code style={{ color: 'var(--accent-strong)', fontWeight: 600 }}>image[{row}, {col}]</code>
            <p className="viz-note" style={{ marginTop: '2px' }}>{item.spot} · (x={col}, y={row})</p>
          </div>
          <div className="viz-tabs" role="group" aria-label="Channel storage order">
            {['RGB', 'BGR'].map((order, i) => (
              <button
                type="button"
                key={order}
                className="viz-tab"
                aria-pressed={bgr === Boolean(i)}
                onClick={() => setBgr(Boolean(i))}
              >
                {order}
              </button>
            ))}
          </div>
          <output style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {bgr ? 'BGR' : 'RGB'}: ({(bgr ? [...item.rgb].reverse() : item.rgb).join(', ')})
          </output>
        </div>
      </div>
      <p className="viz-note" role="status">
        {bgr
          ? 'BGR swaps the first and last numbers. The cricket ball stays red on screen, yet a viewer expecting RGB would draw (0, 0, 255) as blue.'
          : 'RGB stores red first, green second, and blue third. Switching to BGR swaps only the stored order of the outer two numbers.'}
      </p>
    </figure>
  )
}

export function LetterboxCheck() {
  const [mode, setMode] = useState<'letterbox' | 'stretch'>('letterbox')
  const [target, setTarget] = useState<'ball' | 'second'>('ball')
  const point = target === 'ball'
    ? { name: 'Ball A', orig: [200, 100], scaled: [100, 50], padded: [100, 90] }
    : { name: 'Ball B', orig: [320, 320], scaled: [160, 160], padded: [160, 200] }

  const isLetterbox = mode === 'letterbox'
  // Inside a 320x320 SVG coordinate space (1 SVG unit = 1 pixel in the 320x320 model input!)
  const ballCx = isLetterbox ? point.padded[0] : Math.round((point.orig[0] / 640) * 320)
  const ballCy = isLetterbox ? point.padded[1] : Math.round((point.orig[1] / 480) * 320)

  return (
    <section className="lesson-section" aria-labelledby="letterbox-check-title">
      <h2 id="letterbox-check-title">Check Shape &amp; Map Back to 640×480</h2>
      <figure className="viz-card">
        <figcaption>Compare Letterboxing Against Stretching (320×320 Model Input)</figcaption>
        <p className="viz-note">
          <strong>Predict first:</strong> if you stretch a 640×480 cricket photo into 320×320 instead of padding 40 rows top and bottom, does the round ball stay circular? Switch modes and follow the coordinate back to 640×480.
        </p>
        <div className="viz-tabs" role="group" aria-label="Resize strategy">
          <button type="button" className="viz-tab" aria-pressed={isLetterbox} onClick={() => setMode('letterbox')}>
            Letterbox (keep ratio)
          </button>
          <button type="button" className="viz-tab" aria-pressed={!isLetterbox} onClick={() => setMode('stretch')}>
            Stretch (ignore ratio)
          </button>
        </div>
        <div className="viz-tabs" role="group" aria-label="Tracked cricket ball">
          <button type="button" className="viz-tab" aria-pressed={target === 'ball'} onClick={() => setTarget('ball')}>
            Ball A · (200, 100)
          </button>
          <button type="button" className="viz-tab" aria-pressed={target === 'second'} onClick={() => setTarget('second')}>
            Ball B · (320, 320)
          </button>
        </div>
        <IllustrationStage
          label={isLetterbox ? '320×320 letterboxed frame (40px top & bottom bars)' : '320×320 stretched frame (no padding)'}
          surface="blueprint"
          animated={false}
          legend={[
            { tone: 'sage', label: 'Scaled photo area' },
            { tone: 'muted', label: '40px padding bars' },
            { tone: 'accent', label: `${point.name} center` },
          ]}
        >
          <svg
            viewBox="0 0 368 358"
            className="illust-svg"
            style={{ maxWidth: '340px', marginInline: 'auto' }}
            role="img"
            aria-label={isLetterbox
              ? `Measured 320 by 320 letterboxed frame showing 40 pixel padding top and bottom and ${point.name} at (${point.padded[0]}, ${point.padded[1]})`
              : `320 by 320 stretched frame where the cricket ball appears oval`}
          >
            <g transform="translate(32, 16)">
              {/* Outer 320x320 square */}
              <rect x={0} y={0} width={320} height={320} fill="var(--sunken)" stroke="var(--strong)" strokeWidth={1.5} />
              {isLetterbox ? (
                <>
                  {/* Top 40px pad */}
                  <rect x={0} y={0} width={320} height={40} fill="var(--section-well)" />
                  <text x={160} y={24} textAnchor="middle" fill="var(--muted)" fontSize={12} fontFamily="JetBrains Mono, monospace">
                    top pad: 40 rows
                  </text>
                  {/* Middle 320x240 image */}
                  <rect x={0} y={40} width={320} height={240} fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth={1.4} />
                  {/* Crease reference line */}
                  <line x1={0} y1={220} x2={320} y2={220} stroke="var(--line)" strokeWidth={2} strokeDasharray="6 4" />
                  {/* Bottom 40px pad */}
                  <rect x={0} y={280} width={320} height={40} fill="var(--section-well)" />
                  <text x={160} y={304} textAnchor="middle" fill="var(--muted)" fontSize={12} fontFamily="JetBrains Mono, monospace">
                    bottom pad: 40 rows
                  </text>
                </>
              ) : (
                <>
                  <rect x={0} y={0} width={320} height={320} fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth={1.4} />
                  <line x1={0} y1={240} x2={320} y2={240} stroke="var(--line)" strokeWidth={2} strokeDasharray="6 4" />
                </>
              )}

              {/* Guide lines to tracked point */}
              <line x1={ballCx} y1={0} x2={ballCx} y2={ballCy} stroke="var(--accent-strong)" strokeWidth={1.2} strokeDasharray="3 3" />
              <line x1={0} y1={ballCy} x2={ballCx} y2={ballCy} stroke="var(--accent-strong)" strokeWidth={1.2} strokeDasharray="3 3" />

              {/* Round cricket ball (letterbox) vs oval distorted ball (stretch) */}
              <ellipse
                cx={ballCx}
                cy={ballCy}
                rx={18}
                ry={isLetterbox ? 18 : 24}
                fill="var(--accent)"
                stroke="var(--strong)"
                strokeWidth={1.5}
              />
              <circle cx={ballCx} cy={ballCy} r={3} fill="var(--on-accent)" />

              {/* Coordinate label pill */}
              <g transform={`translate(${Math.min(252, Math.max(68, ballCx))}, ${ballCy + 36})`}>
                <rect x={-52} y={-11} width={104} height={20} rx={10} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.1} />
                <text y={3} textAnchor="middle" fill="var(--strong)" fontSize={11.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
                  ({ballCx}, {ballCy})
                </text>
              </g>

              {/* Axis ticks */}
              <text x={0} y={336} fill="var(--muted)" fontSize={11} fontFamily="JetBrains Mono, monospace">0</text>
              <text x={160} y={336} textAnchor="middle" fill="var(--muted)" fontSize={11} fontFamily="JetBrains Mono, monospace">x (320 px)</text>
              <text x={320} y={336} textAnchor="end" fill="var(--muted)" fontSize={11} fontFamily="JetBrains Mono, monospace">320</text>
              <text x={-6} y={44} textAnchor="end" fill="var(--muted)" fontSize={10.5} fontFamily="JetBrains Mono, monospace">40</text>
              <text x={-6} y={284} textAnchor="end" fill="var(--muted)" fontSize={10.5} fontFamily="JetBrains Mono, monospace">280</text>
            </g>
          </svg>
        </IllustrationStage>
        <p className="viz-note" role="status">
          {isLetterbox ? (
            <>
              <strong>Reverse map:</strong> take ({point.padded[0]}, {point.padded[1]}), subtract 40 from y to get ({point.scaled[0]}, {point.scaled[1]}), then divide by 0.5 to recover <strong>({point.orig[0]}, {point.orig[1]})</strong> in the original 640×480 photo. The ball stays circular.
            </>
          ) : (
            <>
              <strong>Aspect distortion:</strong> x scaled by 0.5 (320÷640) while y scaled by 0.67 (320÷480), so the round cricket ball stretches vertically into an oval at ({ballCx}, {ballCy}).
            </>
          )}
        </p>
      </figure>
    </section>
  )
}

export function IsolatedSpeckCard() {
  const [filter, setFilter] = useState<'identity' | 'blur' | 'sharpen'>('blur')
  const cells = [0, 0, 0, 0, 180, 0, 0, 0, 0]
  const details = {
    identity: { label: 'Identity: 180', note: 'Center weight is 1 and all eight neighbors are 0, so the speck stays at 180.' },
    blur: { label: 'Box blur: 180 ÷ 9 = 20', note: 'Averaging the bright speck with eight zeros drops the center from 180 down to 20.' },
    sharpen: { label: 'Unsharp (0.5): 260 (clips to 255)', note: 'Adding 0.5 × (180 − 20) boosts the center to 260 before display clipping.' },
  }
  return (
    <figure className="viz-card">
      <figcaption>Isolated Bright Speck (180) on a Dark 3×3 Patch</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> one sunlit dust speck of brightness 180 sits in the center with eight 0 neighbors. Pick an operation to check the center pixel arithmetic before exploring the sliding edge lab below.
      </p>
      <div className="viz-tabs" role="group" aria-label="Filter arithmetic on isolated speck">
        <button type="button" className="viz-tab" aria-pressed={filter === 'identity'} onClick={() => setFilter('identity')}>Identity</button>
        <button type="button" className="viz-tab" aria-pressed={filter === 'blur'} onClick={() => setFilter('blur')}>Box blur</button>
        <button type="button" className="viz-tab" aria-pressed={filter === 'sharpen'} onClick={() => setFilter('sharpen')}>Unsharp mask</button>
      </div>
      <div className="matrix-pair">
        <div>
          <strong>Input patch</strong>
          <div className="pixel-grid kernel-grid">
            {cells.map((v, i) => (
              <span
                key={i}
                data-picked={i === 4}
                style={{ background: `rgb(${v} ${v} ${v})`, color: v > 135 ? '#111' : '#fff' }}
              >
                {v}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gap: '6px', textAlign: 'center', minWidth: 0 }}>
          <strong>Center output</strong>
          <output style={{ fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-strong)' }}>
            {details[filter].label}
          </output>
          <span className="viz-note" style={{ maxWidth: '28ch' }}>{details[filter].note}</span>
        </div>
      </div>
    </figure>
  )
}

export function EdgeLab() {
  const [bridge, setBridge] = useState(false)
  const [high, setHigh] = useState(70)
  const values = [90, 45, bridge ? 45 : 0, 45]
  const mask = values.map((value, i) => {
    if (value < 30) return false
    return values.some((v, j) => v >= high && values.slice(Math.min(i, j), Math.max(i, j) + 1).every((n) => n >= 30))
  })
  return (
    <figure className="viz-card">
      <figcaption>Which Weak Stump-Edge Responses Survive Hysteresis?</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> four neighboring thinned edge values run from the bright wall across the dark stump (low cutoff is 30). Predict what happens to the last 45 before connecting the gap or lowering the strong threshold.
      </p>
      <label className="lab-range">
        Strong edge threshold · {high}
        <input type="range" min="31" max="100" value={high} onChange={(event) => setHigh(Number(event.target.value))} />
      </label>
      <div className="viz-tabs">
        <button className="viz-tab" type="button" aria-pressed={bridge} onClick={() => setBridge(!bridge)}>
          {bridge ? 'Remove bridge' : 'Connect the gap (0 → 45)'}
        </button>
        <button type="button" className="viz-tab" onClick={() => { setBridge(false); setHigh(70) }}>
          Reset to 70 with gap
        </button>
      </div>
      <div className="request-strip">
        {values.map((v, i) => (
          <span key={i} data-pass={mask[i]}>
            <strong>{v}</strong>
            <br />
            {mask[i] ? 'Keep' : 'Drop'}
          </span>
        ))}
      </div>
      <p role="status" className="viz-note">
        {high > 90
          ? 'No response reaches the strong threshold, so every pixel drops.'
          : high <= 45
            ? 'Every 45 now meets the strong cutoff on its own, so even the disconnected pixel survives.'
            : bridge
              ? 'The middle 45 bridges the gap, letting the chain carry the last 45 back to 90.'
              : 'The 0 falls below 30 and breaks the chain, so the last 45 is dropped while the first 45 stays.'}
      </p>
    </figure>
  )
}

const samples = [30, 50, 60, 90, 25, 40, 130, 175, 200, 32, 25, 122, 245, 160, 48, 34, 40, 42, 90, 37]
const COLS = 5

function erode1x3(mask: boolean[]): boolean[] {
  return mask.map((_, i) => {
    const x = i % COLS
    const y = Math.floor(i / COLS)
    if (x === 0 || x === COLS - 1) return false
    return mask[y * COLS + x - 1] && mask[y * COLS + x] && mask[y * COLS + x + 1]
  })
}

function dilate1x3(mask: boolean[]): boolean[] {
  return mask.map((_, i) => {
    const x = i % COLS
    const y = Math.floor(i / COLS)
    return (
      (x > 0 && mask[y * COLS + x - 1]) ||
      mask[y * COLS + x] ||
      (x < COLS - 1 && mask[y * COLS + x + 1])
    )
  })
}

type MorphMode = 'raw' | 'erode' | 'dilate' | 'open' | 'close'

export function ThresholdMask() {
  const [threshold, setThreshold] = useState(128)
  const [morph, setMorph] = useState<MorphMode>('raw')
  const raw = samples.map((value) => value >= threshold)
  const output =
    morph === 'erode'
      ? erode1x3(raw)
      : morph === 'dilate'
        ? dilate1x3(raw)
        : morph === 'open'
          ? dilate1x3(erode1x3(raw))
          : morph === 'close'
            ? erode1x3(dilate1x3(raw))
            : raw

  const rawCount = raw.filter(Boolean).length
  const outCount = output.filter(Boolean).length

  const modes: { id: MorphMode; label: string }[] = [
    { id: 'raw', label: 'Raw mask' },
    { id: 'erode', label: 'Erode (1×3)' },
    { id: 'dilate', label: 'Dilate (1×3)' },
    { id: 'open', label: 'Open' },
    { id: 'close', label: 'Close' },
  ]

  return (
    <figure className="viz-card">
      <figcaption>From Grayscale Patch to Threshold Mask &amp; Morphology</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> threshold 128 keeps 5 of 20 pixels. Try lowering threshold to 90 to spot two stray specks in the right column, then compare <strong>Open</strong> (erode then dilate) using a 1×3 horizontal bar.
      </p>
      <div className="viz-tabs" role="group" aria-label="Morphology step">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            className="viz-tab"
            aria-pressed={morph === m.id}
            onClick={() => setMorph(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="matrix-pair">
        <div>
          <strong>Input grayscale</strong>
          <div className="pixel-grid">
            {samples.map((value, i) => (
              <span
                key={i}
                style={{ background: `rgb(${value} ${value} ${value})`, color: value > 135 ? '#111' : '#fff' }}
              >
                {value}
              </span>
            ))}
          </div>
        </div>
        <div>
          <strong>{morph === 'raw' ? 'Binary mask' : `After ${morph}`}</strong>
          <div className="pixel-grid">
            {output.map((on, i) => {
              const changed = on !== raw[i]
              return (
                <span
                  key={i}
                  data-picked={changed}
                  style={{
                    background: on ? 'var(--sage)' : 'var(--sunken)',
                    color: on ? 'var(--on-accent)' : 'var(--muted)',
                  }}
                >
                  {Number(on)}
                </span>
              )
            })}
          </div>
        </div>
      </div>
      <label className="lab-range">
        Minimum intensity · {threshold}
        <input type="range" min="0" max="255" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
      </label>
      <output aria-live="polite">
        Raw: {rawCount}/20 foreground · Shown: {outCount}/20 foreground.
      </output>
    </figure>
  )
}

export function ConnectivityLab() {
  const [conn, setConn] = useState<4 | 8>(4)
  const [thirdCap, setThirdCap] = useState(false)

  // 5x5 binary mask: two pixels touch only at a diagonal corner: (1,1) and (2,2). Optional 3rd cap at (4,0)-(4,1)
  const activeCells: readonly [number, number][] = thirdCap
    ? [[1, 1], [2, 2], [4, 1], [4, 2]]
    : [[1, 1], [2, 2]]

  const grid = Array.from({ length: 25 }, (_, i) => {
    const x = i % 5
    const y = Math.floor(i / 5)
    return activeCells.some(([cx, cy]) => cx === x && cy === y)
  })

  // Connected-component labeling
  const labels = Array<number>(25).fill(0)
  let nextId = 1
  const dirs = conn === 4
    ? [[1, 0], [-1, 0], [0, 1], [0, -1]]
    : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

  for (let i = 0; i < 25; i++) {
    if (!grid[i] || labels[i] !== 0) continue
    const queue = [i]
    labels[i] = nextId
    while (queue.length) {
      const curr = queue.shift()!
      const cx = curr % 5
      const cy = Math.floor(curr / 5)
      for (const [dx, dy] of dirs) {
        const nx = cx + dx
        const ny = cy + dy
        if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) continue
        const ni = ny * 5 + nx
        if (grid[ni] && labels[ni] === 0) {
          labels[ni] = nextId
          queue.push(ni)
        }
      }
    }
    nextId++
  }
  const componentCount = nextId - 1
  const toneFor = (id: number) => (id === 1 ? 'var(--sage)' : id === 2 ? 'var(--accent)' : 'var(--ochre)')

  return (
    <figure className="viz-card">
      <figcaption>Four-Connected vs Eight-Connected Labeling</figcaption>
      <p className="viz-note">
        <strong>Predict first:</strong> pixels (1, 1) and (2, 2) touch only at their corners. Before toggling to 8-connected, decide how many separate components you expect.
      </p>
      <div className="viz-tabs" role="group" aria-label="Connectivity rule">
        <button type="button" className="viz-tab" aria-pressed={conn === 4} onClick={() => setConn(4)}>
          4-connected (sides only)
        </button>
        <button type="button" className="viz-tab" aria-pressed={conn === 8} onClick={() => setConn(8)}>
          8-connected (with diagonals)
        </button>
        <button type="button" className="viz-tab" aria-pressed={thirdCap} onClick={() => setThirdCap((v) => !v)}>
          {thirdCap ? 'Remove right cap' : 'Add vertical cap at x=4'}
        </button>
      </div>
      <IllustrationStage
        label={`${conn}-connected scan · ${componentCount} component${componentCount === 1 ? '' : 's'}`}
        surface="dots"
        animated={false}
        legend={[
          { tone: 'sage', label: 'Component #1' },
          ...(componentCount >= 2 ? [{ tone: 'accent' as const, label: 'Component #2' }] : []),
          ...(componentCount >= 3 ? [{ tone: 'ochre' as const, label: 'Component #3' }] : []),
        ]}
      >
        <svg
          viewBox="0 0 280 220"
          className="illust-svg"
          style={{ maxWidth: '300px', marginInline: 'auto' }}
          role="img"
          aria-label={`5 by 5 grid showing ${componentCount} connected component${componentCount === 1 ? '' : 's'} under ${conn}-connectivity`}
        >
          <g transform="translate(46, 18)">
            {Array.from({ length: 25 }, (_, i) => {
              const x = i % 5
              const y = Math.floor(i / 5)
              const id = labels[i]
              return (
                <g key={i} transform={`translate(${x * 38}, ${y * 38})`}>
                  <rect
                    width={34}
                    height={34}
                    rx={6}
                    fill={id ? toneFor(id) : 'var(--bg)'}
                    stroke={id ? 'var(--strong)' : 'var(--line)'}
                    strokeWidth={id ? 1.5 : 1}
                  />
                  {id > 0 && (
                    <text
                      x={17}
                      y={21}
                      textAnchor="middle"
                      fill="var(--on-accent)"
                      fontSize={12}
                      fontWeight={750}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      #{id}
                    </text>
                  )}
                </g>
              )
            })}
            {/* Diagonal link dashed line when 8-connected */}
            {conn === 8 && (
              <line
                x1={1 * 38 + 26}
                y1={1 * 38 + 26}
                x2={2 * 38 + 8}
                y2={2 * 38 + 8}
                stroke="var(--strong)"
                strokeWidth={2}
                strokeDasharray="3 3"
              />
            )}
            {/* Axis labels */}
            {[0, 1, 2, 3, 4].map((k) => (
              <g key={k}>
                <text x={k * 38 + 17} y={-6} textAnchor="middle" fill="var(--muted)" fontSize={10} fontFamily="JetBrains Mono, monospace">
                  {k}
                </text>
                <text x={-10} y={k * 38 + 21} textAnchor="end" fill="var(--muted)" fontSize={10} fontFamily="JetBrains Mono, monospace">
                  {k}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </IllustrationStage>
      <p className="viz-note" role="status">
        {conn === 4
          ? `Four-connectivity checks only up, down, left and right, so (1, 1) and (2, 2) stay split. Total found: ${componentCount} components.`
          : `Eight-connectivity includes diagonal neighbors, so (1, 1) and (2, 2) merge into component #1. Total found: ${componentCount} component${componentCount === 1 ? '' : 's'}.`}
      </p>
    </figure>
  )
}

type TaskMode = 'classification' | 'detection' | 'semantic' | 'instance'

export function RecognitionTasksLab() {
  const [task, setTask] = useState<TaskMode>('detection')
  const meta: Record<TaskMode, { title: string; output: string; summary: string }> = {
    classification: {
      title: 'Classification',
      output: 'cricket_ball: present (0.96)',
      summary: 'One tag covers the whole photo. It answers whether a ball is present, yet hides both the count and every location.',
    },
    detection: {
      title: 'Detection',
      output: '2 boxes: (0.94), (0.89)',
      summary: 'Each ball gets its own bounding box and confidence score. You can count both balls, though the box includes grass corners.',
    },
    semantic: {
      title: 'Semantic segmentation',
      output: 'class 1 = ball (1 merged region)',
      summary: 'Every ball pixel receives the same color class. Because the two balls touch, they merge into a single blob.',
    },
    instance: {
      title: 'Instance segmentation',
      output: 'ball #1 (left), ball #2 (right)',
      summary: 'Each individual ball keeps its own pixel mask ID, so you can measure each visible area even when they touch.',
    },
  }
  const current = meta[task]

  return (
    <figure className="viz-card">
      <figcaption>Four Vision Outputs on the Same Two Cricket Balls</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> two red cricket balls touch beside the white crease line. Predict which mode loses the boundary between the two balls before clicking <strong>Semantic</strong> and <strong>Instance</strong>.
      </p>
      <div className="viz-tabs" role="group" aria-label="Recognition task">
        {(['classification', 'detection', 'semantic', 'instance'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            className="viz-tab"
            aria-pressed={task === mode}
            onClick={() => setTask(mode)}
          >
            {meta[mode].title}
          </button>
        ))}
      </div>
      <IllustrationStage
        label={`${current.title} · ${current.output}`}
        surface="dots"
        animated={false}
        legend={
          task === 'instance'
            ? [
                { tone: 'accent', label: 'Ball #1 mask' },
                { tone: 'sage', label: 'Ball #2 mask' },
              ]
            : task === 'semantic'
              ? [{ tone: 'accent', label: 'Merged ball class mask' }]
              : task === 'detection'
                ? [{ tone: 'sage', label: 'Predicted bounding boxes' }]
                : [{ tone: 'ochre', label: 'Whole-image tag' }]
        }
      >
        <svg
          viewBox="0 0 380 180"
          className="illust-svg"
          style={{ maxWidth: '420px', marginInline: 'auto' }}
          role="img"
          aria-label={`Cricket practice photo overlay showing ${current.title}`}
        >
          {/* Background grass & white crease line */}
          <rect x={10} y={10} width={360} height={160} rx={10} fill="var(--surface)" stroke="var(--line)" strokeWidth={1.4} />
          <line x1={10} y1={132} x2={370} y2={132} stroke="var(--line)" strokeWidth={4} />
          <text x={24} y={154} fill="var(--muted)" fontSize={11} fontFamily="JetBrains Mono, monospace">white crease line</text>

          {/* Base cricket balls */}
          <circle
            cx={152}
            cy={90}
            r={38}
            fill={task === 'semantic' || task === 'instance' ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 72%, var(--surface))'}
            stroke={task === 'semantic' ? 'var(--accent)' : 'var(--strong)'}
            strokeWidth={task === 'semantic' ? 0 : 1.5}
          />
          <circle
            cx={224}
            cy={90}
            r={38}
            fill={
              task === 'semantic'
                ? 'var(--accent)'
                : task === 'instance'
                  ? 'var(--sage)'
                  : 'color-mix(in srgb, var(--accent) 72%, var(--surface))'
            }
            stroke={task === 'semantic' ? 'var(--accent)' : 'var(--strong)'}
            strokeWidth={task === 'semantic' ? 0 : 1.5}
          />
          {task !== 'semantic' && task !== 'instance' && (
            <>
              <path d="M132 62 q20 28 40 56" fill="none" stroke="var(--on-accent)" strokeWidth={1.4} strokeDasharray="3 3" opacity={0.75} />
              <path d="M204 62 q20 28 40 56" fill="none" stroke="var(--on-accent)" strokeWidth={1.4} strokeDasharray="3 3" opacity={0.75} />
            </>
          )}

          {/* Task overlays */}
          {task === 'classification' && (
            <g transform="translate(190, 28)">
              <rect x={-98} y={-11} width={196} height={22} rx={11} fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth={1.4} />
              <text y={4} textAnchor="middle" fill="var(--strong)" fontSize={11.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
                cricket_ball: present
              </text>
            </g>
          )}
          {task === 'detection' && (
            <>
              <rect x={110} y={48} width={84} height={84} fill="none" stroke="var(--sage)" strokeWidth={2.2} strokeDasharray="5 3" rx={3} />
              <rect x={110} y={30} width={78} height={18} rx={4} fill="var(--sage)" />
              <text x={149} y={43} textAnchor="middle" fill="var(--on-accent)" fontSize={10.5} fontWeight={750} fontFamily="JetBrains Mono, monospace">
                ball 0.94
              </text>
              <rect x={182} y={48} width={84} height={84} fill="none" stroke="var(--sage)" strokeWidth={2.2} strokeDasharray="5 3" rx={3} />
              <rect x={188} y={30} width={78} height={18} rx={4} fill="var(--sage)" />
              <text x={227} y={43} textAnchor="middle" fill="var(--on-accent)" fontSize={10.5} fontWeight={750} fontFamily="JetBrains Mono, monospace">
                ball 0.89
              </text>
            </>
          )}
          {task === 'semantic' && (
            <text x={188} y={94} textAnchor="middle" fill="var(--on-accent)" fontSize={12} fontWeight={750} fontFamily="JetBrains Mono, monospace">
              class: ball (merged)
            </text>
          )}
          {task === 'instance' && (
            <>
              <text x={148} y={94} textAnchor="middle" fill="var(--on-accent)" fontSize={12} fontWeight={750} fontFamily="JetBrains Mono, monospace">
                #1
              </text>
              <text x={228} y={94} textAnchor="middle" fill="var(--on-accent)" fontSize={12} fontWeight={750} fontFamily="JetBrains Mono, monospace">
                #2
              </text>
            </>
          )}
        </svg>
      </IllustrationStage>
      <p className="viz-note" role="status">{current.summary}</p>
    </figure>
  )
}

export function BoxOverlap() {
  const [shift, setShift] = useState(2)
  const [nmsCutoff, setNmsCutoff] = useState(0.5)
  const overlap = (4 - shift) * 4
  const union = 32 - overlap
  const iou = overlap / union
  const suppressed = iou >= nmsCutoff

  return (
    <figure className="viz-card">
      <figcaption>Overlap of Two 4×4 Boxes &amp; NMS Duplicate Check</figcaption>
      <p className="viz-note">
        <strong>Starting state:</strong> Box A (score 0.92, green) and Box B (score 0.78, terracotta) are shifted by 2 columns, overlapping 8 cells out of 24 (IoU 0.33). Predict when Box B gets suppressed as you slide it closer to Box A.
      </p>
      <div className="iou-grid" aria-hidden="true">
        {Array.from({ length: 32 }, (_, index) => {
          const x = index % 8
          const left = x < 4
          const right = x >= shift && x < shift + 4
          return (
            <span
              key={index}
              data-area={left && right ? 'both' : left ? 'left' : right ? 'right' : 'empty'}
            />
          )
        })}
      </div>
      <label className="lab-range">
        Shift Box B right · {shift} column{shift === 1 ? '' : 's'}
        <input type="range" min="0" max="4" value={shift} onChange={(event) => setShift(Number(event.target.value))} />
      </label>
      <label className="lab-range">
        NMS IoU threshold · {nmsCutoff.toFixed(2)}
        <input
          type="range"
          min="0.1"
          max="0.9"
          step="0.05"
          value={nmsCutoff}
          onChange={(event) => setNmsCutoff(Number(event.target.value))}
        />
      </label>
      <dl className="viz-hud">
        <div>
          <dt>IoU</dt>
          <dd>{overlap} ÷ {union} = {iou.toFixed(2)}</dd>
        </div>
        <div>
          <dt>Box A (0.92)</dt>
          <dd style={{ color: 'var(--sage)' }}>Keep</dd>
        </div>
        <div>
          <dt>Box B (0.78)</dt>
          <dd style={{ color: suppressed ? 'var(--accent-strong)' : 'var(--sage)' }}>
            {suppressed ? 'Suppress' : 'Keep'}
          </dd>
        </div>
      </dl>
      <p className="viz-note" aria-live="polite">
        Hatched cells belong to both boxes. Because {iou.toFixed(2)} is {suppressed ? 'at or above' : 'below'} the NMS cutoff of {nmsCutoff.toFixed(2)}, NMS <strong>{suppressed ? 'suppresses Box B as a duplicate' : 'keeps both boxes separate'}</strong>. Evaluation matching uses its own separate IoU cutoff against ground-truth labels.
      </p>
    </figure>
  )
}
