import { useCallback, useMemo, useState } from 'react'
import { readStoredArray, STORAGE_KEYS, writeStoredValue } from '../services/storageService.js'
import { AppDataContext } from './appDataContextValue.js'

function createInitialData() {
  return { tasks: [], projects: [], activities: [] }
}

function loadCollection(key, seed) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) {
      writeStoredValue(key, seed)
      return seed
    }
  } catch {
    return seed
  }
  return readStoredArray(key, seed)
}

function loadInitial() {
  const seed = createInitialData()
  return {
    tasks: loadCollection(STORAGE_KEYS.tasks, seed.tasks),
    projects: loadCollection(STORAGE_KEYS.projects, seed.projects),
    activities: loadCollection(STORAGE_KEYS.activities, seed.activities),
    focusSessions: loadCollection('focusflow_focus_sessions', []),
    preferences: loadPreferences(),
    timer: readTimer(),
  }
}

const defaultPreferences = { defaultPriority: 'medium', focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, displayName: 'Sanjay Kumar' }
function loadPreferences() {
  try { return { ...defaultPreferences, ...JSON.parse(localStorage.getItem('focusflow_preferences') || '{}') } } catch { return defaultPreferences }
}
function readTimer() {
  try { return JSON.parse(localStorage.getItem('focusflow_timer') || 'null') || { mode: 'focus', status: 'idle', remainingMs: 25 * 60 * 1000, endsAt: null } } catch { return { mode: 'focus', status: 'idle', remainingMs: 25 * 60 * 1000, endsAt: null } }
}

