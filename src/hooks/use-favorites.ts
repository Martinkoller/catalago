/* Custom Hook for Managing Favorites */

import { useState, useEffect } from 'react'
import { toast } from '@/hooks/use-toast'

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    const storedFavorites = localStorage.getItem('favorites')
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites))
    }
  }, [])

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      let newFavorites
      let action = ''
      if (prev.includes(productId)) {
        newFavorites = prev.filter((id) => id !== productId)
        action = 'removido dos'
      } else {
        newFavorites = [...prev, productId]
        action = 'adicionado aos'
      }

      localStorage.setItem('favorites', JSON.stringify(newFavorites))

      toast({
        title: 'Favoritos atualizados',
        description: `O produto foi ${action} favoritos.`,
        duration: 2000,
      })

      return newFavorites
    })
  }

  const isFavorite = (productId: string) => favorites.includes(productId)

  return { favorites, toggleFavorite, isFavorite }
}
