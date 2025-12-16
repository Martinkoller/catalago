import { useState, useEffect } from 'react'

export interface Address {
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
}

export interface Buyer {
  name: string
  phone: string
  document: string
  address: Address
  paymentMethod: string
}

const STORAGE_KEY = 'buyer_info'

// Event bus to sync state across components if needed
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export const BuyerService = {
  get: (): Buyer | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) return null

      const parsed = JSON.parse(stored)

      // Migration check: Ensure address is an object (it was a string in previous versions)
      if (!parsed.address || typeof parsed.address !== 'object') {
        return null
      }

      return parsed as Buyer
    } catch {
      return null
    }
  },
  set: (buyer: Buyer) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buyer))
    notify()
  },
  clear: () => {
    localStorage.removeItem(STORAGE_KEY)
    notify()
  },
}

export function useBuyer() {
  const [buyer, setBuyer] = useState<Buyer | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const load = () => {
    setBuyer(BuyerService.get())
    setIsLoading(false)
  }

  useEffect(() => {
    load()
    listeners.push(load)
    return () => {
      const index = listeners.indexOf(load)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    buyer,
    isRegistered: !!buyer,
    registerBuyer: BuyerService.set,
    clearBuyer: BuyerService.clear,
    isLoading,
  }
}
