import { useState, useEffect } from 'react'
import { PRODUCTS as INITIAL_PRODUCTS, Product } from '@/data/products'
import { WebhookService } from '@/hooks/use-webhooks'

// Event bus for products
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

// Service Layer for Products
export const ProductService = {
  getAll: (): Product[] => {
    let storedProducts: Product[] = []
    try {
      const stored = localStorage.getItem('products')
      if (stored) {
        storedProducts = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to parse products', e)
    }

    // Merge logic: Ensure all INITIAL_PRODUCTS are present in the list
    // This ensures the 500 generated products appear even if LS has old data
    const storedMap = new Map(storedProducts.map((p) => [p.id, p]))
    let hasChanges = false

    INITIAL_PRODUCTS.forEach((initial) => {
      if (!storedMap.has(initial.id)) {
        storedMap.set(initial.id, initial)
        hasChanges = true
      }
    })

    // Also handle migration if needed (from the original code)
    // Checking if any product needs legacy migration
    for (const [id, p] of storedMap.entries()) {
      let needsUpdate = false
      const newP = { ...p } as any

      if (
        newP.category &&
        (!newP.categories || !Array.isArray(newP.categories))
      ) {
        newP.categories = [newP.category]
        delete newP.category
        needsUpdate = true
      } else if (!newP.categories) {
        newP.categories = ['Geral']
        needsUpdate = true
      }

      if (needsUpdate) {
        storedMap.set(id, newP)
        hasChanges = true
      }
    }

    const finalProducts = Array.from(storedMap.values())

    // Persist if we merged new items or migrated
    if (hasChanges || storedProducts.length === 0) {
      localStorage.setItem('products', JSON.stringify(finalProducts))
    }

    return finalProducts
  },

  getById: (id: string): Product | undefined => {
    return ProductService.getAll().find((p) => p.id === id)
  },

  add: (product: Omit<Product, 'id'> & { id?: string }): Product => {
    const products = ProductService.getAll()
    const newProduct = {
      ...product,
      id: product.id || crypto.randomUUID(),
    } as Product
    const newProducts = [newProduct, ...products]
    localStorage.setItem('products', JSON.stringify(newProducts))

    notify()
    WebhookService.trigger('product.created', newProduct)
    return newProduct
  },

  update: (id: string, updates: Partial<Product>): Product => {
    const products = ProductService.getAll()
    const index = products.findIndex((p) => p.id === id)
    if (index === -1) {
      throw new Error(`Product with ID ${id} not found`)
    }

    const updatedProduct = { ...products[index], ...updates }
    products[index] = updatedProduct
    localStorage.setItem('products', JSON.stringify(products))

    notify()
    WebhookService.trigger('product.updated', updatedProduct)
    return updatedProduct
  },

  delete: (id: string): void => {
    const products = ProductService.getAll()
    const deletedProduct = products.find((p) => p.id === id)
    const newProducts = products.filter((p) => p.id !== id)
    localStorage.setItem('products', JSON.stringify(newProducts))

    notify()
    if (deletedProduct) {
      WebhookService.trigger('product.deleted', { id })
    }
  },
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadProducts = () => {
    setProducts(ProductService.getAll())
    setIsLoading(false)
  }

  useEffect(() => {
    loadProducts()
    listeners.push(loadProducts)
    return () => {
      const index = listeners.indexOf(loadProducts)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    products,
    isLoading,
    addProduct: ProductService.add,
    updateProduct: ProductService.update,
    deleteProduct: ProductService.delete,
  }
}
