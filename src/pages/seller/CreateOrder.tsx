import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronsUpDown,
  Plus,
  Trash2,
  ShoppingCart,
  CreditCard,
  Banknote,
  QrCode,
  Package,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/hooks/use-toast'
import { useProducts } from '@/hooks/use-products'
import { Product } from '@/data/products'
import { useClients } from '@/hooks/use-clients'
import { useOrders } from '@/hooks/use-orders'
import { useStock } from '@/hooks/use-stock'

interface CartItem {
  product: Product
  quantity: number
  price: number
  maxStock: number // Cache for table validation
}

const PAYMENT_METHODS = [
  { id: 'money', label: 'Dinheiro', icon: Banknote },
  { id: 'credit_card', label: 'Cartão de Crédito', icon: CreditCard },
  { id: 'debit_card', label: 'Cartão de Débito', icon: CreditCard },
  { id: 'pix', label: 'PIX', icon: QrCode },
]

export default function CreateOrder() {
  const navigate = useNavigate()
  const location = useLocation()
  const { clients } = useClients()
  const { addOrder } = useOrders()
  const { getProductStock, loading: stockLoading } = useStock()
  const { products } = useProducts()

  // Form State
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<string>('')
  const [installments, setInstallments] = useState<number>(1)
  const [cart, setCart] = useState<CartItem[]>([])

  // Product Addition State
  const [openProductSearch, setOpenProductSearch] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  const [tempPrice, setTempPrice] = useState<string>('')
  const [tempQuantity, setTempQuantity] = useState<string>('1')
  const [currentStock, setCurrentStock] = useState<number | null>(null)

  // Automatic Client Selection from Register Page
  useEffect(() => {
    if (location.state?.newClientId) {
      setSelectedClientId(location.state.newClientId)
      toast({
        title: 'Cliente selecionado',
        description: 'O novo cliente foi selecionado automaticamente.',
      })
    }
  }, [location.state])

  // Fetch stock when product is selected
  useEffect(() => {
    if (selectedProductId) {
      setCurrentStock(null) // Reset while fetching
      getProductStock(selectedProductId).then((stock) => {
        setCurrentStock(stock)
      })
    } else {
      setCurrentStock(null)
    }
  }, [selectedProductId, getProductStock])

  // Derived State
  const currentClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId),
    [selectedClientId, clients],
  )

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId),
    [selectedProductId, products],
  )

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  )

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)

  // Handlers
  const handleProductSelect = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (product) {
      setSelectedProductId(productId)
      setTempPrice(product.price.toString())
      setTempQuantity('1')
    }
    setOpenProductSearch(false)
  }

  const validateProductEntry = () => {
    const quantity = parseInt(tempQuantity)
    const price = parseFloat(tempPrice)

    if (!selectedProduct) {
      toast({
        title: 'Erro de validação',
        description: 'Selecione um produto.',
        variant: 'destructive',
      })
      return false
    }

    if (isNaN(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
      toast({
        title: 'Quantidade inválida',
        description: 'A quantidade deve ser um número inteiro positivo.',
        variant: 'destructive',
      })
      return false
    }

    if (isNaN(price) || price <= 0) {
      toast({
        title: 'Preço inválido',
        description: 'O preço deve ser um valor positivo.',
        variant: 'destructive',
      })
      return false
    }

    // Stock Validation
    if (currentStock !== null) {
      // Check if product is already in cart to calculate total quantity
      const existingItem = cart.find(
        (item) => item.product.id === selectedProductId,
      )
      const currentCartQuantity = existingItem ? existingItem.quantity : 0
      const totalRequested = currentCartQuantity + quantity

      if (totalRequested > currentStock) {
        toast({
          title: 'Estoque insuficiente',
          description: `Você tentou adicionar ${quantity} itens, mas o estoque total disponível é de ${currentStock}. (No carrinho: ${currentCartQuantity})`,
          variant: 'destructive',
        })
        return false
      }
    }

    return { quantity, price }
  }

  const addToCart = () => {
    const valid = validateProductEntry()
    if (!valid) return
    const { quantity, price } = valid

    if (!selectedProduct) return

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === selectedProduct.id,
      )
      if (existing) {
        return prev.map((item) =>
          item.product.id === selectedProduct.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                price: price, // Update price to latest selected
                maxStock: currentStock || 0, // Update known stock
              }
            : item,
        )
      }
      return [
        ...prev,
        {
          product: selectedProduct,
          quantity: quantity,
          price: price,
          maxStock: currentStock || 0,
        },
      ]
    })

    // Reset selection
    setSelectedProductId('')
    setTempPrice('')
    setTempQuantity('1')
    setCurrentStock(null)
    toast({ title: 'Produto adicionado ao pedido' })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId))
  }

  const updateCartItem = (
    productId: string,
    field: 'quantity' | 'price',
    value: number,
  ) => {
    if (value < 0) return

    if (field === 'quantity') {
      const item = cart.find((i) => i.product.id === productId)
      if (item && value > item.maxStock) {
        toast({
          title: 'Limite de estoque atingido',
          description: `A quantidade máxima disponível é ${item.maxStock}.`,
          variant: 'destructive',
        })
        return
      }
    }

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, [field]: value } : item,
      ),
    )
  }

  const handleFinishOrder = async () => {
    // Robust Validations
    if (!selectedClientId) {
      toast({ title: 'Selecione um cliente', variant: 'destructive' })
      return
    }
    if (cart.length === 0) {
      toast({ title: 'Adicione produtos ao pedido', variant: 'destructive' })
      return
    }

    // Final Stock Check (Async) before submitting
    let stockError = false
    for (const item of cart) {
      const actualStock = await getProductStock(item.product.id)
      if (item.quantity > actualStock) {
        toast({
          title: 'Estoque alterado',
          description: `O estoque de ${item.product.name} mudou para ${actualStock}. Por favor, ajuste a quantidade.`,
          variant: 'destructive',
        })
        // Update local cache to reflect reality
        setCart((prev) =>
          prev.map((i) =>
            i.product.id === item.product.id
              ? { ...i, maxStock: actualStock }
              : i,
          ),
        )
        stockError = true
      }
    }

    if (stockError) return

    const invalidItems = cart.filter(
      (item) => item.quantity <= 0 || item.price <= 0,
    )
    if (invalidItems.length > 0) {
      toast({
        title: 'Itens inválidos',
        description: 'Verifique quantidades e preços dos produtos no pedido.',
        variant: 'destructive',
      })
      return
    }

    if (!paymentMethod) {
      toast({
        title: 'Selecione uma forma de pagamento',
        variant: 'destructive',
      })
      return
    }

    let paymentLabel =
      PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label ||
      paymentMethod

    if (paymentMethod === 'credit_card' && installments > 1) {
      paymentLabel = `${paymentLabel} (${installments}x)`
    }

    addOrder({
      clientId: selectedClientId,
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        priceAtTime: item.price,
      })),
      total: totalAmount,
      paymentMethod: paymentLabel,
    })

    toast({ title: 'Pedido criado com sucesso!' })
    navigate('/seller/dashboard')
  }

  const handleNewClient = () => {
    navigate('/seller/register-client', {
      state: { returnTo: '/seller/create-order' },
    })
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="pl-0 hover:pl-0 hover:bg-transparent"
          onClick={() => navigate('/seller/dashboard')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">Novo Pedido de Venda</h1>
      </div>

      <Accordion
        type="multiple"
        defaultValue={['client', 'products', 'payment', 'total']}
        className="space-y-4"
      >
        {/* CLIENT SECTION */}
        <AccordionItem
          value="client"
          className="border rounded-lg px-4 bg-card"
        >
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                1
              </span>
              <span>Cliente</span>
              {selectedClientId && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  - {currentClient?.name}
                </span>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="pt-2 pb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <Label>Selecionar Cliente</Label>
                <Select
                  value={selectedClientId}
                  onValueChange={setSelectedClientId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Busque um cliente..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.length > 0 ? (
                      clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        Nenhum cliente cadastrado
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button variant="outline" onClick={handleNewClient}>
                  <Plus className="mr-2 h-4 w-4" /> Novo Cliente
                </Button>
              </div>
            </div>

            {currentClient && (
              <div className="mt-4 p-4 bg-secondary/10 rounded-md grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-semibold block text-muted-foreground text-xs">
                    Email
                  </span>
                  {currentClient.email}
                </div>
                <div>
                  <span className="font-semibold block text-muted-foreground text-xs">
                    Telefone
                  </span>
                  {currentClient.phone}
                </div>
                <div>
                  <span className="font-semibold block text-muted-foreground text-xs">
                    Endereço
                  </span>
                  {currentClient.address}
                </div>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* PRODUCTS SECTION */}
        <AccordionItem
          value="products"
          className="border rounded-lg px-4 bg-card"
        >
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                2
              </span>
              <span>Produtos</span>
              {cart.length > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  - {cart.length} item(s)
                </span>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="pt-2 pb-6 space-y-6">
            {/* Add Product Area */}
            <div className="bg-secondary/10 p-4 rounded-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 space-y-2">
                  <Label>Buscar Produto</Label>
                  <Popover
                    open={openProductSearch}
                    onOpenChange={setOpenProductSearch}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openProductSearch}
                        className="w-full justify-between"
                      >
                        {selectedProductId
                          ? products.find((p) => p.id === selectedProductId)
                              ?.name
                          : 'Selecione um produto...'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[300px] md:w-[400px] p-0"
                      align="start"
                    >
                      <Command>
                        <CommandInput placeholder="Buscar produto por nome..." />
                        <CommandList>
                          <CommandEmpty>
                            Nenhum produto encontrado.
                          </CommandEmpty>
                          <CommandGroup heading="Produtos Disponíveis">
                            {products.map((product) => (
                              <CommandItem
                                key={product.id}
                                value={product.name}
                                onSelect={() => handleProductSelect(product.id)}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    selectedProductId === product.id
                                      ? 'opacity-100'
                                      : 'opacity-0',
                                  )}
                                />
                                <div className="flex flex-col">
                                  <span>{product.name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    SKU: {product.sku}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {/* Stock Display */}
                  {selectedProductId && (
                    <div className="text-xs mt-1 animate-fade-in">
                      {stockLoading ? (
                        <span className="text-muted-foreground">
                          Verificando estoque...
                        </span>
                      ) : currentStock !== null ? (
                        <span
                          className={cn(
                            'font-medium',
                            currentStock > 0
                              ? 'text-green-600'
                              : 'text-destructive',
                          )}
                        >
                          <Package className="inline h-3 w-3 mr-1" />
                          Estoque: {currentStock} unidades
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="md:col-span-3 space-y-2">
                  <Label>Preço Unitário</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                      R$
                    </span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={tempPrice}
                      onChange={(e) => setTempPrice(e.target.value)}
                      disabled={!selectedProductId}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="md:col-span-3 flex gap-4">
                  <div className="flex-1 space-y-2">
                    <Label>Qtd</Label>
                    <Input
                      type="number"
                      min="1"
                      value={tempQuantity}
                      onChange={(e) => setTempQuantity(e.target.value)}
                      disabled={!selectedProductId}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={addToCart}
                      disabled={
                        !selectedProductId ||
                        stockLoading ||
                        (currentStock !== null && currentStock <= 0)
                      }
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 md:mr-2" />
                      <span className="hidden md:inline">Adicionar</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Cart List */}
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="w-[140px]">Preço Unit.</TableHead>
                    <TableHead className="w-[120px]">Qtd</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cart.length > 0 ? (
                    cart.map((item) => (
                      <TableRow key={item.product.id}>
                        <TableCell className="font-medium">
                          {item.product.name}
                          <div className="text-xs text-muted-foreground">
                            {item.product.sku}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="relative w-28">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                              R$
                            </span>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.price}
                              onChange={(e) =>
                                updateCartItem(
                                  item.product.id,
                                  'price',
                                  parseFloat(e.target.value),
                                )
                              }
                              className="h-8 pl-7 text-xs"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Input
                              type="number"
                              min="1"
                              max={item.maxStock}
                              value={item.quantity}
                              onChange={(e) =>
                                updateCartItem(
                                  item.product.id,
                                  'quantity',
                                  parseInt(e.target.value) || 1,
                                )
                              }
                              className="h-8 w-20"
                            />
                            <span className="text-[10px] text-muted-foreground">
                              Max: {item.maxStock}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-8 text-muted-foreground"
                      >
                        <ShoppingCart className="mx-auto h-12 w-12 opacity-20 mb-3" />
                        <p>Nenhum produto adicionado ao pedido.</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* PAYMENT SECTION */}
        <AccordionItem
          value="payment"
          className="border rounded-lg px-4 bg-card"
        >
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                3
              </span>
              <span>Formas de Pagamento</span>
              {paymentMethod && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  - {PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label}
                  {paymentMethod === 'credit_card' && installments > 1 && (
                    <span> ({installments}x)</span>
                  )}
                </span>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="pt-2 pb-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon
                const isSelected = paymentMethod === method.id
                return (
                  <div
                    key={method.id}
                    className={cn(
                      'cursor-pointer border rounded-lg p-4 flex flex-col items-center justify-center gap-3 transition-all hover:bg-secondary/20',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-input',
                    )}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <Icon
                      className={cn(
                        'h-8 w-8',
                        isSelected ? 'text-primary' : 'text-muted-foreground',
                      )}
                    />
                    <span
                      className={cn(
                        'font-medium text-sm',
                        isSelected ? 'text-primary' : 'text-foreground',
                      )}
                    >
                      {method.label}
                    </span>
                  </div>
                )
              })}
            </div>

            {paymentMethod === 'credit_card' && (
              <div className="max-w-xs animate-fade-in-down">
                <Label className="mb-2 block">Parcelamento</Label>
                <Select
                  value={String(installments)}
                  onValueChange={(v) => setInstallments(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o parcelamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                      <SelectItem key={i} value={String(i)}>
                        {i}x {i === 1 ? '(À vista)' : 'no cartão'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* TOTALIZATION SECTION */}
        <AccordionItem value="total" className="border rounded-lg px-4 bg-card">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                4
              </span>
              <span>Totalização</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pt-2 pb-6">
            <Card className="bg-secondary/5 border-secondary/20 shadow-none">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Total de Itens
                    </span>
                    <span className="font-medium">
                      {cart.reduce((acc, item) => acc + item.quantity, 0)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">Total do Pedido</span>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(totalAmount)}
                    </div>
                  </div>
                  <div className="pt-4">
                    <Button
                      size="lg"
                      className="w-full text-lg h-12"
                      onClick={handleFinishOrder}
                      disabled={
                        cart.length === 0 || !selectedClientId || !paymentMethod
                      }
                    >
                      <Check className="mr-2 h-5 w-5" /> Finalizar Pedido
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
