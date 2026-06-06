import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { isManual } from "@lib/constants"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const statusLabel: Record<string, string> = {
  pending:    "Pendiente",
  completed:  "Completado",
  cancelled:  "Cancelado",
  requires_action: "Acción requerida",
  not_fulfilled: "Sin procesar",
  partially_fulfilled: "Parcialmente enviado",
  fulfilled:  "Enviado",
  returned:   "Devuelto",
  shipped:    "Enviado",
  delivered:  "Entregado",
}

const statusColor: Record<string, string> = {
  completed:  "bg-green-100 text-green-700",
  fulfilled:  "bg-blue-100 text-blue-700",
  shipped:    "bg-blue-100 text-blue-700",
  delivered:  "bg-green-100 text-green-700",
  cancelled:  "bg-red-100 text-red-700",
  pending:    "bg-yellow-100 text-yellow-700",
  not_fulfilled: "bg-gray-100 text-gray-600",
}

const Overview = ({ customer, orders }: OverviewProps) => {
  const firstName = customer?.first_name ?? ""
  const lastName = customer?.last_name ?? ""
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "?"

  return (
    <div data-testid="overview-page-wrapper" className="w-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-200">
        <div
          className="w-14 h-14 rounded-full bg-gray-900 text-white flex items-center justify-center text-lg font-semibold shrink-0"
          aria-hidden
        >
          {initials}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {firstName} {lastName}
          </h1>
          <p className="text-sm text-gray-500">{customer?.email}</p>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <LocalizedClientLink href="/account/profile">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 transition-colors cursor-pointer">
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Perfil</div>
            <div className="text-sm font-medium text-gray-700">
              {firstName ? `${firstName} ${lastName}` : "Sin completar"}
            </div>
            {customer?.phone && (
              <div className="text-xs text-gray-400 mt-0.5">{customer.phone}</div>
            )}
          </div>
        </LocalizedClientLink>

        <LocalizedClientLink href="/account/addresses">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 transition-colors cursor-pointer">
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Direcciones</div>
            <div className="text-sm font-medium text-gray-700">
              {customer?.addresses?.length
                ? `${customer.addresses.length} guardada${customer.addresses.length > 1 ? "s" : ""}`
                : "Sin direcciones"}
            </div>
          </div>
        </LocalizedClientLink>

        <LocalizedClientLink href="/account/orders">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 transition-colors cursor-pointer">
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Pedidos</div>
            <div className="text-sm font-medium text-gray-700">
              {orders?.length
                ? `${orders.length} pedido${orders.length > 1 ? "s" : ""}`
                : "Sin pedidos"}
            </div>
          </div>
        </LocalizedClientLink>
      </div>

      {/* Recent orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Pedidos recientes</h2>
          {orders && orders.length > 3 && (
            <LocalizedClientLink
              href="/account/orders"
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Ver todos →
            </LocalizedClientLink>
          )}
        </div>

        {orders && orders.length > 0 ? (
          <div className="flex flex-col gap-3" data-testid="orders-wrapper">
            {orders.slice(0, 5).map((order) => {
              const statusKey = order.fulfillment_status ?? "pending"
              const colorClass = statusColor[statusKey] ?? "bg-gray-100 text-gray-600"
              const label = statusLabel[statusKey] ?? statusKey
              const isReservation = order.payment_collections?.[0]?.payment_sessions?.some(
                (s: { provider_id?: string }) => isManual(s.provider_id)
              ) ?? false

              return (
                <LocalizedClientLink
                  key={order.id}
                  href={`/account/orders/details/${order.id}`}
                  data-testid="order-wrapper"
                >
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 hover:bg-gray-50 transition-all flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-gray-900">
                          Pedido #{order.display_id}
                        </span>
                        {isReservation && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                            Reserva
                          </span>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorClass}`}>
                          {label}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(order.created_at).toLocaleDateString("es-AR", {
                          year: "numeric", month: "long", day: "numeric",
                        })}
                      </div>
                      {order.items && order.items.length > 0 && (
                        <div className="text-xs text-gray-500 truncate">
                          {order.items.slice(0, 2).map(i => i.title).join(", ")}
                          {order.items.length > 2 && ` y ${order.items.length - 2} más`}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-gray-900">
                        {convertToLocale({
                          amount: order.total,
                          currency_code: order.currency_code,
                        })}
                      </span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                        <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                </LocalizedClientLink>
              )
            })}
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
            <p className="text-sm text-gray-400 mb-3">Todavía no tenés pedidos</p>
            <LocalizedClientLink
              href="/store"
              className="text-sm font-medium text-gray-900 underline underline-offset-2"
            >
              Ir a la tienda
            </LocalizedClientLink>
          </div>
        )}
      </div>
    </div>
  )
}

export default Overview
