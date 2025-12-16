import { useState } from 'react'
import { Plus, Trash2, Globe, CheckSquare, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { useWebhooks } from '@/hooks/use-webhooks'
import { Checkbox } from '@/components/ui/checkbox'

const AVAILABLE_EVENTS = [
  'product.created',
  'product.updated',
  'product.deleted',
  'category.created',
  'category.updated',
  'category.deleted',
]

export function WebhookManager() {
  const { webhooks, addWebhook, deleteWebhook, updateWebhook } = useWebhooks()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])

  const handleAdd = () => {
    if (!newUrl) {
      toast({ title: 'URL é obrigatória', variant: 'destructive' })
      return
    }
    if (selectedEvents.length === 0) {
      toast({ title: 'Selecione pelo menos um evento', variant: 'destructive' })
      return
    }

    try {
      new URL(newUrl) // Validate URL
    } catch {
      toast({ title: 'URL inválida', variant: 'destructive' })
      return
    }

    addWebhook({
      url: newUrl,
      events: selectedEvents,
      active: true,
    })
    setNewUrl('')
    setSelectedEvents([])
    setIsDialogOpen(false)
    toast({ title: 'Webhook adicionado' })
  }

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    )
  }

  const toggleActive = (id: string, current: boolean) => {
    updateWebhook(id, { active: !current })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Webhooks</CardTitle>
          <CardDescription>
            Notificações em tempo real para sistemas externos.
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Novo Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Configurar Webhook</DialogTitle>
              <DialogDescription>
                Defina a URL de destino e os eventos gatilho.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="url">URL de Destino (POST)</Label>
                <Input
                  id="url"
                  placeholder="https://api.exemplo.com/callback"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label>Eventos</Label>
                <div className="grid grid-cols-2 gap-2 border rounded-md p-3">
                  {AVAILABLE_EVENTS.map((event) => (
                    <div key={event} className="flex items-center space-x-2">
                      <Checkbox
                        id={event}
                        checked={selectedEvents.includes(event)}
                        onCheckedChange={() => toggleEvent(event)}
                      />
                      <label
                        htmlFor={event}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {event}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAdd}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>URL</TableHead>
              <TableHead>Eventos</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {webhooks.map((webhook) => (
              <TableRow key={webhook.id}>
                <TableCell
                  className="font-mono text-xs max-w-[200px] truncate"
                  title={webhook.url}
                >
                  {webhook.url}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {webhook.events.slice(0, 3).map((e) => (
                      <Badge
                        key={e}
                        variant="secondary"
                        className="text-[10px] px-1 py-0"
                      >
                        {e}
                      </Badge>
                    ))}
                    {webhook.events.length > 3 && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-1 py-0"
                      >
                        +{webhook.events.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => toggleActive(webhook.id, webhook.active)}
                  >
                    {webhook.active ? (
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        Ativo
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Pausado</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteWebhook(webhook.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {webhooks.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center h-24 text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Globe className="h-8 w-8 opacity-20" />
                    <p>Nenhum webhook configurado.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
