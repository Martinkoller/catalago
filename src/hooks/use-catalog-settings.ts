import { useState, useEffect } from 'react'

export interface CatalogSettings {
  visibility: 'public' | 'private' | 'maintenance'
  defaultSort:
    | 'featured'
    | 'price-asc'
    | 'price-desc'
    | 'name-asc'
    | 'name-desc'
  itemsPerPage: number
  outOfStockBehavior: 'hide' | 'display'
}

const DEFAULT_SETTINGS: CatalogSettings = {
  visibility: 'public',
  defaultSort: 'featured',
  itemsPerPage: 6,
  outOfStockBehavior: 'display',
}

// Simple event bus for cross-component updates (within same window)
const listeners: (() => void)[] = []

function notify() {
  listeners.forEach((l) => l())
}

export function useCatalogSettings() {
  const [settings, setSettings] = useState<CatalogSettings>(DEFAULT_SETTINGS)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadSettings = () => {
      const stored = localStorage.getItem('catalog_settings')
      if (stored) {
        try {
          const parsed = JSON.parse(stored)

          // Migration logic for legacy boolean setting
          if (
            'manageStockVisibility' in parsed &&
            !('outOfStockBehavior' in parsed)
          ) {
            parsed.outOfStockBehavior = parsed.manageStockVisibility
              ? 'hide'
              : 'display'
            delete parsed.manageStockVisibility
          }

          setSettings({ ...DEFAULT_SETTINGS, ...parsed })
        } catch (e) {
          console.error('Failed to parse catalog settings', e)
        }
      }
      setIsLoading(false)
    }

    loadSettings()

    const listener = () => loadSettings()
    listeners.push(listener)
    return () => {
      const index = listeners.indexOf(listener)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  const updateSettings = (newSettings: CatalogSettings) => {
    setSettings(newSettings)
    localStorage.setItem('catalog_settings', JSON.stringify(newSettings))
    notify()
  }

  return { settings, updateSettings, isLoading }
}
