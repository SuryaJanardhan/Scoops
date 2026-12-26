export interface ScenePhase {
  state: string
  title: string
  detail: string
  end: number
  active: number
  readings: readonly string[]
}

export type ComponentKind = 'processor' | 'queue' | 'endpoint' | 'page' | 'register' | 'signal'

export interface Diagram {
  kind: 'layers' | 'interrupt' | 'rings' | 'trace'
  nodes: readonly { name: string; color: 'sage' | 'ochre' | 'terracotta'; component?: ComponentKind }[]
  title: string
  caption: string
  phases: readonly ScenePhase[]
}
