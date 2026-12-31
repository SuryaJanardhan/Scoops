import { useState } from 'react'
import { StageLegend, TelemetryStrip } from '@scoops/core/illustrations'

const STRIPE_5X5 = [
  [0, 0, 10, 0, 0],
  [0, 0, 10, 0, 0],
  [0, 0, 10, 0, 0],
  [0, 0, 10, 0, 0],
  [0, 0, 10, 0, 0],
] as const

const KERNEL_3X3 = [
  [-1, 0, 1],
  [-1, 0, 1],
  [-1, 0, 1],
] as const

const fmtSigned = (n: number) => (n > 0 ? `+${n}` : `${n}`)

export function ShapeLab() {
  const [channels, setChannels] = useState(1)
  const [batch, setBatch] = useState(1)
  const [showStripe, setShowStripe] = useState(true)
  const modeLabel = channels === 1 ? 'Gray' : 'RGB'

  return (
    <figure className="viz-card">
      <figcaption>Build a Batch of 3 × 3 Classroom Chart Patches</figcaption>
      <div className="viz-tabs" role="group" aria-label="Image type">
        {[1, 3].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={channels === n}
            className="viz-tab"
            onClick={() => setChannels(n)}
          >
            {n === 1 ? 'Grayscale (1 ch)' : 'RGB (3 ch)'}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={showStripe}
          className="viz-tab"
          onClick={() => setShowStripe((v) => !v)}
        >
          {showStripe ? 'Stripe highlight on' : 'Show vertical stripe'}
        </button>
      </div>
      <label className="lab-range">
        Images in the batch: {batch}
        <input
          type="range"
          min="1"
          max="4"
          value={batch}
          onChange={(event) => setBatch(Number(event.target.value))}
        />
      </label>

      <div className="dl-axis-strip" aria-label="Labeled tensor axes">
        <span className="dl-axis-pill" data-tone="accent">
          {batch} <em>Batch (B)</em>
        </span>
        <span>×</span>
        <span className="dl-axis-pill" data-tone="ochre">
          3 <em>Height (H)</em>
        </span>
        <span>×</span>
        <span className="dl-axis-pill" data-tone="slate">
          3 <em>Width (W)</em>
        </span>
        <span>×</span>
        <span className="dl-axis-pill" data-tone="sage">
          {channels} <em>Channels (C)</em>
        </span>
      </div>

      <div className="batch-grid">
        {Array.from({ length: batch }, (_, image) => (
          <div key={image} className="dl-batch-card">
            <strong>Image {image + 1} · {modeLabel}</strong>
            <div className="channel-planes">
              {(channels === 1 ? ['Gray'] : ['R', 'G', 'B']).map((channel) => (
                <div key={channel} style={{ display: 'grid', justifyItems: 'center', gap: 3 }}>
                  <div
                    className="sample-plane"
                    aria-label={`Image ${image + 1} ${channel} channel 3 by 3`}
                  >
                    {Array.from({ length: 9 }, (_, i) => {
                      const col = i % 3
                      const isStripe = showStripe && col === 1
                      return (
                        <i
                          key={i}
                          className="dl-sample-cell"
                          data-channel={channel}
                          data-stripe={isStripe}
                        />
                      )
                    })}
                  </div>
                  <span style={{ fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace', color: 'var(--muted)' }}>
                    {channel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <TelemetryStrip
        metrics={[
          { label: 'Shape (B×H×W×C)', value: `${batch}×3×3×${channels}`, tone: 'accent' },
          { label: 'Per patch', value: `${9 * channels} vals`, tone: 'slate' },
          { label: 'Total values', value: `${batch * 9 * channels}`, tone: 'sage' },
        ]}
      />
      <StageLegend
        items={[
          { tone: 'accent', label: 'Batch axis (number of patches)' },
          { tone: 'ochre', label: 'Height × Width (3 × 3 pixels)' },
          { tone: 'sage', label: 'Channel axis (1 Gray or 3 RGB)' },
        ]}
      />
      <p className="viz-note">
        Notice that switching from Grayscale to RGB only grows the channel axis from 1 to 3. The highlighted middle column marks one vertical stripe stored across every channel of that patch.
      </p>
    </figure>
  )
}

export function StrideLab() {
  const [stride, setStride] = useState(1)
  const [padding, setPadding] = useState(0)
  const [position, setPosition] = useState(0)

  const size = 5 + 2 * padding
  const side = Math.floor((size - 3) / stride) + 1
  const outX = position % side
  const outY = Math.floor(position / side)
  const x = outX * stride
  const y = outY * stride

  const valAt = (row: number, col: number): number => {
    const r = row - padding
    const c = col - padding
    if (r < 0 || c < 0 || r >= 5 || c >= 5) return 0
    return STRIPE_5X5[r][c]
  }

  const computeAt = (ox: number, oy: number) => {
    const sx = ox * stride
    const sy = oy * stride
    let sum = 0
    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        sum += valAt(sy + kr, sx + kc) * KERNEL_3X3[kr][kc]
      }
    }
    return sum
  }

  const selectedValue = computeAt(outX, outY)
  const colSums = [0, 1, 2].map((kc) => {
    let s = 0
    for (let kr = 0; kr < 3; kr++) {
      s += valAt(y + kr, x + kc) * KERNEL_3X3[kr][kc]
    }
    return s
  })

  const poolValues =
    side >= 2
      ? [
          computeAt(0, 0),
          computeAt(1, 0),
          computeAt(0, 1),
          computeAt(1, 1),
        ]
      : []
  const poolMax = poolValues.length ? Math.max(...poolValues) : 0

  return (
    <figure className="viz-card">
      <figcaption>Slide a 3 × 3 Vertical-Edge Filter on a 5 × 5 Chart Patch</figcaption>
      <div className="viz-tabs" role="group" aria-label="Convolution controls">
        {[1, 2].map((n) => (
          <button
            key={n}
            className="viz-tab"
            type="button"
            aria-pressed={stride === n}
            onClick={() => {
              setStride(n)
              setPosition(0)
            }}
          >
            Stride {n}
          </button>
        ))}
        <button
          className="viz-tab"
          type="button"
          aria-pressed={padding === 1}
          onClick={() => {
            setPadding(1 - padding)
            setPosition(0)
          }}
        >
          Pad each side by 1
        </button>
      </div>

      <p className="viz-note">
        Column 2 of the 5 × 5 chart holds a bright vertical stripe (value <strong>10</strong>); all other pixels are <strong>0</strong>. Click any output cell to inspect its 3 × 3 input window and exact dot product.
      </p>

      <div className="matrix-pair">
        <div>
          <strong>Input · {size} × {size}</strong>
          <div className="dl-conv-grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
            {Array.from({ length: size * size }, (_, i) => {
              const col = i % size
              const row = Math.floor(i / size)
              const isPad = col < padding || row < padding || col >= size - padding || row >= size - padding
              const v = valAt(row, col)
              const covered = col >= x && col < x + 3 && row >= y && row < y + 3
              return (
                <i
                  key={i}
                  className="dl-conv-cell"
                  data-padding={isPad}
                  data-stripe={!isPad && v > 0}
                  data-covered={covered}
                  style={{ fontStyle: 'normal' }}
                >
                  {v}
                </i>
              )
            })}
          </div>
        </div>

        <div className="dl-kernel-box">
          <strong>3 × 3 Filter</strong>
          <div className="dl-kernel-grid" aria-label="3 by 3 vertical edge kernel">
            {KERNEL_3X3.flat().map((w, idx) => (
              <span key={idx} data-sign={w < 0 ? 'neg' : w > 0 ? 'pos' : 'zero'}>
                {fmtSigned(w)}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>right − left edge</span>
        </div>

        <div>
          <strong>Output · {side} × {side}</strong>
          <div className="dl-conv-grid" style={{ gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))` }}>
            {Array.from({ length: side * side }, (_, i) => {
              const ox = i % side
              const oy = Math.floor(i / side)
              const val = computeAt(ox, oy)
              return (
                <button
                  type="button"
                  key={i}
                  className="dl-conv-out"
                  aria-label={`Output row ${oy + 1}, column ${ox + 1}, value ${fmtSigned(val)}`}
                  aria-pressed={position === i}
                  onClick={() => setPosition(i)}
                >
                  {fmtSigned(val)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="dl-calc-box" aria-live="polite">
        <span style={{ color: 'var(--muted)', fontSize: 11.5 }}>
          Selected output (row {outY + 1}, col {outX + 1}) column-by-column sum:
        </span>
        <div className="dl-calc-line">
          ({fmtSigned(colSums[0])}) + ({fmtSigned(colSums[1])}) + ({fmtSigned(colSums[2])}) ={' '}
          <span style={{ color: selectedValue > 0 ? 'var(--sage)' : selectedValue < 0 ? 'var(--accent-strong)' : 'var(--strong)' }}>
            {fmtSigned(selectedValue)}
          </span>
        </div>
      </div>

      {poolValues.length === 4 && (
        <div className="dl-pool-strip">
          <span>
            <strong>2 × 2 Max Pool</strong> (top-left window): max({poolValues.map(fmtSigned).join(', ')})
          </span>
          <span className="dl-mini-chip">{fmtSigned(poolMax)}</span>
        </div>
      )}

      <StageLegend
        items={[
          { tone: 'ochre', label: 'Bright vertical stripe (10)' },
          { tone: 'sage', label: 'Active 3 × 3 window / positive edge' },
          { tone: 'accent', label: 'Stripe pixel inside window / −1 weight' },
          { tone: 'muted', label: 'Zero padding border' },
        ]}
      />
      <output>
        The filter fits in {side} stops per axis, producing {side * side} output values.
      </output>
    </figure>
  )
}
