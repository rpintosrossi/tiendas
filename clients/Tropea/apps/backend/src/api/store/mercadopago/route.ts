import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

/**
 * GET /store/mercadopago?payment_session_id=payses_...
 * Returns the initPoint for a MercadoPago payment session.
 * The data field of payment sessions is not exposed by the default store API,
 * so this custom endpoint reads it server-side and returns only the URL.
 */
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const paymentSessionId = req.query.payment_session_id as string

  if (!paymentSessionId) {
    return res.status(400).json({ error: "payment_session_id is required" })
  }

  const paymentModule = req.scope.resolve(Modules.PAYMENT)

  const sessions = await paymentModule.listPaymentSessions(
    { id: paymentSessionId },
    { select: ["id", "data", "provider_id", "status"] }
  )

  const session = sessions?.[0]

  if (!session) {
    // Debug: listar todas las sesiones para ver qué hay
    const allSessions = await paymentModule.listPaymentSessions({}, { select: ["id", "provider_id"] })
    return res.status(404).json({
      error: "Payment session not found",
      searched_id: paymentSessionId,
      total_sessions: allSessions?.length ?? 0,
      available_ids: allSessions?.map((s: { id: string }) => s.id),
    })
  }

  const initPoint = (session.data as Record<string, unknown>)?.initPoint as string | undefined

  console.log("[MP route] session.data:", JSON.stringify(session.data, null, 2))

  if (!initPoint) {
    return res.status(404).json({ error: "initPoint not available for this session" })
  }

  return res.json({ initPoint })
}
