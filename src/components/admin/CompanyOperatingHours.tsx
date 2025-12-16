import { useFormContext, useFieldArray } from 'react-hook-form'
import { Clock, Plus, Trash2 } from 'lucide-react'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

const DAYS = [
  { key: 'monday', label: 'Segunda-feira' },
  { key: 'tuesday', label: 'Terça-feira' },
  { key: 'wednesday', label: 'Quarta-feira' },
  { key: 'thursday', label: 'Quinta-feira' },
  { key: 'friday', label: 'Sexta-feira' },
  { key: 'saturday', label: 'Sábado' },
  { key: 'sunday', label: 'Domingo' },
]

// Helper component for managing slots of a specific day
function DaySlots({ dayKey }: { dayKey: string }) {
  const { control } = useFormContext()
  const { fields, append, remove } = useFieldArray({
    control,
    name: `operatingHours.${dayKey}.slots`,
  })

  return (
    <div className="space-y-3 pt-4 border-t">
      {fields.map((field, index) => (
        <div key={field.id} className="flex gap-2 items-center">
          <FormField
            control={control}
            name={`operatingHours.${dayKey}.slots.${index}.start`}
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <span className="text-muted-foreground">-</span>
          <FormField
            control={control}
            name={`operatingHours.${dayKey}.slots.${index}.end`}
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => remove(index)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ start: '09:00', end: '18:00' })}
        className="w-full"
      >
        <Plus className="mr-2 h-4 w-4" /> Adicionar Horário
      </Button>
    </div>
  )
}

export function CompanyOperatingHours() {
  const { control, watch } = useFormContext()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-4">
        <Clock className="h-5 w-5 text-muted-foreground" />
        <CardTitle className="text-xl">Horário de Funcionamento</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full">
          {DAYS.map((day) => {
            const isEnabled = watch(`operatingHours.${day.key}.enabled`)
            return (
              <AccordionItem key={day.key} value={day.key}>
                <div className="flex items-center justify-between py-4 pr-4">
                  <AccordionTrigger className="hover:no-underline py-0 flex-1">
                    <span className="font-medium">{day.label}</span>
                  </AccordionTrigger>
                  <div className="flex items-center gap-4">
                    {isEnabled ? (
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        Aberto
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-secondary/10 text-muted-foreground"
                      >
                        Fechado
                      </Badge>
                    )}
                    <FormField
                      control={control}
                      name={`operatingHours.${day.key}.enabled`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                <AccordionContent>
                  {isEnabled ? (
                    <DaySlots dayKey={day.key} />
                  ) : (
                    <div className="text-sm text-muted-foreground italic py-2">
                      Fechado neste dia.
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </CardContent>
    </Card>
  )
}
