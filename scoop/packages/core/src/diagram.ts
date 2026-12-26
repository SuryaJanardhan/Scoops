export interface ScenePhase {
  state: string
  title: string
  detail: string
  end: number
  active: number
  readings: readonly string[]
}


export interface Diagram {
  kind: 'layers' | 'interrupt' | 'rings'
  nodes: readonly { name: string; color: 'sage' | 'ochre' | 'terracotta' }[]
  title: string
  caption: string
  phases: readonly ScenePhase[]
}
