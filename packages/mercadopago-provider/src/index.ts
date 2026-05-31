import {
  AbstractPaymentProvider,
  PaymentProviderError,
  PaymentProviderSessionResponse,
  MedusaContainer,
} from "@medusajs/framework/utils"
import { MercadoPagoConfig, Preference, Payment } from "mercadopago"
import {
  CreatePaymentProviderSession,
  UpdatePaymentProviderSession,
  ProviderWebhookPayload,
  WebhookActionResult,
  PaymentSessionStatus,
  Logger,
} from "@medusajs/types"

export type MercadoPagoOptions = {
  accessToken: string
  webhookSecret?: string
  sandbox?: boolean
}

export type MercadoPagoSessionData = {
  preferenceId: string
  externalReference: string
  initPoint: string   // URL correcta según modo (sandbox o producción)
  isSandbox: boolean
}

class MercadoPagoProviderService extends AbstractPaymentProvider<MercadoPagoOptions> {
  static identifier = "mercadopago"

  protected client: MercadoPagoConfig
  protected options_: MercadoPagoOptions
  protected logger_: Logger

  constructor(
    container: MedusaContainer,
    options: MercadoPagoOptions
  ) {
    super(container, options)
    this.options_ = options
    this.logger_ = (container as unknown as Record<string, unknown>).logger as Logger

    this.client = new MercadoPagoConfig({
      accessToken: options.accessToken,
      options: { timeout: 5000 },
    })
  }

  async initiatePayment(
    data: CreatePaymentProviderSession
  ): Promise<PaymentProviderError | PaymentProviderSessionResponse> {
    const { currency_code, amount, context } = data

    try {
      const preferenceClient = new Preference(this.client)

      const cart = context.cart as Record<string, unknown> | undefined

      const preference = await preferenceClient.create({
        body: {
          items: [
            {
              id: String(context.resource_id ?? "order"),
              title: "Tiendasphy - Compra",
              quantity: 1,
              unit_price: Number(amount) / 100, // Medusa almacena centavos
              currency_id: currency_code.toUpperCase(),
            },
          ],
          back_urls: {
            success: `${process.env.STORE_URL}/ar/checkout/success`,
            failure: `${process.env.STORE_URL}/ar/checkout`,
            pending: `${process.env.STORE_URL}/ar/checkout`,
          },
          // auto_return solo funciona con URLs públicas (no localhost)
          ...(this.options_.sandbox ? {} : { auto_return: "approved" }),
          notification_url: `${process.env.BACKEND_URL}/hooks/payment/mercadopago`,
          external_reference: String(context.resource_id ?? ""),
          payer: cart
            ? {
                email: String((cart as Record<string, unknown>).email ?? ""),
              }
            : undefined,
        },
      })

      this.logger_?.info?.(
        `[MercadoPago] preference.id=${preference.id} init_point=${preference.init_point} sandbox_init_point=${preference.sandbox_init_point}`
      )
      console.log(`[MercadoPago] preference completa:`, JSON.stringify({
        id: preference.id,
        init_point: preference.init_point,
        sandbox_init_point: preference.sandbox_init_point,
      }))

      // Con credenciales de prueba modernas (APP_USR- test), init_point ya
      // apunta al sandbox de MP. sandbox_init_point puede estar ausente.
      const initPoint =
        preference.sandbox_init_point ||
        preference.init_point ||
        ""

      if (!initPoint) {
        return this.buildError(
          "MercadoPago no retornó URL de checkout (init_point vacío)",
          new Error(`preference.id=${preference.id}`)
        )
      }

      return {
        id: preference.id!,
        data: {
          preferenceId: preference.id,
          externalReference: String(context.resource_id ?? ""),
          initPoint,
          isSandbox: this.options_.sandbox ?? false,
        } as MercadoPagoSessionData,
      }
    } catch (error) {
      console.error("[MercadoPago] Error en initiatePayment:", error)
      return this.buildError("Error al crear preferencia en MercadoPago", error)
    }
  }

