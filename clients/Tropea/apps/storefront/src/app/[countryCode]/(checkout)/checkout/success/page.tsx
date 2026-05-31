import { placeOrder } from "@lib/data/cart"
import { redirect } from "next/navigation"

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{
    collection_status?: string
    payment_id?: string
    external_reference?: string
    preference_id?: string
    status?: string
  }>
}

export default async function MercadoPagoSuccessPage(props: Props) {
  const { countryCode } = await props.params
  const { collection_status, status } = await props.searchParams

  const mpStatus = collection_status ?? status

  if (mpStatus === "rejected" || mpStatus === "failure") {
    redirect(`/${countryCode}/checkout?step=payment&mp_status=rejected`)
  }

  if (mpStatus === "pending" || mpStatus === "in_process") {
    redirect(`/${countryCode}/checkout?step=review&mp_status=pending`)
  }

  // approved o sin status (usuario volvió manualmente): completar el pedido
  try {
    await placeOrder()
  } catch {
    // placeOrder hace redirect() internamente cuando el pedido se crea correctamente.
    // Si llega aquí es un error real.
    redirect(`/${countryCode}/checkout?step=review&mp_status=error`)
  }

  redirect(`/${countryCode}/checkout?step=review&mp_status=pending`)
}
