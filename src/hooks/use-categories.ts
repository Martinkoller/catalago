import { useState, useEffect } from 'react'
import { CATEGORIES as INITIAL_CATEGORIES } from '@/data/products'
import { WebhookService } from '@/hooks/use-webhooks'

export interface Category {
  id: string
  name: string
  description?: string
}

// Event bus for categories
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

// Service Layer for Categories
export const CategoryService = {
  getAll: (): Category[] => {
    let storedCategories: Category[] = []
    try {
      const stored = localStorage.getItem('categories')
      if (stored) {
        storedCategories = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to parse categories', e)
    }

    // Merge logic: Ensure all INITIAL_CATEGORIES are present
    const storedMap = new Map(storedCategories.map((c) => [c.name, c]))
    let hasChanges = false

    // INITIAL_CATEGORIES includes 'Todos' at index 0
    INITIAL_CATEGORIES.forEach((catName) => {
      if (catName !== 'Todos' && !storedMap.has(catName)) {
        storedMap.set(catName, {
          id: catName, // Using name as ID for defaults
          name: catName,
          description: '',
        })
        hasChanges = true
      }
    })

    const finalCategories = Array.from(storedMap.values())

    if (hasChanges || storedCategories.length === 0) {
      localStorage.setItem('categories', JSON.stringify(finalCategories))
    }

    return finalCategories
  },

  add: (category: Omit<Category, 'id'>): Category => {
    const categories = CategoryService.getAll()
    // Check if exists
    if (
      categories.some(
        (c) => c.name.toLowerCase() === category.name.toLowerCase(),
      )
    ) {
      throw new Error(`Category ${category.name} already exists`)
    }

    const newCategory = { ...category, id: crypto.randomUUID() }
    const newCategories = [...categories, newCategory]
    localStorage.setItem('categories', JSON.stringify(newCategories))

    notify()
    WebhookService.trigger('category.created', newCategory)
    return newCategory
  },

  update: (id: string, updates: Partial<Category>): Category => {
    const categories = CategoryService.getAll()
    const index = categories.findIndex((c) => c.id === id)
    if (index === -1) {
      throw new Error(`Category with ID ${id} not found`)
    }

    const updatedCategory = {
      ...categories[index],
      ...updates,
    }
    categories[index] = updatedCategory
    localStorage.setItem('categories', JSON.stringify(categories))

    notify()
    WebhookService.trigger('category.updated', updatedCategory)
    return updatedCategory
  },

  delete: (id: string): void => {
    const categories = CategoryService.getAll()
    const deleted = categories.find((c) => c.id === id)
    const newCategories = categories.filter((c) => c.id !== id)
    localStorage.setItem('categories', JSON.stringify(newCategories))

    notify()
    if (deleted) {
      WebhookService.trigger('category.deleted', { id })
    }
  },
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadCategories = () => {
    setCategories(CategoryService.getAll())
    setIsLoading(false)
  }

  useEffect(() => {
    loadCategories()
    listeners.push(loadCategories)
    return () => {
      const index = listeners.indexOf(loadCategories)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    categories,
    categoryNames: categories.map((c) => c.name),
    isLoading,
    addCategory: CategoryService.add,
    updateCategory: CategoryService.update,
    deleteCategory: CategoryService.delete,
  }
}
