import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Save, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from '@/hooks/use-toast'
import { useCatalogSettings } from '@/hooks/use-catalog-settings'

const formSchema = z.object({
  visibility: z.enum(['public', 'private', 'maintenance']),
  defaultSort: z.enum([
    'featured',
    'price-asc',
    'price-desc',
    'name-asc',
    'name-desc',
  ]),
  itemsPerPage: z.coerce
    .number()
    .min(1, 'Mínimo de 1 item por página')
    .max(100, 'Máximo de 100 itens por página'),
  outOfStockBehavior: z.enum(['hide', 'display']),
})

export default function CatalogSettings() {
  const navigate = useNavigate()
  const { settings, updateSettings } = useCatalogSettings()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: settings,
  })

  // Update form when settings load
  useEffect(() => {
    form.reset(settings)
  }, [settings, form])

  function onSubmit(values: z.infer<typeof formSchema>) {
    updateSettings(values)
    toast({
      title: 'Configurações salvas',
      description: 'As alterações no catálogo foram aplicadas com sucesso.',
    })
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="pl-0 hover:pl-0 hover:bg-transparent"
          onClick={() => navigate('/seller/dashboard')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o Painel
        </Button>
        <h1 className="text-3xl font-bold">Configurações do Catálogo</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Geral
          </CardTitle>
          <CardDescription>
            Controle a visibilidade e o comportamento padrão do seu catálogo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visibilidade do Catálogo</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a visibilidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="public">
                          Público (Visível para todos)
                        </SelectItem>
                        <SelectItem value="private">
                          Privado (Apenas admins)
                        </SelectItem>
                        <SelectItem value="maintenance">
                          Modo Manutenção
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Define quem pode acessar o catálogo de produtos.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="outOfStockBehavior"
                render={({ field }) => (
                  <FormItem className="space-y-3 rounded-lg border p-4">
                    <FormLabel className="text-base">
                      Comportamento de Produtos Esgotados
                    </FormLabel>
                    <FormDescription>
                      Selecione como os produtos com estoque zero devem ser
                      apresentados no catálogo.
                    </FormDescription>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="hide" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Ocultar (Remover do catálogo)
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="display" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Marcar como esgotados (Exibir com selo)
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="defaultSort"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ordenação Padrão</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a ordenação" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="featured">
                          Mais Relevantes (Destaques)
                        </SelectItem>
                        <SelectItem value="price-asc">Menor Preço</SelectItem>
                        <SelectItem value="price-desc">Maior Preço</SelectItem>
                        <SelectItem value="name-asc">Nome (A-Z)</SelectItem>
                        <SelectItem value="name-desc">Nome (Z-A)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      A ordem em que os produtos aparecerão inicialmente para os
                      visitantes.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="itemsPerPage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Produtos por Página</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormDescription>
                      Quantidade de produtos exibidos antes do botão "Carregar
                      Mais".
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit" size="lg">
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Configurações
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
