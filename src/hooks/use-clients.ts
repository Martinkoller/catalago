import { useState, useEffect } from 'react'

export interface AddressDetails {
  streetType: string
  street: string
  number: string
  neighborhood: string
  zipCode: string
  city: string
  state: string
}

export interface Client {
  id: string
  name: string
  email: string
  phone: string
  address: string
  addressDetails?: AddressDetails
  createdAt: string
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('clients')
    if (stored) {
      try {
        setClients(JSON.parse(stored))
      } catch (e) {
        console.error('Error parsing clients from local storage', e)
      }
    }
  }, [])

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const updatedClients = [...clients, newClient]
    setClients(updatedClients)
    localStorage.setItem('clients', JSON.stringify(updatedClients))
    return newClient
  }

  return { clients, addClient }
}
