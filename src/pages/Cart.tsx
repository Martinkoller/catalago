/* Shopping Cart Page with Enhanced Buyer Registration and Address Lookup */

import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Trash2,
  Minus,
  Plus,
  ShoppingCart,
  MessageCircle,
  ArrowRight,
  UserCircle,
  MapPin,
  CreditCard,
  Loader2,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

import { useCart } from '@/hooks/use-cart'
import { useProducts } from '@/hooks/use-products'
import { useCompanySettings } from '@/hooks/use-company-settings'
import { useBuyer, Buyer } from '@/hooks/use-buyer'
import { toast } from '@/hooks/use-toast'
import ProductCard from '@/components/ProductCard'
import { useSellerAuth } from '@/hooks/use-seller-auth'

// Schema for Address
const addressSchema = z.object({
  zipCode: z.string().min(8, 'CEP inválido'),
  street: z.string().min(1, 'Rua é obrigatória'),
  number: z.string().min(1, 'Número é obrigatório'),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, 'Bairro é obrigatório'),
  city: z.string().min(1, 'Cidade é obrigatória'),
  state: z.string().min(2, 'Estado inválido').max(2, 'Use a sigla (ex: SP)'),
})

// Schema for Buyer Registration
const buyerSchema = z.object({
  name: z.string().min(2, 'Por favor, informe seu nome completo.'),
  phone: z
    .string()
    .min(10, 'Informe um número de telefone válido com DDD.')
    .regex(
      /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/,
      'Formato inválido. Ex: (11) 99999-9999',
    ),
  document: z.string().refine((val) => {
    const digits = val.replace(/\D/g, '')
    return digits.length === 11 || digits.length === 14
  }, 'Documento inválido. Deve ser CPF (11 dígitos) ou CNPJ (14 dígitos).'),
  address: addressSchema,
  paymentMethod: z.string().min(3, 'Informe a forma de pagamento desejada.'),
})

type BuyerFormValues = z.infer<typeof buyerSchema>

