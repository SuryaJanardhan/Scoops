import { useState } from 'react'
import {
  FlowPath,
  IllustIcon,
  IllustNode,
  IllustrationStage,
  type LegendItem,
} from '@scoops/core/illustrations'

const vmLegend: readonly LegendItem[] = [
  { tone: 'accent', label: 'Separate guest OS kernel (VM)' },
  { tone: 'ochre', label: 'Hypervisor / Docker Engine' },
  { tone: 'sage', label: 'Shared Linux host kernel (Container)' },
]

export function VmVsContainerSvg() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg Stack: Virtual Machines vs Containers (Linux Host Assumed)</strong>
      </div>
      <p className="viz-note">
        Read both sides from bottom to top. Count the operating system kernels first: 3 VMs boot 3 guest kernels, while 3 containers share 1 Linux host kernel.
      </p>
      <IllustrationStage label="3 copies of club-reg on one Linux host" surface="blueprint" legend={vmLegend}>
        <svg
          viewBox="0 0 540 248"
          className="illust-svg"
          role="img"
          aria-label="Side-by-side comparison showing three VM copies of club-reg each booting a separate guest OS kernel over a hypervisor versus three containers sharing one Linux host kernel"
        >
          {/* Section titles */}
          <text x="132" y="20" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">
            Virtual Machines (3 kernels)
          </text>
          <text x="408" y="20" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">
            Containers (1 shared kernel)
          </text>

          {/* Center divider */}
          <line x1="270" y1="12" x2="270" y2="232" stroke="var(--line)" strokeDasharray="4 4" />

          {/* VM side: 3 apps + 3 guest kernels */}
          {[
            { x: 52, name: 'photo' },
            { x: 132, name: 'robo' },
            { x: 212, name: 'drama' },
          ].map(({ x, name }) => (
            <g key={name}>
              <rect x={x - 33} y="32" width="66" height="40" rx="7" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.4" />
              <IllustIcon kind="server" tone="accent" x={x} y={46} size={22} />
              <text x={x} y="66" textAnchor="middle" fill="var(--strong)" fontSize="9.2" fontWeight="700">
                reg-{name}
              </text>
              <rect x={x - 33} y="78" width="66" height="32" rx="6" fill="var(--note-bg)" stroke="var(--accent-strong)" strokeWidth="1.4" />
              <text x={x} y="92" textAnchor="middle" fill="var(--accent-strong)" fontSize="8.8" fontWeight="700">
                Guest OS
              </text>
              <text x={x} y="104" textAnchor="middle" fill="var(--muted)" fontSize="7.8">
                Full kernel
              </text>
              <FlowPath id={`vm-k-${name}`} d={`M${x} 110 V128`} tone="accent" duration="2.1s" />
            </g>
          ))}
          <rect x="19" y="130" width="226" height="28" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="132" y="148" textAnchor="middle" fill="var(--strong)" fontSize="10" fontWeight="700">
            Hypervisor (virtual hardware)
          </text>
          <rect x="19" y="166" width="226" height="30" rx="7" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
          <text x="132" y="185" textAnchor="middle" fill="var(--text)" fontSize="10" fontWeight="650">
            Physical Server (Linux Host)
          </text>
          <text x="132" y="216" textAnchor="middle" fill="var(--accent-strong)" fontSize="9.8" fontWeight="700">
            High RAM · Seconds to minutes
          </text>

          {/* Container side: 3 containers + 1 shared kernel */}
          {[
            { x: 328, name: 'photo' },
            { x: 408, name: 'robo' },
            { x: 488, name: 'drama' },
          ].map(({ x, name }) => (
            <g key={name}>
              <rect x={x - 33} y="44" width="66" height="66" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
              <IllustIcon kind="container" tone="sage" x={x} y={66} size={28} />
              <text x={x} y="90" textAnchor="middle" fill="var(--strong)" fontSize="9.2" fontWeight="700">
                reg-{name}
              </text>
              <text x={x} y="102" textAnchor="middle" fill="var(--muted)" fontSize="7.8">
                App + libs
              </text>
              <FlowPath id={`ct-k-${name}`} d={`M${x} 110 V128`} tone="sage" duration="1.7s" />
            </g>
          ))}
          <rect x="295" y="130" width="226" height="28" rx="7" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x="408" y="148" textAnchor="middle" fill="var(--strong)" fontSize="9.6" fontWeight="700">
            Docker Engine (Namespaces + cgroups)
          </text>
          <rect x="295" y="166" width="226" height="30" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.8" />
          <text x="408" y="185" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700">
            1 Shared Linux Host Kernel
          </text>
          <text x="408" y="216" textAnchor="middle" fill="var(--sage)" fontSize="9.8" fontWeight="700">
            Low RAM · Milliseconds to ~1s
          </text>
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>OS Assumption</dt><dd>Linux host running Linux images (macOS/Windows use a lightweight Linux VM).</dd></div>
        <div><dt>Isolation Trade-off</dt><dd>VMs isolate kernels; containers share one kernel via namespaces + cgroups.</dd></div>
      </dl>
    </figure>
  )
}

