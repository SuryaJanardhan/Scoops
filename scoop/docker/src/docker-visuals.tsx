import { useState } from 'react'

export function ImageLayerVisual() {
  const [mode, setMode] = useState<'base' | 'cache' | 'cow'>('cow')
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Docker Image Layers &amp; Copy-on-Write Stack</strong>
      <div className="viz-tabs" role="group" aria-label="Layer view">
        <button type="button" className="viz-tab" aria-pressed={mode === 'base'} onClick={() => setMode('base')}>Read-Only Image</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'cache'} onClick={() => setMode('cache')}>Rebuild (Cache Hit)</button>
        <button type="button" className="viz-tab" aria-pressed={mode === 'cow'} onClick={() => setMode('cow')}>Runtime Write (CoW)</button>
      </div>
    </div>
    <div style={{ display: 'grid', gap: 6 }}>
      <div className="arr-cell" data-zone={mode === 'cow' ? 'mid' : 'discard'} style={{ textAlign: 'left', padding: '9px 12px' }}>
        <small>TOP · CONTAINER WRITABLE LAYER</small>
        <strong style={{ fontSize: 12.5 }}>{mode === 'cow' ? 'Modified copy: config.json (only changed file lives here!)' : mode === 'cache' ? 'Not created until docker run' : 'None yet (template only)'}</strong>
      </div>
      <div className="arr-cell" data-zone={mode === 'cache' ? 'mid' : 'active'} style={{ textAlign: 'left', padding: '9px 12px' }}>
        <small>LAYER 4 · COPY . . (App Code)</small>
        <strong style={{ fontSize: 12.5 }}>{mode === 'cache' ? 'REBUILT — server.js changed (fast)' : 'Read-only · index.js, config.json'}</strong>
      </div>
      <div className="arr-cell" data-zone="found" style={{ textAlign: 'left', padding: '9px 12px' }}>
        <small>LAYER 3 · RUN npm install</small>
        <strong style={{ fontSize: 12.5 }}>{mode === 'cache' ? 'CACHE HIT — skipped slow install!' : 'Read-only · node_modules'}</strong>
      </div>
      <div className="arr-cell" data-zone="found" style={{ textAlign: 'left', padding: '9px 12px' }}>
        <small>LAYER 2 · FROM node:22-alpine</small>
        <strong style={{ fontSize: 12.5 }}>Read-only · shared across all Node containers</strong>
      </div>
    </div>
    <p className="viz-note">Only the thin top layer is writable. Underlying layers are immutable and shared across every container built from that image.</p>
  </figure>
}

export function DockerNetworkVisual() {
  const [driver, setDriver] = useState<'user' | 'default' | 'host'>('user')
  const info = {
    user: { dns: 'Yes (http://api:3000, db:5432)', port: '-p 8080:80 maps host → container', iso: 'Isolated namespace + auto DNS' },
    default: { dns: 'No (must use raw container IP)', port: '-p 8080:80 maps host → container', iso: 'Isolated namespace, no name lookup' },
    host: { dns: 'Uses host DNS directly', port: 'None (binds directly on host port 80)', iso: 'No network isolation; ports can collide' },
  }[driver]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Container Network Driver Comparison</strong>
      <div className="viz-tabs" role="group" aria-label="Network driver">
        <button type="button" className="viz-tab" aria-pressed={driver === 'user'} onClick={() => setDriver('user')}>User-Defined Bridge</button>
        <button type="button" className="viz-tab" aria-pressed={driver === 'default'} onClick={() => setDriver('default')}>Default Bridge</button>
        <button type="button" className="viz-tab" aria-pressed={driver === 'host'} onClick={() => setDriver('host')}>Host Mode</button>
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Name Lookup</dt><dd>{info.dns}</dd></div>
      <div><dt>Host Port</dt><dd>{info.port}</dd></div>
      <div><dt>Isolation</dt><dd>{info.iso}</dd></div>
    </dl>
  </figure>
}
