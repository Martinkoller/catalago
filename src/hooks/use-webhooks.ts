import { useState, useEffect } from 'react'

export interface WebhookConfig {
  id: string
  url: string
  events: string[]
  active: boolean
  createdAt: string
}

const STORAGE_KEY = 'webhooks'

// Event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const WebhookService = {
  getAll: (): WebhookConfig[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },

  add: (config: Omit<WebhookConfig, 'id' | 'createdAt'>) => {
    const webhooks = WebhookService.getAll()
    const newWebhook = {
      ...config,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...webhooks, newWebhook]))
    notify()
    return newWebhook
  },

  update: (id: string, updates: Partial<WebhookConfig>) => {
    const webhooks = WebhookService.getAll()
    const updated = webhooks.map((w) =>
      w.id === id ? { ...w, ...updates } : w,
    )
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    notify()
  },

  delete: (id: string) => {
    const webhooks = WebhookService.getAll()
    const filtered = webhooks.filter((w) => w.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    notify()
  },

  trigger: async (event: string, payload: any) => {
    const webhooks = WebhookService.getAll().filter(
      (w) => w.active && w.events.includes(event),
    )

    if (webhooks.length === 0) return

    console.log(`[Webhook] Triggering event: ${event}`, payload)

    // Simulate sending webhooks
    webhooks.forEach((webhook) => {
      // In a real app, this would be fetch(webhook.url, ...)
      // Here we just log to console and could potentially log to integration logs if we wanted separate logs for webhooks
      console.log(`[Webhook] Sending to ${webhook.url}...`)
      setTimeout(() => {
        console.log(`[Webhook] Successfully sent to ${webhook.url}`)
      }, 500)
    })
  },
}

export function useWebhooks() {
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([])

  const loadWebhooks = () => {
    setWebhooks(WebhookService.getAll())
  }

  useEffect(() => {
    loadWebhooks()
    listeners.push(loadWebhooks)
    return () => {
      const index = listeners.indexOf(loadWebhooks)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    webhooks,
    addWebhook: WebhookService.add,
    updateWebhook: WebhookService.update,
    deleteWebhook: WebhookService.delete,
  }
}