const layerLegend: readonly LegendItem[] = [
  { tone: 'sage', label: 'Shared read-only image layer' },
  { tone: 'accent', label: 'Container writable layer (copy-up on edit)' },
  { tone: 'muted', label: 'Empty until first write' },
]

export function ImageLayerVisual() {
  const [mode, setMode] = useState<'image' | 'cow'>('cow')
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg:1.0 Image Layers &amp; Copy-on-Write</strong>
        <div className="viz-tabs" role="group" aria-label="Layer mode">
          <button type="button" className="viz-tab" aria-pressed={mode === 'image'} onClick={() => setMode('image')}>
            Image Only
          </button>
          <button type="button" className="viz-tab" aria-pressed={mode === 'cow'} onClick={() => setMode('cow')}>
            Runtime Write (CoW)
          </button>
        </div>
      </div>
      <p className="viz-note">
        Both <strong>reg-a</strong> and <strong>reg-b</strong> share the same three read-only layers underneath. Switch modes to see where <code>config.json</code> is copied when only <strong>reg-a</strong> edits it.
      </p>
      <IllustrationStage label="Shared read-only layers with per-container writable top" legend={layerLegend}>
        <svg
          viewBox="0 0 540 246"
          className="illust-svg"
          role="img"
          aria-label="Two containers sharing read-only image layers of club-reg:1.0 with reg-a copying config.json into its writable top layer"
        >
          {/* Container top writable layers */}
          <rect
            x="40"
            y="20"
            width="210"
            height="56"
            rx="9"
            fill={mode === 'cow' ? 'var(--note-bg)' : 'var(--bg)'}
            stroke={mode === 'cow' ? 'var(--accent-strong)' : 'var(--line)'}
            strokeWidth={mode === 'cow' ? 1.8 : 1.4}
            strokeDasharray={mode === 'cow' ? undefined : '5 4'}
          />
          <IllustIcon kind="container" tone={mode === 'cow' ? 'accent' : 'muted'} x={68} y={48} size={28} />
          <text x="90" y="38" fill={mode === 'cow' ? 'var(--accent-strong)' : 'var(--muted)'} fontSize="9.2" fontWeight="700">
            reg-a WRITABLE LAYER
          </text>
          <text x="90" y="53" fill="var(--strong)" fontSize="10" fontWeight="700">
            {mode === 'cow' ? 'Copied config.json (edited)' : 'Empty (read-only so far)'}
          </text>
          <text x="90" y="66" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            {mode === 'cow' ? 'size: 28B' : 'size: 0B'}
          </text>

          <rect x="290" y="20" width="210" height="56" rx="9" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.4" strokeDasharray="5 4" />
          <IllustIcon kind="container" tone="muted" x={318} y={48} size={28} />
          <text x="340" y="38" fill="var(--muted)" fontSize="9.2" fontWeight="700">
            reg-b WRITABLE LAYER
          </text>
          <text x="340" y="53" fill="var(--strong)" fontSize="10" fontWeight="700">
            Empty (sees original)
          </text>
          <text x="340" y="66" fill="var(--muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            size: 0B
          </text>

          {/* Shared read-only layers */}
          <rect x="40" y="96" width="460" height="38" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="58" y="112" fill="var(--sage)" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            LAYER 3 · READ-ONLY · COPY server.js config.json
          </text>
          <text x="58" y="126" fill="var(--strong)" fontSize="9.8" fontWeight="650">
            Original server.js &amp; config.json (untouched for reg-b)
          </text>

          <rect x="40" y="142" width="460" height="38" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="58" y="158" fill="var(--sage)" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            LAYER 2 · READ-ONLY · RUN npm ci --omit=dev
          </text>
          <text x="58" y="172" fill="var(--strong)" fontSize="9.8" fontWeight="650">
            node_modules (shared once across all club containers)
          </text>

          <rect x="40" y="188" width="460" height="38" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x="58" y="204" fill="var(--sage)" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            LAYER 1 · READ-ONLY · FROM node:22-alpine
          </text>
          <text x="58" y="218" fill="var(--strong)" fontSize="9.8" fontWeight="650">
            Base Alpine Linux user-space + Node.js 22 runtime
          </text>

          {/* Animated copy-up flow for reg-a */}
          {mode === 'cow' && (
            <FlowPath
              id="cow-copy-up"
              d="M145 96 V78"
              tone="accent"
              label="copy-up"
              labelX={200}
              labelY={86}
              duration="1.5s"
            />
          )}
          <FlowPath id="read-reg-b" d="M395 96 V78" tone="sage" dashed active={false} />
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div>
          <dt>reg-a Edit</dt>
          <dd>{mode === 'cow' ? 'Copies config.json up into reg-a writable layer.' : 'No writes yet; both containers stay at 0B writable size.'}</dd>
        </div>
        <div>
          <dt>reg-b Impact</dt>
          <dd>Zero. Shared read-only layers stay untouched until removed.</dd>
        </div>
      </dl>
    </figure>
  )
}

