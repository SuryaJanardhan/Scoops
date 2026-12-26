export function roundRobin(jobs: readonly { name: string; arrival: number; burst: number }[], quantum: number): {
  timeline: { name: string; start: number; end: number; remaining: number; queue: string[] }[]
  stats: { name: string; response: number; waiting: number; turnaround: number }[]
}
