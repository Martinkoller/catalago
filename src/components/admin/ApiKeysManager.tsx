import { useState } from 'react'
import { Plus, Trash2, Copy, AlertCircle, Ban } from 'lucide-react'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from '@/hooks/use-toast'
import { useApiKeys, ApiKey } from '@/hooks/use-api-keys'

export function ApiKeysManager() {
  const { apiKeys, generateKey, revokeKey, deleteKey } = useApiKeys()
  const [newKeyName, setNewKeyName] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [justGeneratedKey, setJustGeneratedKey] = useState<string | null>(null)

  const handleGenerateKey = () => {
    if (!newKeyName) return
    const newKey = generateKey(newKeyName)
    setNewKeyName('')
    setJustGeneratedKey(newKey.key)
    // Keep dialog open to show key
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setJustGeneratedKey(null)
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    toast({ title: 'Chave copiada!' })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Chaves de Acesso</CardTitle>
          <CardDescription>
            Gerencie chaves para integração segura.
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nova Chave
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {justGeneratedKey ? 'Chave Gerada' : 'Gerar Nova Chave'}
              </DialogTitle>
              <DialogDescription>
                {justGeneratedKey
                  ? 'Copie sua chave agora. Você não poderá vê-la novamente.'
                  : 'Dê um nome para identificar esta chave.'}
              </DialogDescription>
            </DialogHeader>

            {justGeneratedKey ? (
              <div className="py-4">
                <div className="flex items-center gap-2 bg-muted p-2 rounded border">
                  <code className="flex-1 font-mono text-sm break-all">
                    {justGeneratedKey}
                  </code>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleCopyKey(justGeneratedKey)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-4 flex items-center gap-2 text-amber-600 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>Guarde em local seguro!</span>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nome
                  </Label>
                  <Input
                    id="name"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="Ex: ERP Integração"
                    className="col-span-3"
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              {justGeneratedKey ? (
                <Button onClick={handleCloseDialog}>Concluído</Button>
              ) : (
                <Button onClick={handleGenerateKey}>Gerar</Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Prefixo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criada em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apiKeys.map((apiKey) => (
              <TableRow key={apiKey.id}>
                <TableCell className="font-medium">{apiKey.name}</TableCell>
                <TableCell className="font-mono text-xs">
                  {apiKey.key.substring(0, 12)}...
                </TableCell>
                <TableCell>
                  {apiKey.active ? (
                    <Badge
                      variant="outline"
                      className="bg-green-50 text-green-700 border-green-200"
                    >
                      Ativa
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Inativa</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {new Date(apiKey.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {apiKey.active && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Revogar Chave"
                          className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Revogar Chave?</AlertDialogTitle>
                          <AlertDialogDescription>
                            A chave "{apiKey.name}" deixará de funcionar
                            imediatamente.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => revokeKey(apiKey.id)}
                            className="bg-amber-600 hover:bg-amber-700"
                          >
                            Revogar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteKey(apiKey.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {apiKeys.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center h-24 text-muted-foreground"
                >
                  Nenhuma chave encontrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