const cacheLegend: readonly LegendItem[] = [
  { tone: 'sage', label: 'Cache hit (reused instantly)' },
  { tone: 'accent', label: 'Cache miss (rebuilt)' },
  { tone: 'ochre', label: 'Edited file trigger' },
]

export function BuildCacheVisual() {
  const [edit, setEdit] = useState<'server' | 'package'>('server')
  const steps = [
    { num: '1', cmd: 'FROM node:22-alpine', desc: 'Base Node.js image', hit: true },
    { num: '2', cmd: 'COPY package*.json + RUN npm ci', desc: 'Install dependencies (~2 min if missed)', hit: edit === 'server' },
    { num: '3', cmd: 'COPY server.js ./', desc: 'Copy club-reg app code (<1 sec)', hit: false },
    { num: '4', cmd: 'CMD ["node", "server.js"]', desc: 'Container start command metadata', hit: false },
  ]
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Dockerfile Build Cache: Edit server.js vs Edit package.json</strong>
        <div className="viz-tabs" role="group" aria-label="Edited file">
          <button type="button" className="viz-tab" aria-pressed={edit === 'server'} onClick={() => setEdit('server')}>
            Edit server.js
          </button>
          <button type="button" className="viz-tab" aria-pressed={edit === 'package'} onClick={() => setEdit('package')}>
            Edit package.json
          </button>
        </div>
      </div>
      <p className="viz-note">
        Once a step changes, every step below it becomes a cache miss. Predict whether <code>npm ci</code> reruns before toggling to <strong>Edit package.json</strong>.
      </p>
      <IllustrationStage label="Cache invalidation cascade in club-reg Dockerfile" surface="blueprint" legend={cacheLegend}>
        <svg
          viewBox="0 0 540 226"
          className="illust-svg"
          role="img"
          aria-label={edit === 'server' ? 'Editing server.js hits cache for npm ci and rebuilds only COPY server.js' : 'Editing package.json misses cache at npm ci and cascades rebuilds downward'}
        >
          <IllustNode
            x={72}
            y={edit === 'server' ? 138 : 88}
            icon="folder"
            title={edit === 'server' ? 'server.js' : 'package.json'}
            sub="edited"
            tone="ochre"
            iconSize={36}
          />
          <FlowPath
            id="cache-trigger"
            d={edit === 'server' ? 'M102 138 H162' : 'M102 88 H162'}
            tone="ochre"
            label="changed"
            labelX={132}
            labelY={edit === 'server' ? 120 : 70}
            duration="1.4s"
          />

          {steps.map((step, i) => {
            const y = 20 + i * 50
            const tone = step.hit ? 'sage' : 'accent'
            return (
              <g key={step.num}>
                <rect
                  x="166"
                  y={y}
                  width="350"
                  height="40"
                  rx="8"
                  fill={step.hit ? 'var(--takeaway-bg)' : 'var(--note-bg)'}
                  stroke={step.hit ? 'var(--sage)' : 'var(--accent-strong)'}
                  strokeWidth="1.5"
                />
                <text x="180" y={y + 17} fill="var(--strong)" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {step.num}. {step.cmd}
                </text>
                <text x="180" y={y + 31} fill="var(--muted)" fontSize="8.8">
                  {step.desc}
                </text>
                <rect
                  x="432"
                  y={y + 10}
                  width="74"
                  height="20"
                  rx="10"
                  fill={tone === 'sage' ? 'var(--sage)' : 'var(--accent-strong)'}
                />
                <text x="469" y={y + 23.5} textAnchor="middle" fill="var(--on-accent)" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {step.hit ? 'CACHE HIT' : 'REBUILT'}
                </text>
              </g>
            )
          })}
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Edited File</dt><dd>{edit === 'server' ? 'server.js only' : 'package.json (dependency change)'}</dd></div>
        <div><dt>npm ci Layer</dt><dd>{edit === 'server' ? 'CACHE HIT (0s, skipped download)' : 'REBUILT (re-downloads packages)'}</dd></div>
      </dl>
    </figure>
  )
}

