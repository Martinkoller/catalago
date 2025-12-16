import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { useProducts } from '@/hooks/use-products'
import { toast } from '@/hooks/use-toast'
import { ProductGeneralInfo } from '@/components/admin/ProductGeneralInfo'
import { ProductImages } from '@/components/admin/ProductImages'
import { ProductSettings } from '@/components/admin/ProductSettings'
import { ProductCustomFields } from '@/components/admin/ProductCustomFields'
import { ProductMarketingTools } from '@/components/admin/ProductMarketingTools'

const formSchema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  price: z.coerce.number().min(0.01, 'Preço deve ser maior que 0'),
  categories: z.array(z.string()).min(1, 'Selecione pelo menos uma categoria'),
  description: z
    .string()
    .min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  sku: z.string().min(3, 'SKU é obrigatório'),
  stockQuantity: z.coerce.number().min(0, 'Estoque não pode ser negativo'),
  isFeatured: z.boolean().default(false),
  images: z.array(z.string()).min(1, 'Adicione pelo menos uma imagem'),
  specs: z.array(z.object({ key: z.string().min(1), value: z.string() })),
  marketingTags: z.array(z.object({ value: z.string() })),
  marketingLinks: z.array(
    z.object({
      label: z.string().min(1, 'Rótulo obrigatório'),
      url: z.string().url('URL inválida'),
    }),
  ),
})

type FormValues = z.infer<typeof formSchema>

export default function ProductForm() {
  const { id } = useParams()
  const isEditing = !!id && id !== 'new'
  const navigate = useNavigate()
  const { products, addProduct, updateProduct } = useProducts()

  const product = products.find((p) => p.id === id)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      price: 0,
      categories: [],
      description: '',
      sku: '',
      stockQuantity: 0,
      isFeatured: false,
      images: [],
      specs: [],
      marketingTags: [],
      marketingLinks: [],
    },
  })

  useEffect(() => {
    if (isEditing && product) {
      form.reset({
        name: product.name,
        price: product.price,
        categories: product.categories,
        description: product.description,
        sku: product.sku,
        stockQuantity: product.stockQuantity,
        isFeatured: product.isFeatured,
        images: product.images,
        specs: Object.entries(product.specs || {}).map(([key, value]) => ({
          key,
          value,
        })),
        marketingTags: (product.marketingTags || []).map((tag) => ({
          value: tag,
        })),
        marketingLinks: product.marketingLinks || [],
      })
    }
  }, [isEditing, product, form])

  const onSubmit = (values: FormValues) => {
    const specsRecord = values.specs.reduce(
      (acc, curr) => ({ ...acc, [curr.key]: curr.value }),
      {},
    )
    const tagsArray = values.marketingTags
      .map((t) => t.value)
      .filter((t) => t.trim() !== '')

    const productData = {
      ...values,
      stock:
        values.stockQuantity > 0
          ? ('In Stock' as const)
          : ('Out of Stock' as const),
      specs: specsRecord,
      marketingTags: tagsArray,
      marketingLinks: values.marketingLinks,
    }

    if (isEditing && id) {
      updateProduct(id, productData)
      toast({ title: 'Produto atualizado com sucesso' })
    } else {
      addProduct(productData)
      toast({ title: 'Produto criado com sucesso' })
    }
    navigate('/admin/products')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="pl-0"
          onClick={() => navigate('/admin/products')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">
          {isEditing ? 'Editar Produto' : 'Novo Produto'}
        </h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <ProductGeneralInfo />
              <ProductImages />
              <ProductCustomFields />
              <ProductMarketingTools />
            </div>

            <div className="space-y-6">
              <ProductSettings />
              <Button type="submit" size="lg" className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Salvar Produto
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}
