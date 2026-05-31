import axios, { AxiosInstance } from "axios"

// ── Tipos de la API de facturación ───────────────────────────────────────────

export type BillingProduct = {
  externalId: string
  name: string
  sku: string
  stock: number
  price: number
  active: boolean
}

export type StockUpdatePayload = {
  externalId: string
  quantity: number
  operation: "subtract" | "add" | "set"
}

export type BillingInvoicePayload = {
  orderId: string
  customerId: string
  customerEmail: string
  customerName: string
  items: Array<{
    externalId: string
    name: string
    quantity: number
    unitPrice: number
  }>
  total: number
  currency: string
}

export type BillingInvoiceResponse = {
  invoiceId: string
  invoiceNumber: string
  status: "created" | "error"
  pdfUrl?: string
}

// ── Opciones del módulo ───────────────────────────────────────────────────────

export type BillingIntegrationOptions = {
  apiUrl: string
  apiKey: string
  timeoutMs?: number
}

// ── Servicio principal ────────────────────────────────────────────────────────

class BillingIntegrationService {
  static identifier = "billing-integration"

  protected http_: AxiosInstance
  protected options_: BillingIntegrationOptions

  constructor(options: BillingIntegrationOptions) {
    this.options_ = options
    this.http_ = axios.create({
      baseURL: options.apiUrl,
      timeout: options.timeoutMs ?? 10000,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${options.apiKey}`,
      },
    })
  }

  /**
   * Trae todos los productos activos desde el sistema de facturación.
   * Útil para sincronización inicial del catálogo.
   */
  async getProducts(): Promise<BillingProduct[]> {
    const response = await this.http_.get<BillingProduct[]>("/products")
    return response.data
  }

  /**
   * Obtiene el stock actual de un producto por su ID externo.
   */
  async getStock(externalId: string): Promise<number> {
    const response = await this.http_.get<{ stock: number }>(
      `/products/${externalId}/stock`
    )
    return response.data.stock
  }

  /**
   * Actualiza el stock de un producto en el sistema de facturación.
   * Se llama cuando se confirma una orden en Medusa.
   */
  async updateStock(payload: StockUpdatePayload): Promise<void> {
    await this.http_.patch(`/products/${payload.externalId}/stock`, {
      quantity: payload.quantity,
      operation: payload.operation,
    })
  }

  /**
   * Crea una factura/comprobante en el sistema externo a partir de una orden.
   * Se llama cuando el pago es confirmado.
   */
  async createInvoice(
    payload: BillingInvoicePayload
  ): Promise<BillingInvoiceResponse> {
    const response = await this.http_.post<BillingInvoiceResponse>(
      "/invoices",
      payload
    )
    return response.data
  }

  /**
   * Sincroniza el catálogo completo de productos desde el sistema de
   * facturación. Devuelve la lista para procesarla en el subscriber.
   */
  async syncCatalog(): Promise<BillingProduct[]> {
    return this.getProducts()
  }
}

export default BillingIntegrationService