const multiStageLegend: readonly LegendItem[] = [
  { tone: 'ochre', label: 'Stage 1 builder (discarded after build)' },
  { tone: 'sage', label: 'Stage 2 runtime (ships to production)' },
  { tone: 'muted', label: 'Build tools left behind' },
]

export function MultiStageSvg() {
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Multi-Stage Build for club-reg (480 MB to 52 MB)</strong>
      </div>
      <p className="viz-note">
        Watch only <code>/app/dist</code> and production <code>package*.json</code> cross into the final <strong>runtime</strong> stage. Compilers and tests stay behind in <strong>builder</strong>.
      </p>
      <IllustrationStage label="Files copied from builder into runtime" legend={multiStageLegend}>
        <svg
          viewBox="0 0 540 206"
          className="illust-svg"
          role="img"
          aria-label="Multi-stage Dockerfile showing a 480 MB builder stage copying only /app/dist into a 52 MB runtime stage while discarding compilers and tests"
        >
          {/* Stage 1 box */}
          <rect x="20" y="20" width="194" height="122" rx="10" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.6" />
          <IllustIcon kind="container" tone="ochre" x={46} y={46} size={28} />
          <text x="68" y="42" fill="var(--ochre)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            STAGE 1 · builder
          </text>
          <text x="68" y="56" fill="var(--strong)" fontSize="10.5" fontWeight="700">
            ~480 MB total
          </text>
          <text x="34" y="80" fill="var(--strong)" fontSize="9.4">• TypeScript source &amp; tests</text>
          <text x="34" y="96" fill="var(--strong)" fontSize="9.4">• tsc compiler &amp; devDependencies</text>
          <text x="34" y="112" fill="var(--strong)" fontSize="9.4">• Build output: /app/dist</text>
          <text x="34" y="128" fill="var(--muted)" fontSize="8.8">• Build caches &amp; temp files</text>

          {/* Copy arrow */}
          <FlowPath
            id="ms-copy"
            d="M214 82 H324"
            tone="sage"
            label="/app/dist only"
            labelX={269}
            labelY={64}
            duration="1.6s"
          />

          {/* Stage 2 box */}
          <rect x="328" y="20" width="192" height="122" rx="10" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.8" />
          <IllustIcon kind="shield" tone="sage" x={354} y={46} size={28} />
          <text x="376" y="42" fill="var(--sage)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            STAGE 2 · runtime
          </text>
          <text x="376" y="56" fill="var(--strong)" fontSize="10.5" fontWeight="700">
            ~52 MB shipped
          </text>
          <text x="342" y="82" fill="var(--strong)" fontSize="9.4">• node:22-alpine runtime</text>
          <text x="342" y="98" fill="var(--strong)" fontSize="9.4">• prod node_modules only</text>
          <text x="342" y="114" fill="var(--strong)" fontSize="9.4">• compiled /app/dist</text>
          <text x="342" y="130" fill="var(--sage)" fontSize="8.8" fontWeight="700">• Runs as non-root USER node</text>

          {/* Discarded path */}
          <FlowPath id="ms-discard" d="M117 142 V166" tone="muted" dashed active={false} />
          <rect x="30" y="168" width="174" height="28" rx="7" fill="var(--bg)" stroke="var(--line)" strokeDasharray="4 3" />
          <text x="117" y="185" textAnchor="middle" fill="var(--muted)" fontSize="9" fontWeight="650">
            Discarded (never enters registry)
          </text>
          <text x="424" y="185" textAnchor="middle" fill="var(--sage)" fontSize="9.4" fontWeight="700">
            89% smaller · faster pulls · fewer tools
          </text>
        </svg>
      </IllustrationStage>
    </figure>
  )
}

