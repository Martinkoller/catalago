import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Lock, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form'
import { toast } from '@/hooks/use-toast'
import { useSellers } from '@/hooks/use-sellers'

// Min 8 chars, 1 special char
const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/

const formSchema = z
  .object({
    password: z
      .string()
      .min(8, 'A senha deve ter no mínimo 8 caracteres.')
      .regex(
        passwordRegex,
        'A senha deve conter pelo menos um caractere especial.',
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { sellers, updateSeller } = useSellers()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const email = searchParams.get('email')

  useEffect(() => {
    if (!email) {
      toast({
        title: 'Link inválido',
        description: 'Por favor, inicie o processo de recuperação novamente.',
        variant: 'destructive',
      })
      navigate('/seller/forgot-password')
    }
  }, [email, navigate])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!email) return
    setIsSubmitting(true)

    // Simulate API call
    setTimeout(() => {
      const user = sellers.find((s) => s.email === email)

      if (user) {
        updateSeller(user.id, { password: values.password })
        toast({
          title: 'Senha redefinida!',
          description: 'Sua senha foi alterada com sucesso. Faça login agora.',
        })
        navigate('/seller/login')
      } else {
        toast({
          title: 'Erro',
          description: 'Usuário não encontrado.',
          variant: 'destructive',
        })
        setIsSubmitting(false)
      }
    }, 1500)
  }

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Redefinir Senha</CardTitle>
          <CardDescription>
            Crie uma nova senha forte para sua conta <strong>{email}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nova Senha</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          type="password"
                          placeholder="********"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Min. 8 caracteres e 1 especial.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmar Senha</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <CheckCircle2 className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          type="password"
                          placeholder="********"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Salvando...' : 'Redefinir Senha'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
