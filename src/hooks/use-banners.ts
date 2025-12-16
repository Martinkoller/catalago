import { useState, useEffect } from 'react'

export interface Banner {
  id: string
  image: string
  link: string
  title: string
  description: string
  createdAt: string
}

const STORAGE_KEY = 'banners'

// Event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const BannerService = {
  getAll: (): Banner[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },

  add: (banner: Omit<Banner, 'id' | 'createdAt'>) => {
    const banners = BannerService.getAll()
    const newBanner: Banner = {
      ...banner,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const updated = [newBanner, ...banners]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    notify()
    return newBanner
  },

  update: (id: string, updates: Partial<Banner>) => {
    const banners = BannerService.getAll()
    const updated = banners.map((b) => (b.id === id ? { ...b, ...updates } : b))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    notify()
  },

  delete: (id: string) => {
    const banners = BannerService.getAll()
    const filtered = banners.filter((b) => b.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    notify()
  },
}

export function useBanners() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadBanners = () => {
    setBanners(BannerService.getAll())
    setIsLoading(false)
  }

  useEffect(() => {
    loadBanners()
    listeners.push(loadBanners)
    return () => {
      const index = listeners.indexOf(loadBanners)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    banners,
    isLoading,
    addBanner: BannerService.add,
    updateBanner: BannerService.update,
    deleteBanner: BannerService.delete,
  }
}
