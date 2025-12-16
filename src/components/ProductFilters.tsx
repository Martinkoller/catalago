/* Product Filters Component */

import { useState, useEffect, useRef, useCallback } from 'react'
import { Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from '@/components/ui/sheet'
import { useCategories } from '@/hooks/use-categories'
import { cn, formatPrice } from '@/lib/utils'

interface ProductFiltersProps {
  selectedCategory: string
  onCategoryChange: (category: string) => void
  priceRange: [number, number]
  onPriceChange: (value: [number, number]) => void
  maxPrice: number
  className?: string
  isMobile?: boolean
}

export default function ProductFilters({
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceChange,
  maxPrice,
  className,
  isMobile = false,
}: ProductFiltersProps) {
  const { categoryNames } = useCategories()
  const categoriesList = ['Todos', ...categoryNames]

  // Local state for immediate visual feedback
  const [localPrice, setLocalPrice] = useState<[number, number]>(priceRange)

  // Ref to track the last notified value to avoid loops/stale overwrites
  const lastNotifiedPrice = useRef<[number, number]>(priceRange)

  // Ref for debounce timeout
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null)

  // Sync local state when prop changes externally (e.g. Reset button)
  useEffect(() => {
    // Check if the incoming prop is different from what we last notified
    // If it is different, it means it's an external change
    const isExternalChange =
      priceRange[0] !== lastNotifiedPrice.current[0] ||
      priceRange[1] !== lastNotifiedPrice.current[1]

    if (isExternalChange) {
      setLocalPrice(priceRange)
      lastNotifiedPrice.current = priceRange
    }
  }, [priceRange])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current)
      }
    }
  }, [])

  const notifyParent = useCallback(
    (newRange: [number, number]) => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current)
      }

      // Increased delay to 500ms to improve fluidity and reduce lag during slider movement
      debounceTimeout.current = setTimeout(() => {
        lastNotifiedPrice.current = newRange
        onPriceChange(newRange)
      }, 500)
    },
    [onPriceChange],
  )

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valueStr = e.target.value
    if (valueStr === '') {
      const newRange: [number, number] = [0, localPrice[1]]
      setLocalPrice(newRange)
      notifyParent(newRange)
      return
    }
    const value = parseFloat(valueStr)
    if (!isNaN(value)) {
      const newMin = Math.max(0, value)
      const newMax = Math.max(newMin, localPrice[1])
      const newRange: [number, number] = [newMin, newMax]
      setLocalPrice(newRange)
      notifyParent(newRange)
    }
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valueStr = e.target.value
    if (valueStr === '') {
      const newRange: [number, number] = [localPrice[0], 0]
      setLocalPrice(newRange)
      notifyParent(newRange)
      return
    }
    const value = parseFloat(valueStr)
    if (!isNaN(value)) {
      const newMax = Math.max(0, value)
      const newMin = Math.min(newMax, localPrice[0])
      const newRange: [number, number] = [newMin, newMax]
      setLocalPrice(newRange)
      notifyParent(newRange)
    }
  }

  const handleSliderChange = (val: number[]) => {
    const newRange: [number, number] = [val[0], val[1]]
    setLocalPrice(newRange)
    notifyParent(newRange)
  }

  // Ensure slider receives valid sorted range to prevent errors
  // Clamp to maxPrice for the slider visualization so handle doesn't disappear if input > maxPrice
  const sliderValue = [
    Math.min(localPrice[0], maxPrice),
    Math.min(Math.max(localPrice[0], localPrice[1]), maxPrice),
  ]

  // Render function to avoid component recreation on re-render
  const renderFilterContent = () => (
    <div className="space-y-8 h-full flex flex-col">
      {/* Categories */}
      <div className="space-y-4 flex-1 min-h-0 flex flex-col">
        <h3 className="font-semibold text-foreground tracking-tight">
          Categorias
        </h3>
        <ScrollArea className="flex-1 pr-4 -mr-4">
          <div className="flex flex-col space-y-2 pb-2">
            {categoriesList.map((category) => (
              <Button
                key={category}
                variant="ghost"
                onClick={() => onCategoryChange(category)}
                className={cn(
                  'justify-start font-normal h-auto py-2 px-3 rounded-md transition-all text-left whitespace-normal break-words',
                  selectedCategory === category
                    ? 'bg-primary/10 text-primary font-medium hover:bg-primary/15'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/20',
                )}
              >
                {category}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Price Range */}
      <div className="space-y-6 pt-6 border-t">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground tracking-tight">
            Faixa de Preço
          </h3>
        </div>

        {/* Prominent Price Display */}
        <div className="flex items-center justify-center p-3 bg-secondary/10 rounded-lg border border-border">
          <span className="text-xl font-bold text-primary">
            {formatPrice(localPrice[0])}
          </span>
          <span className="mx-3 text-muted-foreground font-medium">-</span>
          <span className="text-xl font-bold text-primary">
            {formatPrice(localPrice[1])}
          </span>
        </div>

        <div className="px-2">
          <Slider
            defaultValue={[0, maxPrice]}
            value={sliderValue}
            max={maxPrice}
            step={1}
            min={0}
            onValueChange={handleSliderChange}
            className="py-4"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="grid gap-1.5 flex-1">
            <Label
              htmlFor="min-price"
              className="text-xs text-muted-foreground"
            >
              Mínimo
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-medium">
                R$
              </span>
              <Input
                id="min-price"
                type="number"
                min={0}
                step="0.01"
                value={localPrice[0]}
                onChange={handleMinChange}
                className="pl-9 h-10 font-medium"
              />
            </div>
          </div>
          <div className="grid gap-1.5 flex-1">
            <Label
              htmlFor="max-price"
              className="text-xs text-muted-foreground"
            >
              Máximo
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-medium">
                R$
              </span>
              <Input
                id="max-price"
                type="number"
                min={0}
                step="0.01"
                value={localPrice[1]}
                onChange={handleMaxChange}
                className="pl-9 h-10 font-medium"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4" />
            Filtros
            {(selectedCategory !== 'Todos' || localPrice[1] < maxPrice) && (
              <Badge
                variant="secondary"
                className="ml-1 px-1 h-5 min-w-[1.25rem] text-[10px]"
              >
                !
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="flex flex-col h-full">
          <SheetHeader className="text-left mb-6 shrink-0">
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>Refine sua busca por produtos</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">{renderFilterContent()}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside
      className={cn(
        'w-64 shrink-0 hidden lg:block h-[calc(100vh-140px)] sticky top-24',
        className,
      )}
    >
      {renderFilterContent()}
    </aside>
  )
}
