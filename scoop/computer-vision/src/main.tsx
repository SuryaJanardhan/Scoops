import { PixelPicker, EdgeLab } from './vision-labs'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { PixelLab } from '@scoops/core/pixel-lab'

function BoxOverlap() {
  const [shift, setShift] = useState(2)
  const overlap = (4 - shift) * 4
  const union = 32 - overlap
  return <figure className="viz-card">
    <figcaption>Overlap of Two 4 × 4 Boxes</figcaption>
    <div className="iou-grid" aria-hidden="true">
      {Array.from({ length: 32 }, (_, index) => {
        const x = index % 8
        const left = x < 4
        const right = x >= shift && x < shift + 4
        return <span key={index} data-area={left && right ? 'both' : left ? 'left' : right ? 'right' : 'empty'} />
      })}
    </div>
    <label className="lab-range">Move the second box · {shift} columns
      <input type="range" min="0" max="4" value={shift} onChange={(event) => setShift(Number(event.target.value))} />
    </label>
    <p className="viz-note" aria-live="polite">Hatched cells belong to both boxes. {overlap} shared cells ÷ {union} covered cells = <strong>{(overlap / union).toFixed(2)} IoU</strong>.</p>
  </figure>
}

const samples = [30, 50, 60, 90, 25, 40, 130, 175, 200, 32, 25, 122, 245, 160, 48, 34, 40, 42, 90, 37]
function ThresholdMask() {
  const [threshold, setThreshold] = useState(128)
  return <figure className="viz-card">
    <figcaption>From Grayscale to a Binary Mask</figcaption>
    <div className="matrix-pair">
      {[false, true].map((mask) => <div key={String(mask)}><strong>{mask ? 'Mask' : 'Input'}</strong>
        <div className="pixel-grid">
          {samples.map((value, i) => {
            const intensity = mask ? (value >= threshold ? 255 : 0) : value
            return <span key={i} style={{ background: `rgb(${intensity} ${intensity} ${intensity})`, color: intensity > 135 ? '#111' : '#fff' }}>
              {mask ? Number(value >= threshold) : value}
            </span>
          })}
        </div>
      </div>)}
    </div>
    <label className="lab-range">Minimum intensity · {threshold}
      <input type="range" min="0" max="255" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
    </label>
    <output>{samples.filter((value) => value >= threshold).length} of 20 pixels remain in the foreground.</output>
  </figure>
}

createRoot(document.getElementById('root')!).render(<Course id="computer-vision" custom={(lesson) => {
  if (lesson.id === 'pixels-channels') return { body: <Reading lesson={lesson} visual={<PixelPicker />} /> }
  if (lesson.id === 'edges-canny') return { body: <Reading lesson={lesson} visual={<EdgeLab />} /> }
  if (lesson.id === 'spatial-filters') {
    return { body: <Reading lesson={lesson} visual={<PixelLab initial="Box blur" />} /> }
  }
  if (lesson.id === 'threshold-morphology') return { body: <Reading lesson={lesson} visual={<ThresholdMask />} /> }
  if (lesson.id === 'iou-precision-recall') return { body: <Reading lesson={lesson} visual={<BoxOverlap />} /> }
}} />)
