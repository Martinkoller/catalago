import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import {
  useCompanySettings,
  CompanySettings,
} from '@/hooks/use-company-settings'
import { CompanyGeneralInfo } from '@/components/admin/CompanyGeneralInfo'
import { CompanyContactInfo } from '@/components/admin/CompanyContactInfo'
import { CompanyThemeSelector } from '@/components/admin/CompanyThemeSelector'
import { CompanyOperatingHours } from '@/components/admin/CompanyOperatingHours'
import { CompanyInfo } from '@/components/admin/CompanyInfo'

const timeSlotSchema = z.object({
  start: z.string(),
  end: z.string(),
})

const dayScheduleSchema = z.object({
  enabled: z.boolean(),
  slots: z.array(timeSlotSchema),
})

const socialMediaSchema = z.object({
  platform: z.string().min(1, 'Nome da plataforma é obrigatório'),
  url: z.string().url('URL inválida'),
})

const formSchema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  legalName: z.string().optional(),
  cnpj: z.string().optional(),
  address: z.string().min(5, 'Endereço muito curto'),
  logo: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  whatsapp: z.string().optional(),
  socialMedia: z.array(socialMediaSchema),
  theme: z.string(),
  operatingHours: z.record(dayScheduleSchema),
  aboutUs: z.string().optional(),
  history: z.string().optional(),
  mission: z.string().optional(),
  vision: z.string().optional(),
  values: z.string().optional(),
})

export default function CompanySettingsPage() {
  const navigate = useNavigate()
  const { settings, updateSettings, isLoading } = useCompanySettings()

  const methods = useForm<CompanySettings>({
    resolver: zodResolver(formSchema),
    defaultValues: settings,
  })

  // Sync form with settings when loaded
  useEffect(() => {
    if (!isLoading) {
      methods.reset(settings)
    }
  }, [settings, isLoading, methods])

  const onSubmit = (values: CompanySettings) => {
    updateSettings(values)
    toast({
      title: 'Configurações salvas',
      description: 'As informações da empresa foram atualizadas com sucesso!',
    })
  }

  if (isLoading) {
    return <div className="p-8 text-center">Carregando configurações...</div>
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="pl-0 hover:pl-0 hover:bg-transparent"
            onClick={() => navigate('/seller/dashboard')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para o Painel
          </Button>
          <h1 className="text-3xl font-bold">Configurações da Empresa</h1>
        </div>
        <Button onClick={methods.handleSubmit(onSubmit)} size="lg">
          <Save className="mr-2 h-4 w-4" />
          Salvar
        </Button>
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit(onSubmit)}
          className="space-y-8 pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <CompanyGeneralInfo />
              <CompanyInfo />
              <CompanyContactInfo />
              <CompanyOperatingHours />
            </div>
            <div className="space-y-8">
              <CompanyThemeSelector />
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  )
}
