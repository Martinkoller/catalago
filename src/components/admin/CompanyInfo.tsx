import { useFormContext } from 'react-hook-form'
import { Info } from 'lucide-react'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function CompanyInfo() {
  const { control } = useFormContext()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-4">
        <Info className="h-5 w-5 text-muted-foreground" />
        <CardTitle className="text-xl">Informações Institucionais</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={control}
          name="aboutUs"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sobre Nós (Resumo)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Um breve resumo sobre a empresa..."
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Exibido no topo da página Sobre Nós.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="history"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nossa História</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Conte a história da sua empresa..."
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name="mission"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Missão</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Qual a missão da empresa?"
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="vision"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visão</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Onde a empresa quer chegar?"
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={control}
          name="values"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valores</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Liste os valores (um por linha)..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Insira os valores da empresa, idealmente um por linha.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
