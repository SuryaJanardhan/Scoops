export const progressKey = 'scoops_progress_v1'

export function readProgress(storage) {
  try {
    const value = JSON.parse(storage.getItem(progressKey) ?? '{}')
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {
    // Browser storage can be disabled or contain invalid JSON.
  }
  return {}
}

export function countCompleted(progress, ids) {
  return ids.filter((id) => progress[id] === true).length
}
