import { useState, useEffect } from 'react'

export interface OrderItem {
  productId: string
  quantity: number
  priceAtTime: number
}

export type OrderStatus = 'pending' | 'completed' | 'cancelled'

export interface Order {
  id: string
  clientId: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  paymentMethod?: string
  createdAt: string
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('orders')
    if (stored) {
      try {
        setOrders(JSON.parse(stored))
      } catch (e) {
        console.error('Error parsing orders from local storage', e)
      }
    }
  }, [])

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders)
    localStorage.setItem('orders', JSON.stringify(newOrders))
  }

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: crypto.randomUUID(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    const updatedOrders = [newOrder, ...orders]
    saveOrders(updatedOrders)
    return newOrder
  }

  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    const updatedOrders = orders.map((order) =>
      order.id === orderId ? { ...order, ...updates } : order,
    )
    saveOrders(updatedOrders)
  }

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    updateOrder(orderId, { status })
  }

  return { orders, addOrder, updateOrder, updateOrderStatus }
}
