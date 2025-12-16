import { useState, useMemo, useEffect } from 'react'
import {
  Check,
  X,
  ChevronsUpDown,
  ShoppingCart,
  Package,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useClients } from '@/hooks/use-clients'
import { Order, OrderItem } from '@/hooks/use-orders'
import { cn } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import { useStock } from '@/hooks/use-stock'
import { useProducts } from '@/hooks/use-products'

interface EditOrderFormProps {
  order: Order
  onSave: (updates: Partial<Order>) => void
  onCancel: () => void
}

interface ExtendedOrderItem extends OrderItem {
  maxStock: number
}

export function EditOrderForm({ order, onSave, onCancel }: EditOrderFormProps) {
  const { clients } = useClients()
  const { getProductStock } = useStock()
  const { products } = useProducts()

  const [clientId, setClientId] = useState(order.clientId)
  const [paymentMethod, setPaymentMethod] = useState(order.paymentMethod || '')
  // Init items with 0 stock, then fetch
  const [items, setItems] = useState<ExtendedOrderItem[]>(
    order.items.map((i) => ({ ...i, maxStock: 0 })),
  )

  // Product Add State
  const [openProductSearch, setOpenProductSearch] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState('')
  const [currentSelectedStock, setCurrentSelectedStock] = useState<
    number | null
  >(null)

  // Fetch stocks on mount
  useEffect(() => {
    const fetchStocks = async () => {
      const updatedItems = await Promise.all(
        order.items.map(async (item) => {
          const stock = await getProductStock(item.productId)
          return { ...item, maxStock: stock }
        }),
      )
      setItems(updatedItems)
    }
    fetchStocks()
  }, [order.items, getProductStock])

  // Fetch stock when selecting product to add
  useEffect(() => {
    if (selectedProductId) {
      setCurrentSelectedStock(null)
      getProductStock(selectedProductId).then(setCurrentSelectedStock)
    } else {
      setCurrentSelectedStock(null)
    }
  }, [selectedProductId, getProductStock])

  const total = useMemo(
    () =>
      items.reduce((acc, item) => acc + item.priceAtTime * item.quantity, 0),
    [items],
  )

  const handleAddItem = async (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    // Verify stock
    const stock =
      currentSelectedStock !== null
        ? currentSelectedStock
        : await getProductStock(productId)

    if (stock <= 0) {
      toast({
        title: 'Produto sem estoque',
        variant: 'destructive',
      })
      return
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      if (existing) {
        if (existing.quantity + 1 > stock) {
          toast({
            title: 'Limite de estoque atingido',
            description: `Estoque disponível: ${stock}`,
            variant: 'destructive',
          })
          return prev
        }
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i,
        )
      }
      return [
        ...prev,
        {
          productId,
          quantity: 1,
          priceAtTime: product.price,
          maxStock: stock,
        },
      ]
    })
    setOpenProductSearch(false)
    setSelectedProductId('')
    setCurrentSelectedStock(null)
  }

  const updateItem = (
    productId: string,
    field: keyof ExtendedOrderItem,
    value: number,
  ) => {
    if (field === 'quantity') {
      const item = items.find((i) => i.productId === productId)
      if (item && value > item.maxStock) {
        toast({
          title: 'Limite de estoque atingido',
          description: `Quantidade máxima: ${item.maxStock}`,
          variant: 'destructive',
        })
        return
      }
    }

    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, [field]: value } : item,
      ),
    )
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }

  const handleSave = async () => {
    if (items.length === 0) {
      toast({
        title: 'O pedido deve ter pelo menos um item',
        variant: 'destructive',
      })
      return
    }

    // Final verification
    let stockError = false
    const verifiedItems = await Promise.all(
      items.map(async (item) => {
        const actualStock = await getProductStock(item.productId)
        if (item.quantity > actualStock) {
          stockError = true
        }
        return { ...item, maxStock: actualStock }
      }),
    )

    if (stockError) {
      setItems(verifiedItems)
      toast({
        title: 'Erro de Estoque',
        description:
          'Alguns itens possuem quantidade maior que o estoque atual. Verifique os limites.',
        variant: 'destructive',
      })
      return
    }

    // Clean up ExtendedOrderItem to OrderItem
    const cleanItems: OrderItem[] = items.map(
      ({ maxStock, ...rest }) => rest as OrderItem,
    )

    onSave({
      clientId,
      paymentMethod,
      items: cleanItems,
      total,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Editar Pedido</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" /> Cancelar
          </Button>
          <Button onClick={handleSave}>
            <Check className="mr-2 h-4 w-4" /> Salvar Alterações
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cliente e Pagamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Cliente</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Forma de Pagamento</Label>
              <Input
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="Ex: Cartão de Crédito (3x)"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adicionar Produto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <Popover
                open={openProductSearch}
                onOpenChange={setOpenProductSearch}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedProductId
                      ? products.find((p) => p.id === selectedProductId)?.name
                      : 'Buscar produto...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar..." />
                    <CommandList>
                      <CommandEmpty>Nenhum produto.</CommandEmpty>
                      <CommandGroup>
                        {products.map((product) => (
                          <CommandItem
                            key={product.id}
                            value={product.name}
                            onSelect={() => {
                              setSelectedProductId(product.id)
                              handleAddItem(product.id)
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedProductId === product.id
                                  ? 'opacity-100'
                                  : 'opacity-0',
                              )}
                            />
                            {product.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedProductId && currentSelectedStock !== null && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Package className="h-3 w-3" /> Estoque:
                  {currentSelectedStock}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" /> Itens do Pedido
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead className="w-[120px]">Qtd</TableHead>
                <TableHead className="w-[140px]">Preço Unit.</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId)
                return (
                  <TableRow key={item.productId}>
                    <TableCell className="font-medium">
                      {product?.name || 'Produto Removido'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              item.productId,
                              'quantity',
                              parseInt(e.target.value) || 1,
                            )
                          }
                          className="h-8"
                        />
                        <span className="text-[10px] text-muted-foreground">
                          Max: {item.maxStock}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.priceAtTime}
                        onChange={(e) =>
                          updateItem(
                            item.productId,
                            'priceAtTime',
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      }).format(item.priceAtTime * item.quantity)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removeItem(item.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <Separator className="my-4" />
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold">Total Geral</span>
            <span className="text-2xl font-bold text-primary">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }).format(total)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
