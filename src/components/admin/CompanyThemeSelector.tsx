import { useFormContext } from 'react-hook-form'
import { Palette, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'

const THEMES = [
  { id: 'theme-blue', name: 'Azul (Padrão)', color: 'bg-blue-600' },
  { id: 'theme-green', name: 'Verde Natureza', color: 'bg-green-600' },
  { id: 'theme-purple', name: 'Roxo Tech', color: 'bg-purple-600' },
  { id: 'theme-orange', name: 'Laranja Energia', color: 'bg-orange-500' },
  { id: 'theme-rose', name: 'Rosa Suave', color: 'bg-pink-600' },
]

export function CompanyThemeSelector() {
  const { control } = useFormContext()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-4">
        <Palette className="h-5 w-5 text-muted-foreground" />
        <CardTitle className="text-xl">Aparência do Catálogo</CardTitle>
      </CardHeader>
      <CardContent>
        <FormField
          control={control}
          name="theme"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {THEMES.map((theme) => {
                    const isSelected = field.value === theme.id
                    return (
                      <div
                        key={theme.id}
                        className={cn(
                          'cursor-pointer rounded-lg border-2 p-1 transition-all hover:scale-105',
                          isSelected
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-transparent hover:border-muted-foreground/30',
                        )}
                        onClick={() => field.onChange(theme.id)}
                      >
                        <div className="space-y-2 rounded-md bg-secondary/10 p-2">
                          <div
                            className={cn(
                              'h-8 w-full rounded-md shadow-sm',
                              theme.color,
                            )}
                          />
                          <div className="flex items-center justify-between px-1">
                            <span className="text-xs font-medium">
                              {theme.name}
                            </span>
                            {isSelected && (
                              <Check className="h-3 w-3 text-primary" />
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
