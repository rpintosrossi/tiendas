import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const fulfillmentStatusMap: Record<string, string> = {
  not_fulfilled: "Sin procesar",
  partially_fulfilled: "Parcialmente listo",
  fulfilled: "Listo para retirar",
  partially_shipped: "Parcialmente enviado",
  shipped: "Enviado",
  delivered: "Entregado",
  partially_returned: "Devuelto parcialmente",
  returned: "Devuelto",
  cancelled: "Cancelado",
  requires_action: "Requiere atención",
}

const paymentStatusMap: Record<string, string> = {
  not_paid: "Pendiente de pago",
  awaiting: "En espera",
  captured: "Pagado",
  authorized: "Reservado — Pago al retirar",
  partially_captured: "Pago parcial",
  partially_refunded: "Reembolso parcial",
  refunded: "Reembolsado",
  cancelled: "Cancelado",
  requires_action: "Requiere atención",
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {

  return (
    <div>
      <Text>
        Enviamos la confirmación del pedido a{" "}
        <span
          className="text-ui-fg-medium-plus font-semibold"
          data-testid="order-email"
        >
          {order.email}
        </span>
        .
      </Text>
      <Text className="mt-2">
        Fecha del pedido:{" "}
        <span data-testid="order-date">
          {new Date(order.created_at).toLocaleDateString("es-AR", { year: "numeric", month: "long", day: "numeric" })}
        </span>
      </Text>
      <Text className="mt-2 text-ui-fg-interactive">
        Número de pedido: <span data-testid="order-id">{order.display_id}</span>
      </Text>

      <div className="flex items-center text-compact-small gap-x-4 mt-4">
        {showStatus && (
          <>
            <Text>
              Estado del pedido:{" "}
              <span className="text-ui-fg-subtle " data-testid="order-status">
                {fulfillmentStatusMap[order.fulfillment_status] ?? order.fulfillment_status}
              </span>
            </Text>
            <Text>
              Estado del pago:{" "}
              <span
                className="text-ui-fg-subtle "
                sata-testid="order-payment-status"
              >
                {paymentStatusMap[order.payment_status] ?? order.payment_status}
              </span>
            </Text>
          </>
        )}
      </div>
    </div>
  )
}

export default OrderDetails
