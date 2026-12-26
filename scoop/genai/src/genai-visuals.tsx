import { useState } from 'react'

type RagStage = 'ingest' | 'retrieve' | 'rerank' | 'generate'

const RAG_STAGES: Record<RagStage, {
  label: string
  queryState: string
  chunks: Array<{ id: string; text: string; score: string; zone: 'active' | 'found' | 'mid' | 'discard' }>
  promptNote: string
  hud: Array<[string, string]>
}> = {
  ingest: {
    label: '1. Ingest & Embed',
    queryState: 'Offline indexing — no user query yet',
    chunks: [
      { id: 'Chunk A', text: 'Refund policy: full refund within 30 days of delivery.', score: 'vec [0.14, 0.82, -0.31]', zone: 'active' },
      { id: 'Chunk B', text: 'Shipping guide: express orders arrive in 2 business days.', score: 'vec [-0.42, 0.19, 0.77]', zone: 'active' },
      { id: 'Chunk C', text: 'Return label: download inside Order History before day 30.', score: 'vec [0.19, 0.79, -0.25]', zone: 'active' },
      { id: 'Chunk D', text: 'Holiday hours: warehouse closed on Sunday and New Year.', score: 'vec [-0.61, -0.11, 0.34]', zone: 'active' },
    ],
    promptNote: 'Documents are split into overlapping chunks, converted into dense vectors, and stored in a vector index alongside keyword metadata.',
    hud: [
      ['Pipeline Mode', 'Offline Index Build'],
      ['Vector Store', '4 chunks indexed'],
      ['LLM Call', 'None yet'],
    ],
  },
  retrieve: {
    label: '2. Retrieve (Top-K)',
    queryState: 'User Query: "Can I get my money back after 14 days?"',
    chunks: [
      { id: 'Chunk A', text: 'Refund policy: full refund within 30 days of delivery.', score: 'sim 0.91 · keep', zone: 'found' },
      { id: 'Chunk C', text: 'Return label: download inside Order History before day 30.', score: 'sim 0.74 · keep', zone: 'mid' },
      { id: 'Chunk B', text: 'Shipping guide: express orders arrive in 2 business days.', score: 'sim 0.68 · keep', zone: 'mid' },
      { id: 'Chunk D', text: 'Holiday hours: warehouse closed on Sunday and New Year.', score: 'sim 0.21 · drop', zone: 'discard' },
    ],
    promptNote: 'The query is embedded with the same model. Vector + BM25 search quickly casts a wide net and fetches the top 3 candidate chunks.',
    hud: [
      ['Stage', 'Hybrid Recall (Top-K)'],
      ['Candidates', '3 of 4 kept'],
      ['Goal', 'High recall, fast lookup'],
    ],
  },
  rerank: {
    label: '3. Rerank',
    queryState: 'Cross-encoder scores (Query, Chunk) pairs together',
    chunks: [
      { id: 'Chunk A', text: 'Refund policy: full refund within 30 days of delivery.', score: 'rerank 0.98 · #1', zone: 'found' },
      { id: 'Chunk C', text: 'Return label: download inside Order History before day 30.', score: 'rerank 0.89 · #2', zone: 'found' },
      { id: 'Chunk B', text: 'Shipping guide: express orders arrive in 2 business days.', score: 'rerank 0.18 · drop', zone: 'discard' },
      { id: 'Chunk D', text: 'Holiday hours: warehouse closed on Sunday and New Year.', score: 'filtered earlier', zone: 'discard' },
    ],
    promptNote: 'A slower, more accurate reranker reads the question and each candidate chunk side by side, promoting true answers and dropping look-alike noise.',
    hud: [
      ['Stage', 'Cross-Encoder Rerank'],
      ['Promoted', '2 high-signal chunks'],
      ['Noise Cut', 'Chunk B dropped'],
    ],
  },
  generate: {
    label: '4. Generate with Citations',
    queryState: 'Prompt = System Rules + [Chunk A, Chunk C] + User Query',
    chunks: [
      { id: 'Prompt', text: 'Answer only from context and cite [A] or [C].', score: 'injected', zone: 'active' },
      { id: 'Context', text: '[A] Full refund within 30 days. [C] Label in Order History.', score: 'grounded', zone: 'found' },
      { id: 'Answer', text: 'Yes, you qualify for a full refund within 30 days [A]. Download your return label in Order History [C].', score: 'cited', zone: 'found' },
    ],
    promptNote: 'The LLM synthesizes a crisp answer strictly from the reranked chunks and attaches inline citations so users can verify every claim.',
    hud: [
      ['Grounding', 'Strictly from [A], [C]'],
      ['Citations', '2 inline links'],
      ['Hallucination Risk', 'Low (verifiable)'],
    ],
  },
}

