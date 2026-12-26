import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export interface CodeSnippet {
  readonly label: string
  readonly code: string
}

export function CodeExamples({ items, heading = 'Commands & Code Examples' }: { items: readonly CodeSnippet[]; heading?: string }) {
  const [copied, setCopied] = useState<string>()

  async function copy(label: string, code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(label)
      window.setTimeout(() => setCopied((cur) => cur === label ? undefined : cur), 1400)
    } catch { /* clipboard may be blocked on insecure origins */ }
  }

  return <section className="lesson-section code-examples">
    <h2>{heading}</h2>
    <div className="snippet-list">
      {items.map(({ label, code }) => <div key={label} className="snippet-card">
        <div className="snippet-head">
          <span className="snippet-label">{label}</span>
          <button type="button" className="snippet-copy" onClick={() => copy(label, code)} aria-label={`Copy ${label}`}>
            {copied === label ? <><Check size={14} aria-hidden="true" /> Copied</> : <><Copy size={14} aria-hidden="true" /> Copy</>}
          </button>
        </div>
        <pre className="code-block"><code>{code}</code></pre>
      </div>)}
    </div>
  </section>
}
