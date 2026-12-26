import { useState } from 'react'

const kernels = {
  'Vertical edge': [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  'Horizontal edge': [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  'Box blur': Array<number>(9).fill(1),
}
type Filter = keyof typeof kernels

export function PixelLab({ initial = 'Vertical edge' }: { initial?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initial)
  const [offset, setOffset] = useState(1)
  const [bright, setBright] = useState(180)
  const weights = kernels[filter]
  const patch = Array.from({ length: 15 }, (_, i) => i % 5 >= 3 ? bright : 0)
  const output = [0, 1, 2].map((start) => {
    const total = weights.reduce((sum, weight, i) =>
      sum + weight * patch[Math.floor(i / 3) * 5 + start + i % 3], 0)
    return total / (filter === 'Box blur' ? 9 : 1)
  })
  return <figure className="viz-card">
    <figcaption>Apply a 3 × 3 Filter to a Bright Edge</figcaption>
    <div className="viz-tabs" role="group" aria-label="Choose a filter">
      {(Object.keys(kernels) as Filter[]).map((key) => <button type="button" className="viz-tab" key={key}
        aria-pressed={key === filter} onClick={() => setFilter(key)}>{key}</button>)}
    </div>
    <label className="lab-range">Bright pixels · {bright}
      <input type="range" min="0" max="255" value={bright} onChange={(event) => setBright(Number(event.target.value))} />
    </label>
    <div className="matrix-pair">
      <div><strong>Image</strong><div className="pixel-grid">
        {patch.map((value, i) => <span key={i} data-picked={i % 5 >= offset && i % 5 < offset + 3}
          style={{ background: `rgb(${value} ${value} ${value})`, color: value > 135 ? '#111' : '#fff' }}>{value}</span>)}
      </div></div>
      <div><strong>Weights{filter === 'Box blur' && ' ÷ 9'}</strong><div className="pixel-grid kernel-grid">
        {weights.map((weight, i) => <span key={i}>{weight}</span>)}
      </div></div>
    </div>
    <div className="viz-tabs" role="group" aria-label="Select an output position">
      {output.map((value, i) => <button type="button" className="viz-tab" key={i} aria-pressed={offset === i}
        onClick={() => setOffset(i)}>{['Left', 'Center', 'Right'][i]} · {Number(value.toFixed(1))}</button>)}
    </div>
    <p className="viz-note" aria-live="polite">Multiply the outlined pixels by their matching weights and add the products.
      {filter === 'Box blur' ? ' Divide by nine for the mean.' : ' Each positive and negative pair cancels on a uniform patch.'}
      {' '}The selected output is <strong>{Number(output[offset].toFixed(1))}</strong>.</p>
  </figure>
}
