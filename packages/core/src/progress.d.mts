export const progressKey: string
export type Progress = Record<string, boolean>
export function readProgress(storage: Pick<Storage, 'getItem'>): Progress
export function countCompleted(progress: Progress, ids: readonly string[]): number
