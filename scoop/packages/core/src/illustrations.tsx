import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'

export type Tone = 'sage' | 'ochre' | 'accent' | 'slate' | 'muted'

export function toneColor(tone: Tone): string {
  switch (tone) {
    case 'sage': return 'var(--sage)'
    case 'ochre': return 'var(--ochre)'
    case 'accent': return 'var(--accent-strong)'
    case 'slate': return 'var(--slate)'
    case 'muted': return 'var(--muted)'
  }
}

export function toneFill(tone: Tone): string {
  switch (tone) {
    case 'sage': return 'var(--takeaway-bg)'
    case 'ochre': return 'var(--basics-bg)'
    case 'accent': return 'var(--note-bg)'
    case 'slate': return 'color-mix(in srgb, var(--slate) 14%, var(--surface))'
    case 'muted': return 'var(--bg)'
  }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export interface LegendItem {
  readonly tone: Tone
  readonly label: string
}

export function StageLegend({ items }: { items: readonly LegendItem[] }) {
  return (
    <div className="illust-legend" aria-label="Diagram legend">
      {items.map((item) => (
        <span key={item.label} className="illust-legend-item">
          <span className="illust-swatch" data-tone={item.tone} aria-hidden="true" />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  )
}

export function IllustrationStage({
  label,
  surface = 'dots',
  legend,
  animated = true,
  children,
}: {
  label?: string
  surface?: 'dots' | 'blueprint'
  legend?: readonly LegendItem[]
  animated?: boolean
  children: ReactNode
}) {
  const reduced = usePrefersReducedMotion()
  const [userPlaying, setUserPlaying] = useState(true)
  const playing = animated && userPlaying && !reduced
  const [expanded, setExpanded] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const svg = viewport.current?.querySelector('svg')
    if (playing) svg?.unpauseAnimations()
    else svg?.pauseAnimations()
  }, [playing])

  return (

      <div className="illust-stage" data-surface={surface} data-playing={playing}>
        {(label || animated) && (
          <div className="illust-stage-bar">
            <span className="illust-stage-tag">
              {animated && <span className="illust-live-dot" aria-hidden="true" />}
              {label ?? (playing ? 'Live flow' : 'Paused')}
            </span>
            <button className="illust-toggle" type="button" aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Fit' : 'Enlarge'}
            </button>
            {animated && !reduced && (
              <button
                type="button"
                className="illust-toggle"
                aria-pressed={!userPlaying}
                onClick={() => setUserPlaying((p) => !p)}
              >
                {userPlaying ? <><Pause size={12} aria-hidden="true" /> Pause</> : <><Play size={12} aria-hidden="true" /> Play</>}
              </button>
            )}
          </div>
        )}
        <div ref={viewport} className="illustration-viewport" data-expanded={expanded} tabIndex={0}
          role="region" aria-label={label ?? 'Illustration'}>{children}</div>
        {legend && legend.length > 0 && <StageLegend items={legend} />}
      </div>

  )
}

/** Animated curved flow arrow with optional moving packet dot and inline pill label */
export function FlowPath({
  id,
  d,
  tone = 'sage',
  active = true,
  dashed = false,
  duration = '1.8s',
  label,
  labelX,
  labelY,
  bidirectional = false,
  packetCount = 1,
}: {
  id: string
  d: string
  tone?: Tone
  active?: boolean
  dashed?: boolean
  duration?: string
  label?: string
  labelX?: number
  labelY?: number
  bidirectional?: boolean
  packetCount?: number
}) {
  const stroke = active ? toneColor(tone) : 'var(--line)'
  const showPackets = active && !dashed
  const markerId = `${id}-arrow`
  const markerStartId = `${id}-arrow-start`

  return (
    <g>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={stroke} />
        </marker>
        {bidirectional && (
          <marker id={markerStartId} viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 9 1.5 L 1.5 5 L 9 8.5 z" fill={stroke} />
          </marker>
        )}
      </defs>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2 : 1.3}
        strokeLinecap="round"
        strokeDasharray={dashed ? '4 4' : active ? '6 6' : undefined}
        opacity={active ? 0.95 : 0.45}
        markerEnd={`url(#${markerId})`}
        markerStart={bidirectional ? `url(#${markerStartId})` : undefined}
        className={active && !dashed ? 'illust-flow-active' : undefined}
      />
      {showPackets && Array.from({ length: packetCount }).map((_, idx) => (
        <circle
          key={idx}
          r={4}
          fill={stroke}
          stroke="var(--surface)"
          strokeWidth={1.4}
          className="illust-packet"
        >
          <animateMotion
            dur={duration}
            repeatCount="indefinite"
            begin={`${(idx * -parseFloat(duration)) / packetCount}s`}
            path={d}
          />
        </circle>
      ))}
      {label && labelX !== undefined && labelY !== undefined && (
        <g transform={`translate(${labelX}, ${labelY})`}>
          <rect
            x={-(label.length * 3.1 + 7)}
            y={-9}
            width={label.length * 6.2 + 14}
            height={17}
            rx={8.5}
            fill="var(--surface)"
            stroke={active ? stroke : 'var(--line)'}
            strokeWidth={1}
          />
          <text
            y={3}
            textAnchor="middle"
            fill={active ? 'var(--strong)' : 'var(--muted)'}
            fontSize={8.8}
            fontWeight={650}
            fontFamily="JetBrains Mono, monospace"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  )
}

export type IllustIconKind =
  | 'user'
  | 'client'
  | 'server'
  | 'database'
  | 'disk'
  | 'cpu'
  | 'ram'
  | 'router'
  | 'cloud'
  | 'container'
  | 'pod'
  | 'exchange'
  | 'queue'
  | 'shield'
  | 'bank'
  | 'folder'
  | 'tray'
  | 'vault'
  | 'worker'
  | 'photo'
  | 'app'
  | 'lock'

/** Hand-crafted isometric / editorial SVG icons in a clean 48x48 box */
export function IllustIcon({
  kind,
  tone = 'sage',
  x = 0,
  y = 0,
  size = 44,
}: {
  kind: IllustIconKind
  tone?: Tone
  x?: number
  y?: number
  size?: number
}) {
  const stroke = toneColor(tone)
  const fill = toneFill(tone)
  const scale = size / 48

  return (
    <g transform={`translate(${x - size / 2}, ${y - size / 2}) scale(${scale})`}>
      {kind === 'user' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="13" ry="3.2" fill="var(--sunken)" stroke="none" />
          <path d="M12 39c0-7.5 5.2-12 12-12s12 4.5 12 12" fill={fill} />
          <circle cx="24" cy="17" r="7.5" fill={fill} />
          <circle cx="21.5" cy="16.5" r="0.9" fill={stroke} stroke="none" />
          <circle cx="26.5" cy="16.5" r="0.9" fill={stroke} stroke="none" />
          <path d="M21.8 20c1.4 1.2 3 1.2 4.4 0" fill="none" strokeWidth="1.3" />
          {/* phone held on side */}
          <rect x="33" y="21" width="7" height="12" rx="1.6" fill="var(--surface)" stroke={stroke} strokeWidth="1.4" />
          <line x1="35.5" y1="30" x2="37.5" y2="30" strokeWidth="1.2" />
        </g>
      )}
      {kind === 'client' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="16" ry="2.8" fill="var(--sunken)" stroke="none" />
          <rect x="8" y="11" width="32" height="22" rx="3" fill={fill} />
          <line x1="8" y1="17" x2="40" y2="17" strokeOpacity="0.6" />
          <circle cx="12.5" cy="14" r="1.2" fill={stroke} stroke="none" />
          <circle cx="16.5" cy="14" r="1.2" fill={stroke} opacity="0.55" stroke="none" />
          <rect x="13" y="21" width="22" height="3" rx="1" fill={stroke} opacity="0.35" stroke="none" />
          <rect x="13" y="26" width="14" height="3" rx="1" fill={stroke} opacity="0.22" stroke="none" />
          <path d="M4 35h40l-3 4H7z" fill="var(--surface)" />
        </g>
      )}
      {kind === 'server' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <ellipse cx="24" cy="42" rx="15" ry="2.8" fill="var(--sunken)" stroke="none" />
          {/* isometric chassis */}
          <polygon points="10,12 24,6 38,12 24,18" fill={fill} />
          <polygon points="10,12 24,18 24,41 10,35" fill="var(--surface)" />
          <polygon points="24,18 38,12 38,35 24,41" fill={fill} />
          {/* bay lines */}
          <line x1="12" y1="20" x2="22" y2="24" strokeOpacity="0.65" />
          <line x1="12" y1="27" x2="22" y2="31" strokeOpacity="0.65" />
          {/* status LEDs */}
          <circle cx="33" cy="20" r="1.4" fill={stroke} stroke="none" />
          <circle cx="29" cy="21.8" r="1.2" fill={stroke} opacity="0.45" stroke="none" />
          <circle cx="33" cy="27" r="1.4" fill={stroke} stroke="none" />
          <circle cx="29" cy="28.8" r="1.2" fill={stroke} opacity="0.45" stroke="none" />
        </g>
      )}
      {kind === 'database' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="14" ry="3" fill="var(--sunken)" stroke="none" />
          <path d="M11 13v22c0 3 5.8 5.2 13 5.2s13-2.2 13-5.2V13" fill="var(--surface)" />
          <path d="M11 20c0 3 5.8 5 13 5s13-2 13-5" fill="none" strokeOpacity="0.7" />
          <path d="M11 28c0 3 5.8 5 13 5s13-2 13-5" fill="none" strokeOpacity="0.7" />
          <ellipse cx="24" cy="13" rx="13" ry="5" fill={fill} />
          <circle cx="32.5" cy="24.5" r="1.2" fill={stroke} stroke="none" />
          <circle cx="32.5" cy="32.5" r="1.2" fill={stroke} stroke="none" />
        </g>
      )}
      {kind === 'disk' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="15" ry="2.6" fill="var(--sunken)" stroke="none" />
          <polygon points="8,18 24,10 40,18 24,26" fill={fill} />
          <polygon points="8,18 24,26 24,36 8,28" fill="var(--surface)" />
          <polygon points="24,26 40,18 40,28 24,36" fill={fill} />
          <ellipse cx="24" cy="18" rx="7" ry="3.5" fill="var(--surface)" strokeOpacity="0.7" />
          <circle cx="24" cy="18" r="1.6" fill={stroke} stroke="none" />
          <line x1="12" y1="25" x2="18" y2="28" strokeWidth="2" />
          <circle cx="35" cy="27" r="1.4" fill={stroke} stroke="none" />
        </g>
      )}
      {kind === 'cpu' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          {/* pins */}
          {[16, 21, 27, 32].map((p) => (
            <g key={p} strokeWidth="1.5">
              <line x1={p} y1="7" x2={p} y2="12" />
              <line x1={p} y1="36" x2={p} y2="41" />
              <line x1="7" y1={p} x2="12" y2={p} />
              <line x1="36" y1={p} x2="41" y2={p} />
            </g>
          ))}
          <rect x="12" y="12" width="24" height="24" rx="4" fill={fill} />
          <rect x="17.5" y="17.5" width="13" height="13" rx="2" fill="var(--surface)" />
          <rect x="21" y="21" width="6" height="6" rx="1" fill={stroke} opacity="0.55" stroke="none" />
        </g>
      )}
      {kind === 'ram' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <ellipse cx="24" cy="39" rx="16" ry="2.4" fill="var(--sunken)" stroke="none" />
          <rect x="5" y="15" width="38" height="16" rx="2.5" fill={fill} />
          {[9, 17, 25, 33].map((bx) => (
            <rect key={bx} x={bx} y="18.5" width="5.5" height="9" rx="1" fill="var(--surface)" />
          ))}
          {/* gold contact pins */}
          <path d="M8 31v4M13 31v4M18 31v4M27 31v4M32 31v4M37 31v4" strokeWidth="1.6" />
          <circle cx="23.2" cy="31" r="1.4" fill="var(--section-well)" stroke={stroke} strokeWidth="1" />
        </g>
      )}
      {kind === 'router' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {/* radio waves */}
          <path d="M16 14c4.4-4 11.6-4 16 0" fill="none" opacity="0.7" />
          <path d="M19.5 18c2.5-2.3 6.5-2.3 9 0" fill="none" />
          <circle cx="24" cy="21" r="1.8" fill={stroke} stroke="none" />
          <line x1="24" y1="22" x2="24" y2="27" />
          <ellipse cx="24" cy="31" rx="14" ry="5.5" fill={fill} />
          <path d="M10 31v5c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5v-5" fill="var(--surface)" />
          <circle cx="19" cy="37" r="1.2" fill={stroke} stroke="none" />
          <circle cx="24" cy="37.5" r="1.2" fill={stroke} opacity="0.5" stroke="none" />
          <circle cx="29" cy="37" r="1.2" fill={stroke} stroke="none" />
        </g>
      )}
      {kind === 'cloud' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="24" cy="40" rx="14" ry="2.5" fill="var(--sunken)" stroke="none" />
          <path d="M14 33h21a7 7 0 0 0 .5-13.9A9.5 9.5 0 0 0 17.4 16 7.5 7.5 0 0 0 14 33z" fill={fill} />
          <path d="M17 27h14" strokeOpacity="0.4" />
        </g>
      )}
      {kind === 'container' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="16" ry="2.8" fill="var(--sunken)" stroke="none" />
          <polygon points="8,16 24,8 40,16 24,24" fill={fill} />
          <polygon points="8,16 24,24 24,38 8,30" fill="var(--surface)" />
          <polygon points="24,24 40,16 40,30 24,38" fill={fill} />
          {/* container ribs */}
          <line x1="13" y1="19" x2="13" y2="32" strokeOpacity="0.5" />
          <line x1="18.5" y1="21.5" x2="18.5" y2="35" strokeOpacity="0.5" />
          <line x1="29.5" y1="21.5" x2="29.5" y2="35" strokeOpacity="0.5" />
          <line x1="35" y1="19" x2="35" y2="32" strokeOpacity="0.5" />
        </g>
      )}
      {kind === 'pod' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="24,6 39,14.5 39,31.5 24,40 9,31.5 9,14.5" fill={fill} />
          <rect x="16" y="16" width="7" height="14" rx="1.5" fill="var(--surface)" />
          <rect x="25" y="16" width="7" height="14" rx="1.5" fill="var(--surface)" />
          <circle cx="19.5" cy="20" r="1.2" fill={stroke} stroke="none" />
          <circle cx="28.5" cy="20" r="1.2" fill={stroke} stroke="none" />
        </g>
      )}
      {kind === 'exchange' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="24,5 43,24 24,43 5,24" fill={fill} />
          <polygon points="24,11 37,24 24,37 11,24" fill="var(--surface)" />
          <path d="M16 24h16M25 18l7 6-7 6" fill="none" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
      {kind === 'queue' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <rect x="4" y="14" width="40" height="20" rx="5" fill="var(--surface)" />
          {[9, 19, 29].map((qx, idx) => (
            <g key={qx}>
              <rect x={qx} y="18.5" width="7.5" height="11" rx="1.5" fill={idx === 2 ? fill : 'var(--bg)'} stroke={stroke} strokeOpacity={idx === 2 ? 1 : 0.7} />
              <line x1={qx + 1.5} y1="22" x2={qx + 6} y2="22" strokeOpacity="0.6" />
              <line x1={qx + 1.5} y1="25.5" x2={qx + 5} y2="25.5" strokeOpacity="0.4" />
            </g>
          ))}
        </g>
      )}
      {kind === 'shield' && (
        <g stroke={stroke} strokeWidth="1.7" strokeLinejoin="round">
          <path d="M24 6 39 12v11c0 10-6.5 16.5-15 19.5C15.5 39.5 9 33 9 23V12z" fill={fill} />
          <path d="M24 11 34 15v8c0 6.8-4 11.4-10 14-6-2.6-10-7.2-10-14v-8z" fill="var(--surface)" strokeOpacity="0.6" />
          <path d="M18.5 23.5l3.8 3.8 7.5-7.8" fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'bank' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <ellipse cx="24" cy="41" rx="17" ry="2.5" fill="var(--sunken)" stroke="none" />
          <polygon points="6,17 24,7 42,17" fill={fill} />
          <rect x="8" y="17" width="32" height="3.5" fill="var(--surface)" />
          {[12, 20, 28, 36].map((cx) => (
            <rect key={cx} x={cx - 1.8} y="20.5" width="3.6" height="14" fill="var(--surface)" />
          ))}
          <rect x="7" y="34.5" width="34" height="4.5" rx="1" fill={fill} />
        </g>
      )}
      {kind === 'folder' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M7 14a3 3 0 0 1 3-3h9l4 4h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill={fill} />
          <path d="M7 20h34v15a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="var(--surface)" />
          <line x1="14" y1="27" x2="29" y2="27" strokeOpacity="0.55" />
          <line x1="14" y1="32" x2="24" y2="32" strokeOpacity="0.4" />
        </g>
      )}
      {kind === 'tray' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <rect x="13" y="9" width="22" height="18" rx="2" fill="var(--surface)" />
          <line x1="17" y1="15" x2="31" y2="15" strokeOpacity="0.6" />
          <line x1="17" y1="20" x2="26" y2="20" strokeOpacity="0.45" />
          <path d="M6 25h9l3 5h12l3-5h9v11a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill={fill} />
        </g>
      )}
      {kind === 'vault' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <rect x="8" y="9" width="32" height="30" rx="4" fill={fill} />
          <rect x="13" y="14" width="22" height="20" rx="2" fill="var(--surface)" />
          <circle cx="24" cy="24" r="6" fill={fill} />
          <line x1="24" y1="18" x2="24" y2="21" />
          <line x1="24" y1="27" x2="24" y2="30" />
          <line x1="18" y1="24" x2="21" y2="24" />
          <line x1="27" y1="24" x2="30" y2="24" />
          <line x1="13" y1="39" x2="13" y2="42" strokeWidth="2.2" />
          <line x1="35" y1="39" x2="35" y2="42" strokeWidth="2.2" />
        </g>
      )}
      {kind === 'worker' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <circle cx="24" cy="24" r="14" fill={fill} strokeDasharray="5 3" />
          <circle cx="24" cy="24" r="9.5" fill="var(--surface)" />
          <circle cx="24" cy="24" r="4" fill={stroke} opacity="0.6" stroke="none" />
        </g>
      )}
      {kind === 'photo' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <rect x="7" y="10" width="34" height="28" rx="4" fill="var(--surface)" />
          <circle cx="16.5" cy="19" r="3" fill={fill} />
          <path d="M9 34l9-9 6 6 5-5 10 8z" fill={fill} />
        </g>
      )}
      {kind === 'app' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <rect x="8" y="9" width="32" height="30" rx="5" fill={fill} />
          <line x1="8" y1="16" x2="40" y2="16" />
          <circle cx="13" cy="12.5" r="1.1" fill={stroke} stroke="none" />
          <circle cx="17" cy="12.5" r="1.1" fill={stroke} opacity="0.5" stroke="none" />
          <rect x="13" y="21" width="10" height="12" rx="1.5" fill="var(--surface)" />
          <rect x="26" y="21" width="9" height="5" rx="1" fill="var(--surface)" />
          <rect x="26" y="28" width="9" height="5" rx="1" fill="var(--surface)" />
        </g>
      )}
      {kind === 'lock' && (
        <g stroke={stroke} strokeWidth="1.7" strokeLinejoin="round">
          <path d="M16 21v-5a8 8 0 0 1 16 0v5" fill="none" />
          <rect x="11" y="21" width="26" height="19" rx="4" fill={fill} />
          <circle cx="24" cy="29.5" r="2.6" fill="var(--surface)" />
          <line x1="24" y1="32" x2="24" y2="35.5" strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

/** Positioned illustrated node with title, sublabel, optional status pill & utilization bar */
export function IllustNode({
  x,
  y,
  icon,
  title,
  sub,
  badge,
  tone = 'sage',
  active = true,
  load,
  iconSize = 46,
}: {
  x: number
  y: number
  icon: IllustIconKind
  title: string
  sub?: string
  badge?: string
  tone?: Tone
  active?: boolean
  load?: number
  iconSize?: number
}) {
  const color = active ? toneColor(tone) : 'var(--muted)'
  return (
    <g opacity={active ? 1 : 0.48}>
      <circle
        cx={x}
        cy={y}
        r={iconSize * 0.62}
        fill={toneFill(active ? tone : 'muted')}
        stroke={active ? color : 'var(--line)'}
        strokeWidth={1.3}
        strokeDasharray={active ? undefined : '4 3'}
      />
      <IllustIcon kind={icon} tone={active ? tone : 'muted'} x={x} y={y} size={iconSize * 0.88} />
      {badge && (
        <g transform={`translate(${x}, ${y - iconSize * 0.66})`}>
          <rect
            x={-(badge.length * 3.1 + 7)}
            y={-8.5}
            width={badge.length * 6.2 + 14}
            height={16}
            rx={8}
            fill={active ? color : 'var(--sunken)'}
          />
          <text
            y={2.8}
            textAnchor="middle"
            fill={active ? 'var(--on-accent)' : 'var(--muted)'}
            fontSize={8.5}
            fontWeight={750}
            fontFamily="JetBrains Mono, monospace"
          >
            {badge}
          </text>
        </g>
      )}
      <text
        x={x}
        y={y + iconSize * 0.62 + 14}
        textAnchor="middle"
        fill="var(--strong)"
        fontSize={10.8}
        fontWeight={700}
      >
        {title}
      </text>
      {sub && (
        <text
          x={x}
          y={y + iconSize * 0.62 + 26}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize={8.8}
          fontFamily="JetBrains Mono, monospace"
        >
          {sub}
        </text>
      )}
      {load !== undefined && (
        <g transform={`translate(${x - 28}, ${y + iconSize * 0.62 + (sub ? 32 : 20)})`}>
          <rect width={56} height={5} rx={2.5} fill="var(--sunken)" />
          <rect
            width={Math.min(100, Math.max(0, load)) * 0.56}
            height={5}
            rx={2.5}
            fill={load > 100 ? 'var(--accent-strong)' : load > 72 ? 'var(--ochre)' : 'var(--sage)'}
          />
        </g>
      )}
    </g>
  )
}

/** Compact KPI metric strip for SimuVeda-inspired live simulations */
export function TelemetryStrip({
  metrics,
}: {
  metrics: readonly {
    label: string
    value: string
    tone?: Tone
    meter?: number
  }[]
}) {
  return (
    <dl className="telemetry-strip">
      {metrics.map((m) => (
        <div key={m.label} className="telemetry-tile" data-tone={m.tone}>
          <dt>{m.label}</dt>
          <dd>{m.value}</dd>
          {m.meter !== undefined && (
            <div className="telemetry-meter" aria-hidden="true">
              <span
                style={{
                  width: `${Math.min(100, Math.max(0, m.meter))}%`,
                  background: m.tone ? toneColor(m.tone) : 'var(--sage)',
                }}
              />
            </div>
          )}
        </div>
      ))}
    </dl>
  )
}
