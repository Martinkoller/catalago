import { useCallback, useState } from 'react'
import { useProducts } from '@/hooks/use-products'

export function useStock() {
  const [loading, setLoading] = useState(false)
  // We can't access hook state directly in another hook if not component based,
  // but here we can rely on reading localStorage to simulate "server" or just accept
  // that we are fetching from the "client database" which is sync in this mock.
  // To simulate async, we keep the delay.

  const getProductStock = useCallback(
    async (productId: string): Promise<number> => {
      setLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 300))

      const stored = localStorage.getItem('products')
      let stock = 0
      if (stored) {
        try {
          const products = JSON.parse(stored)
          const product = products.find((p: any) => p.id === productId)
          stock = product ? product.stockQuantity : 0
        } catch {
          stock = 0
        }
      }

      setLoading(false)
      return stock
    },
    [],
  )

  const validateStock = useCallback(
    async (productId: string, quantity: number): Promise<boolean> => {
      const stock = await getProductStock(productId)
      return quantity <= stock
    },
    [getProductStock],
  )

  return { getProductStock, validateStock, loading }
}
