"use client"

import { defineRouteConfig } from "@medusajs/admin-sdk"
import { SquaresPlus } from "@medusajs/icons"
import { Badge, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

export const config = defineRouteConfig({
  label: "Dashboard",
  icon: SquaresPlus,
})

// ─── Types ───────────────────────────────────────────────────────────────────

type LineItem = {
  id: string
  title: string
  quantity: number
  thumbnail?: string
  variant?: { title?: string }
}

type ShippingMethod = {
  name?: string
  data?: Record<string, unknown>
}

type Order = {
  id: string
  display_id: number
  status: string
  fulfillment_status: string
  payment_status: string
  created_at: string
  customer?: { first_name?: string; last_name?: string; email?: string }
  items?: LineItem[]
  shipping_methods?: ShippingMethod[]
  total: number
  currency_code: string
  shipping_address?: { first_name?: string; last_name?: string; city?: string }
  metadata?: Record<string, unknown>
}

type StockLocation = {
  id: string
  name: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getToken(): string | null {
  // El admin de Medusa guarda el token en medusa_auth_token
  return (
    localStorage.getItem("medusa_auth_token") ||
    sessionStorage.getItem("medusa_auth_token") ||
    null
  )
}

function authHeaders(): HeadersInit {
  const token = getToken()
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(amount / 100)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getOrderLocation(order: Order): string | null {
  // El shipping method name contiene el nombre de la sucursal
  const method = order.shipping_methods?.[0]
  if (method?.name) return method.name
  return null
}

const FULFILLMENT_COLORS: Record<string, "green" | "orange" | "red" | "blue" | "grey"> = {
  fulfilled: "orange",
  partially_fulfilled: "orange",
  not_fulfilled: "blue",
  returned: "red",
  cancelled: "red",
  requires_action: "orange",
  awaiting: "blue",
  shipped: "green",
  delivered: "green",
}

const FULFILLMENT_LABELS: Record<string, string> = {
  fulfilled: "Listo para retirar",
  partially_fulfilled: "Parcialmente listo",
  not_fulfilled: "Pendiente",
  returned: "Devuelto",
  cancelled: "Cancelado",
  requires_action: "Requiere acción",
  awaiting: "En espera",
  shipped: "En camino",
  delivered: "Entregado",
}

const PAYMENT_COLORS: Record<string, "green" | "orange" | "red" | "grey"> = {
  captured: "green",
  authorized: "orange",
  not_paid: "orange",
  refunded: "red",
  cancelled: "red",
  partially_refunded: "orange",
  requires_action: "orange",
  awaiting: "grey",
  pending: "grey",
}

const PAYMENT_LABELS: Record<string, string> = {
  captured: "Pagado",
  authorized: "Reservado",
  not_paid: "Sin pagar",
  refunded: "Reembolsado",
  cancelled: "Cancelado",
  partially_refunded: "Reembolso parcial",
  requires_action: "Requiere acción",
  awaiting: "En espera",
  pending: "Pendiente",
}

// ─── Order Card ───────────────────────────────────────────────────────────────

function OrderCard({ order }: { order: Order }) {
  const customerName = order.customer
    ? `${order.customer.first_name ?? ""} ${order.customer.last_name ?? ""}`.trim()
    : order.shipping_address
    ? `${order.shipping_address.first_name ?? ""} ${order.shipping_address.last_name ?? ""}`.trim()
    : "—"

  const fulfillColor = FULFILLMENT_COLORS[order.fulfillment_status] ?? "grey"
  const fulfillLabel = FULFILLMENT_LABELS[order.fulfillment_status] ?? order.fulfillment_status?.replace(/_/g, " ")
  const paymentColor = PAYMENT_COLORS[order.payment_status] ?? "grey"
  const paymentLabel = PAYMENT_LABELS[order.payment_status] ?? order.payment_status?.replace(/_/g, " ")

  return (
    <a
      href={`/app/orders/${order.id}`}
      className="block rounded-lg border border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle transition-colors p-3 no-underline"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-sm text-ui-fg-base">
          #{order.display_id}
        </span>
        <span className="text-xs text-ui-fg-muted">{formatDate(order.created_at)}</span>
      </div>

      <div className="text-sm text-ui-fg-base mb-2 truncate">{customerName}</div>

      <div className="flex flex-wrap gap-1 mb-2">
        <Badge color={fulfillColor} size="xsmall">{fulfillLabel}</Badge>
        <Badge color={paymentColor} size="xsmall">{paymentLabel}</Badge>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-ui-fg-muted">
          {order.items?.length ?? 0} {order.items?.length === 1 ? "producto" : "productos"}
        </span>
        <span className="text-sm font-semibold text-ui-fg-base">
          {formatCurrency(order.total, order.currency_code)}
        </span>
      </div>
    </a>
  )
}

// ─── Sucursal Column ──────────────────────────────────────────────────────────

function SucursalColumn({
  name,
  orders,
  loading,
}: {
  name: string
  orders: Order[]
  loading: boolean
}) {
  const totalRevenue = orders
    .filter((o) => o.payment_status === "captured" || o.payment_status === "authorized")
    .reduce((sum, o) => sum + o.total, 0)

  const currency = orders[0]?.currency_code ?? "ars"

  return (
    <div className="flex flex-col min-w-[280px] max-w-[320px] flex-1">
      {/* Header columna */}
      <div className="bg-ui-bg-subtle border border-ui-border-base rounded-t-lg px-4 py-3 flex items-center justify-between">
        <div>
          <Heading level="h3" className="text-sm font-semibold">{name}</Heading>
          <Text className="text-xs text-ui-fg-muted mt-0.5">
            {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
          </Text>
        </div>
        {orders.length > 0 && (
          <div className="text-right">
            <div className="text-xs text-ui-fg-muted">Acumulado</div>
            <div className="text-sm font-semibold text-ui-fg-base">
              {formatCurrency(totalRevenue, currency)}
            </div>
          </div>
        )}
      </div>

      {/* Tarjetas */}
      <div className="border-l border-r border-b border-ui-border-base rounded-b-lg bg-ui-bg-field flex flex-col gap-2 p-2 min-h-[200px]">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg bg-ui-bg-subtle animate-pulse" />
          ))
        ) : orders.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-ui-fg-muted text-sm">
            Sin pedidos
          </div>
        ) : (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        )}
      </div>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const DashboardPage = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [locations, setLocations] = useState<StockLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchData = async () => {
    try {
      const [ordersRes, locationsRes] = await Promise.all([
        fetch(
          "http://localhost:9001/admin/orders?limit=200&order=-created_at&fields=id,display_id,status,fulfillment_status,payment_status,created_at,total,currency_code,customer,items,shipping_methods,shipping_address,metadata",
          { headers: authHeaders() }
        ),
        fetch("http://localhost:9001/admin/stock-locations?limit=100", {
          headers: authHeaders(),
        }),
      ])

      const ordersData = await ordersRes.json()
      const locationsData = await locationsRes.json()

      setOrders(ordersData.orders ?? [])
      setLocations(locationsData.stock_locations ?? [])
      setLastUpdate(new Date())
    } catch (err) {
      console.error("Dashboard fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 60_000) // refresh cada 60s
    return () => clearInterval(interval)
  }, [])

  // Agrupar pedidos por sucursal
  const ordersByLocation: Record<string, Order[]> = {}
  const unassigned: Order[] = []

  for (const location of locations) {
    ordersByLocation[location.id] = []
  }

  for (const order of orders) {
    const locationName = getOrderLocation(order)
    const matchedLocation = locations.find(
      (l) => locationName && locationName.toLowerCase().includes(l.name.toLowerCase())
    )
    if (matchedLocation) {
      ordersByLocation[matchedLocation.id].push(order)
    } else {
      unassigned.push(order)
    }
  }

  const totalOrders = orders.length
  const pendingOrders = orders.filter((o) => o.fulfillment_status === "not_fulfilled" || o.fulfillment_status === "fulfilled").length
  const totalRevenue = orders
    .filter((o) => o.payment_status === "captured" || o.payment_status === "authorized")
    .reduce((sum, o) => sum + o.total, 0)
  const currency = orders[0]?.currency_code ?? "ars"

  return (
    <div className="flex flex-col gap-6 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Heading level="h1">Dashboard</Heading>
          <Text className="text-ui-fg-muted text-sm mt-1">
            Actualizado: {lastUpdate.toLocaleTimeString("es-AR")} · se refresca cada minuto
          </Text>
        </div>
        <button
          onClick={() => { setLoading(true); fetchData() }}
          className="text-sm text-ui-fg-interactive hover:text-ui-fg-interactive-hover border border-ui-border-base rounded px-3 py-1.5"
        >
          Actualizar
        </button>
      </div>

      {/* Métricas resumen */}
      <div className="grid grid-cols-3 gap-4">
        <Container className="p-4">
          <Text className="text-xs text-ui-fg-muted uppercase tracking-wider mb-1">Total pedidos</Text>
          <div className="text-2xl font-bold text-ui-fg-base">{totalOrders}</div>
        </Container>
        <Container className="p-4">
          <Text className="text-xs text-ui-fg-muted uppercase tracking-wider mb-1">Pendientes de retiro</Text>
          <div className="text-2xl font-bold text-ui-fg-base">{pendingOrders}</div>
        </Container>
        <Container className="p-4">
          <Text className="text-xs text-ui-fg-muted uppercase tracking-wider mb-1">Facturación total</Text>
          <div className="text-2xl font-bold text-ui-fg-base">
            {loading ? "—" : formatCurrency(totalRevenue, currency)}
          </div>
        </Container>
      </div>

      {/* Kanban por sucursal */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {locations.map((location) => (
          <SucursalColumn
            key={location.id}
            name={location.name}
            orders={ordersByLocation[location.id] ?? []}
            loading={loading}
          />
        ))}
        {unassigned.length > 0 && (
          <SucursalColumn
            name="Sin sucursal"
            orders={unassigned}
            loading={loading}
          />
        )}
        {!loading && locations.length === 0 && (
          <Text className="text-ui-fg-muted">No se encontraron sucursales.</Text>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