const lifecycleLegend: readonly LegendItem[] = [
  { tone: 'sage', label: 'Running / clean exit (0)' },
  { tone: 'ochre', label: 'Graceful stop signal (143)' },
  { tone: 'accent', label: 'Error or hard kill (1 / 137)' },
]

export function LifecycleStateSvg() {
  const [code, setCode] = useState<'0' | '1' | '137' | '143'>('137')
  const meta = {
    '0': {
      tone: 'sage' as const,
      signal: 'No signal',
      label: 'Clean exit',
      oom: 'false',
      desc: 'PID 1 finished its task cleanly with zero errors.',
    },
    '1': {
      tone: 'accent' as const,
      signal: 'App error',
      label: 'Uncaught error',
      oom: 'false',
      desc: 'club-reg crashed (uncaught exception or missing DATABASE_URL).',
    },
    '137': {
      tone: 'accent' as const,
      signal: 'SIGKILL (128+9)',
      label: 'Ambiguous hard kill',
      oom: 'true OR false',
      desc: 'Could be OOM killer (oom=true) OR 10s docker stop timeout (oom=false). Check docker inspect.',
    },
    '143': {
      tone: 'ochre' as const,
      signal: 'SIGTERM (128+15)',
      label: 'Graceful stop',
      oom: 'false',
      desc: 'docker stop asked PID 1 to finish open requests and shut down.',
    },
  }[code]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg Container Lifecycle &amp; Exit Codes</strong>
        <div className="viz-tabs" role="group" aria-label="Exit code">
          {(['0', '1', '137', '143'] as const).map((c) => (
            <button key={c} type="button" className="viz-tab" aria-pressed={code === c} onClick={() => setCode(c)}>
              Exit {c}
            </button>
          ))}
        </div>
      </div>
      <p className="viz-note">
        The container stays alive only while <strong>PID 1 (node server.js)</strong> runs. Select an exit code to see the signal beside it and check whether <code>137</code> is ambiguous.
      </p>
      <IllustrationStage label="Container state transitions" legend={lifecycleLegend}>
        <svg viewBox="0 0 540 132" className="illust-svg" role="img" aria-label={`Lifecycle showing club-reg transitioning to Exited ${code} (${meta.signal})`}>
          <IllustNode x={68} y={56} icon="app" title="Created" sub="image ready" tone="slate" iconSize={34} />
          <FlowPath id="lc-1" d="M98 56 H170" tone="sage" duration="1.6s" />
          <IllustNode x={200} y={56} icon="container" title="Running" sub="PID 1: server.js" tone="sage" iconSize={34} />
          <FlowPath
            id="lc-2"
            d="M230 56 H302"
            tone={meta.tone}
            label={code === '137' ? 'SIGKILL' : code === '143' ? 'SIGTERM' : code === '1' ? 'throw' : 'return 0'}
            labelX={266}
            labelY={36}
            duration="1.5s"
          />
          <IllustNode x={334} y={56} icon="server" title={`Exited (${code})`} sub={meta.signal} badge={`exit=${code}`} tone={meta.tone} iconSize={34} />
          <FlowPath id="lc-3" d="M366 56 H438" tone="muted" dashed active={false} />
          <IllustNode x={470} y={56} icon="folder" title="Removed" sub="docker rm" tone="muted" active={false} iconSize={34} />
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Exit Code {code}</dt><dd>{meta.label} ({meta.signal})</dd></div>
        <div><dt>OOMKilled</dt><dd>{meta.oom}</dd></div>
        <div><dt>What Happened</dt><dd>{meta.desc}</dd></div>
      </dl>
    </figure>
  )
}

