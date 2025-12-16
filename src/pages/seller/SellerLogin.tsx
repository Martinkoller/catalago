import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useSellerAuth } from '@/hooks/use-seller-auth'
import { useSellers } from '@/hooks/use-sellers'
import { useAuditLogs } from '@/hooks/use-audit-logs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from '@/hooks/use-toast'

const formSchema = z.object({
  email: z.string().min(1, { message: 'Email é obrigatório.' }),
  password: z.string().min(1, { message: 'Senha é obrigatória.' }),
})

export default function SellerLogin() {
  const { login } = useSellerAuth()
  const { sellers } = useSellers()
  const { logAttempt } = useAuditLogs()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    const email = values.email.trim().toLowerCase()

    try {
      // Find the user in our mock database
      const user = sellers.find((s) => s.email.toLowerCase() === email)

      if (!user) {
        logAttempt({
          email: values.email,
          status: 'failed',
          reason: 'User not found',
        })
        toast({
          title: 'Falha no login',
          description: 'Credenciais inválidas.',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      if (!user.active) {
        logAttempt({
          email: values.email,
          status: 'failed',
          reason: 'Account inactive',
        })
        toast({
          title: 'Acesso bloqueado',
          description: 'Este usuário foi desativado.',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      // Check password
      // In a real app, verify hash. Here check plain text.
      if (user.password === values.password) {
        logAttempt({
          email: values.email,
          status: 'success',
        })

        // Login in context
        await login(email)

        toast({ title: `Bem-vindo, ${user.name}!` })
        navigate('/seller/dashboard')
      } else {
        logAttempt({
          email: values.email,
          status: 'failed',
          reason: 'Incorrect password',
        })
        toast({
          title: 'Falha no login',
          description: 'Credenciais inválidas.',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error(error)
      toast({ title: 'Erro ao entrar', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Acesso Interno</CardTitle>
          <CardDescription>
            Entre com suas credenciais para acessar o painel administrativo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="usuario@empresa.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Senha</FormLabel>
                      <Link
                        to="/seller/forgot-password"
                        className="text-xs text-primary hover:underline"
                        tabIndex={-1}
                      >
                        Esqueceu a senha?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          Dica: O usuário padrão é admin@admin / 1324 (para testes)
        </CardFooter>
      </Card>
    </div>
  )
}