export default function Cart() {
  const { items, removeItem, updateQuantity, cartTotal, clearCart } = useCart()
  const { products } = useProducts()
  const { settings } = useCompanySettings()
  const { isRegistered, buyer, registerBuyer } = useBuyer()
  const { isAuthenticated } = useSellerAuth()
  const navigate = useNavigate()

  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false)
  const [isSearchingCep, setIsSearchingCep] = useState(false)

  const form = useForm<BuyerFormValues>({
    resolver: zodResolver(buyerSchema),
    defaultValues: {
      name: '',
      phone: '',
      document: '',
      address: {
        zipCode: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
      },
      paymentMethod: '',
    },
  })

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  // Logic for Suggested Products
  const suggestedProducts = useMemo(() => {
    if (items.length === 0) {
      // If cart is empty, show featured products
      return products.filter((p) => p.isFeatured).slice(0, 4)
    }

    const cartProductIds = items.map((item) => item.product.id)
    const cartCategories = items.flatMap((item) => item.product.categories)

    // Find products in similar categories but not in cart
    const candidates = products.filter(
      (p) =>
        !cartProductIds.includes(p.id) &&
        p.categories.some((c) => cartCategories.includes(c)) &&
        (settings.outOfStockBehavior === 'hide' ? p.stockQuantity > 0 : true),
    )

    // Fallback to featured if we don't have enough category matches
    if (candidates.length < 4) {
      const featured = products.filter(
        (p) =>
          !cartProductIds.includes(p.id) &&
          !candidates.includes(p) &&
          p.isFeatured &&
          (settings.outOfStockBehavior === 'hide' ? p.stockQuantity > 0 : true),
      )
      return [...candidates, ...featured].slice(0, 4)
    }

    return candidates.slice(0, 4)
  }, [items, products, settings.outOfStockBehavior])

  if (isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-12 min-h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
        <UserCircle className="h-16 w-16 text-primary mb-4" />
        <h1 className="text-2xl font-bold mb-2">Acesso Restrito</h1>
        <p className="text-muted-foreground mb-6 max-w-md">
          Usuários internos não utilizam o carrinho de compras. Utilize o painel
          para criar pedidos para clientes.
        </p>
        <div className="flex gap-4">
          <Button asChild>
            <Link to="/seller/create-order">Novo Pedido</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/seller/dashboard">Painel</Link>
          </Button>
        </div>
      </div>
    )
  }

  // Helper to check if we have all necessary info
  const hasAllFields = (b: Buyer | null) => {
    if (!b) return false
    return (
      !!b.name &&
      !!b.phone &&
      !!b.document &&
      !!b.paymentMethod &&
      !!b.address &&
      !!b.address.street &&
      !!b.address.number &&
      !!b.address.neighborhood &&
      !!b.address.city &&
      !!b.address.state &&
      !!b.address.zipCode
    )
  }

  const formatAddressToString = (addr: Buyer['address']) => {
    const complementPart = addr.complement ? ` - ${addr.complement}` : ''
    return `${addr.street}, ${addr.number}${complementPart}, ${addr.neighborhood}, ${addr.city} - ${addr.state}, CEP: ${addr.zipCode}`
  }

  // Checkout via WhatsApp Logic
  const proceedToCheckout = (currentBuyer = buyer) => {
    const phoneNumber =
      settings.whatsapp || settings.phone.replace(/\D/g, '') || '5511999999999'

    const buyerName = currentBuyer?.name ? `Sou *${currentBuyer.name}* e ` : ''
    let message = `*Olá! ${buyerName}gostaria de finalizar o seguinte pedido:*\n\n`

    items.forEach((item) => {
      message += `• ${item.quantity}x ${item.product.name}\n`
    })

    message += `\n*Total: ${formatPrice(cartTotal)}*`

    if (currentBuyer) {
      message += `\n\n--------------------------------\n*DADOS DO CLIENTE*`
      if (currentBuyer.phone) message += `\n*Telefone:* ${currentBuyer.phone}`
      if (currentBuyer.document) {
        const digits = currentBuyer.document.replace(/\D/g, '')
        const docLabel = digits.length > 11 ? 'CNPJ' : 'CPF'
        message += `\n*${docLabel}:* ${currentBuyer.document}`
      }
      if (currentBuyer.address) {
        message += `\n*Endereço:* ${formatAddressToString(currentBuyer.address)}`
      }
      if (currentBuyer.paymentMethod)
        message += `\n*Pagamento:* ${currentBuyer.paymentMethod}`
    }

    window.open(
      `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`,
      '_blank',
    )
  }

  const handleCheckoutClick = () => {
    if (items.length === 0) return

    if (!isRegistered || !hasAllFields(buyer)) {
      if (buyer) {
        // Pre-fill with available data
        form.reset({
          name: buyer.name || '',
          phone: buyer.phone || '',
          document: buyer.document || '',
          address: buyer.address || {
            zipCode: '',
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
            city: '',
            state: '',
          },
          paymentMethod: buyer.paymentMethod || '',
        })
      }
      setIsRegistrationOpen(true)
    } else {
      proceedToCheckout()
    }
  }

  const onRegisterSubmit = (values: BuyerFormValues) => {
    // Ensure complement is a string (handle potential undefined from optional Zod field)
    const safeValues: Buyer = {
      ...values,
      address: {
        ...values.address,
        complement: values.address.complement || '',
      },
    }

    registerBuyer(safeValues)
    toast({
      title: 'Dados salvos!',
      description: 'Suas informações foram atualizadas para o pedido.',
    })
    setIsRegistrationOpen(false)
    proceedToCheckout(safeValues)
  }

  const applyDocumentMask = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 14)
    if (digits.length > 11) {
      // CNPJ
      return digits
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2')
    } else {
      // CPF
      return digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    }
  }

  const applyZipCodeMask = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/^(\d{5})(\d)/, '$1-$2')
      .slice(0, 9)
  }

  const handleCepBlur = async (value: string) => {
    const cleanCep = value.replace(/\D/g, '')
    if (cleanCep.length === 8) {
      setIsSearchingCep(true)
      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${cleanCep}/json/`,
        )
        const data = await response.json()

        if (!data.erro) {
          form.setValue('address.street', data.logradouro, {
            shouldValidate: true,
          })
          form.setValue('address.neighborhood', data.bairro, {
            shouldValidate: true,
          })
          form.setValue('address.city', data.localidade, {
            shouldValidate: true,
          })
          form.setValue('address.state', data.uf, { shouldValidate: true })

          toast({
            title: 'Endereço localizado!',
            description:
              'Os campos de endereço foram preenchidos automaticamente.',
          })
        } else {
          toast({
            title: 'CEP não encontrado',
            description: 'Por favor, preencha o endereço manualmente.',
            variant: 'destructive',
          })
        }
      } catch (error) {
        console.error('Failed to fetch address', error)
        toast({
          title: 'Erro ao buscar CEP',
          description:
            'Não foi possível buscar o endereço automaticamente. Por favor, preencha manualmente.',
          variant: 'destructive',
        })
      } finally {
        setIsSearchingCep(false)
      }
    }
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-secondary/20 rounded-full flex items-center justify-center mb-6">
          <ShoppingCart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Seu carrinho está vazio</h1>
        <p className="text-muted-foreground mb-8 text-center max-w-md">
          Parece que você ainda não escolheu nenhum produto. Explore nosso
          catálogo para encontrar ofertas incríveis.
        </p>
        <Button size="lg" onClick={() => navigate('/')}>
          Começar a Comprar
        </Button>

        {/* Suggested Products even when empty */}
        {suggestedProducts.length > 0 && (
          <div className="w-full mt-24">
            <h2 className="text-xl font-bold mb-6 text-center">
              Sugestões para você
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {suggestedProducts.map((p) => (
                <ProductCard key={p.id} product={p} showAddToCart={true} />
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <ShoppingCart className="h-8 w-8" /> Carrinho de Compras
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.product.id} className="overflow-hidden">
              <CardContent className="p-4 flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                <div className="w-24 h-24 bg-secondary/10 rounded-md overflow-hidden shrink-0">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <Link
                    to={`/product/${item.product.id}`}
                    className="font-semibold text-lg hover:text-primary transition-colors"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-muted-foreground mb-2">
                    SKU: {item.product.sku}
                  </p>
                  <div className="font-bold text-primary sm:hidden mb-2">
                    {formatPrice(item.product.price * item.quantity)}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center font-medium">
                    {item.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                <div className="hidden sm:block font-bold text-lg min-w-[100px] text-right">
                  {formatPrice(item.product.price * item.quantity)}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => removeItem(item.product.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={clearCart}
          >
            <Trash2 className="mr-2 h-4 w-4" /> Esvaziar Carrinho
          </Button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6 space-y-6">
              <h2 className="text-xl font-bold">Resumo do Pedido</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Subtotal ({items.reduce((a, b) => a + b.quantity, 0)} itens)
                  </span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frete</span>
                  <span className="text-green-600 font-medium">A combinar</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(cartTotal)}</span>
              </div>

              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white"
                  onClick={handleCheckoutClick}
                >
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Finalizar no WhatsApp
                </Button>

                {(!isRegistered || !hasAllFields(buyer)) && (
                  <p className="text-xs text-center text-muted-foreground">
                    Será necessário completar seu cadastro para finalizar.
                  </p>
                )}
              </div>

              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => navigate('/')}
              >
                Continuar Comprando
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Suggested Products Section */}
      {suggestedProducts.length > 0 && (
        <div className="mt-16 border-t pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Produtos Sugeridos</h2>
            <Link
              to="/"
              className="text-primary hover:underline flex items-center text-sm font-medium"
            >
              Ver catálogo <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {suggestedProducts.map((p) => (
              <ProductCard key={p.id} product={p} showAddToCart={true} />
            ))}
          </div>
        </div>
      )}

      {/* Registration Dialog */}
      <Dialog open={isRegistrationOpen} onOpenChange={setIsRegistrationOpen}>
        <DialogContent className="sm:max-w-lg overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-primary" />
              Identificação do Cliente
            </DialogTitle>
            <DialogDescription>
              Para finalizar seu pedido no WhatsApp, precisamos apenas que você
              se identifique.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onRegisterSubmit)}
              className="space-y-4 py-2"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Nome Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Seu nome" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone / WhatsApp</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="(00) 00000-0000"
                          {...field}
                          onChange={(e) => {
                            let value = e.target.value.replace(/\D/g, '')
                            if (value.length > 11) value = value.slice(0, 11)
                            if (value.length > 2)
                              value = `(${value.slice(0, 2)}) ${value.slice(2)}`
                            if (value.length > 9)
                              value = `${value.slice(0, 9)}-${value.slice(9)}`
                            field.onChange(value)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="document"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CPF / CNPJ</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="000.000.000-00"
                          {...field}
                          onChange={(e) => {
                            field.onChange(applyDocumentMask(e.target.value))
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-3 border rounded-lg p-3 bg-secondary/5">
                <FormLabel className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4" /> Endereço de Entrega
                </FormLabel>

                <div className="grid grid-cols-3 gap-3">
                  <FormField
                    control={form.control}
                    name="address.zipCode"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormLabel className="text-xs">CEP</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="00000-000"
                              {...field}
                              onChange={(e) =>
                                field.onChange(applyZipCodeMask(e.target.value))
                              }
                              onBlur={(e) => {
                                field.onBlur()
                                handleCepBlur(e.target.value)
                              }}
                            />
                            {isSearchingCep && (
                              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.street"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel className="text-xs">
                          Rua / Logradouro
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Rua das Flores" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <FormField
                    control={form.control}
                    name="address.number"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormLabel className="text-xs">Número</FormLabel>
                        <FormControl>
                          <Input placeholder="123" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.complement"
                    render={({ field }) => (
                      <FormItem className="col-span-3">
                        <FormLabel className="text-xs">
                          Complemento{' '}
                          <span className="text-muted-foreground font-normal">
                            (Opcional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Apto 101, Bloco A" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField
                    control={form.control}
                    name="address.neighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Bairro</FormLabel>
                        <FormControl>
                          <Input placeholder="Centro" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Cidade</FormLabel>
                        <FormControl>
                          <Input placeholder="São Paulo" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Estado (UF)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="SP"
                            maxLength={2}
                            className="uppercase"
                            {...field}
                            onChange={(e) =>
                              field.onChange(e.target.value.toUpperCase())
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <CreditCard className="h-3 w-3" /> Forma de Pagamento
                      Desejada
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Pix, Cartão de Crédito, Dinheiro..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="pt-2">
                <Button
                  type="submit"
                  className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white"
                >
                  Confirmar e Finalizar
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
