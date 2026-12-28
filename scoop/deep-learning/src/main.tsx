import { ShapeLab, StrideLab } from './shape-lab'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'

function GradientLab() {
  const [rate, setRate] = useState(0.1)
  const nextWeight = 1 + rate * 16
  const loss = (2 * nextWeight - 6) ** 2
  return <figure className="viz-card">
    <figcaption>One Gradient Update · Target 6</figcaption>
    <label className="lab-range">Learning rate · {rate.toFixed(2)}
      <input type="range" min="0" max="0.35" step="0.01" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
    </label>
    <div className="loss-plot" aria-label="Squared error by weight">
      {Array.from({ length: 36 }, (_, i) => {
        const weight = 1 + 0.16 * i
        return <span key={i} data-selected={Math.round(rate * 100) === i} style={{ height: `${Math.max(2, (2 * weight - 6) ** 2 / 52 * 100)}%` }} />
      })}
    </div>
    <div className="plot-axis"><span>Weight 1</span><span>Weight 6.6</span></div>
    <dl className="viz-hud" aria-live="polite">
      <div><dt>Weight</dt><dd>{nextWeight.toFixed(2)}</dd></div>
      <div><dt>Prediction</dt><dd>{(2 * nextWeight).toFixed(2)}</dd></div>
      <div><dt>Loss</dt><dd>{loss.toFixed(3)}</dd></div>
    </dl>
    <p className="viz-note">The original loss was 16. {loss > 16 ? 'The update overshot the minimum and increased the error.' : loss === 16 ? 'The error stayed the same.' : 'This step brought the prediction closer to 6.'}</p>
  </figure>
}

function NeuronLab() {
  const [right, setRight] = useState(3)
  const sum = 2 * right - 2 - 1
  return <figure className="viz-card">
    <figcaption>One Neuron With a Fixed Left Input of 2</figcaption>
    <label className="lab-range">Right brightness · {right}
      <input type="range" min="0" max="5" value={right} onChange={(event) => setRight(Number(event.target.value))} />
    </label>
    <dl className="viz-hud" aria-live="polite">
      <div><dt>Weighted inputs</dt><dd>2 × {right} − 2</dd></div>
      <div><dt>Add bias −1</dt><dd>{sum}</dd></div>
      <div><dt>ReLU</dt><dd>max(0, {sum}) = {Math.max(0, sum)}</dd></div>
    </dl>
  </figure>
}

createRoot(document.getElementById('root')!).render(<Course id="deep-learning" custom={(lesson) => {
  if (lesson.id === 'tensors') return { body: <Reading lesson={lesson} visual={<ShapeLab />} /> }
  if (lesson.id === 'convolution') return { body: <Reading lesson={lesson} visual={<StrideLab />} /> }
  if (lesson.id === 'neuron-relu') return { body: <Reading lesson={lesson} visual={<NeuronLab />} /> }
  if (lesson.id === 'backpropagation') return { body: <Reading lesson={lesson} visual={<GradientLab />} /> }
}} />)
