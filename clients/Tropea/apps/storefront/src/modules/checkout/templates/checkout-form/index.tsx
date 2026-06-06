import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { getReservationOnly } from "@lib/data/page-config"
import { HttpTypes } from "@medusajs/types"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import Shipping from "@modules/checkout/components/shipping"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) {
    return null
  }

  const shippingMethods = await listCartShippingMethods(cart.id)
  const paymentMethods = await listCartPaymentMethods(cart.region?.id ?? "")
  const reservationOnly = await getReservationOnly()

  if (!shippingMethods || !paymentMethods) {
    return null
  }

  // En modo reserva, solo exponemos el método manual
  const effectivePaymentMethods = reservationOnly
    ? paymentMethods.filter((m) => m.id.startsWith("pp_system_default"))
    : paymentMethods

  return (
    <div className="w-full grid grid-cols-1 gap-y-8">
      <Addresses cart={cart} customer={customer} />

      <Shipping cart={cart} availableShippingMethods={shippingMethods} />

      <Payment cart={cart} availablePaymentMethods={effectivePaymentMethods} reservationOnly={reservationOnly} />

      <Review cart={cart} reservationOnly={reservationOnly} />
    </div>
  )
}
