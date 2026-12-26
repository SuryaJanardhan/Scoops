export interface FlowStep {
  readonly name: string
  readonly detail: string
}

export function Flowchart({ title, steps }: { title: string; steps: readonly FlowStep[] }) {
  return <figure className="flowchart">
    <figcaption>{title}</figcaption>
    <ol>
      {steps.map(({ name, detail }) => <li key={name}>
        <strong>{name}</strong>
        <span>{detail}</span>
      </li>)}
    </ol>
  </figure>
}
