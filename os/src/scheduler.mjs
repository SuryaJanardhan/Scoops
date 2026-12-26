export function roundRobin(jobs, quantum) {
  const queue = []
  const timeline = []
  const pending = [...jobs].sort((a, b) => a.arrival - b.arrival)
  const stats = new Map(jobs.map((job) => [job.name, { ...job, remaining: job.burst, first: undefined, finish: undefined }]))
  let time = 0
  function admit() {
    while (pending[0]?.arrival <= time) queue.push(stats.get(pending.shift().name))
  }

  while (pending.length || queue.length) {
    admit()
    if (!queue.length) {
      const next = pending[0].arrival
      timeline.push({ name: 'Idle', start: time, end: next, remaining: 0, queue: [] })
      time = next
      continue
    }
    const job = queue.shift()
    const start = time
    const used = Math.min(job.remaining, quantum)
    const ready = queue.map(({ name }) => name)
    job.first ??= time
    time += used
    job.remaining -= used
    timeline.push({ name: job.name, start, end: time, remaining: job.remaining, queue: ready })
    admit()
    if (job.remaining) queue.push(job)
    else job.finish = time
  }
  return { timeline, stats: [...stats.values()].map(({ name, arrival, burst, first, finish }) => ({
    name, response: first - arrival, waiting: finish - arrival - burst, turnaround: finish - arrival,
  })) }
}
