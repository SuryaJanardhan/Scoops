import { useState } from 'react'

const candidates = [
  { word: 'A', probability: 0.60 },
  { word: 'B', probability: 0.25 },
  { word: 'C', probability: 0.15 },
]

export function DecodingLab() {
  const [temperature, setTemperature] = useState(1)
  const [cutoff, setCutoff] = useState(80)
  const weights = candidates.map(item => Math.pow(item.probability, 1 / temperature))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const probabilities = weights.map(weight => weight / total)
  let kept = 0
  const included = probabilities.map(probability => {
    if (kept + 1e-10 >= cutoff / 100) return false
    kept += probability
    return true
  })
  return <figure className="viz-card">
    <figcaption>Which Token Could Come Next?</figcaption>
    <p className="viz-note">Start with three candidate tokens. Temperature reshapes the bars. Top-p keeps the most likely candidates until their combined probability reaches the cutoff.</p>
    <label className="lab-range">Temperature · {temperature.toFixed(1)}
      <input type="range" min="0.1" max="2" step="0.1" value={temperature} onChange={event=>setTemperature(Number(event.target.value))}/>
    </label>
    <label className="lab-range">Top-p · {(cutoff / 100).toFixed(2)}
      <input type="range" min="1" max="100" value={cutoff} onChange={event=>setCutoff(Number(event.target.value))}/>
    </label>
    {candidates.map(({word},i)=><div key={word} className="scene-meter">
      <span>{word} · {(100*probabilities[i]).toFixed(1)}%</span>
      <strong>{included[i] ? (100*probabilities[i]/kept).toFixed(1)+'% after cutoff' : 'Excluded'}</strong>
      <div><i style={{width: probabilities[i]*100+'%', background: included[i]?'var(--sage)':'var(--muted)'}} /></div>
    </div>)}
    <p role="status" className="viz-note">The retained tokens account for {(kept*100).toFixed(1)}% of the probability. Dividing each retained probability by that total makes the final choices add up to 100% before rounding.</p>
    <button className="viz-tab" type="button" onClick={()=>{setTemperature(1);setCutoff(80)}}>Restore the worked example</button>
  </figure>
}
