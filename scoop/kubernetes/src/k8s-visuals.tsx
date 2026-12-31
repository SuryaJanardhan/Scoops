import { FlowPath, IllustNode, IllustrationStage, type LegendItem } from '@scoops/core/illustrations'
import { useState } from 'react'

type ReconcileState = 'steady' | 'crash' | 'scale'
type ServiceKind = 'ClusterIP' | 'NodePort' | 'LoadBalancer' | 'Ingress'
type RolloutState = 'steady' | 'starting' | 'failed' | 'surge' | 'complete'

const reconcileLegend: readonly LegendItem[] = [
  { tone: 'accent', label: 'Control plane' },
  { tone: 'sage', label: 'Ready (receives traffic)' },
  { tone: 'ochre', label: 'Running, not ready (0 traffic)' },
  { tone: 'muted', label: 'Removed Pod' },
]

export function K8sReconcileVisual() {
  const [state, setState] = useState<ReconcileState>('steady')
  const info = {
    steady: {
      desired: 3,
      running: 3,
      ready: 3,
      action: 'In sync: reg-deploy matches 3 Ready Pods. Controller waits for changes.',
      pods: [
        { name: 'reg-pod-1', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-2', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-3', status: 'Ready', mode: 'ready' as const },
      ],
    },
    crash: {
      desired: 3,
      running: 3,
      ready: 2,
      action: 'reg-pod-3 disappeared. Controller created reg-pod-4; scheduler placed it. Only 2 are Ready.',
      pods: [
        { name: 'reg-pod-1', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-2', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-3', status: 'Removed', mode: 'dead' as const },
        { name: 'reg-pod-4', status: 'Starting', mode: 'starting' as const },
      ],
    },
    scale: {
      desired: 4,
      running: 4,
      ready: 3,
      action: 'Desired raised to 4. reg-pod-4 is Running on a node, waiting to pass readiness.',
      pods: [
        { name: 'reg-pod-1', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-2', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-3', status: 'Ready', mode: 'ready' as const },
        { name: 'reg-pod-4', status: 'Starting', mode: 'starting' as const },
      ],
    },
  }[state]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Club Registration Reconciliation Loop (reg-deploy)</strong>
        <div className="viz-tabs" role="group" aria-label="Cluster state">
          <button type="button" className="viz-tab" aria-pressed={state === 'steady'} onClick={() => setState('steady')}>Steady (3/3)</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'crash'} onClick={() => setState('crash')}>Remove a Pod</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'scale'} onClick={() => setState('scale')}>Scale to 4</button>
        </div>
      </div>
      <p className="viz-note">
        Compare three counts separately: <strong>Desired</strong> is what you asked for in etcd, <strong>Running</strong> counts live Pods placed on nodes, and <strong>Ready</strong> counts Pods allowed to serve student requests.
      </p>
      <IllustrationStage label="Desired state to Ready Pods" legend={reconcileLegend}>
        <svg viewBox="0 0 440 246" className="illust-svg" role="img" aria-label={info.action}>
          <IllustNode x={86} y={42} icon="server" title="Control plane" sub={`desired: ${info.desired}`} tone="accent" iconSize={34} />
          <FlowPath id="k8s-assign" d="M120 42 H316" tone="accent" label="Schedule & watch" labelX={218} labelY={24} />
          <IllustNode x={352} y={42} icon="worker" title="Worker nodes" sub={`running: ${info.running}`} tone="sage" iconSize={34} />
          <path d="M352 94 V114" fill="none" stroke="var(--line)" strokeWidth="1.4" />
          {info.pods.map((pod, index) => {
            const x = 220 + (index - (info.pods.length - 1) / 2) * (info.pods.length === 4 ? 96 : 110)
            const tone = pod.mode === 'starting' ? 'ochre' : 'sage'
            return (
              <g key={pod.name}>
                <FlowPath
                  id={`k8s-pod-${index}`}
                  d={`M352 114 H${x} V144`}
                  tone={tone}
                  active={pod.mode === 'ready'}
                  dashed={pod.mode !== 'ready'}
                />
                <IllustNode
                  x={x}
                  y={174}
                  icon="pod"
                  title={pod.name}
                  sub={pod.status}
                  active={pod.mode !== 'dead'}
                  tone={tone}
                  iconSize={32}
                />
              </g>
            )
          })}
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Desired (etcd)</dt><dd>{info.desired} replicas</dd></div>
        <div><dt>Running Pods</dt><dd>{info.running} Pods</dd></div>
        <div><dt>Ready Endpoints</dt><dd>{info.ready} Ready</dd></div>
        <div><dt>Controller Action</dt><dd>{info.action}</dd></div>
      </dl>
    </figure>
  )
}

