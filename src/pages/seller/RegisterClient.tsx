import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from '@/hooks/use-toast'
import { useClients } from '@/hooks/use-clients'

// Enhanced regex for Brazilian phone format: (XX) XXXXX-XXXX or (XX) XXXX-XXXX
const phoneRegex = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/
const zipRegex = /^\d{5}-?\d{3}$/

const formSchema = z.object({
  name: z
    .string()
    .min(3, { message: 'Nome deve ter pelo menos 3 caracteres.' })
    .max(100, { message: 'Nome muito longo.' }),
  email: z.string().email({ message: 'Email inválido. Ex: user@example.com' }),
  phone: z.string().refine((value) => phoneRegex.test(value), {
    message: 'Telefone inválido. Formato esperado: (99) 99999-9999',
  }),
  zipCode: z.string().refine((value) => zipRegex.test(value), {
    message: 'CEP inválido. Formato: 99999-999',
  }),
  streetType: z.string().min(1, { message: 'Tipo é obrigatório.' }),
  street: z.string().min(1, { message: 'Logradouro é obrigatório.' }),
  number: z.string().min(1, { message: 'Número é obrigatório.' }),
  neighborhood: z.string().min(1, { message: 'Bairro é obrigatório.' }),
  city: z.string().min(1, { message: 'Cidade é obrigatória.' }),
  state: z.string().min(2, { message: 'UF obrigatória.' }),
})

export default function RegisterClient() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addClient } = useClients()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingAddress, setIsLoadingAddress] = useState(false)

  const returnTo = location.state?.returnTo

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      zipCode: '',
      streetType: '',
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: '',
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      // Construct the full address string for backward compatibility
      const fullAddress = `${values.streetType} ${values.street}, ${values.number} - ${values.neighborhood}, ${values.city} - ${values.state}, CEP: ${values.zipCode}`

      const newClient = addClient({
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: fullAddress,
        addressDetails: {
          zipCode: values.zipCode,
          streetType: values.streetType,
          street: values.street,
          number: values.number,
          neighborhood: values.neighborhood,
          city: values.city,
          state: values.state,
        },
      })
      toast({ title: 'Cliente cadastrado com sucesso!' })

      if (returnTo) {
        navigate(returnTo, { state: { newClientId: newClient.id } })
      } else {
        navigate('/seller/dashboard')
      }
    } catch (error) {
      toast({ title: 'Erro ao cadastrar cliente', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleZipBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const rawZip = e.target.value.replace(/\D/g, '')
    if (rawZip.length !== 8) return

    setIsLoadingAddress(true)
    try {
      const response = await fetch(`https://viacep.com.br/ws/${rawZip}/json/`)
      const data = await response.json()

      if (data.erro) {
        toast({
          title: 'CEP não encontrado',
          description: 'Verifique o CEP digitado.',
          variant: 'destructive',
        })
        form.setValue('streetType', '')
        form.setValue('street', '')
        form.setValue('neighborhood', '')
        form.setValue('city', '')
        form.setValue('state', '')
        return
      }

      // Try to parse street type and name from logradouro
      const fullLogradouro = data.logradouro || ''
      const firstSpaceIndex = fullLogradouro.indexOf(' ')
      let type = ''
      let name = fullLogradouro

      if (firstSpaceIndex > 0) {
        type = fullLogradouro.substring(0, firstSpaceIndex)
        name = fullLogradouro.substring(firstSpaceIndex + 1)
      }

      form.setValue('streetType', type)
      form.setValue('street', name)
      form.setValue('neighborhood', data.bairro || '')
      form.setValue('city', data.localidade || '')
      form.setValue('state', data.uf || '')
      form.setFocus('number')
    } catch (error) {
      toast({
        title: 'Erro ao buscar endereço',
        description: 'Não foi possível consultar o CEP.',
        variant: 'destructive',
      })
    } finally {
      setIsLoadingAddress(false)
    }
  }

  const handleBack = () => {
    if (returnTo) {
      navigate(returnTo)
    } else {
      navigate('/seller/dashboard')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button
        variant="ghost"
        className="mb-6 pl-0 hover:pl-0 hover:bg-transparent"
        onClick={handleBack}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {returnTo ? 'Voltar' : 'Voltar para Painel'}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Cadastrar Novo Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="col-span-1 md:col-span-2">
                      <FormLabel>Nome Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome do cliente" {...field} />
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
                        <Input placeholder="cliente@email.com" {...field} />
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
                      <FormLabel>Telefone</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="(11) 99999-9999"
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
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Endereço</h3>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>CEP</FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              placeholder="00000-000"
                              {...field}
                              onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '')
                                if (value.length > 8) value = value.slice(0, 8)
                                if (value.length > 5)
                                  value = `${value.slice(0, 5)}-${value.slice(5)}`
                                field.onChange(value)
                              }}
                              onBlur={handleZipBlur}
                            />
                          </FormControl>
                          {isLoadingAddress && (
                            <div className="absolute right-3 top-2.5">
                              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="streetType"
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>Tipo</FormLabel>
                        <FormControl>
                          <Input placeholder="Rua, Av..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="street"
                    render={({ field }) => (
                      <FormItem className="md:col-span-6">
                        <FormLabel>Logradouro</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome da rua" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="number"
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>Número</FormLabel>
                        <FormControl>
                          <Input placeholder="123" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="neighborhood"
                    render={({ field }) => (
                      <FormItem className="md:col-span-5">
                        <FormLabel>Bairro</FormLabel>
                        <FormControl>
                          <Input placeholder="Bairro" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                          <Input placeholder="Cidade" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <FormLabel>UF</FormLabel>
                        <FormControl>
                          <Input placeholder="UF" maxLength={2} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Cadastrar Cliente'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
