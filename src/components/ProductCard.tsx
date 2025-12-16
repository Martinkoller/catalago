/* Product Card Component */

import { Link } from 'react-router-dom'
import { Heart, Search, ShoppingCart } from 'lucide-react'
import { Product } from '@/data/products'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useFavorites } from '@/hooks/use-favorites'
import { useCatalogSettings } from '@/hooks/use-catalog-settings'
import { useCart } from '@/hooks/use-cart'
import { useSellerAuth } from '@/hooks/use-seller-auth'

interface ProductCardProps {
  product: Product
  className?: string
  showAddToCart?: boolean
}

export default function ProductCard({
  product,
  className,
  showAddToCart = false,
}: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { settings } = useCatalogSettings()
  const { addItem } = useCart()
  const { isAuthenticated } = useSellerAuth()
  const isFav = isFavorite(product.id)

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  // Show Out of Stock label if quantity is 0 AND behavior is set to display (Mark as Out of Stock)
  const showOutOfStock =
    settings.outOfStockBehavior === 'display' && product.stockQuantity <= 0

  const isOutOfStock = product.stockQuantity <= 0

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation
    if (!isOutOfStock) {
      addItem(product)
    }
  }

  return (
    <Card
      className={cn(
        'group overflow-hidden border-border/60 hover:border-primary/30 hover:shadow-lg transition-all duration-300 flex flex-col h-full',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary/10 shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          className={cn(
            'object-cover w-full h-full transition-transform duration-500 group-hover:scale-110',
            showOutOfStock && 'opacity-70 grayscale-[50%]',
          )}
          loading="lazy"
        />

        {product.isFeatured && (
          <Badge className="absolute top-2 left-2 bg-primary text-white hover:bg-primary z-10">
            Destaque
          </Badge>
        )}

        <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Button
            size="icon"
            variant="secondary"
            className={cn(
              'h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white',
              isFav && 'text-destructive',
            )}
            onClick={(e) => {
              e.preventDefault()
              toggleFavorite(product.id)
            }}
          >
            <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
          </Button>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center"
        >
          <div className="opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="font-semibold shadow-md"
            >
              <Search className="mr-2 h-4 w-4" />
              Ver Detalhes
            </Button>
          </div>
        </Link>
      </div>

      <CardContent className="p-4 flex flex-col flex-1">
        <div className="flex flex-wrap gap-1 mb-2">
          {product.categories.slice(0, 2).map((cat) => (
            <Badge
              key={cat}
              variant="outline"
              className="text-xs text-muted-foreground border-transparent bg-secondary/20 hover:bg-secondary/30"
            >
              {cat}
            </Badge>
          ))}
          {product.categories.length > 2 && (
            <Badge
              variant="outline"
              className="text-xs text-muted-foreground border-transparent bg-secondary/20"
            >
              +{product.categories.length - 2}
            </Badge>
          )}
        </div>

        <Link to={`/product/${product.id}`} className="block mb-1">
          <h3 className="font-bold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3 h-10">
          {product.description}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="font-bold text-xl text-primary">
            {formatPrice(product.price)}
          </div>

          {/* Hide Add to Cart if authenticated */}
          {!isAuthenticated && showAddToCart && !isOutOfStock ? (
            <Button size="sm" onClick={handleAddToCart} className="shrink-0">
              <ShoppingCart className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Adicionar</span>
            </Button>
          ) : showOutOfStock || isOutOfStock ? (
            <span className="text-xs text-destructive font-medium uppercase tracking-wide border border-destructive/20 bg-destructive/5 px-2 py-1 rounded whitespace-nowrap">
              Esgotado
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
