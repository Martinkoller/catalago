import { useState } from 'react'
import { Play, CheckCircle2, AlertOctagon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useApiKeys } from '@/hooks/use-api-keys'
import { toast } from '@/hooks/use-toast'
import { MockApi, ApiResponse } from '@/services/api'
import { XmlHelper } from '@/lib/xml-helper'

export function ApiSimulator() {
  const { apiKeys } = useApiKeys()

  // State
  const [method, setMethod] = useState('POST')
  const [endpoint, setEndpoint] = useState('/api/products')
  const [contentType, setContentType] = useState('application/json')
  const [accept, setAccept] = useState('application/json')
  const [selectedApiKey, setSelectedApiKey] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState<
    (ApiResponse & { rawResponse?: string }) | null
  >(null)

  // Body defaults
  const jsonBody = JSON.stringify(
    {
      name: 'Produto Teste API',
      price: 99.9,
      categories: ['Eletrônicos', 'Novidades'],
      description: 'Produto criado via API',
      sku: 'TEST-API-001',
      stockQuantity: 10,
      images: ['https://example.com/image.jpg'],
    },
    null,
    2,
  )

  const xmlBody = XmlHelper.jsonToXml(
    {
      name: 'Produto Teste XML',
      price: 99.9,
      categories: ['Eletrônicos', 'XML'],
      description: 'Produto criado via XML',
      sku: 'TEST-XML-001',
      stockQuantity: 10,
      images: ['https://example.com/image.jpg'],
    },
    'product',
  )

  const [requestBody, setRequestBody] = useState(jsonBody)

  const handleContentTypeChange = (type: string) => {
    setContentType(type)
    // Auto-switch body example
    if (type === 'application/xml') {
      setRequestBody(xmlBody)
    } else {
      setRequestBody(jsonBody)
    }
  }

  const handleSendRequest = async () => {
    if (!selectedApiKey) {
      toast({ title: 'Selecione uma chave API', variant: 'destructive' })
      return
    }

    try {
      setIsLoading(true)
      const res = await MockApi.processRequest(
        endpoint,
        method,
        {
          Authorization: `Bearer ${selectedApiKey}`,
          'Content-Type': contentType,
          Accept: accept,
        },
        requestBody,
      )
      setResponse(res)
      if (res.status >= 200 && res.status < 300) {
        toast({ title: 'Sucesso!' })
      } else {
        toast({ title: 'Erro na requisição', variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Erro crítico', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle>Requisitor</CardTitle>
          <CardDescription>
            Teste seus endpoints com suporte a JSON e XML.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 flex-1 flex flex-col">
          <div className="space-y-2">
            <Label>Autenticação (Chave API)</Label>
            <Select value={selectedApiKey} onValueChange={setSelectedApiKey}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma chave..." />
              </SelectTrigger>
              <SelectContent>
                {apiKeys
                  .filter((k) => k.active)
                  .map((k) => (
                    <SelectItem key={k.id} value={k.key}>
                      {k.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Content-Type</Label>
              <Select
                value={contentType}
                onValueChange={handleContentTypeChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="application/json">
                    application/json
                  </SelectItem>
                  <SelectItem value="application/xml">
                    application/xml
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Accept</Label>
              <Select value={accept} onValueChange={setAccept}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="application/json">
                    application/json
                  </SelectItem>
                  <SelectItem value="application/xml">
                    application/xml
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="/api/..."
            />
          </div>

          <div className="space-y-2 flex-1 flex flex-col">
            <Label>Body</Label>
            <Textarea
              className="font-mono text-xs flex-1 min-h-[200px]"
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSendRequest}
            disabled={isLoading || !selectedApiKey}
          >
            {isLoading ? 'Enviando...' : 'Enviar Requisição'}
            {!isLoading && <Play className="ml-2 h-4 w-4" />}
          </Button>
        </CardContent>
      </Card>

      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle>Resposta</CardTitle>
          <CardDescription>Resultado da operação.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {response ? (
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    response.status >= 200 && response.status < 300
                      ? 'default'
                      : 'destructive'
                  }
                >
                  Status: {response.status}
                </Badge>
                {response.status >= 200 && response.status < 300 ? (
                  <span className="flex items-center text-sm text-green-600">
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Sucesso
                  </span>
                ) : (
                  <span className="flex items-center text-sm text-destructive">
                    <AlertOctagon className="mr-1 h-4 w-4" /> Erro
                  </span>
                )}
              </div>
              <div className="bg-muted p-4 rounded-md overflow-auto flex-1 max-h-[600px] border">
                <pre className="text-xs font-mono whitespace-pre-wrap break-all">
                  {response.rawResponse || JSON.stringify(response, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md bg-muted/10">
              <p>Aguardando requisição...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