const storageLegend: readonly LegendItem[] = [
  { tone: 'accent', label: 'Ephemeral writable layer (lost on rm)' },
  { tone: 'sage', label: 'Named volume club_data (Docker-managed)' },
  { tone: 'ochre', label: 'Bind mount ./src (host laptop folder)' },
]

export function StorageMountsSvg() {
  const [step, setStep] = useState<'running' | 'removed' | 'recreated' | 'volrm'>('running')
  const writableAlive = step === 'running' || step === 'recreated'
  const writableHasOld = step === 'running'
  const volumeAlive = step !== 'volrm'
  const containerActive = step === 'running' || step === 'recreated'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg Storage: Stop, Remove, Recreate &amp; Volume Deletion</strong>
        <div className="viz-tabs" role="group" aria-label="Storage lifecycle step">
          <button type="button" className="viz-tab" aria-pressed={step === 'running'} onClick={() => setStep('running')}>Running</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'removed'} onClick={() => setStep('removed')}>Stop &amp; rm</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'recreated'} onClick={() => setStep('recreated')}>Recreate</button>
          <button type="button" className="viz-tab" aria-pressed={step === 'volrm'} onClick={() => setStep('volrm')}>volume rm</button>
        </div>
      </div>
      <p className="viz-note">
        Walk through all four actions to see which data disappears when the container is replaced and which data requires an explicit <code>docker volume rm</code>.
      </p>
      <IllustrationStage label={`Storage state: ${step}`} surface="blueprint" legend={storageLegend}>
        <svg viewBox="0 0 540 218" className="illust-svg" role="img" aria-label={`Storage mount diagram at step ${step}`}>
          <IllustNode
            x={270}
            y={48}
            icon="container"
            title={step === 'recreated' ? 'club-reg (new container)' : 'club-reg / db container'}
            sub={containerActive ? 'Running' : 'Removed (docker rm)'}
            tone={containerActive ? 'sage' : 'muted'}
            active={containerActive}
            iconSize={38}
          />

          <FlowPath id="st-w" d="M236 74 L92 132" tone="accent" active={writableAlive} dashed={!writableAlive} />
          <FlowPath id="st-v" d="M270 86 V132" tone="sage" active={containerActive && volumeAlive} dashed={!(containerActive && volumeAlive)} />
          <FlowPath id="st-b" d="M304 74 L448 132" tone="ochre" active={containerActive} dashed={!containerActive} />

          {/* 3 storage targets */}
          <IllustNode
            x={92}
            y={160}
            icon="app"
            title="Writable Layer"
            sub={writableHasOld ? '/app/uploads (old IDs)' : step === 'recreated' ? 'EMPTY (old IDs lost)' : 'DELETED on rm'}
            tone="accent"
            active={writableAlive}
            iconSize={34}
          />
          <IllustNode
            x={270}
            y={160}
            icon="database"
            title="Named Volume"
            sub={volumeAlive ? 'club_data (rows kept!)' : 'DELETED by volume rm'}
            tone="sage"
            active={volumeAlive}
            iconSize={34}
          />
          <IllustNode
            x={448}
            y={160}
            icon="folder"
            title="Bind Mount"
            sub="./src (host laptop)"
            tone="ochre"
            active={true}
            iconSize={34}
          />
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div>
          <dt>Writable Layer</dt>
          <dd>{writableHasOld ? 'Holds uploaded IDs.' : step === 'recreated' ? 'Brand new and empty. Previous uploads vanished.' : 'Deleted when container was removed.'}</dd>
        </div>
        <div>
          <dt>Named Volume (club_data)</dt>
          <dd>{volumeAlive ? 'Intact! Recreated db reattaches all student rows.' : 'Explicitly deleted by docker volume rm club_data.'}</dd>
        </div>
        <div>
          <dt>Bind Mount (./src)</dt>
          <dd>Always lives on your host laptop filesystem.</dd>
        </div>
      </dl>
    </figure>
  )
}

const netLegend: readonly LegendItem[] = [
  { tone: 'slate', label: 'Caller outside network (laptop)' },
  { tone: 'accent', label: 'club-reg api container' },
  { tone: 'sage', label: 'db container (Postgres 5432)' },
]

