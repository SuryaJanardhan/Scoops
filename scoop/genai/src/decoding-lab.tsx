import { useState } from 'react'

type ContextMode = 'none' | 'grounded'

const MODES: Record<ContextMode, {
  label: string
  contextText: string
  candidates: Array<{ word: string; probability: number; note: string }>
  warning: string
}> = {
  none: {
    label: 'Without timetable (likely but wrong)',
    contextText: 'Prompt: "Train NGP-204 leaves Nagpur at ..." (no timetable supplied)',
    candidates: [
      { word: '"09:00"', probability: 0.60, note: 'wrong guess' },
      { word: '"08:30"', probability: 0.25, note: 'lucky match' },
      { word: '"07:45"', probability: 0.15, note: 'wrong guess' },
    ],
    warning: 'Lowering temperature locks onto "09:00" every run. Consistent sampling still produces a wrong time when the timetable is missing.',
  },
  grounded: {
    label: 'With row T1 (NGP-204: 08:30)',
    contextText: 'Prompt: "[T1] NGP-204 departs 08:30 Mon to Sat, Platform 3. Train NGP-204 leaves Nagpur at ..."',
    candidates: [
      { word: '"08:30"', probability: 0.90, note: 'matches [T1]' },
      { word: '"09:00"', probability: 0.06, note: 'conflicts' },
      { word: '"07:45"', probability: 0.04, note: 'conflicts' },
    ],
    warning: 'Evidence in the context moved probability onto "08:30". Sliders reshape existing probabilities; they do not supply facts.',
  },
}

export function DecodingLab() {
  const [mode, setMode] = useState<ContextMode>('none')
  const [temperature, setTemperature] = useState(1)
  const [cutoff, setCutoff] = useState(80)
  const active = MODES[mode]
  const weights = active.candidates.map((item) => Math.pow(item.probability, 1 / temperature))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const probabilities = weights.map((weight) => weight / total)
  let kept = 0
  const included = probabilities.map((probability) => {
    if (kept + 1e-10 >= cutoff / 100) return false
    kept += probability
    return true
  })

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Which Time Could Come Next? (Fictional NGP-204)</strong>
        <div className="viz-tabs" role="group" aria-label="Prompt context">
          {(Object.keys(MODES) as ContextMode[]).map((key) => (
            <button
              key={key}
              type="button"
              className="viz-tab"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="arr-cell"
        data-zone={mode === 'grounded' ? 'found' : 'mid'}
        style={{ textAlign: 'left', padding: '8px 12px' }}
      >
        <small>ACTIVE CONTEXT</small>
        <strong style={{ fontSize: 12.5 }}>{active.contextText}</strong>
      </div>

      <div className="lab-controls">
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Temperature</span>
            <strong>{temperature.toFixed(1)}</strong>
          </span>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={temperature}
            onChange={(event) => setTemperature(Number(event.target.value))}
          />
        </label>
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Top-p cutoff</span>
            <strong>{(cutoff / 100).toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min="1"
            max="100"
            value={cutoff}
            onChange={(event) => setCutoff(Number(event.target.value))}
          />
        </label>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {active.candidates.map(({ word, note }, i) => {
          const rawPct = 100 * probabilities[i]
          const rescaledPct = included[i] ? (100 * probabilities[i]) / kept : 0
          return (
            <div key={word} className="scene-meter">
              <span>{word} · {note} · {rawPct.toFixed(1)}%</span>
              <strong>{included[i] ? `${rescaledPct.toFixed(1)}% after cutoff` : 'Excluded'}</strong>
              <div>
                <i
                  style={{
                    width: `${Math.min(100, rawPct)}%`,
                    background: included[i]
                      ? (word === '"08:30"' ? 'var(--sage)' : 'var(--accent-strong)')
                      : 'var(--muted)',
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <p role="status" className="viz-note">
        <strong>Kept mass: {(kept * 100).toFixed(1)}%.</strong> {active.warning}
      </p>
      <div className="lab-actions">
        <button
          className="viz-tab"
          type="button"
          onClick={() => { setMode('none'); setTemperature(1); setCutoff(80) }}
        >
          Restore worked example
        </button>
      </div>
    </figure>
  )
}
