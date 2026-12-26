export const trace = [
  { title: 'App Requests a File', detail: 'A system call enters the kernel.', end: 0.23, from: 0, to: 1 },
  { title: 'Kernel Starts I/O', detail: 'The kernel asks the storage device for data.', end: 0.49, from: 1, to: 2 },
  { title: 'Storage Signals Completion', detail: 'An interrupt tells the kernel the read finished.', end: 0.74, from: 2, to: 1 },
  { title: 'Kernel Returns the Result', detail: 'The app can resume with the bytes it requested.', end: 1, from: 1, to: 0 },
]

export const cycleLength = 10000

export function traceAt(elapsed, phases = trace, duration = cycleLength) {
  const position = (elapsed % duration) / duration
  const phase = phases.findIndex(({ end }) => position < end)
  const start = phases[phase - 1]?.end ?? 0
  return { phase, position: (position - start) / (phases[phase].end - start) }
}
