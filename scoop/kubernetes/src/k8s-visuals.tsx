import { IllustrationStage, FlowPath, IllustNode } from '@scoops/core/illustrations'
import { useState } from 'react'

export function K8sReconcileVisual() {
  const [state, setState] = useState<'steady' | 'crash' | 'scale'>('steady')
  const info = {
    steady: { desired: 3, live: 3, action: 'In sync: controller sleeps until next event', pods: ['ok', 'ok', 'ok'] },
    crash: { desired: 3, live: 2, action: 'The controller requests a replacement. The scheduler picks a node.', pods: ['ok', 'ok', 'dead', 'new'] },
    scale: { desired: 4, live: 3, action: 'The fourth Pod is starting. Three are ready.', pods: ['ok', 'ok', 'ok', 'new'] },
  }[state]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Control Plane Reconciliation Loop</strong>
      <div className="viz-tabs" role="group" aria-label="Cluster state">
        <button type="button" className="viz-tab" aria-pressed={state === 'steady'} onClick={() => setState('steady')}>Steady (3/3)</button>
        <button type="button" className="viz-tab" aria-pressed={state === 'crash'} onClick={() => setState('crash')}>Remove a Pod</button>
        <button type="button" className="viz-tab" aria-pressed={state === 'scale'} onClick={() => setState('scale')}>Scale to 4</button>
      </div>
    </div>
    <p className="viz-note">Desired is the number requested. Ready counts the copies that can take traffic. Remove a Pod, then compare the two counts while the replacement starts.</p>
    <IllustrationStage label="From desired state to running Pods">
      <svg viewBox="0 0 400 234" className="illust-svg" role="img" aria-label={info.action}>
        <IllustNode x={70} y={39} icon="server" title="Control plane" sub={info.desired+' requested'} tone="accent" iconSize={35}/>
        <FlowPath id="assign" d="M104 39 H254" label="Schedule Pods" labelX={177} labelY={24}/>
        <IllustNode x={291} y={39} icon="worker" title="Worker nodes" sub={info.live+' ready'} tone="sage" iconSize={35}/>
        {info.pods.map((pod,index)=>{
          const x=200+(index-(info.pods.length-1)/2)*92
          return <g key={index}>
            <FlowPath id={'pod-'+index} d={`M291 93 V110 H${x} V137`} tone={pod==='new'?'ochre':'sage'} active={pod!=='dead'} dashed={pod==='dead'} />
            <IllustNode x={x} y={166} icon="pod" title={'Pod '+(index+1)} sub={pod==='new'?'Starting':pod==='dead'?'Removed':'Ready'} active={pod!=='dead'} tone={pod==='new'?'ochre':'sage'} iconSize={32} />
          </g>
        })}
      </svg>
    </IllustrationStage>
    <dl className="viz-hud">
      <div><dt>Desired (etcd)</dt><dd>{info.desired} replicas</dd></div>
      <div><dt>Live Ready</dt><dd>{info.live} replicas</dd></div>
      <div><dt>Controller Action</dt><dd>{info.action}</dd></div>
    </dl>
  </figure>
}

export function K8sServiceVisual() {
  const [type, setType] = useState<'ClusterIP' | 'NodePort' | 'LoadBalancer' | 'Ingress'>('Ingress')
  const paths = {
    ClusterIP: 'Pod A → api-svc:80 (internal virtual IP) → Ready Pod #1 / #2',
    NodePort: 'Browser → NodeIP:30080 → Service → Ready Pod #1 / #2',
    LoadBalancer: 'Browser → Cloud Public IP:80 → NodePort → Ready Pod #1 / #2',
    Ingress: 'Browser → HTTPS shop.test/api → Ingress Controller → api-svc → Ready Pod #1 / #2',
  }
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Traffic Routing: Service &amp; Ingress</strong>
      <div className="viz-tabs" role="group" aria-label="Exposure type">
        {(['ClusterIP', 'NodePort', 'LoadBalancer', 'Ingress'] as const).map((t) => (
          <button key={t} type="button" className="viz-tab" aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>
        ))}
      </div>
    </div>
    <div className="arr-cell" data-zone="found" style={{ textAlign: 'left', padding: '10px 12px' }}>
      <small>REQUEST PATH</small>
      <strong style={{ fontSize: 13 }}>{paths[type]}</strong>
    </div>
  </figure>
}

export function RolloutLab() {
  const [replaced, setReplaced] = useState(0)
  const [ready, setReady] = useState(false)
  const complete = replaced === 3
  const pods = Array.from({length:3},(_,i)=>i < replaced ? 'v2' : 'v1')
  return <figure className="viz-card">
    <figcaption>Update Three Replicas While Keeping Three Ready</figcaption>
    <p className="viz-note">The fourth slot is temporary. Make the new copy ready before retiring one old copy. Repeat until v2 serves all requests.</p>
    <div className="arr-bar">{pods.map((version,i)=><div className="arr-cell" key={i} data-zone={version==='v2'?'found':'active'}>
      <strong>{version}</strong><small>Ready</small></div>)}
      {!complete && <div className="arr-cell" data-zone={ready?'found':'mid'}><strong>v2</strong><small>{ready?'Ready':'Starting'}</small></div>}
    </div>
    <div className="viz-tabs">
      <button type="button" className="viz-tab" disabled={complete} onClick={()=>{
        if (ready) setReplaced(replaced+1)
        setReady(!ready)
      }}>{complete?'Rollout complete':ready?'Retire one v1 Pod':'Pass readiness check'}</button>
      <button type="button" className="viz-tab" onClick={()=>{setReplaced(0);setReady(false)}}>Restart example</button>
    </div>
    <p role="status" className="viz-note">{3+Number(ready)} ready · {3-replaced} old copies · {replaced+Number(ready)} new copies serving traffic.</p>
  </figure>
}
