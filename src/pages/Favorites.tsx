/* Favorites Page */

import { Link } from 'react-router-dom'
import { Heart, Search } from 'lucide-react'
import { useProducts } from '@/hooks/use-products'
import { useFavorites } from '@/hooks/use-favorites'
import ProductCard from '@/components/ProductCard'
import { Button } from '@/components/ui/button'

export default function Favorites() {
  const { favorites } = useFavorites()
  const { products } = useProducts()

  const favoriteProducts = products.filter((p) => favorites.includes(p.id))

  return (
    <div className="container mx-auto px-4 py-12 min-h-[70vh]">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="h-8 w-8 text-destructive fill-destructive" />
        <h1 className="text-3xl font-bold">Meus Favoritos</h1>
        <span className="bg-secondary text-secondary-foreground text-sm font-medium px-2.5 py-0.5 rounded-full ml-2">
          {favoriteProducts.length}
        </span>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-secondary/5 rounded-2xl border border-dashed border-border">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
            <Heart className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Sua lista está vazia</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            Você ainda não adicionou nenhum produto aos favoritos. Explore nosso
            catálogo e marque os produtos que você ama!
          </p>
          <Button asChild size="lg">
            <Link to="/">
              <Search className="mr-2 h-4 w-4" />
              Explorar Produtos
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