export function AppDataProvider({ children }) {
  const [data, setData] = useState(loadInitial)
  const persist = useCallback((next) => {
    setData(next)
    writeStoredValue(STORAGE_KEYS.tasks, next.tasks)
    writeStoredValue(STORAGE_KEYS.projects, next.projects)
    writeStoredValue(STORAGE_KEYS.activities, next.activities)
    writeStoredValue('focusflow_focus_sessions', next.focusSessions)
    writeStoredValue('focusflow_preferences', next.preferences)
    writeStoredValue('focusflow_timer', next.timer)
  }, [])

  const toggleTaskComplete = useCallback((taskId) => {
    const task = data.tasks.find((item) => item.id === taskId)
    if (!task) return
    const now = new Date().toISOString()
    const completed = task.status !== 'completed'
    const updatedTask = { ...task, status: completed ? 'completed' : 'todo', completedAt: completed ? now : null, updatedAt: now }
    const activity = { id: `activity-${Date.now()}`, type: completed ? 'task-completed' : 'task-edited', message: `${completed ? 'completed' : 'reopened'} “${task.title}”`, timestamp: now, taskId }
    persist({
      ...data,
      tasks: data.tasks.map((item) => item.id === taskId ? updatedTask : item),
      activities: [activity, ...data.activities].slice(0, 100),
    })
  }, [data, persist])

  const saveTask = useCallback((fields, taskId = null) => {
    const now = new Date().toISOString()
    const existing = taskId ? data.tasks.find((task) => task.id === taskId) : null
    if (taskId && !existing) return
    const task = {
      id: existing?.id || `task-${crypto.randomUUID()}`,
      title: fields.title.trim(), description: fields.description.trim(),
      priority: fields.priority, status: fields.status, category: fields.category.trim(),
      projectId: fields.projectId || null, dueDate: fields.dueDate || null,
      createdAt: existing?.createdAt || now, updatedAt: now,
      completedAt: fields.status === 'completed' ? (existing?.completedAt || now) : null,
    }
    const type = existing ? 'task-edited' : 'task-created'
    const activity = { id: `activity-${crypto.randomUUID()}`, type, message: `${existing ? 'updated' : 'created'} “${task.title}”`, timestamp: now, taskId: task.id }
    persist({ ...data, tasks: existing ? data.tasks.map((item) => item.id === task.id ? task : item) : [task, ...data.tasks], activities: [activity, ...data.activities].slice(0, 100) })
  }, [data, persist])

  const deleteTask = useCallback((taskId) => {
    const task = data.tasks.find((item) => item.id === taskId)
    if (!task) return
    persist({ ...data, tasks: data.tasks.filter((item) => item.id !== taskId) })
  }, [data, persist])

  const updateTaskStatus = useCallback((taskId, status) => {
    const task = data.tasks.find((item) => item.id === taskId)
    if (!task || !['todo', 'in-progress', 'completed'].includes(status)) return
    const now = new Date().toISOString()
    const updated = { ...task, status, updatedAt: now, completedAt: status === 'completed' ? (task.completedAt || now) : null }
    const activity = { id: `activity-${crypto.randomUUID()}`, type: status === 'completed' ? 'task-completed' : 'task-edited', message: `${status === 'completed' ? 'completed' : 'updated'} “${task.title}”`, timestamp: now, taskId }
    persist({ ...data, tasks: data.tasks.map((item) => item.id === taskId ? updated : item), activities: [activity, ...data.activities].slice(0, 100) })
  }, [data, persist])

  const saveProject = useCallback((fields, projectId = null) => {
    const now = new Date().toISOString()
    const existing = projectId ? data.projects.find((project) => project.id === projectId) : null
    if (projectId && !existing) return
    const project = { id: existing?.id || `project-${crypto.randomUUID()}`, ...fields, name: fields.name.trim(), description: fields.description.trim(), createdAt: existing?.createdAt || now, updatedAt: now }
    const activity = { id: `activity-${crypto.randomUUID()}`, type: existing ? 'project-updated' : 'project-created', message: `${existing ? 'updated' : 'created'} the ${project.name} project`, timestamp: now, projectId: project.id }
    persist({ ...data, projects: existing ? data.projects.map((item) => item.id === project.id ? project : item) : [project, ...data.projects], activities: [activity, ...data.activities].slice(0, 100) })
  }, [data, persist])

  const deleteProject = useCallback((projectId, unassignTasks) => {
    const now = new Date().toISOString()
    persist({ ...data, projects: data.projects.filter((project) => project.id !== projectId), tasks: unassignTasks ? data.tasks.map((task) => task.projectId === projectId ? { ...task, projectId: null, updatedAt: now } : task) : data.tasks })
  }, [data, persist])

  const setPreferences = useCallback((preferences) => persist({ ...data, preferences: { ...data.preferences, ...preferences } }), [data, persist])
  const setTimer = useCallback((timer) => persist({ ...data, timer }), [data, persist])
  const completeFocusSession = useCallback(() => {
    const now = new Date().toISOString()
    const session = { id: `session-${crypto.randomUUID()}`, mode: 'focus', completedAt: now, durationMinutes: data.preferences.focusMinutes }
    persist({ ...data, focusSessions: [session, ...data.focusSessions], timer: { ...data.timer, status: 'complete', endsAt: null, remainingMs: 0 } })
  }, [data, persist])
  const importData = useCallback((payload) => {
    if (!payload || !Array.isArray(payload.tasks) || !Array.isArray(payload.projects) || !Array.isArray(payload.activities) || !Array.isArray(payload.focusSessions) || typeof payload.preferences !== 'object') throw new Error('The file must contain tasks, projects, activities, focusSessions, and preferences.')
    if (!payload.tasks.every((task) => task.id && typeof task.title === 'string') || !payload.projects.every((project) => project.id && typeof project.name === 'string')) throw new Error('Some task or project records are invalid.')
    persist({ tasks: payload.tasks, projects: payload.projects, activities: payload.activities, focusSessions: payload.focusSessions, preferences: { ...defaultPreferences, ...payload.preferences }, timer: readTimer() })
  }, [persist])
  const clearAllData = useCallback(() => {
    const empty = { tasks: [], projects: [], activities: [], focusSessions: [], preferences: defaultPreferences, timer: { mode: 'focus', status: 'idle', remainingMs: defaultPreferences.focusMinutes * 60000, endsAt: null } }
    persist(empty)
    return empty
  }, [persist])

  const value = useMemo(() => ({ ...data, toggleTaskComplete, saveTask, deleteTask, updateTaskStatus, saveProject, deleteProject, setPreferences, setTimer, completeFocusSession, importData, clearAllData }), [data, toggleTaskComplete, saveTask, deleteTask, updateTaskStatus, saveProject, deleteProject, setPreferences, setTimer, completeFocusSession, importData, clearAllData])
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

