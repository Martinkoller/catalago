import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

export interface ApiKey {
  id: string
  name: string
  key: string
  active: boolean
  createdAt: string
  lastUsed?: string
}

const STORAGE_KEY = 'app_api_keys'

// Event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const ApiKeyService = {
  getAll: (): ApiKey[] => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (e) {
        return []
      }
    }
    return []
  },

  validate: (key: string): ApiKey | null => {
    const keys = ApiKeyService.getAll()
    const found = keys.find((k) => k.key === key && k.active)

    if (found) {
      found.lastUsed = new Date().toISOString()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
      notify()
      return found
    }
    return null
  },
}

export function useApiKeys() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])

  const loadKeys = () => {
    setApiKeys(ApiKeyService.getAll())
  }

  useEffect(() => {
    loadKeys()
    listeners.push(loadKeys)
    return () => {
      const index = listeners.indexOf(loadKeys)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  const saveKeys = (keys: ApiKey[]) => {
    setApiKeys(keys)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
    notify()
  }

  const generateKey = (name: string) => {
    const newKey: ApiKey = {
      id: crypto.randomUUID(),
      name,
      key: `sk_live_${uuidv4().replace(/-/g, '')}`,
      active: true,
      createdAt: new Date().toISOString(),
    }
    saveKeys([...apiKeys, newKey])
    return newKey
  }

  const revokeKey = (id: string) => {
    const updated = apiKeys.map((k) =>
      k.id === id ? { ...k, active: false } : k,
    )
    saveKeys(updated)
  }

  const deleteKey = (id: string) => {
    saveKeys(apiKeys.filter((k) => k.id !== id))
  }

  return {
    apiKeys,
    generateKey,
    revokeKey,
    deleteKey,
    validateKey: ApiKeyService.validate,
  }
}
