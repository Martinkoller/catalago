import { useState, useEffect } from 'react'

export interface Seller {
  id: string
  name: string
  email: string
  role: 'admin' | 'seller'
  active: boolean
  createdAt: string
  password?: string // In a real app this would be a hash
}

// Simple event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export function useSellers() {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadSellers = () => {
    const stored = localStorage.getItem('sellers')
    let currentSellers: Seller[] = []

    if (stored) {
      try {
        currentSellers = JSON.parse(stored)
      } catch (e) {
        console.error('Failed to parse sellers', e)
        // If parsing fails, reset to empty to allow regeneration of default admin
        currentSellers = []
      }
    }

    // MANDATORY: Ensure admin@admin exists with password '1324' and role 'admin'
    // This satisfies the user story requirement to always have this account available and configured correctly.
    const adminEmail = 'admin@admin'
    const adminPassword = '1324'

    const adminIndex = currentSellers.findIndex((s) => s.email === adminEmail)
    let hasChanges = false

    if (adminIndex >= 0) {
      // Admin exists, check and enforce configuration
      const admin = currentSellers[adminIndex]
      if (
        admin.password !== adminPassword ||
        admin.role !== 'admin' ||
        !admin.active
      ) {
        currentSellers[adminIndex] = {
          ...admin,
          password: adminPassword,
          role: 'admin',
          active: true,
        }
        hasChanges = true
      }
    } else {
      // Admin does not exist, create it
      const defaultAdmin: Seller = {
        id: 'admin-1',
        name: 'Administrador',
        email: adminEmail,
        role: 'admin',
        active: true,
        password: adminPassword,
        createdAt: new Date().toISOString(),
      }

      // Ensure ID uniqueness just in case 'admin-1' is somehow taken
      if (currentSellers.some((s) => s.id === defaultAdmin.id)) {
        defaultAdmin.id = crypto.randomUUID()
      }

      currentSellers.push(defaultAdmin)
      hasChanges = true
    }

    // Save if changes were made or if we are initializing empty storage
    if (hasChanges || !stored) {
      localStorage.setItem('sellers', JSON.stringify(currentSellers))
    }

    setSellers(currentSellers)
    setIsLoading(false)
  }

  useEffect(() => {
    loadSellers()
    listeners.push(loadSellers)
    return () => {
      const index = listeners.indexOf(loadSellers)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  const addSeller = (seller: Omit<Seller, 'id' | 'createdAt'>) => {
    const newSeller = {
      ...seller,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const newSellers = [...sellers, newSeller]
    setSellers(newSellers)
    localStorage.setItem('sellers', JSON.stringify(newSellers))
    notify()
  }

  const updateSeller = (id: string, updates: Partial<Seller>) => {
    const newSellers = sellers.map((s) =>
      s.id === id ? { ...s, ...updates } : s,
    )
    setSellers(newSellers)
    localStorage.setItem('sellers', JSON.stringify(newSellers))
    notify()
  }

  const deleteSeller = (id: string) => {
    const newSellers = sellers.filter((s) => s.id !== id)
    setSellers(newSellers)
    localStorage.setItem('sellers', JSON.stringify(newSellers))
    notify()
  }

  return {
    sellers,
    isLoading,
    addSeller,
    updateSeller,
    deleteSeller,
  }
}
