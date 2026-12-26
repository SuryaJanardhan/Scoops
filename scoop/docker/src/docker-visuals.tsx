import { useState } from 'react'

export function VmVsContainerSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Architecture: Virtual Machine vs Docker Container</strong></div>
    <svg viewBox="0 0 560 205" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Side-by-side stack comparing VMs with separate guest kernels against containers sharing one host kernel">
      <text x="145" y="24" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="700">Virtual Machines (3 Apps)</text>
      <text x="415" y="24" textAnchor="middle" fill="var(--strong)" fontSize="13" fontWeight="700">Containers (3 Apps)</text>

      {/* VM Side */}
      {[42, 114, 186].map((x, i) => (
        <g key={x}>
          <rect x={x} y="38" width="64" height="32" rx="5" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
          <text x={x + 32} y="58" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="700">App {i + 1}</text>
          <rect x={x} y="74" width="64" height="34" rx="5" fill="var(--bg)" stroke="var(--ochre)" strokeWidth="1.5" />
          <text x={x + 32} y="90" textAnchor="middle" fill="var(--ochre)" fontSize="9.5" fontWeight="700">Guest OS</text>
          <text x={x + 32} y="102" textAnchor="middle" fill="var(--muted)" fontSize="8.5">Kernel</text>
        </g>
      ))}
      <rect x="42" y="114" width="208" height="26" rx="5" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
      <text x="146" y="131" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="600">Hypervisor</text>
      <rect x="42" y="144" width="208" height="26" rx="5" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
      <text x="146" y="161" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="600">Host OS / Hardware</text>
      <text x="146" y="190" textAnchor="middle" fill="var(--accent-strong)" fontSize="10.5" fontWeight="600">Heavy RAM · Boots in seconds</text>

      {/* Divider */}
      <line x1="280" y1="18" x2="280" y2="192" stroke="var(--line)" strokeDasharray="4 4" />

      {/* Container Side */}
      {[312, 384, 456].map((x, i) => (
        <g key={x}>
          <rect x={x} y="66" width="64" height="42" rx="5" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
          <text x={x + 32} y="85" textAnchor="middle" fill="var(--strong)" fontSize="10.5" fontWeight="700">App {i + 1}</text>
          <text x={x + 32} y="99" textAnchor="middle" fill="var(--muted)" fontSize="8.5">Libs / Bins</text>
        </g>
      ))}
      <rect x="312" y="114" width="208" height="26" rx="5" fill="var(--basics-bg)" stroke="var(--basics-border)" strokeWidth="1.5" />
      <text x="416" y="131" textAnchor="middle" fill="var(--strong)" fontSize="11" fontWeight="600">Docker Engine (Namespaces + cgroups)</text>
      <rect x="312" y="144" width="208" height="26" rx="5" fill="var(--surface)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="416" y="161" textAnchor="middle" fill="var(--sage)" fontSize="11" fontWeight="700">1 Shared Host Linux Kernel</text>
      <text x="416" y="190" textAnchor="middle" fill="var(--sage)" fontSize="10.5" fontWeight="600">Lightweight · Starts in milliseconds</text>
    </svg>
  </figure>
}

