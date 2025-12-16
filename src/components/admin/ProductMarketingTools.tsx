import { useFieldArray, useFormContext } from 'react-hook-form'
import { Trash2, Plus, Megaphone, Link as LinkIcon, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormLabel,
} from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'

export function ProductMarketingTools() {
  const { control } = useFormContext()
  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
  } = useFieldArray({
    control,
    name: 'marketingTags',
  })

  const {
    fields: linkFields,
    append: appendLink,
    remove: removeLink,
  } = useFieldArray({
    control,
    name: 'marketingLinks',
  })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-4">
        <Megaphone className="h-5 w-5 text-muted-foreground" />
        <CardTitle className="text-xl">Ferramentas de Marketing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tags Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-blue-500" />
              <h4 className="font-medium">Tags de Marketing</h4>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendTag({ value: '' })}
            >
              <Plus className="mr-2 h-4 w-4" /> Adicionar Tag
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tagFields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-start">
                <FormField
                  control={control}
                  name={`marketingTags.${index}.value`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          placeholder="Ex: Promoção"
                          {...field}
                          className="h-9"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => removeTag(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            {tagFields.length === 0 && (
              <p className="text-sm text-muted-foreground col-span-full italic">
                Nenhuma tag adicionada.
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* Links Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-blue-500" />
              <h4 className="font-medium">Links Externos</h4>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendLink({ label: '', url: '' })}
            >
              <Plus className="mr-2 h-4 w-4" /> Adicionar Link
            </Button>
          </div>
          <div className="space-y-3">
            {linkFields.map((field, index) => (
              <div
                key={field.id}
                className="flex flex-col sm:flex-row gap-3 items-start bg-muted/30 p-3 rounded-md"
              >
                <FormField
                  control={control}
                  name={`marketingLinks.${index}.label`}
                  render={({ field }) => (
                    <FormItem className="flex-1 w-full">
                      <FormLabel className="text-xs">Rótulo</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Review no Blog"
                          {...field}
                          className="h-9"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`marketingLinks.${index}.url`}
                  render={({ field }) => (
                    <FormItem className="flex-[2] w-full">
                      <FormLabel className="text-xs">URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..."
                          {...field}
                          className="h-9"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="mt-7 shrink-0"
                  onClick={() => removeLink(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            {linkFields.length === 0 && (
              <p className="text-sm text-muted-foreground italic">
                Nenhum link externo adicionado.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
