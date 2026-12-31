import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  StageLegend,
  TelemetryStrip,
  type LegendItem,
} from '@scoops/core/illustrations'

const TRAIN_LOSS = [0.90, 0.66, 0.49, 0.37, 0.29, 0.23, 0.18, 0.14, 0.11, 0.09, 0.07, 0.06]
const VAL_LOSS = [0.96, 0.72, 0.55, 0.45, 0.40, 0.42, 0.46, 0.51, 0.56, 0.62, 0.67, 0.72]
const REG_VAL_LOSS = [0.96, 0.74, 0.59, 0.49, 0.44, 0.42, 0.41, 0.41, 0.42, 0.42, 0.43, 0.43]

export function NeuronLab() {
  const [right, setRight] = useState(3)
  const [left, setLeft] = useState(2)
  const rightPart = 2 * right
  const leftPart = -1 * left
  const preActivation = rightPart + leftPart - 1
  const output = Math.max(0, preActivation)
  const active = preActivation > 0

  const numLineX = (v: number) => 56 + ((Math.max(-4, Math.min(8, v)) + 4) / 12) * 348
  const legend: readonly LegendItem[] = [
    { tone: 'sage', label: 'Positive activation (ReLU keeps value)' },
    { tone: 'accent', label: 'Zero or negative sum (ReLU clips to 0)' },
    { tone: 'ochre', label: 'Bias shift (−1)' },
  ]

  return (
    <figure className="viz-card">
      <figcaption>One Stripe-Edge Neuron: Weights, Bias &amp; Zero Crossing</figcaption>
      <div className="viz-tabs" role="group" aria-label="Preset table examples">
        {[
          { label: 'Stripe edge (R=3, L=2)', r: 3, l: 2 },
          { label: 'Tie (R=2, L=3)', r: 2, l: 3 },
          { label: 'Opposite (R=1, L=3)', r: 1, l: 3 },
          { label: 'Hold L=2, R=1', r: 1, l: 2 },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="viz-tab"
            aria-pressed={right === preset.r && left === preset.l}
            onClick={() => {
              setRight(preset.r)
              setLeft(preset.l)
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <label className="lab-range">
        Right brightness: {right} (left fixed at {left})
        <input
          type="range"
          min="0"
          max="5"
          value={right}
          onChange={(event) => setRight(Number(event.target.value))}
        />
      </label>

      <IllustrationStage label="Neuron data flow" surface="dots" legend={legend}>
        <svg viewBox="0 0 460 228" className="illust-svg" role="img" aria-label={`Neuron with right input ${right}, left input ${left}, sum ${preActivation}, ReLU output ${output}`}>
          {/* Mini stripe preview */}
          <g transform="translate(22, 34)">
            <rect width="50" height="72" rx="6" fill="var(--surface)" stroke="var(--line)" />
            <rect
              x="4"
              y="4"
              width="20"
              height="64"
              rx="3"
              fill={left > 0 ? 'var(--ochre)' : 'var(--sunken)'}
              opacity={0.18 + (left / 5) * 0.78}
            />
            <rect
              x="26"
              y="4"
              width="20"
              height="64"
              rx="3"
              fill={right > 0 ? 'var(--sage)' : 'var(--sunken)'}
              opacity={0.18 + (right / 5) * 0.78}
            />
            <text x="14" y="40" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              {left}
            </text>
            <text x="36" y="40" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              {right}
            </text>
            <text x="25" y="88" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              L={left} | R={right}
            </text>
          </g>

          <FlowPath id="nr-right" d="M 78 52 C 135 52, 165 66, 212 72" tone="sage" label={`× 2 = ${rightPart}`} labelX={145} labelY={48} duration="1.7s" />
          <FlowPath id="nr-left" d="M 78 90 C 135 90, 165 86, 212 80" tone="accent" label={`× −1 = ${leftPart}`} labelX={145} labelY={102} duration="2.1s" />
          <FlowPath id="nr-out" d="M 278 76 L 348 76" tone={active ? 'sage' : 'accent'} active={active} dashed={!active} label="ReLU" labelX={313} labelY={62} duration="1.4s" />

          {/* Sum node */}
          <g transform="translate(245, 76)">
            <circle r="31" fill="var(--surface)" stroke="var(--ochre)" strokeWidth="2" />
            <text y="-6" textAnchor="middle" fill="var(--muted)" fontSize="9" fontWeight="650" fontFamily="JetBrains Mono, monospace">
              SUM − 1
            </text>
            <text y="12" textAnchor="middle" fill="var(--strong)" fontSize="15" fontWeight="750" fontFamily="JetBrains Mono, monospace">
              {preActivation}
            </text>
          </g>

          {/* Bias pill */}
          <g transform="translate(245, 22)">
            <rect x="-32" y="-11" width="64" height="22" rx="11" fill="var(--basics-bg)" stroke="var(--ochre)" />
            <text y="4" textAnchor="middle" fill="var(--ochre)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              bias −1
            </text>
            <line x1="0" y1="11" x2="0" y2="23" stroke="var(--ochre)" strokeWidth="1.4" strokeDasharray="3 2" />
          </g>

          {/* Output node */}
          <g transform="translate(388, 76)">
            <rect
              x="-38"
              y="-28"
              width="76"
              height="56"
              rx="11"
              fill={active ? 'var(--takeaway-bg)' : 'var(--note-bg)'}
              stroke={active ? 'var(--sage)' : 'var(--accent-strong)'}
              strokeWidth="1.8"
            />
            <text y="-7" textAnchor="middle" fill="var(--muted)" fontSize="9" fontWeight="650" fontFamily="JetBrains Mono, monospace">
              OUTPUT
            </text>
            <text y="14" textAnchor="middle" fill={active ? 'var(--sage)' : 'var(--accent-strong)'} fontSize="16" fontWeight="750" fontFamily="JetBrains Mono, monospace">
              {output}
            </text>
          </g>

          {/* Number line showing zero crossing */}
          <g transform="translate(0, 148)">
            <text x="56" y="10" fill="var(--muted)" fontSize="9.5" fontWeight="650" fontFamily="JetBrains Mono, monospace">
              Pre-activation number line (clips below 0)
            </text>
            <line x1="56" y1="32" x2={numLineX(0)} y2="32" stroke="var(--accent-strong)" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
            <line x1={numLineX(0)} y1="32" x2="404" y2="32" stroke="var(--sage)" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            <line x1={numLineX(0)} y1="20" x2={numLineX(0)} y2="45" stroke="var(--strong)" strokeWidth="1.8" strokeDasharray="3 2" />
            {[-4, -2, 0, 2, 4, 6, 8].map((tick) => (
              <g key={tick} transform={`translate(${numLineX(tick)}, 32)`}>
                <line y1="-4" y2="4" stroke="var(--muted)" strokeWidth="1.2" />
                <text y="19" textAnchor="middle" fill={tick === 0 ? 'var(--strong)' : 'var(--muted)'} fontSize="9" fontWeight={tick === 0 ? 750 : 500} fontFamily="JetBrains Mono, monospace">
                  {tick}
                </text>
              </g>
            ))}
            <circle
              cx={numLineX(preActivation)}
              cy="32"
              r="7"
              fill={active ? 'var(--sage)' : 'var(--accent-strong)'}
              stroke="var(--surface)"
              strokeWidth="2"
            />
            <text
              x={numLineX(preActivation)}
              y="66"
              textAnchor="middle"
              fill={active ? 'var(--sage)' : 'var(--accent-strong)'}
              fontSize="9.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              z={preActivation} → {output}
            </text>
          </g>
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Weighted inputs', value: `${rightPart} + (${leftPart})`, tone: 'slate' },
          { label: 'Before ReLU', value: `${preActivation}`, tone: active ? 'sage' : 'accent' },
          { label: 'ReLU output', value: `max(0, ${preActivation}) = ${output}`, tone: active ? 'sage' : 'accent' },
        ]}
      />
      <p className="viz-note">
        {active
          ? 'The pre-activation sum is above zero, so the neuron fires and passes the value straight through.'
          : 'The pre-activation sum is zero or negative, so ReLU outputs 0. Inspect the sum before activation to see how far below zero it fell.'}
      </p>
    </figure>
  )
}

export function LossVisual() {
  const [prob, setProb] = useState(0.5)
  const loss = -Math.log(prob)
  const rest = 1 - prob
  const pBlank = rest * 0.65
  const pHoriz = rest * 0.35
  const logits = [prob, pBlank, pHoriz].map((p) => (Math.log(Math.max(p, 0.001)) + 2.5).toFixed(1))

  const chartX = (p: number) => 54 + p * 356
  const chartY = (l: number) => 192 - Math.min(3.2, l) / 3.2 * 124
  const curvePath = Array.from({ length: 48 }, (_, i) => {
    const p = 0.04 + (i / 47) * 0.95
    const x = chartX(p)
    const y = chartY(-Math.log(p))
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
  }).join(' ')

  const refs = [
    { p: 0.9, label: '0.90 → 0.105', tone: 'sage' as const },
    { p: 0.5, label: '0.50 → 0.693', tone: 'ochre' as const },
    { p: 0.2, label: '0.20 → 1.609', tone: 'accent' as const },
  ]
  const tone = prob >= 0.7 ? 'sage' : prob >= 0.4 ? 'ochre' : 'accent'

  return (
    <figure className="viz-card">
      <figcaption>From Raw Scores to Softmax Probabilities &amp; Cross-Entropy Penalty</figcaption>
      <div className="viz-tabs" role="group" aria-label="Reference probabilities">
        {[0.9, 0.5, 0.2].map((p) => (
          <button
            key={p}
            type="button"
            className="viz-tab"
            aria-pressed={Math.abs(prob - p) < 0.01}
            onClick={() => setProb(p)}
          >
            True class p = {p.toFixed(2)}
          </button>
        ))}
      </div>

      <label className="lab-range">
        Probability assigned to Vertical Stripe: {prob.toFixed(2)}
        <input
          type="range"
          min="0.05"
          max="0.99"
          step="0.01"
          value={prob}
          onChange={(event) => setProb(Number(event.target.value))}
        />
      </label>

      <IllustrationStage
        label="Softmax → Cross-entropy"
        surface="blueprint"
        legend={[
          { tone: 'sage', label: 'High confidence & small penalty (p = 0.90)' },
          { tone: 'ochre', label: 'Uncertain prediction (p = 0.50)' },
          { tone: 'accent', label: 'Wrong favorite & steep penalty (p = 0.20)' },
        ]}
      >
        <svg viewBox="0 0 460 226" className="illust-svg" role="img" aria-label={`Cross entropy loss curve. At probability ${prob.toFixed(2)}, loss is ${loss.toFixed(3)}`}>
          {/* Top compact pipeline */}
          <g transform="translate(18, 12)">
            <rect width="124" height="36" rx="7" fill="var(--surface)" stroke="var(--line)" />
            <text x="62" y="14" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">LOGITS (scores)</text>
            <text x="62" y="28" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              [{logits.join(', ')}]
            </text>
          </g>
          <FlowPath id="loss-f1" d="M 144 30 L 176 30" tone="slate" duration="1.6s" />
          <g transform="translate(178, 12)">
            <rect width="128" height="36" rx="7" fill="var(--surface)" stroke="var(--slate)" />
            <text x="64" y="14" textAnchor="middle" fill="var(--slate)" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">SOFTMAX (sum = 1)</text>
            <text x="64" y="28" textAnchor="middle" fill="var(--strong)" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              {prob.toFixed(2)} | {pBlank.toFixed(2)} | {pHoriz.toFixed(2)}
            </text>
          </g>
          <FlowPath id="loss-f2" d="M 308 30 L 338 30" tone={tone} duration="1.5s" />
          <g transform="translate(340, 12)">
            <rect width="102" height="36" rx="7" fill={tone === 'sage' ? 'var(--takeaway-bg)' : tone === 'ochre' ? 'var(--basics-bg)' : 'var(--note-bg)'} stroke={tone === 'sage' ? 'var(--sage)' : tone === 'ochre' ? 'var(--ochre)' : 'var(--accent-strong)'} />
            <text x="51" y="14" textAnchor="middle" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">−ln(p_true)</text>
            <text x="51" y="28" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="750" fontFamily="JetBrains Mono, monospace">
              {loss.toFixed(3)}
            </text>
          </g>

          {/* Axes */}
          <line x1="54" y1="68" x2="54" y2="192" stroke="var(--line)" strokeWidth="1.5" />
          <line x1="54" y1="192" x2="416" y2="192" stroke="var(--line)" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((tick) => (
            <g key={tick}>
              <line x1="48" y1={chartY(tick)} x2="54" y2={chartY(tick)} stroke="var(--muted)" />
              <text x="43" y={chartY(tick) + 3} textAnchor="end" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
                {tick}
              </text>
            </g>
          ))}
          {[0.2, 0.5, 0.9].map((p) => (
            <g key={p}>
              <line x1={chartX(p)} y1="192" x2={chartX(p)} y2="197" stroke="var(--muted)" />
              <text x={chartX(p)} y="209" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
                {p.toFixed(1)}
              </text>
            </g>
          ))}
          <text x="234" y="222" textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">
            Probability given to true label (Vertical Stripe)
          </text>

          {/* Curve */}
          <path d={curvePath} fill="none" stroke="var(--slate)" strokeWidth="2.4" strokeLinecap="round" />

          {/* Reference points */}
          {refs.map((ref) => {
            const ry = chartY(-Math.log(ref.p))
            const col = ref.tone === 'sage' ? 'var(--sage)' : ref.tone === 'ochre' ? 'var(--ochre)' : 'var(--accent-strong)'
            return (
              <g key={ref.p}>
                <line x1={chartX(ref.p)} y1={ry} x2={chartX(ref.p)} y2="192" stroke={col} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                <circle cx={chartX(ref.p)} cy={ry} r="4" fill="var(--surface)" stroke={col} strokeWidth="1.8" />
                <text x={ref.p === 0.2 ? chartX(ref.p) + 8 : chartX(ref.p)} y={ref.p === 0.9 ? ry - 10 : ry - 8} textAnchor={ref.p === 0.2 ? 'start' : 'middle'} fill={col} fontSize="8.5" fontWeight="650" fontFamily="JetBrains Mono, monospace">
                  {ref.label}
                </text>
              </g>
            )
          })}

          {/* Selected point */}
          <circle
            cx={chartX(prob)}
            cy={chartY(loss)}
            r="6.5"
            fill={tone === 'sage' ? 'var(--sage)' : tone === 'ochre' ? 'var(--ochre)' : 'var(--accent-strong)'}
            stroke="var(--surface)"
            strokeWidth="2"
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Vertical Stripe (true)', value: prob.toFixed(2), tone, meter: prob * 100 },
          { label: 'Blank Chart', value: pBlank.toFixed(2), tone: 'slate', meter: pBlank * 100 },
          { label: 'Horizontal', value: pHoriz.toFixed(2), tone: 'muted', meter: pHoriz * 100 },
          { label: 'Cross-entropy', value: loss.toFixed(3), tone },
        ]}
      />
      <p className="viz-note">
        Cross-entropy only reads the probability assigned to the true class, yet softmax links all three scores so pushing Vertical Stripe up pulls the wrong classes down.
      </p>
    </figure>
  )
}

