import { useState } from 'react'

export function K8sReconcileVisual() {
  const [state, setState] = useState<'steady' | 'crash' | 'scale'>('crash')
  const info = {
    steady: { desired: 3, live: 3, action: 'In sync — controller sleeps until next event', pods: ['ok', 'ok', 'ok'] },
    crash: { desired: 3, live: 2, action: 'Drift detected (2 < 3) → schedules Pod #4!', pods: ['ok', 'ok', 'dead', 'new'] },
    scale: { desired: 4, live: 4, action: 'kubectl scale --replicas=4 → 1 new Pod scheduled', pods: ['ok', 'ok', 'ok', 'new'] },
  }[state]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Control Plane Reconciliation Loop</strong>
      <div className="viz-tabs" role="group" aria-label="Cluster state">
        <button type="button" className="viz-tab" aria-pressed={state === 'steady'} onClick={() => setState('steady')}>Steady (3/3)</button>
        <button type="button" className="viz-tab" aria-pressed={state === 'crash'} onClick={() => setState('crash')}>Pod Crashed!</button>
        <button type="button" className="viz-tab" aria-pressed={state === 'scale'} onClick={() => setState('scale')}>Scale to 4</button>
      </div>
    </div>
    <div className="arr-bar">
      {info.pods.map((p, i) => (
        <div key={i} className="arr-cell" data-zone={p === 'ok' ? 'found' : p === 'dead' ? 'discard' : 'mid'} style={{ minWidth: 96 }}>
          <small>Pod #{i + 1}</small>
          <strong style={{ fontSize: 12.5 }}>{p === 'ok' ? 'Running' : p === 'dead' ? 'Crashed' : 'Creating…'}</strong>
        </div>
      ))}
    </div>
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
