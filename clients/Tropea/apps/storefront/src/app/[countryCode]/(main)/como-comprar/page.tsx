import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Cómo Comprar — Tropea",
  description: "Aprendé cómo hacer una reserva en Tropea en simples pasos.",
}

const STEPS = [
  {
    number: "01",
    title: "Explorá el catálogo",
    description:
      "Navegá por nuestras categorías — Carteras, Billeteras, Accesorios, Calzados y más. Usá los filtros para encontrar exactamente lo que buscás.",
  },
  {
    number: "02",
    title: "Elegí el producto",
    description:
      "Seleccioná el color, modelo o variante que más te guste. Podés ver el stock disponible por sucursal directamente en la página del producto.",
  },
  {
    number: "03",
    title: "Elegí la sucursal",
    description:
      "Al llegar al checkout, seleccioná la sucursal más cercana para retirar tu pedido: Padua, Ituzaingó, Luján, Ciudad Jardín, Hurlingham o Lanús.",
  },
  {
    number: "04",
    title: "Confirmá la reserva",
    description:
      "Completá tus datos de contacto y confirmá la reserva. No se realiza ningún cobro online — el pago es siempre al retirar en sucursal.",
  },
  {
    number: "05",
    title: "Retirá tu pedido",
    description:
      "Vas a recibir la confirmación de tu reserva. Tenés 72 horas hábiles para retirar en la sucursal elegida. El personal te va a atender con el número de pedido.",
  },
]

const METHODS = [
  { icon: "💵", label: "Efectivo", detail: "Con descuento especial" },
  { icon: "💳", label: "Débito", detail: "Todas las tarjetas" },
  { icon: "💳", label: "Crédito", detail: "Hasta 12 cuotas" },
  { icon: "🏦", label: "Transferencia", detail: "CBU / Alias" },
]

export default function ComoComprarPage() {
  return (
    <div className="content-container py-16 max-w-3xl mx-auto">
      <h1
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(28px, 4vw, 42px)",
          fontWeight: 300,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: "#1a1a1a",
          marginBottom: "8px",
        }}
      >
        Cómo Comprar
      </h1>
      <p
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: "12px",
          color: "#888",
          letterSpacing: "0.05em",
          marginBottom: "56px",
        }}
      >
        Reservá online y retirá en la sucursal más cercana. Simple y sin cargos.
      </p>

      {/* Pasos */}
      <div className="flex flex-col gap-0">
        {STEPS.map((step, i) => (
          <div
            key={step.number}
            className="flex gap-6 pb-10"
            style={{ borderLeft: i < STEPS.length - 1 ? "1px solid #e5e5e5" : "1px solid transparent", marginLeft: "20px", paddingLeft: "32px", position: "relative" }}
          >
            {/* Número */}
            <div
              style={{
                position: "absolute",
                left: "-20px",
                top: "0",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                backgroundColor: "#1a1a1a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#fff",
                  letterSpacing: "0.05em",
                }}
              >
                {step.number}
              </span>
            </div>
            {/* Contenido */}
            <div className="pt-1">
              <p
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#1a1a1a",
                  marginBottom: "6px",
                  letterSpacing: "0.05em",
                }}
              >
                {step.title}
              </p>
              <p
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "12px",
                  color: "#666",
                  lineHeight: 1.8,
                }}
              >
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Medios de pago */}
      <div className="mt-12">
        <h2
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "10px",
            fontWeight: 700,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#999",
            marginBottom: "20px",
            paddingBottom: "10px",
            borderBottom: "1px solid #eee",
          }}
        >
          Medios de pago en sucursal
        </h2>
        <div className="grid grid-cols-2 small:grid-cols-4 gap-4">
          {METHODS.map((m) => (
            <div
              key={m.label}
              className="flex flex-col items-center text-center p-4"
              style={{ border: "1px solid #eee" }}
            >
              <span style={{ fontSize: "24px", marginBottom: "8px" }}>{m.icon}</span>
              <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", fontWeight: 600, color: "#1a1a1a" }}>
                {m.label}
              </p>
              <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", color: "#999", marginTop: "2px" }}>
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Info retiro */}
      <div
        className="mt-10 p-6"
        style={{ backgroundColor: "#f9f6f2", border: "1px solid #eee" }}
      >
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#1a1a1a", marginBottom: "8px" }}>
          Importante
        </p>
        <ul style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", color: "#666", lineHeight: 2 }}>
          <li>• Tenés <strong>72 horas hábiles</strong> para retirar desde que confirmás la reserva.</li>
          <li>• El pago es <strong>exclusivamente al retirar</strong> en sucursal. No cobramos online.</li>
          <li>• Presentá el <strong>número de pedido</strong> o el email de confirmación al retirar.</li>
          <li>• Podés cancelar tu reserva contactándonos antes de venir.</li>
        </ul>
      </div>
    </div>
  )
}
