/* Contact Page with Form */

import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  CalendarDays,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from '@/hooks/use-toast'
import { useCompanySettings } from '@/hooks/use-company-settings'

const formSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Nome deve ter pelo menos 2 caracteres.' }),
  email: z.string().email({ message: 'Email inválido.' }),
  subject: z.string().min(5, { message: 'Assunto é obrigatório.' }),
  message: z
    .string()
    .min(10, { message: 'A mensagem deve ter pelo menos 10 caracteres.' }),
})

export default function Contact() {
  const location = useLocation()
  const { settings } = useCompanySettings()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const initialSubject = location.state?.subject || ''

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: initialSubject,
      message: '',
    },
  })

  // Update subject if passed via navigation state (e.g. from Product Detail)
  useEffect(() => {
    if (initialSubject) {
      form.setValue('subject', initialSubject)
    }
  }, [initialSubject, form])

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      console.log(values)
      setIsSubmitting(false)
      toast({
        title: 'Mensagem enviada!',
        description: 'Entraremos em contato o mais breve possível.',
        variant: 'default',
      })
      form.reset()
    }, 1500)
  }

  // Helper to translate and format hours
  const formatHours = (key: string) => {
    const day = settings.operatingHours[key]
    if (!day || !day.enabled || day.slots.length === 0) return 'Fechado'
    return day.slots.map((s) => `${s.start} - ${s.end}`).join(', ')
  }

  const daysMap: Record<string, string> = {
    monday: 'Segunda',
    tuesday: 'Terça',
    wednesday: 'Quarta',
    thursday: 'Quinta',
    friday: 'Sexta',
    saturday: 'Sábado',
    sunday: 'Domingo',
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-bold mb-4">Entre em Contato</h1>
        <p className="text-muted-foreground text-lg">
          Estamos aqui para ajudar. Envie sua dúvida, sugestão ou solicite um
          orçamento.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Contact Info */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-secondary/10 p-8 rounded-xl">
            <h3 className="text-xl font-bold mb-6">Informações</h3>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <div className="bg-white p-2 rounded-full shadow-sm text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Endereço</h4>
                  <p className="text-muted-foreground text-sm whitespace-pre-line">
                    {settings.address}
                  </p>
                </div>
              </li>

              {settings.phone && (
                <li className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-full shadow-sm text-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Telefone</h4>
                    <a
                      href={`tel:${settings.phone.replace(/\D/g, '')}`}
                      className="text-muted-foreground text-sm hover:text-primary transition-colors"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>
              )}

              {settings.whatsapp && (
                <li className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-full shadow-sm text-primary">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">WhatsApp</h4>
                    <a
                      href={`https://wa.me/55${settings.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground text-sm hover:text-primary transition-colors"
                    >
                      {settings.whatsapp}
                    </a>
                  </div>
                </li>
              )}

              {settings.email && (
                <li className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-full shadow-sm text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Email</h4>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-muted-foreground text-sm hover:text-primary transition-colors"
                    >
                      {settings.email}
                    </a>
                  </div>
                </li>
              )}

              <li className="flex items-start gap-4">
                <div className="bg-white p-2 rounded-full shadow-sm text-primary">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">
                    Horário de Funcionamento
                  </h4>
                  <div className="text-muted-foreground text-sm mt-1 space-y-1">
                    {Object.entries(daysMap).map(([key, label]) => {
                      // Only show weekdays and weekends summary for simplicity or full list
                      // Let's show full list but grouped
                      return (
                        <div key={key} className="flex justify-between gap-4">
                          <span>{label}:</span>
                          <span>{formatHours(key)}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Map Placeholder */}
          <div className="h-64 bg-secondary/20 rounded-xl overflow-hidden relative">
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/50">
              <MapPin className="h-12 w-12 mb-2" />
              <span className="absolute mt-16 text-sm">Mapa Google</span>
            </div>
            {/* Use an image or iframe for real map */}
            <img
              src="https://img.usecurling.com/p/400/300?q=map%20location&color=gray"
              alt="Map Location"
              className="w-full h-full object-cover opacity-50 grayscale hover:grayscale-0 transition-all duration-500"
            />
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2 bg-white p-8 rounded-xl border shadow-sm">
          <h3 className="text-2xl font-bold mb-6">Envie uma mensagem</h3>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="seu@email.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assunto</FormLabel>
                    <FormControl>
                      {/* If it was a select, we would use Select here, but for flexibility with pre-fill, Input is better or a controlled Select */}
                      <Input placeholder="Motivo do contato" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mensagem</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Como podemos ajudar?"
                        className="min-h-[150px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full md:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  )
}
