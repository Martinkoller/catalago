import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ApiKeysManager } from '@/components/admin/ApiKeysManager'
import { WebhookManager } from '@/components/admin/WebhookManager'
import { IntegrationLogs } from '@/components/admin/IntegrationLogs'
import { ApiSimulator } from '@/components/admin/ApiSimulator'

export default function ApiSettings() {
  const navigate = useNavigate()

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl h-[calc(100vh-64px)] flex flex-col">
      <div className="flex items-center gap-4 mb-6 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          className="pl-0"
          onClick={() => navigate('/seller/dashboard')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">API & Integrações</h1>
      </div>

      <Tabs defaultValue="keys" className="flex-1 flex flex-col min-h-0">
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-2 mb-4">
          <TabsTrigger
            value="keys"
            className="rounded-t-md rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-background data-[state=active]:shadow-none py-3"
          >
            Chaves de Acesso
          </TabsTrigger>
          <TabsTrigger
            value="webhooks"
            className="rounded-t-md rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-background data-[state=active]:shadow-none py-3"
          >
            Webhooks
          </TabsTrigger>
          <TabsTrigger
            value="logs"
            className="rounded-t-md rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-background data-[state=active]:shadow-none py-3"
          >
            Logs de Integração
          </TabsTrigger>
          <TabsTrigger
            value="simulator"
            className="rounded-t-md rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-background data-[state=active]:shadow-none py-3"
          >
            Simulador
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keys" className="flex-1 overflow-auto">
          <ApiKeysManager />
        </TabsContent>

        <TabsContent value="webhooks" className="flex-1 overflow-auto">
          <WebhookManager />
        </TabsContent>

        <TabsContent value="logs" className="flex-1 overflow-hidden h-full">
          <IntegrationLogs />
        </TabsContent>

        <TabsContent
          value="simulator"
          className="flex-1 overflow-hidden h-full"
        >
          <ApiSimulator />
        </TabsContent>
      </Tabs>
    </div>
  )
}