const serviceLegend: readonly LegendItem[] = [
  { tone: 'slate', label: 'Caller' },
  { tone: 'accent', label: 'Entry / Service' },
  { tone: 'ochre', label: 'NodePort hop / admin path' },
  { tone: 'sage', label: 'Ready Pod endpoints' },
]

export function K8sServiceVisual({ initial = 'LoadBalancer' }: { initial?: ServiceKind }) {
  const [kind, setKind] = useState<ServiceKind>(initial)

  const summary: Record<ServiceKind, { label: string; detail: string }> = {
    ClusterIP: {
      label: 'Internal only',
      detail: 'checkin-pod calls reg-svc:80 (virtual IP 10.96.4.12). kube-proxy forwards to Ready registration Pods on port 3000.',
    },
    NodePort: {
      label: 'Every node opens :30080',
      detail: 'External callers hit any node IP on port 30080. That port forwards to reg-svc:80 and then Ready Pods on port 3000.',
    },
    LoadBalancer: {
      label: 'Provider decides the hop',
      detail: 'One common implementation routes Cloud LB through NodePort 30080. Direct-mode providers route from the Cloud LB straight to Ready Pod IPs without using NodePorts.',
    },
    Ingress: {
      label: 'One public IP, host & path rules',
      detail: 'Ingress terminates HTTPS for club.campus.test, sending /register to reg-svc:80 and /admin to admin-svc:8080.',
    },
  }

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Traffic Routing: Service &amp; Ingress (club.campus.test)</strong>
        <div className="viz-tabs" role="group" aria-label="Exposure type">
          {(['ClusterIP', 'NodePort', 'LoadBalancer', 'Ingress'] as const).map((item) => (
            <button key={item} type="button" className="viz-tab" aria-pressed={kind === item} onClick={() => setKind(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <p className="viz-note">
        <strong>{summary[kind].label}:</strong> {summary[kind].detail}
      </p>
      <IllustrationStage label={`Request path for ${kind}`} legend={serviceLegend}>
        {kind === 'ClusterIP' && (
          <svg viewBox="0 0 440 228" className="illust-svg" role="img" aria-label={summary.ClusterIP.detail}>
            <IllustNode x={118} y={48} icon="pod" title="checkin-pod" sub="internal caller" tone="slate" iconSize={32} />
            <FlowPath id="svc-cip-1" d="M150 48 H274" tone="accent" label="reg-svc:80" labelX={212} labelY={29} />
            <IllustNode x={308} y={48} icon="exchange" title="reg-svc" sub="10.96.4.12:80" tone="accent" iconSize={32} />
            {[106, 220, 334].map((x, idx) => (
              <g key={x}>
                <FlowPath id={`svc-cip-p-${idx}`} d={`M308 98 V116 H${x} V140`} tone="sage" />
                <IllustNode x={x} y={168} icon="pod" title={`reg-pod-${idx + 1}`} sub=":3000 Ready" tone="sage" iconSize={30} />
              </g>
            ))}
          </svg>
        )}
        {kind === 'NodePort' && (
          <svg viewBox="0 0 440 228" className="illust-svg" role="img" aria-label={summary.NodePort.detail}>
            <IllustNode x={66} y={48} icon="client" title="Student browser" sub="outside cluster" tone="slate" iconSize={32} />
            <FlowPath id="svc-np-1" d="M98 48 H186" tone="ochre" label=":30080" labelX={142} labelY={29} />
            <IllustNode x={220} y={48} icon="server" title="Any worker node" sub="NodeIP:30080" tone="ochre" iconSize={32} />
            <FlowPath id="svc-np-2" d="M252 48 H338" tone="accent" label="to :80" labelX={295} labelY={29} />
            <IllustNode x={372} y={48} icon="exchange" title="reg-svc" sub="port 80 -> 3000" tone="accent" iconSize={32} />
            {[106, 220, 334].map((x, idx) => (
              <g key={x}>
                <FlowPath id={`svc-np-p-${idx}`} d={`M372 98 V116 H${x} V140`} tone="sage" />
                <IllustNode x={x} y={168} icon="pod" title={`reg-pod-${idx + 1}`} sub=":3000 Ready" tone="sage" iconSize={30} />
              </g>
            ))}
          </svg>
        )}
        {kind === 'LoadBalancer' && (
          <svg viewBox="0 0 440 256" className="illust-svg" role="img" aria-label={summary.LoadBalancer.detail}>
            <rect x={122} y={10} width={306} height={106} rx={10} fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth={1} strokeDasharray="4 3" />
            <text x={134} y={26} fill="var(--ochre)" fontSize={9.2} fontWeight={700} fontFamily="JetBrains Mono, monospace">COMMON IMPLEMENTATION: VIA NODEPORT</text>
            <rect x={122} y={136} width={306} height={106} rx={10} fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth={1} strokeDasharray="4 3" />
            <text x={134} y={152} fill="var(--sage)" fontSize={9.2} fontWeight={700} fontFamily="JetBrains Mono, monospace">DIRECT PROVIDER: NO NODEPORT</text>

            <IllustNode x={58} y={124} icon="cloud" title="Cloud LB" sub="public IP:80" tone="accent" iconSize={34} />

            <FlowPath id="svc-lb-np1" d="M88 106 C112 72 132 68 168 68" tone="ochre" />
            <IllustNode x={202} y={66} icon="server" title="NodePort" sub="NodeIP:30080" tone="ochre" iconSize={28} />
            <FlowPath id="svc-lb-np2" d="M232 66 H328" tone="ochre" label="via Service" labelX={280} labelY={50} />
            <IllustNode x={364} y={66} icon="pod" title="reg-pod 1-3" sub=":3000 Ready" tone="sage" iconSize={28} />

            <FlowPath id="svc-lb-dir" d="M88 142 C122 190 198 190 328 190" tone="sage" label="direct Pod IPs" labelX={226} labelY={175} />
            <IllustNode x={364} y={190} icon="pod" title="reg-pod 1-3" sub=":3000 Ready" tone="sage" iconSize={28} />
          </svg>
        )}
        {kind === 'Ingress' && (
          <svg viewBox="0 0 440 248" className="illust-svg" role="img" aria-label={summary.Ingress.detail}>
            <IllustNode x={52} y={120} icon="client" title="Student" sub="HTTPS :443" tone="slate" iconSize={30} />
            <FlowPath id="svc-ing-in" d="M80 120 H134" tone="accent" />
            <IllustNode x={166} y={120} icon="router" title="Ingress" sub="club.campus.test" tone="accent" iconSize={32} />

            <FlowPath id="svc-ing-reg1" d="M196 100 C216 62 232 58 258 58" tone="sage" label="/register" labelX={222} labelY={40} />
            <IllustNode x={288} y={58} icon="exchange" title="reg-svc" sub="ClusterIP :80" tone="sage" iconSize={28} />
            <FlowPath id="svc-ing-reg2" d="M316 58 H356" tone="sage" />
            <IllustNode x={386} y={58} icon="pod" title="reg-pod 1-3" sub="3 Ready" tone="sage" iconSize={28} />

            <FlowPath id="svc-ing-adm1" d="M196 140 C216 178 232 182 258 182" tone="ochre" label="/admin" labelX={222} labelY={198} />
            <IllustNode x={288} y={182} icon="exchange" title="admin-svc" sub="ClusterIP :8080" tone="ochre" iconSize={28} />
            <FlowPath id="svc-ing-adm2" d="M316 182 H356" tone="ochre" />
            <IllustNode x={386} y={182} icon="pod" title="admin-pod" sub="1 Ready" tone="ochre" iconSize={28} />
          </svg>
        )}
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Entry Point</dt><dd>{kind === 'ClusterIP' ? 'Cluster-internal IP' : kind === 'NodePort' ? 'NodeIP:30080' : kind === 'LoadBalancer' ? 'Cloud Public IP' : 'club.campus.test (HTTPS)'}</dd></div>
        <div><dt>Service Port</dt><dd>80 -&gt; targetPort 3000</dd></div>
        <div><dt>Selected Pods</dt><dd>app=club-reg (Ready only)</dd></div>
      </dl>
    </figure>
  )
}

const rolloutLegend: readonly LegendItem[] = [
  { tone: 'accent', label: 'Service (reg-svc)' },
  { tone: 'sage', label: 'Ready endpoint (receives traffic)' },
  { tone: 'ochre', label: 'Starting (Running, 0 traffic)' },
  { tone: 'slate', label: 'Failed readiness (stalled, 0 traffic)' },
]

interface RolloutPod {
  readonly name: string
  readonly version: 'v1' | 'v2'
  readonly sub: string
  readonly tone: 'sage' | 'ochre' | 'slate'
}

export function RolloutLab() {
  const [state, setState] = useState<RolloutState>('steady')
  const info: Record<RolloutState, {
    desired: number
    running: number
    ready: number
    traffic: string
    note: string
    readyPods: readonly RolloutPod[]
    outsidePod?: RolloutPod
  }> = {
    steady: {
      desired: 3,
      running: 3,
      ready: 3,
      traffic: '100% v1',
      note: 'All three v1 Pods are Ready and registered behind reg-svc. No surge Pod exists yet.',
      readyPods: [
        { name: 'reg-v1-a', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-b', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-c', version: 'v1', sub: 'Ready', tone: 'sage' },
      ],
    },
    starting: {
      desired: 3,
      running: 4,
      ready: 3,
      traffic: '100% v1',
      note: 'maxSurge: 1 allows a fourth Pod. reg-v2-a is Running and loading data, so it stays outside Ready traffic endpoints.',
      readyPods: [
        { name: 'reg-v1-a', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-b', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-c', version: 'v1', sub: 'Ready', tone: 'sage' },
      ],
      outsidePod: { name: 'reg-v2-a', version: 'v2', sub: 'Starting', tone: 'ochre' },
    },
    failed: {
      desired: 3,
      running: 4,
      ready: 3,
      traffic: '100% v1 (stalled)',
      note: 'reg-v2-a stays Running, yet its readinessProbe returns 500. Kubernetes keeps it out of reg-svc endpoints and pauses the rollout so v1 keeps serving.',
      readyPods: [
        { name: 'reg-v1-a', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-b', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-c', version: 'v1', sub: 'Ready', tone: 'sage' },
      ],
      outsidePod: { name: 'reg-v2-a', version: 'v2', sub: 'Not Ready (500)', tone: 'slate' },
    },
    surge: {
      desired: 3,
      running: 4,
      ready: 4,
      traffic: '75% v1 / 25% v2',
      note: 'reg-v2-a passed readiness and joined reg-svc endpoints. All four Ready Pods receive traffic right before one v1 Pod retires.',
      readyPods: [
        { name: 'reg-v1-a', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-b', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v1-c', version: 'v1', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v2-a', version: 'v2', sub: 'Ready', tone: 'sage' },
      ],
    },
    complete: {
      desired: 3,
      running: 3,
      ready: 3,
      traffic: '100% v2',
      note: 'Each v2 Pod became Ready before an old v1 Pod retired. The old v1 ReplicaSet stays scaled to 0 for quick rollback.',
      readyPods: [
        { name: 'reg-v2-a', version: 'v2', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v2-b', version: 'v2', sub: 'Ready', tone: 'sage' },
        { name: 'reg-v2-c', version: 'v2', sub: 'Ready', tone: 'sage' },
      ],
    },
  }

  const cur = info[state]
  const readyAreaW = cur.outsidePod ? 292 : 416
  const readyCols = cur.readyPods.length

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Rolling Update: v1 to v2 (desired: 3, maxSurge: 1, maxUnavailable: 0)</strong>
        <div className="viz-tabs" role="group" aria-label="Rollout scenario">
          <button type="button" className="viz-tab" aria-pressed={state === 'steady'} onClick={() => setState('steady')}>Steady v1</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'starting'} onClick={() => setState('starting')}>v2 Starting</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'failed'} onClick={() => setState('failed')}>v2 Fails Readiness</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'surge'} onClick={() => setState('surge')}>v2 Ready (Surge)</button>
          <button type="button" className="viz-tab" aria-pressed={state === 'complete'} onClick={() => setState('complete')}>Complete v2</button>
        </div>
      </div>
      <p className="viz-note">{cur.note}</p>
      <IllustrationStage label="Ready endpoints vs Running Pods not serving traffic" legend={rolloutLegend}>
        <svg viewBox="0 0 440 248" className="illust-svg" role="img" aria-label={cur.note}>
          <IllustNode x={158} y={38} icon="exchange" title="reg-svc" sub="traffic to Ready only" tone="accent" iconSize={30} />

          <rect x={12} y={108} width={readyAreaW} height={126} rx={10} fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth={1.2} />
          <text x={24} y={125} fill="var(--sage)" fontSize={9.2} fontWeight={700} fontFamily="JetBrains Mono, monospace">
            READY ENDPOINTS (RECEIVE TRAFFIC)
          </text>

          {cur.readyPods.map((pod, idx) => {
            const x = 12 + ((idx + 0.5) * readyAreaW) / readyCols
            return (
              <g key={pod.name}>
                <FlowPath id={`ro-r-${idx}`} d={`M158 84 V98 H${x} V140`} tone="sage" />
                <IllustNode x={x} y={170} icon="pod" title={pod.name} sub={pod.sub} badge={pod.version} tone={pod.tone} iconSize={30} />
              </g>
            )
          })}

          {cur.outsidePod && (
            <g>
              <rect x={316} y={108} width={112} height={126} rx={10} fill="var(--bg)" stroke={cur.outsidePod.tone === 'slate' ? 'var(--slate)' : 'var(--ochre)'} strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={372} y={125} textAnchor="middle" fill={cur.outsidePod.tone === 'slate' ? 'var(--slate)' : 'var(--ochre)'} fontSize={8.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
                OUTSIDE TRAFFIC
              </text>
              <IllustNode
                x={372}
                y={170}
                icon="pod"
                title={cur.outsidePod.name}
                sub={cur.outsidePod.sub}
                badge={cur.outsidePod.version}
                tone={cur.outsidePod.tone}
                active={true}
                iconSize={30}
              />
            </g>
          )}
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Desired Replicas</dt><dd>{cur.desired}</dd></div>
        <div><dt>Running Pods</dt><dd>{cur.running}</dd></div>
        <div><dt>Ready Endpoints</dt><dd>{cur.ready}</dd></div>
        <div><dt>User Traffic</dt><dd>{cur.traffic}</dd></div>
      </dl>
    </figure>
  )
}

const cpuRequest = 250
const cpuTarget = 70
const minimumReplicas = 3
const maximumReplicas = 8
const scalingPhases = [
  { name: 'Calm', replicas: 3, totalCpu: 300, requests: 120 },
  { name: 'Traffic spike', replicas: 3, totalCpu: 630, requests: 300 },
  { name: 'New Pod ready', replicas: 4, totalCpu: 630, requests: 300 },
  { name: 'Cooldown', replicas: 4, totalCpu: 300, requests: 120 },
] as const

export function AutoscalingLab() {
  const [phase, setPhase] = useState(0)
  const { replicas, totalCpu, requests } = scalingPhases[phase]
  const perPod = totalCpu / replicas
  const utilization = 100 * perPod / cpuRequest
  const ratio = utilization / cpuTarget
  const withinTolerance = Math.abs(1 - ratio) <= 0.10 + Number.EPSILON
  const estimate = Math.ceil(replicas * ratio)
  const desired = withinTolerance
    ? replicas
    : Math.max(minimumReplicas, Math.min(maximumReplicas, estimate))

  return <figure className="viz-card">
    <figcaption>How Many Pods Does Registration Need?</figcaption>
    <p className="viz-note">The traffic increase raises total CPU use from 300m to 630m. Choose a phase and watch how the same total load changes per-Pod usage when another Pod becomes ready.</p>
    <div className="viz-tabs" role="group" aria-label="Autoscaling phase">
      {scalingPhases.map(({ name }, index) => <button key={name} type="button" className="viz-tab"
        aria-pressed={phase === index} onClick={() => setPhase(index)}>{name}</button>)}
    </div>
    <div className="arr-bar" aria-label="Current Pods">
      {Array.from({ length: replicas }, (_, index) => <div key={index} className="arr-cell" data-zone={utilization > cpuTarget ? 'mid' : 'found'}>
        <small>Pod {index + 1}</small><strong>{Number(perPod.toFixed(1))}m</strong>
      </div>)}
    </div>
    <dl className="viz-hud">
      <div><dt>Traffic</dt><dd>{requests} req/s</dd></div>
      <div><dt>CPU vs. request</dt><dd>{Number(utilization.toFixed(1))}%</dd></div>
      <div><dt>Desired Pods</dt><dd>{desired}</dd></div>
    </dl>
    <p className="viz-note" role="status">{withinTolerance
      ? 'Usage is within the 10% tolerance around the 70% target. The controller keeps four replicas.'
      : `Round up ${replicas} × ${Number(utilization.toFixed(1))} ÷ ${cpuTarget} to get ${estimate}. Keep ${desired} desired Pods within the configured range of ${minimumReplicas} to ${maximumReplicas}.`}</p>
    <p className="viz-note">This example assumes ready Pods, complete CPU measurements and an elapsed scale-down stabilization window.</p>
  </figure>
}
