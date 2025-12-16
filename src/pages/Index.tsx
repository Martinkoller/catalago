/* Main Index Page - Product Listing */

import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useProducts } from '@/hooks/use-products'
import ProductCard from '@/components/ProductCard'
import ProductFilters from '@/components/ProductFilters'
import HeroSection from '@/components/HeroSection'
import CategoryShowcase from '@/components/CategoryShowcase'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, Construction, Lock } from 'lucide-react'
import { useCatalogSettings } from '@/hooks/use-catalog-settings'
import { useSellerAuth } from '@/hooks/use-seller-auth'

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { settings, isLoading: isSettingsLoading } = useCatalogSettings()
  const { isAuthenticated } = useSellerAuth()
  const { products, isLoading: isProductsLoading } = useProducts()

  // State from URL or Defaults
  const initialCategory = searchParams.get('category') || 'Todos'
  const initialSearch = searchParams.get('q') || ''
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [searchQuery, setSearchQuery] = useState(initialSearch)

  // Local Filter State
  const maxProductPrice =
    products.length > 0 ? Math.max(...products.map((p) => p.price)) : 1000
  const [priceRange, setPriceRange] = useState<[number, number]>([
    0,
    maxProductPrice,
  ])

  // Update price range when products load
  useEffect(() => {
    if (!isProductsLoading && products.length > 0) {
      setPriceRange([0, Math.max(...products.map((p) => p.price))])
    }
  }, [products, isProductsLoading])

  // Initialize with settings, but will sync in useEffect
  const [sortOrder, setSortOrder] = useState(settings.defaultSort)
  const [visibleCount, setVisibleCount] = useState(settings.itemsPerPage)

  // Sync state with settings when they load
  useEffect(() => {
    if (!isSettingsLoading) {
      setSortOrder(settings.defaultSort)
      setVisibleCount(settings.itemsPerPage)
    }
  }, [settings, isSettingsLoading])

  // Sync state with URL changes
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'Todos')
    setSearchQuery(searchParams.get('q') || '')
  }, [searchParams])

  // Update URL when category changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    const newParams = new URLSearchParams(searchParams)
    if (category === 'Todos') {
      newParams.delete('category')
    } else {
      newParams.set('category', category)
    }
    setSearchParams(newParams)
    setVisibleCount(settings.itemsPerPage) // Reset pagination using setting
  }

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === 'Todos' ||
          product.categories.includes(selectedCategory)
        const matchesSearch =
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesPrice =
          product.price >= priceRange[0] && product.price <= priceRange[1]

        // New Out of Stock Logic
        const matchesStock =
          settings.outOfStockBehavior === 'hide'
            ? product.stockQuantity > 0
            : true

        return matchesCategory && matchesSearch && matchesPrice && matchesStock
      })
      .sort((a, b) => {
        switch (sortOrder) {
          case 'price-asc':
            return a.price - b.price
          case 'price-desc':
            return b.price - a.price
          case 'name-asc':
            return a.name.localeCompare(b.name)
          case 'name-desc':
            return b.name.localeCompare(a.name)
          default:
            return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) // Featured first
        }
      })
  }, [
    selectedCategory,
    searchQuery,
    priceRange,
    sortOrder,
    products,
    settings.outOfStockBehavior,
  ])

  // Handle Visibility Checks
  if (isSettingsLoading || isProductsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  if (settings.visibility === 'maintenance' && !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-background">
        <Construction className="h-20 w-20 text-orange-500 mb-6" />
        <h1 className="text-4xl font-bold mb-4">Em Manutenção</h1>
        <p className="text-xl text-muted-foreground max-w-md mx-auto">
          Estamos realizando melhorias em nosso catálogo. Por favor, volte em
          breve!
        </p>
      </div>
    )
  }

  if (settings.visibility === 'private' && !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-background">
        <Lock className="h-20 w-20 text-primary mb-6" />
        <h1 className="text-4xl font-bold mb-4">Catálogo Privado</h1>
        <p className="text-xl text-muted-foreground max-w-md mx-auto mb-8">
          Este catálogo é exclusivo para usuários autorizados. Por favor, faça
          login para continuar.
        </p>
        <Link to="/seller/login">
          <Button size="lg">Fazer Login</Button>
        </Link>
      </div>
    )
  }

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const hasMore = visibleCount < filteredProducts.length

  return (
    <div className="min-h-screen pb-12">
      <HeroSection />

      <div className="container mx-auto px-4 mt-8 lg:mt-12">
        {/* Featured Categories */}
        <CategoryShowcase />

        <div className="flex flex-col lg:flex-row gap-8 mt-12">
          {/* Filters - Sidebar on Desktop */}
          <ProductFilters
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            priceRange={priceRange}
            onPriceChange={setPriceRange}
            maxPrice={maxProductPrice}
          />

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter & Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {selectedCategory === 'Todos'
                  ? 'Todos os Produtos'
                  : selectedCategory}
                <span className="text-muted-foreground text-sm font-normal ml-2">
                  ({filteredProducts.length} produtos)
                </span>
              </h2>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Mobile Filter Trigger is inside ProductFilters */}
                <div className="lg:hidden">
                  <ProductFilters
                    selectedCategory={selectedCategory}
                    onCategoryChange={handleCategoryChange}
                    priceRange={priceRange}
                    onPriceChange={setPriceRange}
                    maxPrice={maxProductPrice}
                    isMobile
                  />
                </div>

                <Select value={sortOrder} onValueChange={setSortOrder}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Mais Relevantes</SelectItem>
                    <SelectItem value="price-asc">Menor Preço</SelectItem>
                    <SelectItem value="price-desc">Maior Preço</SelectItem>
                    <SelectItem value="name-asc">Nome (A-Z)</SelectItem>
                    <SelectItem value="name-desc">Nome (Z-A)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Product Grid */}
            {visibleProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {visibleProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="animate-fade-in-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-secondary/5 rounded-lg border border-dashed border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Nenhum produto encontrado
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Não encontramos produtos correspondentes aos seus filtros.
                  Tente remover alguns filtros ou buscar por outro termo.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('Todos')
                    setPriceRange([0, maxProductPrice])
                    const newParams = new URLSearchParams()
                    setSearchParams(newParams)
                  }}
                >
                  Limpar Filtros
                </Button>
              </div>
            )}

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center mt-12">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    setVisibleCount((prev) => prev + settings.itemsPerPage)
                  }
                  className="min-w-[200px]"
                >
                  Carregar Mais Produtos (
                  {filteredProducts.length - visibleCount} restantes)
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
