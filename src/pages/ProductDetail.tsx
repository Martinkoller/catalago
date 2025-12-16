/* Product Detail Page */

import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Heart,
  Share2,
  Check,
  MessageCircle,
  XCircle,
  ShoppingCart,
  PlusCircle,
} from 'lucide-react'
import { useProducts } from '@/hooks/use-products'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { useFavorites } from '@/hooks/use-favorites'
import { useCatalogSettings } from '@/hooks/use-catalog-settings'
import { useCart } from '@/hooks/use-cart'
import { toast } from '@/hooks/use-toast'
import ProductCard from '@/components/ProductCard'
import { cn } from '@/lib/utils'
import { useSellerAuth } from '@/hooks/use-seller-auth'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products } = useProducts()
  const { settings } = useCatalogSettings()
  const { addItem } = useCart()
  const { isAuthenticated } = useSellerAuth()
  const [selectedImage, setSelectedImage] = useState(0)
  const { isFavorite, toggleFavorite } = useFavorites()

  const product = products.find((p) => p.id === id)

  useEffect(() => {
    window.scrollTo(0, 0)
    setSelectedImage(0)
  }, [id])

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Produto não encontrado</h2>
        <Button onClick={() => navigate('/')}>Voltar para o catálogo</Button>
      </div>
    )
  }

  const isFav = isFavorite(product.id)
  const mainCategory = product.categories[0] || 'Geral'
  const isOutOfStock = product.stockQuantity <= 0

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.categories.some((cat) => product.categories.includes(cat)) &&
        (settings.outOfStockBehavior === 'hide' ? p.stockQuantity > 0 : true),
    )
    .slice(0, 4)

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast({
      title: 'Link copiado!',
      description:
        'O link do produto foi copiado para a área de transferência.',
    })
  }

  const handleWhatsApp = () => {
    const phoneNumber = '5511999999999' // Company phone number
    const message = encodeURIComponent(
      `Olá, gostaria de saber mais sobre o produto: ${product.name} (SKU: ${product.sku})`,
    )
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank')
  }

  const handleAddToCart = () => {
    addItem(product)
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`/?category=${mainCategory}`}>{mainCategory}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
        {/* Gallery */}
        <div className="space-y-4">
          <Dialog>
            <DialogTrigger asChild>
              <div className="aspect-[4/3] bg-secondary/10 rounded-xl overflow-hidden cursor-zoom-in border border-border">
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                />
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-4xl w-full p-0 overflow-hidden bg-transparent border-none shadow-none">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-auto rounded-md"
              />
            </DialogContent>
          </Dialog>

          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  'relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all',
                  selectedImage === idx
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${idx}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 mb-2">
              {product.categories.map((cat) => (
                <Badge key={cat} variant="secondary">
                  {cat}
                </Badge>
              ))}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              {product.name}
            </h1>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                SKU: {product.sku}
              </span>
              <div className="flex items-center text-sm font-medium">
                {product.stockQuantity > 0 ? (
                  <span className="text-green-600 flex items-center gap-1">
                    <Check className="h-4 w-4" /> Em Estoque (
                    {product.stockQuantity})
                  </span>
                ) : (
                  <span className="text-destructive flex items-center gap-1">
                    <XCircle className="h-4 w-4" /> Esgotado
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="text-3xl font-bold text-primary mb-6">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            }).format(product.price)}
          </div>

          <div className="prose prose-sm text-muted-foreground mb-8">
            <p>{product.description}</p>
          </div>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <div className="bg-secondary/10 rounded-lg p-6 mb-8">
              <h3 className="font-semibold mb-4">Especificações Técnicas</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex flex-col">
                    <span className="text-xs text-muted-foreground uppercase">
                      {key}
                    </span>
                    <span className="font-medium text-sm">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-auto flex flex-col gap-4">
            {!isAuthenticated && (
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="flex-1 text-base h-12"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {isOutOfStock ? 'Esgotado' : 'Adicionar ao Carrinho'}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1 text-base h-12 text-[#25D366] hover:text-[#128C7E] border-[#25D366] hover:border-[#128C7E] hover:bg-[#25D366]/5"
                  onClick={handleWhatsApp}
                >
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Dúvidas?
                </Button>
              </div>
            )}

            {isAuthenticated && (
              <div className="bg-secondary/10 p-4 rounded-lg text-center mb-4">
                <p className="text-muted-foreground mb-2">
                  Você está logado como Vendedor.
                </p>
                <Button asChild className="w-full">
                  <Link to="/seller/create-order">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Criar Pedido para Cliente
                  </Link>
                </Button>
              </div>
            )}

            <div className="flex gap-4">
              <Button
                size="lg"
                variant="outline"
                className={cn(
                  'h-12 flex-1 px-0',
                  isFav &&
                    'text-destructive border-destructive/50 bg-destructive/5',
                )}
                onClick={() => toggleFavorite(product.id)}
              >
                <Heart
                  className={cn('h-5 w-5 mr-2', isFav && 'fill-current')}
                />
                {isFav ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="h-12 w-12 px-0 shrink-0"
                onClick={handleShare}
                title="Compartilhar"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-border pt-12">
          <h2 className="text-2xl font-bold mb-8">Produtos Relacionados</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
