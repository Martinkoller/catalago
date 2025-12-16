import { useState, useEffect } from 'react'

export interface AccessLog {
  id: string
  email: string
  timestamp: string
  ip: string
  status: 'success' | 'failed'
  reason?: string
}

const STORAGE_KEY = 'access_logs'
const MAX_LOGS = 500

// Event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const AuditService = {
  getAll: (): AccessLog[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },

  log: (
    entry: Omit<AccessLog, 'id' | 'timestamp' | 'ip'> & { ip?: string },
  ) => {
    const logs = AuditService.getAll()
    // Mock IP if not provided (frontend only limitation)
    const ip = entry.ip || `192.168.1.${Math.floor(Math.random() * 255)}`

    const newLog: AccessLog = {
      ...entry,
      ip,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    }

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

export function useAuditLogs() {
  const [logs, setLogs] = useState<AccessLog[]>([])

  const loadLogs = () => {
    setLogs(AuditService.getAll())
  }

  useEffect(() => {
    loadLogs()
    listeners.push(loadLogs)
    return () => {
      const index = listeners.indexOf(loadLogs)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    logs,
    logAttempt: AuditService.log,
    clearLogs: AuditService.clear,
  }
}
