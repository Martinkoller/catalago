import { useState, useEffect } from 'react'

export interface ApiLog {
  id: string
  timestamp: string
  endpoint: string
  method: string
  status: number
  apiKeyId?: string
  format: 'JSON' | 'XML'
  requestSnippet: string
  responseSnippet: string
  fullRequest: string
  fullResponse: string
}

const STORAGE_KEY = 'integration_logs'
const MAX_LOGS = 100

// Event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const LogService = {
  getAll: (): ApiLog[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },

  add: (log: Omit<ApiLog, 'id' | 'timestamp'>) => {
    const logs = LogService.getAll()
    const newLog: ApiLog = {
      ...log,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    }
    // Keep only last 100 logs
    const updatedLogs = [newLog, ...logs].slice(0, MAX_LOGS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs))
    notify()
    return newLog
  },

  clear: () => {
    localStorage.removeItem(STORAGE_KEY)
    notify()
  },
}

export function useIntegrationLogs() {
  const [logs, setLogs] = useState<ApiLog[]>([])

  const loadLogs = () => {
    setLogs(LogService.getAll())
  }

  useEffect(() => {
    loadLogs()
    listeners.push(loadLogs)
    return () => {
      const index = listeners.indexOf(loadLogs)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return { logs, addLog: LogService.add, clearLogs: LogService.clear }
}
