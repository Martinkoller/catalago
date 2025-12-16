import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  Shield,
  ShieldAlert,
  RotateCcw,
  Check,
  X as XIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { useSellers, Seller } from '@/hooks/use-sellers'
import { toast } from '@/hooks/use-toast'
import { Badge } from '@/components/ui/badge'

// Strong password regex: Min 8 chars, at least one special char
const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/

const formSchema = z
  .object({
    name: z.string().min(2, 'Nome muito curto'),
    email: z.string().email('Email inválido'),
    role: z.enum(['admin', 'seller']),
    password: z.string().optional(),
  })
  .refine(
    (data) => {
      // If password is provided, it must match strict rules
      if (data.password && data.password.length > 0) {
        return passwordRegex.test(data.password)
      }
      return true
    },
    {
      message:
        'A senha deve ter no mínimo 8 caracteres e incluir pelo menos um caractere especial (!@#$%^&*).',
      path: ['password'],
    },
  )

export default function SellerManagement() {
  const navigate = useNavigate()
  const { sellers, addSeller, updateSeller, deleteSeller } = useSellers()
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'seller',
      password: '',
    },
  })

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (editingSeller) {
      const updates: Partial<Seller> = {
        name: values.name,
        email: values.email,
        role: values.role,
      }
      if (values.password) {
        updates.password = values.password
      }
      updateSeller(editingSeller.id, updates)
      toast({ title: 'Usuário atualizado com sucesso' })
    } else {
      if (!values.password) {
        form.setError('password', {
          message: 'Senha é obrigatória para novos usuários',
        })
        return
      }
      addSeller({
        name: values.name,
        email: values.email,
        role: values.role,
        active: true,
        password: values.password,
      })
      toast({ title: 'Usuário criado com sucesso' })
    }
    setIsDialogOpen(false)
  }

  const handleEdit = (seller: Seller) => {
    setEditingSeller(seller)
    form.reset({
      name: seller.name,
      email: seller.email,
      role: seller.role,
      password: '',
    })
    setIsDialogOpen(true)
  }

  // Generate a random strong password for reset
  const generateStrongPassword = () => {
    const chars =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let pass = ''
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    // Ensure at least one special
    if (!passwordRegex.test(pass)) pass += '!'
    return pass
  }

  const handleResetPassword = (seller: Seller) => {
    const newPass = generateStrongPassword()
    updateSeller(seller.id, { password: newPass })

    // In a real app we'd email this, here we show it
    toast({
      title: 'Senha resetada',
      description: `Nova senha temporária: ${newPass}`,
      duration: 10000,
    })
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="pl-0"
          onClick={() => navigate('/seller/dashboard')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">Gerenciamento de Usuários</h1>
      </div>

      <div className="flex justify-end mb-6">
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (!open) {
              setEditingSeller(null)
              form.reset({ name: '', email: '', role: 'seller', password: '' })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Novo Usuário
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSeller ? 'Editar Usuário' : 'Novo Usuário'}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome completo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="email@exemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Perfil de Acesso</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="seller">Vendedor</SelectItem>
                          <SelectItem value="admin">Administrador</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Senha {editingSeller && '(Opcional)'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder={
                            editingSeller
                              ? 'Deixe em branco para manter'
                              : 'Senha forte'
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Mínimo 8 caracteres e 1 caractere especial.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit">Salvar</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sellers.map((seller) => (
              <TableRow key={seller.id}>
                <TableCell className="font-medium">{seller.name}</TableCell>
                <TableCell>{seller.email}</TableCell>
                <TableCell>
                  {seller.role === 'admin' ? (
                    <Badge variant="default" className="bg-purple-600">
                      <ShieldAlert className="w-3 h-3 mr-1" /> Admin
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Shield className="w-3 h-3 mr-1" /> Vendedor
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleResetPassword(seller)}
                    title="Resetar Senha"
                  >
                    <RotateCcw className="h-4 w-4 text-orange-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(seller)}
                  >
                    <Pencil className="h-4 w-4 text-blue-500" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir Usuário?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir a conta de "
                          {seller.name}"? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            deleteSeller(seller.id)
                            toast({ title: 'Usuário excluído' })
                          }}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
