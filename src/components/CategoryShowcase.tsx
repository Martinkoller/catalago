import { Link } from 'react-router-dom'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'
import { useCategories } from '@/hooks/use-categories'
import { useProducts } from '@/hooks/use-products'
import { useCatalogSettings } from '@/hooks/use-catalog-settings'

export default function CategoryShowcase() {
  const { categories } = useCategories()
  const { products } = useProducts()
  const { settings } = useCatalogSettings()

  // Filter out 'Todos' if present, as it's not a distinct category in this context
  const displayCategories = categories.filter((c) => c.name !== 'Todos')

  const getProductCount = (categoryName: string) => {
    return products.filter((p) => {
      const matchesCategory = p.categories.includes(categoryName)
      const matchesStock =
        settings.outOfStockBehavior === 'hide' ? p.stockQuantity > 0 : true
      return matchesCategory && matchesStock
    }).length
  }

  return (
    <section className="w-full py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold tracking-tight">
          Explore por Categorias
        </h2>
        <Link
          to="/?category=Todos"
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver todas
        </Link>
      </div>

      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {displayCategories.map((category) => (
            <CarouselItem
              key={category.id}
              className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
            >
              <Link to={`/?category=${encodeURIComponent(category.name)}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full group overflow-hidden border-border/60">
                  <div className="aspect-square relative overflow-hidden bg-secondary/10">
                    <img
                      src={`https://img.usecurling.com/p/300/300?q=${category.name}&dpr=2`}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                  </div>
                  <CardContent className="p-4 text-center relative">
                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {getProductCount(category.name)} produtos
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex -left-4" />
        <CarouselNext className="hidden md:flex -right-4" />
      </Carousel>
    </section>
  )
}
