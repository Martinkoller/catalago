import { useState, useEffect } from 'react'

export interface TimeSlot {
  start: string
  end: string
}

export interface DaySchedule {
  enabled: boolean
  slots: TimeSlot[]
}

export interface SocialMedia {
  platform: string
  url: string
}

export interface CompanySettings {
  name: string
  legalName: string
  cnpj: string
  address: string
  logo: string
  phone: string
  email: string
  whatsapp: string
  socialMedia: SocialMedia[]
  theme: string
  operatingHours: Record<string, DaySchedule>
  aboutUs?: string
  history?: string
  mission?: string
  vision?: string
  values?: string
}

const DEFAULT_SETTINGS: CompanySettings = {
  name: 'Catálogo Virtual',
  legalName: 'Minha Empresa LTDA',
  cnpj: '',
  address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
  logo: '',
  phone: '(11) 99999-9999',
  email: 'contato@catalogovirtual.com',
  whatsapp: '',
  socialMedia: [],
  theme: 'theme-blue',
  operatingHours: {
    monday: { enabled: true, slots: [{ start: '09:00', end: '18:00' }] },
    tuesday: { enabled: true, slots: [{ start: '09:00', end: '18:00' }] },
    wednesday: { enabled: true, slots: [{ start: '09:00', end: '18:00' }] },
    thursday: { enabled: true, slots: [{ start: '09:00', end: '18:00' }] },
    friday: { enabled: true, slots: [{ start: '09:00', end: '18:00' }] },
    saturday: { enabled: true, slots: [{ start: '09:00', end: '13:00' }] },
    sunday: { enabled: false, slots: [] },
  },
  aboutUs:
    'Conheça a história por trás do Catálogo Virtual e nossa missão de entregar os melhores produtos para você.',
  history:
    'Fundada em 2023, o Catálogo Virtual nasceu com o objetivo de simplificar a experiência de compra online. Percebemos que os clientes buscavam não apenas produtos, mas uma curadoria de qualidade e confiança.\n\nDesde então, crescemos e expandimos nosso portfólio, mas mantivemos nossa essência: foco total na satisfação do cliente e na excelência dos produtos que oferecemos.',
  mission:
    'Conectar pessoas aos melhores produtos do mercado, oferecendo uma experiência de compra intuitiva, segura e inspiradora.',
  vision:
    'Ser referência nacional em e-commerce, reconhecida pela inovação, qualidade e compromisso ético com nossos parceiros e clientes.',
  values: 'Integridade\nQualidade\nInovação\nSustentabilidade',
}

// Simple event bus
const listeners: (() => void)[] = []
function notify() {
  listeners.forEach((l) => l())
}

export function useCompanySettings() {
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS)
  const [isLoading, setIsLoading] = useState(true)

  const loadSettings = () => {
    const stored = localStorage.getItem('company_settings')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        // Merge with default to ensure all fields exist (handling updates)
        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
          operatingHours: {
            ...DEFAULT_SETTINGS.operatingHours,
            ...parsed.operatingHours,
          },
        })
      } catch (e) {
        console.error('Failed to parse company settings', e)
      }
    }
    setIsLoading(false)
  }

  useEffect(() => {
    loadSettings()
    const listener = () => loadSettings()
    listeners.push(listener)
    return () => {
      const index = listeners.indexOf(listener)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  const updateSettings = (newSettings: CompanySettings) => {
    setSettings(newSettings)
    localStorage.setItem('company_settings', JSON.stringify(newSettings))
    notify()
  }

  return { settings, updateSettings, isLoading }
}
