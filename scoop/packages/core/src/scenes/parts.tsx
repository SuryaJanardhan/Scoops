import type { ReactNode } from 'react'
import type { Example } from '../course-data.mjs'

export type Scene = (event: number, example: Example) => ReactNode
export type Scenes = Record<string, Scene>
type Value = string | number

export function Strip({ label, items, focus = [], muted = [], links, vertical = false }: {
  label: string
  items: readonly Value[]
  focus?: number[]
  muted?: number[]
  links?: boolean
  vertical?: boolean
}) {
  return <div className="scene-strip">
    <strong>{label}</strong>
    <div className={vertical ? 'scene-stack' : 'scene-items'}>
      {items.map((value, index) => <span className="scene-slot" key={index} data-linked={links && index > 0}>
        <span className="scene-item" data-state={focus.includes(index) ? 'focus' : muted.includes(index) ? 'muted' : 'normal'}>
          {value}
        </span>
      </span>)}
    </div>
  </div>
}

export function Meter({ label, value, max, unit = '' }: { label: string; value: number; max: number; unit?: string }) {
  return <div className="scene-meter">
    <span>{label}</span><strong>{value}{unit}</strong>
    <div><i style={{ width: `${100 * value / max}%` }} /></div>
  </div>
}

// The three visible faces of each unit share an orthographic isometric projection.
// Each occupied slot represents one item, tick, or fixed unit of capacity.
export function Units({ label, values, focus = [], empty = [] }: {
  label: string; values: readonly Value[]; focus?: number[]; empty?: number[]
}) {
  return <div className="scene-units"><strong>{label}</strong>
    <div>{values.map((value, index) => <span key={index} data-empty={empty.includes(index)} data-current={focus.includes(index)}>
      <i aria-hidden="true"><b /></i><small>{value}</small>
    </span>)}</div>
  </div>
}

export function Tree({ root, branches, focus }: { root: string; branches: readonly string[]; focus: number }) {
  return <div className="scene-tree">
    <strong data-selected={focus === -1}>{root}</strong>
    <div>{branches.map((value, index) => <span key={index} data-selected={focus === index}>{value}</span>)}</div>
  </div>
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="scene-note">{children}</p>
}