export function DockerNetworkVisual() {
  const [driver, setDriver] = useState<'user' | 'default' | 'host'>('user')
  const info = {
    user: {
      boundary: 'User-Defined Bridge: club_net (Embedded DNS active)',
      insideAddr: 'db:5432',
      outsideAddr: 'localhost:8080 -> :3000',
      dns: 'Yes (embedded DNS resolves db)',
      note: 'Recommended: container names keep working across restarts.',
    },
    default: {
      boundary: 'Default Bridge (NO embedded DNS)',
      insideAddr: '172.17.0.3:5432',
      outsideAddr: 'localhost:8080 -> :3000',
      dns: 'No (raw IP only, fragile)',
      note: 'Restarting db can change its IP and break api.',
    },
    host: {
      boundary: 'Host Mode (NO network isolation)',
      insideAddr: 'localhost:5432',
      outsideAddr: 'localhost:3000 direct',
      dns: 'Uses host DNS directly',
      note: 'No -p mapping needed, but two apps cannot share port 3000.',
    },
  }[driver]

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg Networking: Callers Outside &amp; Inside the Network</strong>
        <div className="viz-tabs" role="group" aria-label="Network driver">
          <button type="button" className="viz-tab" aria-pressed={driver === 'user'} onClick={() => setDriver('user')}>User Bridge</button>
          <button type="button" className="viz-tab" aria-pressed={driver === 'default'} onClick={() => setDriver('default')}>Default Bridge</button>
          <button type="button" className="viz-tab" aria-pressed={driver === 'host'} onClick={() => setDriver('host')}>Host Mode</button>
        </div>
      </div>
      <p className="viz-note">
        Inside <strong>api</strong>, <code>localhost</code> means <strong>api itself</strong>. Compare how your laptop (outside) and <strong>api</strong> (inside) address each endpoint.
      </p>
      <IllustrationStage label="Container endpoints by network driver" surface="blueprint" legend={netLegend}>
        <svg viewBox="0 0 540 198" className="illust-svg" role="img" aria-label={`Docker network diagram for ${driver} driver`}>
          {/* External caller */}
          <IllustNode
            x={72}
            y={104}
            icon="client"
            title="Laptop Browser"
            sub="outside Docker"
            tone="slate"
            iconSize={36}
          />
          <FlowPath
            id="net-ext"
            d="M104 104 H216"
            tone="accent"
            label={driver === 'host' ? ':3000' : ':8080->:3000'}
            labelX={160}
            labelY={84}
            duration="1.6s"
          />

          {/* Network boundary box */}
          <rect
            x="196"
            y="24"
            width="326"
            height="152"
            rx="11"
            fill={driver === 'host' ? 'var(--note-bg)' : 'var(--bg)'}
            stroke={driver === 'user' ? 'var(--sage)' : 'var(--ochre)'}
            strokeDasharray={driver === 'host' ? '5 4' : undefined}
            strokeWidth="1.6"
          />
          <text
            x="359"
            y="44"
            textAnchor="middle"
            fill={driver === 'user' ? 'var(--sage)' : 'var(--ochre)'}
            fontSize="9.8"
            fontWeight="700"
          >
            {info.boundary}
          </text>

          <IllustNode x={256} y={104} icon="container" title="api" sub="port 3000" tone="accent" iconSize={36} />
          <FlowPath
            id="net-int"
            d="M288 104 H422"
            tone="sage"
            label={info.insideAddr}
            labelX={355}
            labelY={84}
            duration="1.5s"
          />
          <IllustNode x={456} y={104} icon="database" title="db (Postgres)" sub="port 5432" tone="sage" iconSize={36} />

          <text x="359" y="164" textAnchor="middle" fill="var(--muted)" fontSize="9">
            {driver === 'host'
              ? 'Warning: shares host ports directly'
              : 'Inside api, localhost:5432 fails (points to api itself)'}
          </text>
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div><dt>Outside Caller</dt><dd>{info.outsideAddr}</dd></div>
        <div><dt>api -&gt; db</dt><dd>{info.insideAddr} ({info.dns})</dd></div>
        <div><dt>Takeaway</dt><dd>{info.note}</dd></div>
      </dl>
    </figure>
  )
}

const composeLegend: readonly LegendItem[] = [
  { tone: 'accent', label: 'api service (waits until db healthy)' },
  { tone: 'ochre', label: 'Booting / club_data volume' },
  { tone: 'sage', label: 'Healthy & connected' },
]