export function ImageLayerVisual() {
  const [mode, setMode] = useState<'base' | 'cache' | 'cow'>('cow')
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Image Layers &amp; Copy-on-Write Stack</strong>
      <div className="viz-tabs" role="group" aria-label="Layer view">
        <button type="button" className="viz-tab" aria-pressed={mode === 'base'} onClick={() => setMode('base')}>Image Only</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'cache'} onClick={() => setMode('cache')}>Rebuild (Cache)</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'cow'} onClick={() => setMode('cow')}>Runtime Write (CoW)</button>
      </div>
    </div>
    <svg viewBox="0 0 560 205" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Stacked Docker image layers with writable top layer">
      {/* Writable top layer */}
      <rect x="44" y="18" width="380" height="36" rx="7" fill={mode === 'cow' ? 'var(--note-bg)' : 'var(--bg)'} stroke={mode === 'cow' ? 'var(--accent)' : 'var(--line)'} strokeWidth="1.8" strokeDasharray={mode === 'cow' ? undefined : '5 4'} />
      <text x="60" y="34" fill={mode === 'cow' ? 'var(--accent-strong)' : 'var(--muted)'} fontSize="10" fontWeight="700">WRITABLE CONTAINER LAYER (EPHEMERAL)</text>
      <text x="60" y="48" fill="var(--strong)" fontSize="11.5" fontWeight="600">{mode === 'cow' ? 'Copied & edited: config.json (original untouched below)' : mode === 'cache' ? 'Created only when container starts' : 'Empty until docker run'}</text>

      {/* Layer 4 */}
      <rect x="44" y="64" width="380" height="36" rx="7" fill={mode === 'cache' ? 'var(--note-bg)' : 'var(--basics-bg)'} stroke={mode === 'cache' ? 'var(--accent)' : 'var(--basics-border)'} strokeWidth="1.5" />
      <text x="60" y="80" fill="var(--ochre)" fontSize="10" fontWeight="700">LAYER 3 · COPY . . (READ-ONLY)</text>
      <text x="60" y="94" fill="var(--strong)" fontSize="11.5" fontWeight="600">{mode === 'cache' ? 'REBUILT — server.js changed (fast)' : 'index.js, config.json'}</text>

      {/* Layer 3 */}
      <rect x="44" y="110" width="380" height="36" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="60" y="126" fill="var(--sage)" fontSize="10" fontWeight="700">LAYER 2 · RUN npm install (READ-ONLY)</text>
      <text x="60" y="140" fill="var(--strong)" fontSize="11.5" fontWeight="600">{mode === 'cache' ? 'CACHE HIT — skipped slow download!' : 'node_modules (shared by all containers)'}</text>

      {/* Layer 2 */}
      <rect x="44" y="156" width="380" height="36" rx="7" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="60" y="172" fill="var(--sage)" fontSize="10" fontWeight="700">LAYER 1 · FROM node:22-alpine (READ-ONLY)</text>
      <text x="60" y="186" fill="var(--strong)" fontSize="11.5" fontWeight="600">Base OS + Node.js runtime (immutable)</text>

      {/* CoW arrow */}
      {mode === 'cow' && <>
        <path d="M432 82 Q474 82 474 36 L432 36" fill="none" stroke="var(--accent-strong)" strokeWidth="2.2" />
        <polygon points="432,36 440,32 440,40" fill="var(--accent-strong)" />
        <text x="484" y="56" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">Copy-Up</text>
        <text x="484" y="70" fill="var(--muted)" fontSize="9.5">on write</text>
      </>}
      {mode === 'cache' && <>
        <text x="438" y="86" fill="var(--accent-strong)" fontSize="10.5" fontWeight="700">← Rebuild</text>
        <text x="438" y="132" fill="var(--sage)" fontSize="10.5" fontWeight="700">← Reused</text>
        <text x="438" y="178" fill="var(--sage)" fontSize="10.5" fontWeight="700">← Reused</text>
      </>}
    </svg>
    <p className="viz-note">Only the thin top layer accepts writes. Image layers below are immutable and shared across every container started from the same image.</p>
  </figure>
}

export function MultiStageSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Multi-Stage Dockerfile Build (480 MB → 52 MB)</strong></div>
    <svg viewBox="0 0 560 148" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }} role="img" aria-label="Builder stage discarding dev tools and copying only dist artifact into slim runtime stage">
      <rect x="20" y="22" width="210" height="88" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
      <text x="36" y="42" fill="var(--accent-strong)" fontSize="11" fontWeight="700">STAGE 1 · builder (~480 MB)</text>
      <text x="36" y="61" fill="var(--strong)" fontSize="11">• Source code &amp; tests</text>
      <text x="36" y="78" fill="var(--strong)" fontSize="11">• Compiler &amp; devDependencies</text>
      <text x="36" y="95" fill="var(--muted)" fontSize="11">• Build output: /app/dist</text>

      <line x1="230" y1="66" x2="318" y2="66" stroke="var(--sage)" strokeWidth="2.5" />
      <polygon points="322,66 312,61 312,71" fill="var(--sage)" />
      <text x="276" y="54" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700">COPY --from=builder</text>
      <text x="276" y="82" textAnchor="middle" fill="var(--muted)" fontSize="9.5">/app/dist only</text>

      <rect x="326" y="22" width="214" height="88" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.8" />
      <text x="342" y="42" fill="var(--sage)" fontSize="11" fontWeight="700">STAGE 2 · runtime (~52 MB)</text>
      <text x="342" y="63" fill="var(--strong)" fontSize="11">• Slim base runtime</text>
      <text x="342" y="82" fill="var(--strong)" fontSize="11">• Compiled /app/dist only</text>

      <text x="125" y="130" textAnchor="middle" fill="var(--muted)" fontSize="10">Compiles, then discarded (never shipped)</text>
      <text x="433" y="130" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700">Smaller · Faster pulls · Smaller attack surface</text>
    </svg>
  </figure>
}

