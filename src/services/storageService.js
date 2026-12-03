export const STORAGE_KEYS = {
  tasks: 'focusflow_tasks',
  projects: 'focusflow_projects',
  activities: 'focusflow_activities',
}

export function readStoredArray(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const value = JSON.parse(raw)
    return Array.isArray(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function writeStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
