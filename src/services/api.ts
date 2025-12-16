import { z } from 'zod'
import { ProductService } from '@/hooks/use-products'
import { CategoryService } from '@/hooks/use-categories'
import { ApiKeyService } from '@/hooks/use-api-keys'
import { LogService } from '@/hooks/use-integration-logs'
import { XmlHelper } from '@/lib/xml-helper'

// Schemas
const productSchema = z.object({
  name: z.string().min(3),
  price: z.number().min(0),
  categories: z.array(z.string()).min(1),
  description: z.string(),
  sku: z.string(),
  stockQuantity: z.number().int().min(0),
  images: z.array(z.string()).min(1),
  isFeatured: z.boolean().optional(),
  specs: z.record(z.string()).optional(),
  marketingTags: z.array(z.string()).optional(),
  marketingLinks: z
    .array(z.object({ label: z.string(), url: z.string() }))
    .optional(),
})

const productUpdateSchema = productSchema.partial()

const categorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
})

const customFieldsSchema = z.record(z.string())

export interface ApiResponse {
  status: number
  data?: any
  error?: string
}

export const MockApi = {
  processRequest: async (
    endpoint: string,
    method: string,
    headers: Record<string, string>,
    body: any,
  ): Promise<ApiResponse & { rawResponse?: string }> => {
    // Normalize headers
    const contentType = headers['Content-Type'] || 'application/json'
    const accept = headers['Accept'] || 'application/json'
    const isXmlRequest = contentType === 'application/xml'
    const isXmlResponse = accept === 'application/xml'

    // Auth
    const apiKeyStr = headers['Authorization']?.replace('Bearer ', '')
    const apiKey = apiKeyStr ? ApiKeyService.validate(apiKeyStr) : null

    let response: ApiResponse = { status: 200 }
    let parsedBody = body

    // Parsing
    try {
      if (isXmlRequest && typeof body === 'string') {
        parsedBody = XmlHelper.xmlToJson(body)
      }
    } catch (e) {
      response = { status: 400, error: 'Invalid XML Payload' }
    }

    // Processing
    if (response.status === 200) {
      if (!apiKey) {
        response = {
          status: 401,
          error: 'Unauthorized: Invalid, inactive or missing API Key',
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600)) // Sim delay

        try {
          // --- Products ---
          if (endpoint === '/api/products') {
            if (method === 'POST') {
              const validation = productSchema.safeParse(parsedBody)
              if (!validation.success) {
                response = { status: 400, error: validation.error.message }
              } else {
                const product = ProductService.add({
                  ...validation.data,
                  stock:
                    validation.data.stockQuantity > 0
                      ? 'In Stock'
                      : 'Out of Stock',
                  specs: validation.data.specs || {},
                })
                response = { status: 201, data: product }
              }
            }
          } else if (endpoint.match(/^\/api\/products\/[^/]+$/)) {
            const id = endpoint.split('/').pop()!
            if (method === 'PUT') {
              const validation = productUpdateSchema.safeParse(parsedBody)
              if (!validation.success) {
                response = { status: 400, error: validation.error.message }
              } else {
                const product = ProductService.update(id, validation.data)
                response = { status: 200, data: product }
              }
            }
          }
          // --- Custom Fields ---
          else if (endpoint.match(/^\/api\/products\/[^/]+\/custom-fields$/)) {
            const id = endpoint.split('/')[3]
            if (method === 'PUT' || method === 'POST') {
              const validation = customFieldsSchema.safeParse(parsedBody)
              if (!validation.success) {
                response = { status: 400, error: validation.error.message }
              } else {
                const existing = ProductService.getById(id)
                if (!existing) {
                  response = { status: 404, error: 'Product not found' }
                } else {
                  const updated = ProductService.update(id, {
                    specs: { ...existing.specs, ...validation.data },
                  })
                  response = { status: 200, data: updated }
                }
              }
            }
          }
          // --- Categories ---
          else if (endpoint === '/api/categories') {
            if (method === 'POST') {
              const validation = categorySchema.safeParse(parsedBody)
              if (!validation.success) {
                response = { status: 400, error: validation.error.message }
              } else {
                try {
                  const category = CategoryService.add(validation.data)
                  response = { status: 201, data: category }
                } catch (e: any) {
                  response = { status: 400, error: e.message }
                }
              }
            }
          } else {
            response = {
              status: 404,
              error: 'Endpoint not found or Method not allowed',
            }
          }
        } catch (e: any) {
          response = {
            status: 500,
            error: e.message || 'Internal Server Error',
          }
        }
      }
    }

    // Response Formatting
    let formattedResponse = ''
    if (isXmlResponse) {
      if (response.error) {
        formattedResponse = XmlHelper.jsonToXml(
          { error: response.error },
          'response',
        )
      } else {
        formattedResponse = XmlHelper.jsonToXml(response.data || {}, 'response')
      }
    } else {
      formattedResponse = JSON.stringify(
        response.data || { error: response.error },
        null,
        2,
      )
    }

    // Logging
    const snippetLimit = 200
    const reqStr = typeof body === 'string' ? body : JSON.stringify(body)

    LogService.add({
      endpoint,
      method,
      status: response.status,
      apiKeyId: apiKey ? apiKey.id : undefined,
      format: isXmlRequest ? 'XML' : 'JSON',
      requestSnippet: reqStr.substring(0, snippetLimit),
      responseSnippet: formattedResponse.substring(0, snippetLimit),
      fullRequest: reqStr,
      fullResponse: formattedResponse,
    })

    return { ...response, rawResponse: formattedResponse }
  },
}