export function ComposeStackSvg() {
  const [phase, setPhase] = useState<'booting' | 'healthy' | 'down'>('healthy')
  const dbActive = phase !== 'down'
  const apiActive = phase === 'healthy'
  const dbTone = phase === 'healthy' ? 'sage' : phase === 'booting' ? 'ochre' : 'muted'

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>club-reg Compose Stack: Startup Order &amp; Healthcheck</strong>
        <div className="viz-tabs" role="group" aria-label="Compose lifecycle phase">
          <button type="button" className="viz-tab" aria-pressed={phase === 'booting'} onClick={() => setPhase('booting')}>db Booting</button>
          <button type="button" className="viz-tab" aria-pressed={phase === 'healthy'} onClick={() => setPhase('healthy')}>db Healthy</button>
          <button type="button" className="viz-tab" aria-pressed={phase === 'down'} onClick={() => setPhase('down')}>compose down</button>
        </div>
      </div>
      <p className="viz-note">
        Notice the difference between <strong>db container started</strong> and <strong>db ready for queries</strong>. <code>depends_on: condition: service_healthy</code> holds <strong>api</strong> until <code>pg_isready</code> passes.
      </p>
      <IllustrationStage label={`compose.yml state: ${phase}`} legend={composeLegend}>
        <svg viewBox="0 0 540 202" className="illust-svg" role="img" aria-label={`Docker Compose diagram showing stack in ${phase} phase`}>
          <rect
            x="24"
            y="18"
            width="492"
            height="164"
            rx="11"
            fill="var(--bg)"
            stroke={phase === 'down' ? 'var(--line)' : 'var(--sage)'}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x="40"
            y="38"
            fill={phase === 'down' ? 'var(--muted)' : 'var(--sage)'}
            fontSize="9.8"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {phase === 'down' ? 'Network club-reg_default: REMOVED' : 'Auto-Created Network: club-reg_default (Embedded DNS)'}
          </text>

          <IllustNode
            x={106}
            y={104}
            icon="container"
            title="service: api"
            sub={phase === 'healthy' ? '8080->3000 (live)' : phase === 'booting' ? 'Waiting on db...' : 'Stopped & removed'}
            badge={phase === 'booting' ? 'WAIT' : undefined}
            tone={apiActive ? 'accent' : 'muted'}
            active={apiActive}
            iconSize={36}
          />
          <FlowPath
            id="cmp-db"
            d="M140 104 H240"
            tone="sage"
            label="db:5432"
            labelX={190}
            labelY={84}
            active={apiActive}
            dashed={!apiActive}
            duration="1.5s"
          />
          <IllustNode
            x={274}
            y={104}
            icon="database"
            title="service: db"
            sub={phase === 'healthy' ? 'pg_isready: pass' : phase === 'booting' ? 'Initializing Postgres' : 'Stopped & removed'}
            badge={phase === 'healthy' ? 'HEALTHY' : phase === 'booting' ? 'STARTING' : undefined}
            tone={dbTone}
            active={dbActive}
            iconSize={36}
          />
          <FlowPath
            id="cmp-vol"
            d="M308 104 H400"
            tone="ochre"
            active={dbActive}
            dashed={!dbActive}
            duration="1.8s"
          />
          <IllustNode
            x={434}
            y={104}
            icon="disk"
            title="vol: club_data"
            sub={phase === 'down' ? 'KEPT on disk' : 'mounted /pgdata'}
            badge={phase === 'down' ? 'SAVED' : undefined}
            tone={phase === 'down' ? 'sage' : 'ochre'}
            active={true}
            iconSize={36}
          />
        </svg>
      </IllustrationStage>
      <dl className="viz-hud">
        <div>
          <dt>api Status</dt>
          <dd>{phase === 'healthy' ? 'Started and querying db:5432.' : phase === 'booting' ? 'Held back by depends_on condition: service_healthy.' : 'Stopped and removed.'}</dd>
        </div>
        <div>
          <dt>club_data Volume</dt>
          <dd>{phase === 'down' ? 'Preserved! Only compose down -v deletes it.' : 'Attached to /var/lib/postgresql/data inside db.'}</dd>
        </div>
      </dl>
    </figure>
  )
}
