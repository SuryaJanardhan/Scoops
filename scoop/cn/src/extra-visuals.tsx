import { IllustrationStage, FlowPath, IllustNode } from '@scoops/core/illustrations'
import { useState } from 'react'

export function CongestionSawtooth() {
  const [loss, setLoss] = useState<'dupack' | 'timeout'>('dupack')
  const pts = loss === 'dupack'
    ? [[0, 1], [1, 2], [2, 4], [3, 8], [4, 9], [5, 10], [6, 11], [7, 12], [8, 6], [9, 7], [10, 8], [11, 9]]
    : [[0, 1], [1, 2], [2, 4], [3, 8], [4, 9], [5, 10], [6, 11], [7, 12], [8, 1], [9, 2], [10, 4], [11, 6]]
  const px = (r: number) => 36 + r * 44
  const py = (w: number) => 150 - w * 10
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>TCP Congestion Window (<code>cwnd</code> vs RTT)</strong>
      <div className="viz-tabs" role="group" aria-label="Loss signal">
        <button type="button" className="viz-tab" aria-pressed={loss === 'dupack'} onClick={() => setLoss('dupack')}>3 Dup ACKs (Fast Recovery)</button>
        <button type="button" className="viz-tab" aria-pressed={loss === 'timeout'} onClick={() => setLoss('timeout')}>Timeout (Hard Reset)</button>
      </div>
    </div>
    <svg viewBox="0 0 560 175" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <line x1="36" y1="150" x2="530" y2="150" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="36" y1="20" x2="36" y2="150" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="36" y1={py(loss === 'dupack' ? 8 : 6)} x2="530" y2={py(loss === 'dupack' ? 8 : 6)} stroke="var(--ochre)" strokeDasharray="5 4" />
      <text x="44" y={py(loss === 'dupack' ? 8 : 6) - 5} fill="var(--ochre)" fontSize="10.5">ssthresh = {loss === 'dupack' ? '8 (initial)' : '6 (halved after loss)'}</text>
      <polyline fill="none" stroke="var(--accent-strong)" strokeWidth="2.5" points={pts.map(([r, w]) => `${px(r)},${py(w)}`).join(' ')} />
      {pts.map(([r, w]) => <circle key={r} cx={px(r)} cy={py(w)} r="3.5" fill={r === 8 ? 'var(--accent)' : 'var(--sage)'} />)}
      <text x={px(8)} y={py(pts[8][1]) + 15} textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">loss @ RTT 8</text>
    </svg>
    <dl className="viz-hud">
      <div><dt>Signal</dt><dd>{loss === 'dupack' ? '3 Duplicate ACKs' : 'RTO Timeout'}</dd></div>
      <div><dt>New cwnd</dt><dd>{loss === 'dupack' ? '6 MSS (halved)' : '1 MSS (reset)'}</dd></div>
      <div><dt>Next Phase</dt><dd>{loss === 'dupack' ? 'AIMD (+1 / RTT)' : 'Slow Start (×2 / RTT)'}</dd></div>
    </dl>
  </figure>
}

export function DnsTree() {
  const [cache, setCache] = useState<'cold' | 'warm'>('cold')
  const cold = cache === 'cold'
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>DNS Lookup Path: Cold vs Warm Cache</strong>
      <div className="viz-tabs" role="group" aria-label="DNS cache state">
        <button type="button" className="viz-tab" aria-pressed={cache === 'cold'} onClick={() => setCache('cold')}>Cold Cache</button>
        <button type="button" className="viz-tab" aria-pressed={cache === 'warm'} onClick={() => setCache('warm')}>Warm Cache</button>
      </div>
    </div>
    <p className="viz-note">A browser asks its resolver for www.example.test. The resolver can reuse a saved address while its time to live (TTL) is positive. Switch to Warm Cache to see which queries disappear.</p>
    <IllustrationStage label={cold ? 'Find the address' : 'Reuse the saved answer'}>
      <svg className="illust-svg" viewBox="0 0 420 292" role="img" aria-label={cold ? 'Resolver contacts the root, top-level domain and authoritative servers in order.' : 'The resolver returns its cached record directly.'}>
        <FlowPath id="browser-query" d="M78 122 H146" bidirectional label="DNS" labelX={111} labelY={105} />
        <IllustNode x={48} y={122} icon="client" title="Browser" iconSize={36} tone="sage"/>
        <IllustNode x={178} y={122} icon="server" title="Resolver" sub={cold?'Cache miss':'Cache hit'} iconSize={38} tone="accent"/>
        {['Root','.test','Authoritative'].map((title,i)=>{
          const y=36+i*100
          return <g key={title}>
            <FlowPath id={'lookup-'+i} d={`M209 122 C255 122 268 ${y} 326 ${y}`} active={cold} dashed={!cold} tone="ochre"
              label={cold?['1 · ask root','2 · ask .test','3 · get IP'][i]:'Skip'} labelX={267} labelY={[68,113,198][i]}/>
            <IllustNode x={360} y={y} icon="server" title={title} tone="ochre" active={cold} iconSize={32}/>
          </g>
        })}
      </svg>
    </IllustrationStage>
    <p role="status" className="viz-note">{cold?'The root refers the resolver to .test. That server identifies the authoritative server, which supplies 198.51.100.8.':'One minute later, the resolver already knows 198.51.100.8. It can reuse that answer for another 240 seconds.'}</p>
    <dl className="viz-hud">
      <div><dt>Queries Sent</dt><dd>{cache === 'cold' ? '4 including browser' : '1 to resolver'}</dd></div>
      <div><dt>TTL Behavior</dt><dd>{cache === 'cold' ? 'Stored for 300s' : 'Reused until TTL = 0'}</dd></div>
    </dl>
  </figure>
}