export function RagPipelineVisual() {
  const [stage, setStage] = useState<RagStage>('ingest')
  const cur = RAG_STAGES[stage]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>End-to-End RAG Pipeline Flow</strong>
        <div className="viz-tabs" role="group" aria-label="RAG pipeline stage">
          {(Object.keys(RAG_STAGES) as RagStage[]).map((key) => (
            <button
              key={key}
              type="button"
              className="viz-tab"
              aria-pressed={stage === key}
              onClick={() => setStage(key)}
            >
              {RAG_STAGES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="arr-cell" data-zone="active" style={{ textAlign: 'left', padding: '8px 12px', marginBottom: 8 }}>
        <small>FLOW INPUT</small>
        <strong style={{ fontSize: 12.5 }}>{cur.queryState}</strong>
      </div>

      <div style={{ display: 'grid', gap: 6 }}>
        {cur.chunks.map((c) => (
          <div
            key={c.id}
            className="arr-cell"
            data-zone={c.zone}
            style={{
              textAlign: 'left',
              padding: '9px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <small>{c.id}</small>
              <strong style={{ fontSize: 12.5, display: 'block' }}>{c.text}</strong>
            </div>
            <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', opacity: 0.9 }}>
              {c.score}
            </span>
          </div>
        ))}
      </div>

      <dl className="viz-hud">
        {cur.hud.map(([label, val]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>

      <p className="viz-note">{cur.promptNote}</p>
    </figure>
  )
}

type TempKey = 'greedy' | 'balanced' | 'creative'

const TEMP_DATA: Record<TempKey, {
  label: string
  temp: string
  behavior: string
  topPNote: string
  tokens: Array<{ word: string; prob: number; zone: 'found' | 'mid' | 'active' | 'discard' }>
}> = {
  greedy: {
    label: 'temp = 0.0 (Greedy)',
    temp: '0.0',
    behavior: 'Deterministic — always picks the single highest-probability token',
    topPNote: 'Ideal for JSON extraction, classification, and factual lookups.',
    tokens: [
      { word: 'Paris', prob: 100, zone: 'found' },
      { word: 'Lyon', prob: 0, zone: 'discard' },
      { word: 'Nice', prob: 0, zone: 'discard' },
      { word: 'mars', prob: 0, zone: 'discard' },
    ],
  },
  balanced: {
    label: 'temp = 0.7 (Balanced)',
    temp: '0.7',
    behavior: 'Natural variety — favors likely answers while allowing subtle phrasing shifts',
    topPNote: 'Great default for chat assistants, summaries, and explanations.',
    tokens: [
      { word: 'Paris', prob: 72, zone: 'found' },
      { word: 'Lyon', prob: 16, zone: 'mid' },
      { word: 'Nice', prob: 9, zone: 'active' },
      { word: 'mars', prob: 3, zone: 'discard' },
    ],
  },
  creative: {
    label: 'temp = 1.4 (Creative)',
    temp: '1.4',
    behavior: 'Flattened distribution — rare, surprising tokens gain real chance of selection',
    topPNote: 'Fun for brainstorming, risky for factual answers or strict schemas.',
    tokens: [
      { word: 'Paris', prob: 38, zone: 'found' },
      { word: 'Lyon', prob: 26, zone: 'mid' },
      { word: 'Nice', prob: 20, zone: 'active' },
      { word: 'mars', prob: 16, zone: 'discard' },
    ],
  },
}

export function SamplingTempVisual() {
  const [preset, setPreset] = useState<TempKey>('balanced')
  const cur = TEMP_DATA[preset]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Illustrative Next-Token Probabilities (&quot;The capital of France is ___&quot;)</strong>
        <div className="viz-tabs" role="group" aria-label="Temperature setting">
          {(Object.keys(TEMP_DATA) as TempKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className="viz-tab"
              aria-pressed={preset === key}
              onClick={() => setPreset(key)}
            >
              {TEMP_DATA[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="arr-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'end', gap: 10 }}>
        {cur.tokens.map((t) => (
          <div
            key={t.word}
            className="arr-cell"
            data-zone={t.zone}
            style={{
              padding: '10px 8px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              gap: 6,
            }}
          >
            <div
              style={{
                width: '100%',
                height: 84,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '72%',
                  height: `${t.prob}%`,
                  borderRadius: 6,
                  background: 'currentColor',
                  opacity: t.prob === 0 ? 0.18 : 0.72,
                }}
              />
            </div>
            <strong style={{ fontSize: 13 }}>{t.word}</strong>
            <small style={{ fontFamily: 'var(--font-mono)' }}>{t.prob}%</small>
          </div>
        ))}
      </div>

      <dl className="viz-hud">
        <div><dt>Temperature</dt><dd>{cur.temp}</dd></div>
        <div><dt>Sampling Style</dt><dd>{cur.behavior}</dd></div>
      </dl>

      <p className="viz-note">{cur.topPNote} Top-p can further restrict the choices by cumulative probability.</p>
    </figure>
  )
}

type ApproachKey = 'prompt' | 'rag' | 'finetune'

const APPROACH_DATA: Record<ApproachKey, {
  label: string
  freshFacts: { value: string; zone: 'found' | 'mid' | 'discard' }
  styleFormat: { value: string; zone: 'found' | 'mid' | 'discard' }
  cost: { value: string; zone: 'found' | 'mid' | 'discard' }
  updateSpeed: { value: string; zone: 'found' | 'mid' | 'discard' }
  whenToUse: string
}> = {
  prompt: {
    label: 'Prompting',
    freshFacts: { value: 'Low (limited to training cutoff + pasted text)', zone: 'discard' },
    styleFormat: { value: 'Good (instructions + few-shot examples)', zone: 'mid' },
    cost: { value: 'Lowest (zero training or index infra)', zone: 'found' },
    updateSpeed: { value: 'Instant (edit prompt in seconds)', zone: 'found' },
    whenToUse: 'Start here first! Best for prototyping, summarizing user-supplied text, and light formatting rules.',
  },
  rag: {
    label: 'RAG',
    freshFacts: { value: 'Excellent (live DBs, docs, and citations)', zone: 'found' },
    styleFormat: { value: 'Good (follows system prompt + examples)', zone: 'mid' },
    cost: { value: 'Medium (embeddings + vector store)', zone: 'mid' },
    updateSpeed: { value: 'Fast (re-index changed docs in seconds)', zone: 'found' },
    whenToUse: 'Best when answers depend on private, changing, or auditable facts that need inline citations.',
  },
  finetune: {
    label: 'Fine-Tuning',
    freshFacts: { value: 'Poor (facts drift & still hallucinate)', zone: 'discard' },
    styleFormat: { value: 'Excellent (deep tone, syntax, domain habits)', zone: 'found' },
    cost: { value: 'High (curated dataset + GPU training runs)', zone: 'discard' },
    updateSpeed: { value: 'Slow (retrain & re-eval every update)', zone: 'discard' },
    whenToUse: 'Best for teaching a model a specialized style, strict output behavior, or distilling a large prompt into a smaller fast model.',
  },
}

export function ApproachChooserVisual() {
  const [choice, setChoice] = useState<ApproachKey>('rag')
  const cur = APPROACH_DATA[choice]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Prompting vs RAG vs Fine-Tuning</strong>
        <div className="viz-tabs" role="group" aria-label="Customization approach">
          {(Object.keys(APPROACH_DATA) as ApproachKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className="viz-tab"
              aria-pressed={choice === key}
              onClick={() => setChoice(key)}
            >
              {APPROACH_DATA[key].label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
        <div className="arr-cell" data-zone={cur.freshFacts.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
          <small>FRESH FACTS</small>
          <strong style={{ fontSize: 12.5 }}>{cur.freshFacts.value}</strong>
        </div>
        <div className="arr-cell" data-zone={cur.styleFormat.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
          <small>STYLE &amp; FORMAT</small>
          <strong style={{ fontSize: 12.5 }}>{cur.styleFormat.value}</strong>
        </div>
        <div className="arr-cell" data-zone={cur.cost.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
          <small>COST</small>
          <strong style={{ fontSize: 12.5 }}>{cur.cost.value}</strong>
        </div>
        <div className="arr-cell" data-zone={cur.updateSpeed.zone} style={{ textAlign: 'left', padding: '10px 12px' }}>
          <small>UPDATE SPEED</small>
          <strong style={{ fontSize: 12.5 }}>{cur.updateSpeed.value}</strong>
        </div>
      </div>

      <p className="viz-note">{cur.whenToUse}</p>
    </figure>
  )
}
