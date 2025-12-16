/* Custom Hook for Managing Shopping Cart */

import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react'
import { Product } from '@/data/products'
import { toast } from '@/hooks/use-toast'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  cartTotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  // Load cart from local storage on mount
  useEffect(() => {
    const storedCart = localStorage.getItem('shopping_cart')
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart))
      } catch (e) {
        console.error('Failed to parse cart', e)
      }
    }
  }, [])

  // Save cart to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('shopping_cart', JSON.stringify(items))
  }, [items])

  const addItem = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id)
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity
        // Simple stock check (client-side only for this demo)
        if (newQuantity > product.stockQuantity) {
          toast({
            title: 'Limite de estoque atingido',
            description: `Você já possui a quantidade máxima disponível no carrinho.`,
            variant: 'destructive',
          })
          return prev
        }

        toast({
          title: 'Quantidade atualizada',
          description: `Mais ${quantity} unidade(s) de "${product.name}" adicionada(s) ao carrinho.`,
        })

        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: newQuantity }
            : item,
        )
      }

      if (quantity > product.stockQuantity) {
        toast({
          title: 'Estoque insuficiente',
          description: `Apenas ${product.stockQuantity} unidades disponíveis.`,
          variant: 'destructive',
        })
        return prev
      }

      toast({
        title: 'Adicionado ao carrinho',
        description: `"${product.name}" foi adicionado ao seu carrinho.`,
      })

      return [...prev, { product, quantity }]
    })
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId))
    toast({
      title: 'Item removido',
      description: 'O produto foi removido do carrinho.',
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          if (quantity > item.product.stockQuantity) {
            toast({
              title: 'Estoque insuficiente',
              description: `Máximo de ${item.product.stockQuantity} unidades disponíveis.`,
              variant: 'destructive',
            })
            return { ...item, quantity: item.product.stockQuantity }
          }
          return { ...item, quantity }
        }
        return item
      }),
    )
  }

  const clearCart = () => {
    setItems([])
    localStorage.removeItem('shopping_cart')
  }

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)

  const cartTotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