export function LifecycleStateSvg() {
  const [code, setCode] = useState<'0' | '1' | '137' | '143'>('137')
  const meta = {
    '0': { label: 'Clean exit', color: 'var(--sage)', desc: 'Main process (PID 1) finished its job with zero errors.' },
    '1': { label: 'App error', color: 'var(--accent-strong)', desc: 'Uncaught exception, syntax error, or missing env var inside your app.' },
    '137': { label: 'SIGKILL / OOM', color: 'var(--accent-strong)', desc: '128 + 9: killed abruptly — most often hit a container memory limit.' },
    '143': { label: 'SIGTERM (graceful)', color: 'var(--ochre)', desc: '128 + 15: asked to stop cleanly by docker stop or Kubernetes rollout.' },
  }[code]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Container Lifecycle &amp; Exit Codes</strong>
      <div className="viz-tabs" role="group" aria-label="Exit code">
        {(['0', '1', '137', '143'] as const).map((c) => (
          <button key={c} type="button" className="viz-tab" aria-pressed={code === c} onClick={() => setCode(c)}>Exit {c}</button>
        ))}
      </div>
    </div>
    <svg viewBox="0 0 560 92" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      {[
        { x: 20, label: 'Created', c: 'var(--line)' },
        { x: 155, label: 'Running', c: 'var(--sage)' },
        { x: 290, label: `Exited (${code})`, c: meta.color },
        { x: 435, label: 'Removed', c: 'var(--line)' },
      ].map((s, i) => (
        <g key={s.label}>
          <rect x={s.x} y="24" width="106" height="44" rx="8" fill="var(--bg)" stroke={s.c} strokeWidth="2" />
          <text x={s.x + 53} y="50" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">{s.label}</text>
          {i < 3 && <text x={s.x + 120} y="51" textAnchor="middle" fill="var(--muted)" fontSize="14">→</text>}
        </g>
      ))}
    </svg>
    <dl className="viz-hud">
      <div><dt>Exit Code {code}</dt><dd>{meta.label}</dd></div>
      <div><dt>Meaning</dt><dd>{meta.desc}</dd></div>
    </dl>
  </figure>
}

export function StorageMountsSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Container Storage: Writable Layer vs Volume vs Bind Mount</strong></div>
    <svg viewBox="0 0 560 156" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <rect x="20" y="20" width="160" height="114" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="100" y="42" textAnchor="middle" fill="var(--accent-strong)" fontSize="11.5" fontWeight="700">Writable Layer</text>
      <text x="100" y="66" textAnchor="middle" fill="var(--strong)" fontSize="11">Inside container</text>
      <text x="100" y="88" textAnchor="middle" fill="var(--muted)" fontSize="10.5">Deleted on docker rm</text>
      <text x="100" y="114" textAnchor="middle" fill="var(--accent-strong)" fontSize="10" fontWeight="700">Temp scratch only</text>

      <rect x="200" y="20" width="160" height="114" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.6" />
      <text x="280" y="42" textAnchor="middle" fill="var(--sage)" fontSize="11.5" fontWeight="700">Named Volume</text>
      <text x="280" y="66" textAnchor="middle" fill="var(--strong)" fontSize="11">Docker-managed store</text>
      <text x="280" y="88" textAnchor="middle" fill="var(--muted)" fontSize="10.5">Survives container rm</text>
      <text x="280" y="114" textAnchor="middle" fill="var(--sage)" fontSize="10" fontWeight="700">Prod DBs &amp; uploads</text>

      <rect x="380" y="20" width="160" height="114" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="460" y="42" textAnchor="middle" fill="var(--ochre)" fontSize="11.5" fontWeight="700">Bind Mount</text>
      <text x="460" y="66" textAnchor="middle" fill="var(--strong)" fontSize="11">Host folder (./src)</text>
      <text x="460" y="88" textAnchor="middle" fill="var(--muted)" fontSize="10.5">Live 2-way host sync</text>
      <text x="460" y="114" textAnchor="middle" fill="var(--ochre)" fontSize="10" fontWeight="700">Local dev hot-reload</text>
    </svg>
  </figure>
}

