import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ArrowLeft,
  User,
  Package,
  CreditCard,
  Calendar,
  Pencil,
  FileText,
  Share2,
} from 'lucide-react'
import { useOrders, OrderStatus, Order } from '@/hooks/use-orders'
import { useClients } from '@/hooks/use-clients'
import { useProducts } from '@/hooks/use-products'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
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
import { toast } from '@/hooks/use-toast'
import { EditOrderForm } from '@/components/seller/EditOrderForm'

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { orders, updateOrderStatus, updateOrder } = useOrders()
  const { clients } = useClients()
  const { products } = useProducts()
  const [isEditing, setIsEditing] = useState(false)

  const order = useMemo(() => orders.find((o) => o.id === id), [orders, id])
  const client = useMemo(
    () => (order ? clients.find((c) => c.id === order.clientId) : null),
    [order, clients],
  )

  if (!order) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Pedido não encontrado</h2>
        <Button onClick={() => navigate('/seller/orders')}>
          Voltar para lista
        </Button>
      </div>
    )
  }

  const handleStatusChange = (newStatus: OrderStatus) => {
    updateOrderStatus(order.id, newStatus)
    toast({
      title: 'Status atualizado',
      description: `Status alterado para ${newStatus}.`,
    })
  }

  const handleUpdateOrder = (updates: Partial<Order>) => {
    updateOrder(order.id, updates)
    setIsEditing(false)
    toast({ title: 'Pedido atualizado com sucesso!' })
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)

  const getProductName = (id: string) =>
    products.find((p) => p.id === id)?.name || 'Produto Removido'

  const getProductSku = (id: string) =>
    products.find((p) => p.id === id)?.sku || '-'

  // WhatsApp Helpers
  const cleanPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '')
    return cleaned.startsWith('55') ? cleaned : `55${cleaned}`
  }

  const sendWhatsAppMessage = (message: string) => {
    if (!client?.phone) {
      toast({
        title: 'Cliente sem telefone cadastrado',
        variant: 'destructive',
      })
      return
    }
    const url = `https://wa.me/${cleanPhone(client.phone)}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const handleSendPDFWhatsApp = () => {
    // 1. Trigger Print (which serves as "Generate PDF")
    window.print()

    // 2. Prepare Text Summary for WhatsApp
    const itemsList = order.items
      .map(
        (i) =>
          `- ${getProductName(i.productId)} (x${i.quantity}): ${formatCurrency(i.priceAtTime * i.quantity)}`,
      )
      .join('\n')

    const message = `*PEDIDO #${order.id.substring(0, 8)}*\n\nOlá ${client?.name}, segue o resumo do seu pedido:\n\n*DATA:* ${format(new Date(order.createdAt), 'dd/MM/yyyy')}\n\n*ITENS:*\n${itemsList}\n\n*TOTAL: ${formatCurrency(order.total)}*\n\nPagamento: ${order.paymentMethod}\n\nObrigado pela preferência!`

    toast({
      title: 'PDF Gerado',
      description: 'Encaminhando resumo para o WhatsApp...',
    })

    setTimeout(() => sendWhatsAppMessage(message), 1000)
  }

  const handleSendStatusWhatsApp = () => {
    const statusMap = {
      pending: 'Pendente',
      completed: 'Concluído',
      cancelled: 'Cancelado',
    }
    const message = `*ATUALIZAÇÃO DE PEDIDO #${order.id.substring(0, 8)}*\n\nOlá ${client?.name}, o status do seu pedido mudou para: *${statusMap[order.status]}*.\n\nPara mais informações, entre em contato conosco.`

    sendWhatsAppMessage(message)
  }

  if (isEditing) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <EditOrderForm
          order={order}
          onSave={handleUpdateOrder}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 print:hidden">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/seller/orders')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
          <h1 className="text-2xl md:text-3xl font-bold">
            Pedido #{order.id.substring(0, 8)}
          </h1>
          {order.status === 'pending' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="text-green-600 border-green-200 hover:bg-green-50"
            onClick={handleSendPDFWhatsApp}
          >
            <FileText className="mr-2 h-4 w-4" /> Enviar PDF via WhatsApp
          </Button>
        </div>
      </div>

      {/* Status & Actions */}
      <div className="flex items-center gap-4 mb-6 bg-secondary/10 p-4 rounded-lg print:hidden">
        <span className="font-medium">Status do Pedido:</span>
        <Select
          value={order.status}
          onValueChange={(v) => handleStatusChange(v as OrderStatus)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pendente</SelectItem>
            <SelectItem value="completed">Concluído</SelectItem>
            <SelectItem value="cancelled">Cancelado</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="sm" onClick={handleSendStatusWhatsApp}>
          <Share2 className="mr-2 h-4 w-4" /> Notificar Cliente
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:block print:space-y-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="print:shadow-none print:border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" /> Itens do Pedido
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="text-right">Qtd</TableHead>
                    <TableHead className="text-right">Unitário</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div className="font-medium">
                          {getProductName(item.productId)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {getProductSku(item.productId)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.priceAtTime)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(item.priceAtTime * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-right font-bold text-lg pt-4"
                    >
                      Total Geral
                    </TableCell>
                    <TableCell className="text-right font-bold text-lg pt-4 text-primary">
                      {formatCurrency(order.total)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:break-inside-avoid">
          <Card className="print:shadow-none print:border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" /> Dados do Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              {client ? (
                <>
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold uppercase">
                      Nome
                    </span>
                    {client.name}
                  </div>
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold uppercase">
                      Email
                    </span>
                    {client.email}
                  </div>
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold uppercase">
                      Telefone
                    </span>
                    {client.phone}
                  </div>
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold uppercase">
                      Endereço
                    </span>
                    {client.address}
                  </div>
                </>
              ) : (
                <div className="text-muted-foreground italic">
                  Cliente não encontrado
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="print:shadow-none print:border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4 text-primary" /> Pagamento
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              <div>
                <span className="block text-muted-foreground text-xs font-semibold uppercase mb-1">
                  Método de Pagamento
                </span>
                <Badge variant="outline">{order.paymentMethod}</Badge>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <span className="block text-muted-foreground text-xs font-semibold uppercase">
                    Data do Pedido
                  </span>
                  {format(new Date(order.createdAt), "dd 'de' MMMM 'de' yyyy", {
                    locale: ptBR,
                  })}
                  <br />
                  <span className="text-muted-foreground">
                    às{' '}
                    {format(new Date(order.createdAt), 'HH:mm', {
                      locale: ptBR,
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
