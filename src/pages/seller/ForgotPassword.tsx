import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Mail } from 'lucide-react'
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
import { useSellers } from '@/hooks/use-sellers'

const formSchema = z.object({
  email: z.string().email({ message: 'Email inválido.' }),
})

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { sellers } = useSellers()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)

    // Simulate network delay
    setTimeout(() => {
      // In a real app, we check backend. Here we mock check.
      const userExists = sellers.some((s) => s.email === values.email)

      // Always show success message for security (enumeration protection)
      toast({
        title: 'Solicitação enviada',
        description:
          'Se o email estiver cadastrado, você receberá um link de recuperação.',
      })

      if (userExists) {
        // Mock sending email by console log and redirecting to reset page demo
        console.log(
          `[Email Service] Password reset link sent to ${values.email}`,
        )

        // For DEMO purposes only: redirect user to reset page directly after delay
        // In real app, they would click link in email
        toast({
          title: 'DEMO: Redirecionando...',
          description:
            'Em produção, você clicaria no link enviado por email. Redirecionando para teste...',
          duration: 3000,
        })

        setTimeout(() => {
          navigate(
            `/seller/reset-password?email=${encodeURIComponent(values.email)}`,
          )
        }, 2000)
      } else {
        setIsSubmitting(false)
      }
    }, 1500)
  }

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Recuperar Senha</CardTitle>
          <CardDescription>
            Digite seu email para receber o link de redefinição de senha.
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
                    <FormLabel>Email Cadastrado</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          placeholder="usuario@empresa.com"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Enviando...' : 'Enviar Link'}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Link
            to="/seller/login"
            className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-3 w-3" /> Voltar para Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
