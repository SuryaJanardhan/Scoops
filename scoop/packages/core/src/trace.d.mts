export const trace: readonly { title: string; detail: string; end: number; from: number; to: number }[]
export const cycleLength: number
export function traceAt(elapsed: number, phases?: readonly { end: number }[], duration?: number): { phase: number; position: number }