export function DockerNetworkVisual() {
  const [driver, setDriver] = useState<'user' | 'default' | 'host'>('user')
  const info = {
    user: { dns: 'Yes (db:5432 works!)', port: '-p 8080:80 maps host → container', iso: 'Isolated + embedded DNS' },
    default: { dns: 'No (IP 172.17.0.3 only)', port: '-p 8080:80 maps host → container', iso: 'Isolated, no name lookup' },
    host: { dns: 'Uses host DNS directly', port: 'None (binds host port 80)', iso: 'Shared host network' },
  }[driver]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Container Networking Diagram</strong>
      <div className="viz-tabs" role="group" aria-label="Network driver">
        <button type="button" className="viz-tab" aria-pressed={driver === 'user'} onClick={() => setDriver('user')}>User Bridge</button>
        <button type="button" className="viz-tab" aria-pressed={driver === 'default'} onClick={() => setDriver('default')}>Default Bridge</button>
        <button type="button" className="viz-tab" aria-pressed={driver === 'host'} onClick={() => setDriver('host')}>Host Mode</button>
      </div>
    </div>
    <svg viewBox="0 0 560 135" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <rect x="18" y="42" width="110" height="50" rx="8" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.5" />
      <text x="73" y="64" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">Host Laptop</text>
      <text x="73" y="80" textAnchor="middle" fill="var(--muted)" fontSize="10">{driver === 'host' ? ':80 direct' : ':8080 → :80'}</text>

      <line x1="128" y1="67" x2="188" y2="67" stroke="var(--accent-strong)" strokeWidth="2" />
      <polygon points="192,67 184,63 184,71" fill="var(--accent-strong)" />

      <rect x="194" y="18" width="348" height="98" rx="10" fill={driver === 'host' ? 'var(--note-bg)' : 'var(--bg)'} stroke={driver === 'user' ? 'var(--sage)' : 'var(--ochre)'} strokeDasharray={driver === 'host' ? '5 4' : undefined} strokeWidth="1.5" />
      <text x="368" y="36" textAnchor="middle" fill={driver === 'user' ? 'var(--sage)' : 'var(--ochre)'} fontSize="10.5" fontWeight="700">
        {driver === 'user' ? 'User-Defined Bridge (Embedded DNS active)' : driver === 'default' ? 'Default Bridge (No DNS — raw IP only)' : 'No Isolation — Shares Host Network'}
      </text>
      <rect x="216" y="48" width="112" height="48" rx="7" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="272" y="69" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">api</text>
      <text x="272" y="84" textAnchor="middle" fill="var(--muted)" fontSize="10">port 80</text>

      <line x1="328" y1="72" x2="404" y2="72" stroke="var(--sage)" strokeWidth="2" />
      <polygon points="408,72 400,68 400,76" fill="var(--sage)" />
      <text x="368" y="64" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700">{driver === 'default' ? '172.17.0.3' : driver === 'host' ? 'localhost' : 'db:5432'}</text>

      <rect x="410" y="48" width="112" height="48" rx="7" fill="var(--surface)" stroke="var(--sage)" strokeWidth="1.5" />
      <text x="466" y="69" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">db (Postgres)</text>
      <text x="466" y="84" textAnchor="middle" fill="var(--muted)" fontSize="10">port 5432</text>
    </svg>
    <dl className="viz-hud">
      <div><dt>Name Lookup</dt><dd>{info.dns}</dd></div>
      <div><dt>Host Port</dt><dd>{info.port}</dd></div>
      <div><dt>Isolation</dt><dd>{info.iso}</dd></div>
    </dl>
  </figure>
}

export function ComposeStackSvg() {
  return <figure className="viz-card">
    <div className="viz-head"><strong>Docker Compose Stack (<code>compose.yml</code>)</strong></div>
    <svg viewBox="0 0 560 154" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--section-well)', borderRadius: 9, border: '1px solid var(--line)' }}>
      <rect x="20" y="18" width="520" height="118" rx="10" fill="var(--bg)" stroke="var(--sage)" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="36" y="37" fill="var(--sage)" fontSize="10.5" fontWeight="700">Auto-Created Network: app_default (Embedded DNS)</text>

      <rect x="42" y="54" width="132" height="60" rx="8" fill="var(--note-bg)" stroke="var(--accent)" strokeWidth="1.6" />
      <text x="108" y="79" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">service: api</text>
      <text x="108" y="96" textAnchor="middle" fill="var(--muted)" fontSize="10">ports: 3000:3000</text>

      <line x1="174" y1="84" x2="236" y2="84" stroke="var(--sage)" strokeWidth="2" />
      <polygon points="240,84 232,80 232,88" fill="var(--sage)" />
      <text x="207" y="75" textAnchor="middle" fill="var(--sage)" fontSize="9.5" fontWeight="700">db:5432</text>

      <rect x="242" y="54" width="132" height="60" rx="8" fill="var(--takeaway-bg)" stroke="var(--sage)" strokeWidth="1.6" />
      <text x="308" y="79" textAnchor="middle" fill="var(--strong)" fontSize="12" fontWeight="700">service: db</text>
      <text x="308" y="96" textAnchor="middle" fill="var(--sage)" fontSize="9.5">healthcheck: ready ✓</text>

      <line x1="374" y1="84" x2="408" y2="84" stroke="var(--ochre)" strokeWidth="2" />
      <rect x="410" y="58" width="108" height="52" rx="8" fill="var(--basics-bg)" stroke="var(--ochre)" strokeWidth="1.5" />
      <text x="464" y="81" textAnchor="middle" fill="var(--strong)" fontSize="11.5" fontWeight="700">vol: pg_data</text>
      <text x="464" y="96" textAnchor="middle" fill="var(--muted)" fontSize="9.5">survives down</text>
    </svg>
  </figure>
}