export function GradientLab() {
  const [rate, setRate] = useState(0.1)
  const oldWeight = 1
  const grad = -16
  const nextWeight = oldWeight - rate * grad
  const prediction = 2 * nextWeight
  const loss = (prediction - 6) ** 2
  const overshot = loss > 16
  const exact = Math.abs(nextWeight - 3) < 0.05

  const minW = 0.5
  const maxW = 6.8
  const maxL = 62
  const xFor = (w: number) => 48 + ((w - minW) / (maxW - minW)) * 372
  const yFor = (l: number) => 176 - (Math.min(maxL, l) / maxL) * 138

  const curveD = Array.from({ length: 50 }, (_, i) => {
    const w = minW + (i / 49) * (maxW - minW)
    const l = (2 * w - 6) ** 2
    return `${i === 0 ? 'M' : 'L'} ${xFor(w).toFixed(1)} ${yFor(l).toFixed(1)}`
  }).join(' ')

  const stepTone = overshot ? 'accent' : exact ? 'ochre' : 'sage'
  const arrowD = `M ${xFor(oldWeight)} ${yFor(16) - 6} Q ${(xFor(oldWeight) + xFor(nextWeight)) / 2} ${Math.min(yFor(16), yFor(loss)) - 26} ${xFor(Math.min(maxW, nextWeight))} ${yFor(loss) - 6}`

  return (
    <figure className="viz-card">
      <figcaption>One Gradient Update · Input 2 · Target 6 · Gradient −16</figcaption>
      <div className="viz-tabs" role="group" aria-label="Learning rate presets">
        {[
          { label: 'Gentle 0.05', r: 0.05 },
          { label: 'Lesson 0.10', r: 0.1 },
          { label: 'Exact 0.125', r: 0.125 },
          { label: 'Overshoot 0.30', r: 0.3 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            className="viz-tab"
            aria-pressed={Math.abs(rate - p.r) < 0.004}
            onClick={() => setRate(p.r)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <label className="lab-range">
        Learning rate: {rate.toFixed(3).replace(/0$/, '')}
        <input
          type="range"
          min="0"
          max="0.35"
          step="0.005"
          value={rate}
          onChange={(event) => setRate(Number(event.target.value))}
        />
      </label>

      <IllustrationStage
        label="Loss parabola L(w) = (2w − 6)²"
        surface="dots"
        legend={[
          { tone: 'slate', label: 'Old weight (w = 1, loss = 16)' },
          { tone: 'ochre', label: 'Exact minimum (w = 3, loss = 0)' },
          { tone: stepTone, label: overshot ? 'New weight (overshot!)' : 'New weight (improved)' },
        ]}
      >
        <svg viewBox="0 0 460 212" className="illust-svg" role="img" aria-label={`Loss parabola showing old weight 1, minimum at 3, and new weight ${nextWeight.toFixed(2)} with loss ${loss.toFixed(2)}`}>
          {/* Axes */}
          <line x1="48" y1="30" x2="48" y2="176" stroke="var(--line)" strokeWidth="1.5" />
          <line x1="48" y1="176" x2="424" y2="176" stroke="var(--line)" strokeWidth="1.5" />
          {/* Original loss line */}
          <line x1="48" y1={yFor(16)} x2="420" y2={yFor(16)} stroke="var(--muted)" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
          <text x="418" y={yFor(16) - 4} textAnchor="end" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            start loss = 16
          </text>

          {[0, 16, 32, 48].map((tick) => (
            <text key={tick} x="41" y={yFor(tick) + 3} textAnchor="end" fill="var(--muted)" fontSize="8.8" fontFamily="JetBrains Mono, monospace">
              {tick}
            </text>
          ))}
          {[1, 2, 3, 4, 5, 6].map((w) => (
            <g key={w}>
              <line x1={xFor(w)} y1="176" x2={xFor(w)} y2="181" stroke="var(--muted)" />
              <text x={xFor(w)} y="193" textAnchor="middle" fill={w === 3 ? 'var(--ochre)' : 'var(--muted)'} fontSize="9" fontWeight={w === 3 ? 750 : 500} fontFamily="JetBrains Mono, monospace">
                {w}
              </text>
            </g>
          ))}
          <text x="236" y="207" textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">
            Weight (w)
          </text>

          {/* Parabola */}
          <path d={curveD} fill="none" stroke="var(--slate)" strokeWidth="2.4" />

          {/* Minimum marker */}
          <line x1={xFor(3)} y1={yFor(0)} x2={xFor(3)} y2="176" stroke="var(--ochre)" strokeWidth="1.5" />
          <circle cx={xFor(3)} cy={yFor(0)} r="5.5" fill="var(--surface)" stroke="var(--ochre)" strokeWidth="2" />
          <text x={xFor(3)} y="165" textAnchor="middle" fill="var(--ochre)" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            min (3, 0)
          </text>

          {/* Step arc */}
          {rate > 0 && (
            <FlowPath
              id="grad-step"
              d={arrowD}
              tone={stepTone}
              duration="1.6s"
            />
          )}

          {/* Old weight */}
          <circle cx={xFor(oldWeight)} cy={yFor(16)} r="6" fill="var(--slate)" stroke="var(--surface)" strokeWidth="2" />
          <text x={xFor(oldWeight)} y={yFor(16) + 18} textAnchor="middle" fill="var(--slate)" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            old (1)
          </text>

          {/* New weight */}
          <circle
            cx={xFor(Math.min(maxW, nextWeight))}
            cy={yFor(loss)}
            r="6.5"
            fill={overshot ? 'var(--accent-strong)' : exact ? 'var(--ochre)' : 'var(--sage)'}
            stroke="var(--surface)"
            strokeWidth="2"
          />
          <text
            x={Math.min(395, Math.max(82, xFor(nextWeight)))}
            y={Math.max(22, yFor(loss) - 12)}
            textAnchor="middle"
            fill={overshot ? 'var(--accent-strong)' : exact ? 'var(--ochre)' : 'var(--sage)'}
            fontSize="8.8"
            fontWeight="750"
            fontFamily="JetBrains Mono, monospace"
          >
            new ({nextWeight.toFixed(2)})
          </text>
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Old → New weight', value: `1 → ${nextWeight.toFixed(2)}`, tone: stepTone },
          { label: 'Prediction (2×w)', value: prediction.toFixed(2), tone: 'slate' },
          { label: 'Squared error', value: loss.toFixed(2), tone: stepTone },
          { label: 'Gradient', value: '−16', tone: 'muted' },
        ]}
      />
      <p className="viz-note">
        The starting error was 16.{' '}
        {overshot
          ? 'The step crossed past weight 5.0, overshooting the valley and increasing error.'
          : exact
            ? 'This step size landed right on the minimum weight 3.0 with loss 0.'
            : rate === 0
              ? 'With learning rate 0, the weight does not move.'
              : 'Because the gradient is negative, subtracting a scaled fraction pushes weight right toward 3.0.'}
      </p>
    </figure>
  )
}

export function BatchEpochVisual() {
  const [keepPartial, setKeepPartial] = useState(true)
  const [epochs, setEpochs] = useState(3)
  const fullBatches = 6
  const updatesPerEpoch = fullBatches + (keepPartial ? 1 : 0)
  const totalUpdates = updatesPerEpoch * epochs
  const seenPerEpoch = keepPartial ? 100 : 96

  return (
    <figure className="viz-card">
      <figcaption>100 Classroom Chart Photos · Batch Size 16</figcaption>
      <div className="viz-tabs" role="group" aria-label="Partial batch mode">
        <button
          type="button"
          className="viz-tab"
          aria-pressed={keepPartial}
          onClick={() => setKeepPartial(true)}
        >
          Keep partial batch (7 / epoch)
        </button>
        <button
          type="button"
          className="viz-tab"
          aria-pressed={!keepPartial}
          onClick={() => setKeepPartial(false)}
        >
          Drop last 4 (6 / epoch)
        </button>
      </div>

      <label className="lab-range">
        Epochs: {epochs}
        <input
          type="range"
          min="1"
          max="3"
          value={epochs}
          onChange={(event) => setEpochs(Number(event.target.value))}
        />
      </label>

      <IllustrationStage
        label="One epoch batching pipeline"
        surface="dots"
        legend={[
          { tone: 'sage', label: 'Full batch (16 photos → 1 update)' },
          { tone: 'ochre', label: 'Partial batch (4 photos → 1 update)' },
          { tone: 'muted', label: 'Dropped remainder (0 updates)' },
        ]}
      >
        <svg viewBox="0 0 460 116" className="illust-svg" role="img" aria-label={`100 photos split into 6 full batches of 16 and ${keepPartial ? '1 partial batch of 4 kept' : '4 photos dropped'}, giving ${totalUpdates} updates across ${epochs} epochs`}>
          <IllustNode x={64} y={48} icon="folder" title="100 photos" sub="shuffled" tone="slate" iconSize={38} />
          <FlowPath id="be-1" d="M 94 48 L 178 48" tone="slate" label="slice by 16" labelX={136} labelY={34} duration="1.7s" packetCount={2} />
          <IllustNode x={220} y={48} icon="tray" title="6 × 16 + 4" sub={`${updatesPerEpoch} batches`} tone={keepPartial ? 'ochre' : 'sage'} iconSize={38} />
          <FlowPath id="be-2" d="M 254 48 L 352 48" tone="sage" label={`× ${epochs} epoch${epochs > 1 ? 's' : ''}`} labelX={303} labelY={34} duration="1.5s" packetCount={keepPartial ? 2 : 1} />
          <IllustNode x={392} y={48} icon="cpu" title={`${totalUpdates} updates`} sub="weight steps" tone="sage" badge={`${updatesPerEpoch}/ep`} iconSize={38} />
        </svg>
      </IllustrationStage>

      <div className="dl-batch-slots" aria-label="Batches inside one epoch">
        {Array.from({ length: fullBatches }, (_, i) => (
          <div key={i} className="dl-batch-slot" data-state="full">
            <span>Batch {i + 1}</span>
            <div className="dl-dot-grid" aria-hidden="true">
              {Array.from({ length: 16 }, (_, d) => <i key={d} />)}
            </div>
            <span>16 · step {i + 1}</span>
          </div>
        ))}
        <div className="dl-batch-slot" data-state={keepPartial ? 'partial' : 'dropped'}>
          <span>Batch 7</span>
          <div className="dl-dot-grid" aria-hidden="true">
            {Array.from({ length: 16 }, (_, d) => (
              <i key={d} data-empty={d >= 4} />
            ))}
          </div>
          <span>{keepPartial ? '4 · step 7' : '4 skipped'}</span>
        </div>
      </div>

      <TelemetryStrip
        metrics={[
          { label: 'Photos / epoch', value: `${seenPerEpoch} / 100`, tone: keepPartial ? 'sage' : 'ochre' },
          { label: 'Updates / epoch', value: `${updatesPerEpoch}`, tone: 'slate' },
          { label: `Total (${epochs} ep)`, value: `${totalUpdates}`, tone: 'sage' },
        ]}
      />
      <p className="viz-note">
        {keepPartial
          ? `Keeping the remaining 4 photos ensures every image trains the model once per epoch, giving ${updatesPerEpoch} updates/epoch (${totalUpdates} total).`
          : `Dropping the partial batch keeps every gradient estimate the same size (16 photos), leaving ${totalUpdates} total updates and 4 unused photos per epoch.`}
      </p>
    </figure>
  )
}

export function OverfittingVisual() {
  const [epoch, setEpoch] = useState(5)
  const [showReg, setShowReg] = useState(false)

  const xFor = (ep: number) => 52 + ((ep - 1) / 11) * 366
  const yFor = (loss: number) => 182 - (loss / 1.05) * 144

  const lineD = (vals: readonly number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i + 1).toFixed(1)} ${yFor(v).toFixed(1)}`).join(' ')

  const tr = TRAIN_LOSS[epoch - 1]
  const va = VAL_LOSS[epoch - 1]
  const gap = va - tr
  const state = epoch <= 3 ? 'Learning fast' : epoch === 5 ? 'Best checkpoint' : epoch > 5 ? 'Overfitting' : 'Improving'
  const stateTone = epoch === 5 ? 'sage' : epoch > 5 ? 'accent' : 'ochre'

  return (
    <figure className="viz-card">
      <figcaption>Training vs Validation Loss Across 12 Epochs</figcaption>
      <div className="viz-tabs" role="group" aria-label="Overfitting chart controls">
        {[1, 5, 12].map((ep) => (
          <button
            key={ep}
            type="button"
            className="viz-tab"
            aria-pressed={epoch === ep}
            onClick={() => setEpoch(ep)}
          >
            Epoch {ep}{ep === 5 ? ' (best)' : ''}
          </button>
        ))}
        <button
          type="button"
          className="viz-tab"
          aria-pressed={showReg}
          onClick={() => setShowReg((v) => !v)}
        >
          {showReg ? 'Hide regularized curve' : 'Overlay dropout guide'}
        </button>
      </div>

      <label className="lab-range">
        Inspect epoch: {epoch}
        <input
          type="range"
          min="1"
          max="12"
          value={epoch}
          onChange={(event) => setEpoch(Number(event.target.value))}
        />
      </label>

      <IllustrationStage
        label="Generalization curve"
        surface="blueprint"
        animated={false}
        legend={[
          { tone: 'slate', label: 'Training loss' },
          { tone: 'accent', label: 'Validation loss' },
          { tone: 'sage', label: 'Chosen checkpoint (Epoch 5)' },
          ...(showReg ? [{ tone: 'ochre' as const, label: 'Illustrative dropout + weight decay' }] : []),
        ]}
      >
        <svg viewBox="0 0 460 218" className="illust-svg" role="img" aria-label={`Training and validation loss curves. Epoch ${epoch}: training ${tr.toFixed(2)}, validation ${va.toFixed(2)}`}>
          {/* Overfitting zone shading */}
          <rect x={xFor(5)} y="34" width={xFor(12) - xFor(5)} height="148" fill="var(--note-bg)" opacity="0.55" />
          <text x={(xFor(5) + xFor(12)) / 2} y="48" textAnchor="middle" fill="var(--accent-strong)" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            OVERFITTING ZONE
          </text>

          {/* Axes */}
          <line x1="52" y1="34" x2="52" y2="182" stroke="var(--line)" strokeWidth="1.5" />
          <line x1="52" y1="182" x2="424" y2="182" stroke="var(--line)" strokeWidth="1.5" />
          {[0, 0.25, 0.5, 0.75, 1.0].map((tick) => (
            <g key={tick}>
              <line x1="47" y1={yFor(tick)} x2="52" y2={yFor(tick)} stroke="var(--muted)" />
              <text x="42" y={yFor(tick) + 3} textAnchor="end" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                {tick.toFixed(2)}
              </text>
            </g>
          ))}
          {[1, 3, 5, 8, 10, 12].map((ep) => (
            <g key={ep}>
              <line x1={xFor(ep)} y1="182" x2={xFor(ep)} y2="187" stroke="var(--muted)" />
              <text x={xFor(ep)} y="199" textAnchor="middle" fill={ep === 5 ? 'var(--sage)' : 'var(--muted)'} fontSize="8.8" fontWeight={ep === 5 ? 750 : 500} fontFamily="JetBrains Mono, monospace">
                {ep}
              </text>
            </g>
          ))}
          <text x="235" y="213" textAnchor="middle" fill="var(--muted)" fontSize="9.2" fontFamily="JetBrains Mono, monospace">
            Epoch
          </text>

          {/* Best checkpoint vertical line */}
          <line x1={xFor(5)} y1="34" x2={xFor(5)} y2="182" stroke="var(--sage)" strokeWidth="1.8" strokeDasharray="4 3" />
          <rect x={xFor(5) - 34} y="16" width="68" height="17" rx="8.5" fill="var(--sage)" />
          <text x={xFor(5)} y="27.5" textAnchor="middle" fill="var(--on-accent)" fontSize="8.2" fontWeight="750" fontFamily="JetBrains Mono, monospace">
            BEST · EP 5
          </text>

          {/* Curves */}
          <path d={lineD(TRAIN_LOSS)} fill="none" stroke="var(--slate)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d={lineD(VAL_LOSS)} fill="none" stroke="var(--accent-strong)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {showReg && (
            <path d={lineD(REG_VAL_LOSS)} fill="none" stroke="var(--ochre)" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
          )}

          {/* Selected epoch cursor */}
          <line x1={xFor(epoch)} y1="34" x2={xFor(epoch)} y2="182" stroke="var(--strong)" strokeWidth="1" opacity="0.35" />
          <circle cx={xFor(epoch)} cy={yFor(tr)} r="5.5" fill="var(--slate)" stroke="var(--surface)" strokeWidth="2" />
          <circle cx={xFor(epoch)} cy={yFor(va)} r="5.5" fill="var(--accent-strong)" stroke="var(--surface)" strokeWidth="2" />
          {/* Key table labels */}
          <text x={xFor(1) + 6} y={yFor(0.96) + 12} fill="var(--accent-strong)" fontSize="8.3" fontWeight="650" fontFamily="JetBrains Mono, monospace">0.96</text>
          <text x={xFor(5) - 6} y={yFor(0.40) - 9} textAnchor="end" fill="var(--sage)" fontSize="8.3" fontWeight="750" fontFamily="JetBrains Mono, monospace">0.40</text>
          <text x={xFor(12) - 4} y={yFor(0.72) - 9} textAnchor="end" fill="var(--accent-strong)" fontSize="8.3" fontWeight="700" fontFamily="JetBrains Mono, monospace">0.72</text>
          <text x={xFor(12) - 4} y={yFor(0.06) - 8} textAnchor="end" fill="var(--slate)" fontSize="8.3" fontWeight="700" fontFamily="JetBrains Mono, monospace">0.06</text>
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Training loss', value: tr.toFixed(2), tone: 'slate' },
          { label: 'Validation loss', value: va.toFixed(2), tone: stateTone },
          { label: 'Generalization gap', value: `+${gap.toFixed(2)}`, tone: gap > 0.25 ? 'accent' : 'sage' },
          { label: 'Status', value: state, tone: stateTone },
        ]}
      />
      <p className="viz-note">
        Training loss keeps improving all the way to 0.06, yet validation loss climbs back to 0.72 after epoch 5. Saving the checkpoint with the lowest validation loss protects performance on unseen classroom photos.
      </p>
    </figure>
  )
}

type Phase = 'load' | 'head' | 'finetune'

export function TransferLearningVisual() {
  const [phase, setPhase] = useState<Phase>('head')
  const config = {
    load: {
      title: 'Phase 1: Load pretrained model',
      earlyTrainable: false,
      lastTrainable: false,
      headTrainable: false,
      headTitle: 'Original head',
      headSub: '1,000 classes',
      scope: 'None (setup only)',
      lr: '0 (not training)',
      note: 'Match the original resizing and normalization before swapping the prediction head.',
    },
    head: {
      title: 'Phase 2: Train new 3-bin head',
      earlyTrainable: false,
      lastTrainable: false,
      headTrainable: true,
      headTitle: 'New bin head',
      headSub: '3 classes',
      scope: 'Head only',
      lr: 'Standard (e.g., 1e-3)',
      note: 'Backbone weights stay locked so early stripe and edge filters survive noisy first gradients on 600 photos.',
    },
    finetune: {
      title: 'Phase 3: Fine-tune final block',
      earlyTrainable: false,
      lastTrainable: true,
      headTrainable: true,
      headTitle: 'New bin head',
      headSub: '3 classes',
      scope: 'Last block + head',
      lr: 'Small (e.g., 1e-4)',
      note: 'Unfreeze only the last backbone block with a smaller learning rate so higher-level shapes specialize for recycling bins.',
    },
  }[phase]

  return (
    <figure className="viz-card">
      <figcaption>Which Weights Change in Each Transfer Learning Phase?</figcaption>
      <div className="viz-tabs" role="group" aria-label="Transfer learning phase">
        {([
          ['load', '1. Load model'],
          ['head', '2. Train new head'],
          ['finetune', '3. Fine-tune'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="viz-tab"
            aria-pressed={phase === key}
            onClick={() => setPhase(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <IllustrationStage
        label={config.title}
        surface="dots"
        legend={[
          { tone: 'slate', label: 'Frozen weights (locked)' },
          { tone: 'accent', label: 'Trainable weights (updated)' },
          { tone: 'sage', label: 'Forward image features' },
        ]}
      >
        <svg viewBox="0 0 460 176" className="illust-svg" role="img" aria-label={`${config.title}. Trainable scope: ${config.scope}`}>
          {/* Forward pass */}
          <IllustNode x={50} y={70} icon="photo" title="Bin photo" sub="600 imgs" tone="sage" iconSize={36} />
          <FlowPath id="tl-f1" d="M 78 70 L 118 70" tone="sage" duration="1.7s" />
          <IllustNode
            x={152}
            y={70}
            icon="lock"
            title="Early layers"
            sub="edges, stripes"
            badge="FROZEN"
            tone="slate"
            active={false}
            iconSize={36}
          />
          <FlowPath id="tl-f2" d="M 184 70 L 228 70" tone="sage" duration="1.7s" />
          <IllustNode
            x={262}
            y={70}
            icon={config.lastTrainable ? 'cpu' : 'lock'}
            title="Last block"
            sub="bin shapes"
            badge={config.lastTrainable ? 'TRAINABLE' : 'FROZEN'}
            tone={config.lastTrainable ? 'accent' : 'slate'}
            active={config.lastTrainable}
            iconSize={36}
          />
          <FlowPath id="tl-f3" d="M 294 70 L 344 70" tone="sage" duration="1.7s" />
          <IllustNode
            x={382}
            y={70}
            icon={config.headTrainable ? 'worker' : 'server'}
            title={config.headTitle}
            sub={config.headSub}
            badge={config.headTrainable ? 'TRAINABLE' : 'FIXED'}
            tone={config.headTrainable ? 'accent' : 'slate'}
            active={config.headTrainable}
            iconSize={36}
          />

          {/* Backward gradient boundary */}
          {config.headTrainable && (
            <FlowPath
              id="tl-grad-head"
              d="M 412 128 L 352 128"
              tone="accent"
              label="gradient updates"
              labelX={382}
              labelY={148}
              duration="1.5s"
            />
          )}
          {config.lastTrainable ? (
            <FlowPath
              id="tl-grad-last"
              d="M 346 128 L 238 128"
              tone="accent"
              label="small LR"
              labelX={292}
              labelY={148}
              duration="1.8s"
            />
          ) : (
            <FlowPath
              id="tl-grad-stop1"
              d="M 342 128 L 246 128"
              tone="muted"
              active={false}
              dashed
              label="stopped"
              labelX={294}
              labelY={148}
            />
          )}
          <FlowPath
            id="tl-grad-stop2"
            d="M 222 128 L 128 128"
            tone="muted"
            active={false}
            dashed
            label="frozen"
            labelX={175}
            labelY={148}
          />
          <line
            x1={config.lastTrainable ? 228 : 346}
            y1="26"
            x2={config.lastTrainable ? 228 : 346}
            y2="140"
            stroke="var(--accent-strong)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            opacity={config.headTrainable ? 0.7 : 0}
          />
        </svg>
      </IllustrationStage>

      <TelemetryStrip
        metrics={[
          { label: 'Trainable scope', value: config.scope, tone: config.headTrainable ? 'accent' : 'slate' },
          { label: 'Learning rate', value: config.lr, tone: 'ochre' },
          { label: 'Dataset', value: '600 bin photos', tone: 'sage' },
        ]}
      />
      <p className="viz-note">{config.note}</p>
    </figure>
  )
}