  async authorizePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentProviderError | { status: PaymentSessionStatus; data: Record<string, unknown> }> {
    try {
      const externalReference = paymentSessionData.externalReference as string

      if (!externalReference) {
        // Sin externalReference no podemos verificar — autorizamos optimistamente
        return { status: "authorized", data: paymentSessionData }
      }

      const paymentClient = new Payment(this.client)
      const searchResult = await paymentClient.search({
        options: { external_reference: externalReference },
      })

      const payment = searchResult?.results?.[0]
      if (!payment) {
        // El pago aún no aparece en la API (puede tardar unos segundos)
        return { status: "authorized", data: paymentSessionData }
      }

      const status = this.mapStatus(payment.status ?? "")
      return { status, data: { ...paymentSessionData, mpPaymentId: payment.id } }
    } catch (error) {
      return this.buildError("Error al autorizar pago en MercadoPago", error)
    }
  }

  async capturePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentProviderError | Record<string, unknown>> {
    // MercadoPago Checkout Pro captura automáticamente al aprobar
    return paymentSessionData
  }

  async cancelPayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentProviderError | Record<string, unknown>> {
    try {
      const mpPaymentId = paymentSessionData.mpPaymentId as number | undefined
      if (!mpPaymentId) return paymentSessionData

      const paymentClient = new Payment(this.client)
      await paymentClient.cancel({ id: mpPaymentId })
      return { ...paymentSessionData, status: "cancelled" }
    } catch (error) {
      return this.buildError("Error al cancelar pago en MercadoPago", error)
    }
  }

  async refundPayment(
    paymentSessionData: Record<string, unknown>,
    refundAmount: number
  ): Promise<PaymentProviderError | Record<string, unknown>> {
    try {
      const mpPaymentId = paymentSessionData.mpPaymentId as number | undefined
      if (!mpPaymentId) {
        return this.buildError("No se encontró el ID de pago de MercadoPago", {})
      }

      const paymentClient = new Payment(this.client)
      await paymentClient.refund({
        payment_id: mpPaymentId,
        body: { amount: refundAmount / 100 },
      })
      return { ...paymentSessionData, refunded: true }
    } catch (error) {
      return this.buildError("Error al reembolsar pago en MercadoPago", error)
    }
  }

  async retrievePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentProviderError | Record<string, unknown>> {
    return paymentSessionData
  }

  async deletePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentProviderError | Record<string, unknown>> {
    return paymentSessionData
  }

  async updatePayment(
    context: UpdatePaymentProviderSession
  ): Promise<PaymentProviderError | PaymentProviderSessionResponse> {
    // Re-crear la preferencia con datos actualizados
    return this.initiatePayment(context)
  }

  async getPaymentStatus(
    paymentSessionData: Record<string, unknown>
  ): Promise<PaymentSessionStatus> {
    const mpStatus = paymentSessionData.mpStatus as string | undefined
    return this.mapStatus(mpStatus ?? "pending")
  }

  async getWebhookActionAndData(
    data: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const body = data.data as Record<string, unknown>
    const type = body?.type as string

    if (type !== "payment") {
      return { action: "not_supported" }
    }

    const paymentId = (body?.data as Record<string, unknown>)?.id as string
    if (!paymentId) {
      return { action: "not_supported" }
    }

    try {
      const paymentClient = new Payment(this.client)
      const payment = await paymentClient.get({ id: Number(paymentId) })
      const externalReference = payment.external_reference ?? ""

      switch (payment.status) {
        case "approved":
          return {
            action: "authorized",
            data: {
              resource_id: externalReference,
              amount: Math.round((payment.transaction_amount ?? 0) * 100),
            },
          }
        case "rejected":
        case "cancelled":
          return {
            action: "fail",
            data: { resource_id: externalReference, amount: 0 },
          }
        default:
          return { action: "not_supported" }
      }
    } catch (error) {
      this.logger_.error("Error procesando webhook de MercadoPago", error as object)
      return { action: "not_supported" }
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  private mapStatus(mpStatus: string): PaymentSessionStatus {
    switch (mpStatus) {
      case "approved":
        return "authorized"
      case "pending":
      case "in_process":
      case "in_mediation":
        return "pending"
      case "rejected":
      case "cancelled":
      case "refunded":
      case "charged_back":
        return "error"
      default:
        return "pending"
    }
  }

  private buildError(
    message: string,
    error: unknown
  ): PaymentProviderError {
    return {
      error: message,
      code: "MERCADOPAGO_ERROR",
      detail: error instanceof Error ? error.message : String(error),
    }
  }
}

export const services = [MercadoPagoProviderService]
