import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Preguntas Frecuentes — Tropea",
  description: "Encontrá respuestas a las preguntas más comunes sobre compras, envíos y pagos en Tropea.",
}

const FAQS = [
  {
    category: "Compras y Reservas",
    items: [
      {
        q: "¿Cómo funciona el sistema de reservas?",
        a: "Nuestra tienda opera en modo reserva. Al completar tu compra online, reservás el producto en la sucursal que elijas. El pago se realiza al momento del retiro en la sucursal.",
      },
      {
        q: "¿Cuánto tiempo tengo para retirar mi reserva?",
        a: "Tenés 72 horas hábiles para retirar tu pedido desde el momento en que confirmás la reserva. Pasado ese tiempo, el producto puede volver a estar disponible.",
      },
      {
        q: "¿Puedo cancelar una reserva?",
        a: "Sí, podés cancelar tu reserva contactándonos por WhatsApp o por teléfono antes de venir a retirar. No se realizan cobros previos al retiro.",
      },
      {
        q: "¿Puedo reservar desde cualquier dispositivo?",
        a: "Sí, nuestra web está optimizada para celular, tablet y computadora.",
      },
    ],
  },
  {
    category: "Medios de Pago",
    items: [
      {
        q: "¿Cuándo pago?",
        a: "El pago se realiza al momento de retirar el producto en la sucursal. No se realiza ningún cobro online al reservar.",
      },
      {
        q: "¿Qué medios de pago aceptan en sucursal?",
        a: "Aceptamos efectivo, débito, crédito en cuotas y transferencia bancaria. Consultá con tu sucursal las promociones vigentes.",
      },
      {
        q: "¿Hacen descuentos por pago en efectivo?",
        a: "Sí, en muchos casos ofrecemos descuentos por pago en efectivo. Consultá al personal de la sucursal al momento del retiro.",
      },
    ],
  },
  {
    category: "Stock y Productos",
    items: [
      {
        q: "¿El stock en la web es en tiempo real?",
        a: "Sí, el stock que ves en la web refleja las unidades disponibles en cada sucursal. Al reservar, el stock se descuenta automáticamente.",
      },
      {
        q: "¿Qué pasa si el producto que quiero no tiene stock?",
        a: "Si el producto aparece sin stock, podés contactarnos por WhatsApp para consultar si hay reposición prevista o si está disponible en otra sucursal.",
      },
      {
        q: "¿Los productos son originales?",
        a: "Sí, todos nuestros productos son originales. Trabajamos directamente con marcas y fabricantes seleccionados.",
      },
    ],
  },
  {
    category: "Sucursales y Horarios",
    items: [
      {
        q: "¿Dónde están las sucursales?",
        a: "Contamos con sucursales en San Antonio de Padua, Ituzaingó, Luján, Ciudad Jardín, Hurlingham y Lanús. Podés ver las direcciones y horarios en la sección Sucursales.",
      },
      {
        q: "¿Realizan envíos a domicilio?",
        a: "Por el momento operamos solo con retiro en sucursal. Estamos trabajando para ofrecer envíos a domicilio en el futuro.",
      },
      {
        q: "¿Puedo retirar en una sucursal distinta a la que reservé?",
        a: "No, cada reserva queda vinculada a una sucursal específica. Si necesitás cambiar la sucursal de retiro, contactanos antes de venir.",
      },
    ],
  },
]

export default function FAQsPage() {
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
        Preguntas Frecuentes
      </h1>
      <p
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: "12px",
          color: "#888",
          letterSpacing: "0.05em",
          marginBottom: "48px",
        }}
      >
        Todo lo que necesitás saber sobre compras, reservas y sucursales.
      </p>

      <div className="flex flex-col gap-12">
        {FAQS.map((section) => (
          <div key={section.category}>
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
              {section.category}
            </h2>
            <div className="flex flex-col gap-6">
              {section.items.map((faq, i) => (
                <div key={i}>
                  <p
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#1a1a1a",
                      marginBottom: "6px",
                    }}
                  >
                    {faq.q}
                  </p>
                  <p
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: "12px",
                      color: "#666",
                      lineHeight: 1.8,
                    }}
                  >
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* CTA contacto */}
      <div
        className="mt-16 p-8 text-center"
        style={{ backgroundColor: "#f9f6f2", border: "1px solid #eee" }}
      >
        <p
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "12px",
            color: "#888",
            marginBottom: "16px",
          }}
        >
          ¿No encontraste lo que buscabas?
        </p>
        <a
          href="https://wa.me/5491160055062"
          target="_blank"
          rel="noreferrer"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#1a1a1a",
            textDecoration: "none",
            border: "1px solid #1a1a1a",
            padding: "12px 24px",
            display: "inline-block",
          }}
        >
          Contactanos por WhatsApp
        </a>
      </div>
    </div>
  )
}
