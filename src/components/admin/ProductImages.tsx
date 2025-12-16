import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardMessage } from '@/components/ui/card'
import { FormMessage } from '@/components/ui/form'

export function ProductImages() {
  const { watch, setValue, formState } = useFormContext()
  const [imageInput, setImageInput] = useState('')
  const images = watch('images') || []

  const addImage = () => {
    if (!imageInput) return
    setValue('images', [...images, imageInput])
    setImageInput('')
  }

  const removeImage = (index: number) => {
    setValue(
      'images',
      images.filter((_: string, i: number) => i !== index),
    )
  }

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <h3 className="font-semibold">Imagens</h3>
        <div className="flex gap-2">
          <Input
            placeholder="URL da imagem (https://...)"
            value={imageInput}
            onChange={(e) => setImageInput(e.target.value)}
          />
          <Button type="button" onClick={addImage} variant="secondary">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mt-4">
          {images.map((url: string, idx: number) => (
            <div
              key={idx}
              className="relative aspect-square rounded-md overflow-hidden border group"
            >
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 bg-destructive text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          {images.length === 0 && (
            <div className="col-span-full h-24 flex flex-col items-center justify-center border-2 border-dashed rounded-md text-muted-foreground">
              <ImageIcon className="h-8 w-8 mb-2 opacity-50" />
              <span className="text-sm">Nenhuma imagem adicionada</span>
            </div>
          )}
        </div>
        <div className="text-sm font-medium text-destructive">
          {formState.errors.images?.message?.toString()}
        </div>
      </CardContent>
    </Card>
  )
}
