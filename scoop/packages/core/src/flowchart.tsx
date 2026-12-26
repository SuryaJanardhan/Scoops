export type FlowKind = 'step' | 'decision' | 'loop'

export interface FlowStep {
  readonly name: string
  readonly detail: string
  readonly kind?: FlowKind
}

export function Flowchart({ title, steps }: { title: string; steps: readonly FlowStep[] }) {
  return <figure className="flowchart">
    <figcaption>{title}</figcaption>
    <ol>
      {steps.map(({ name, detail, kind = 'step' }) => <li key={name} data-kind={kind}>
        {kind === 'decision' && <span className="flow-badge" aria-label="Decision branch">? Branch</span>}
        {kind === 'loop' && <span className="flow-badge" aria-label="Repeats until done">↺ Repeat</span>}
        <strong>{name}</strong>
        <span>{detail}</span>
      </li>)}
    </ol>
  </figure>
}
