import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contacto — Tropea",
  description: "Contactá a Tropea por WhatsApp, teléfono o visitá una de nuestras sucursales.",
}

const SUCURSALES = [
  {
    nombre: "Padua",
    direccion: "Noguera 11, San Antonio de Padua",
    tel: "0220-486-6630",
    wp: "5491160055062",
    wpLabel: "+54 9 11 6005-5062",
  },
  {
    nombre: "Ituzaingó",
    direccion: "Las Heras 189, Ituzaingó",
    tel: "4624-0396",
    wp: "5491165189304",
    wpLabel: "+54 9 11 6518-9304",
  },
  {
    nombre: "Luján",
    direccion: "San Martín 460, Luján",
    tel: "0232-342-1306",
    wp: "5491161393584",
    wpLabel: "+54 9 11 6139-3584",
  },
  {
    nombre: "Ciudad Jardín",
    direccion: "Blvd. San Martín 2943, Ciudad Jardín",
    tel: "4758-6041",
    wp: "5491140698540",
    wpLabel: "+54 9 11 4069-8540",
  },
  {
    nombre: "Hurlingham",
    direccion: "Arturo Jauretche 1049, Hurlingham",
    tel: null,
    wp: "5491134412078",
    wpLabel: "+54 9 11 3441-2078",
  },
  {
    nombre: "Lanús",
    direccion: "Av. Hipólito Yrigoyen 3668, Lanús",
    tel: null,
    wp: "5491140698540",
    wpLabel: "+54 9 11 4069-8540",
  },
]

export default function ContactoPage() {
  return (
    <div className="content-container py-16 max-w-4xl mx-auto">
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
        Contacto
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
        Estamos para ayudarte. Contactanos por WhatsApp o visitá la sucursal más cercana.
      </p>

      {/* WhatsApp general */}
      <div
        className="flex flex-col small:flex-row items-start small:items-center justify-between gap-4 p-6 mb-12"
        style={{ backgroundColor: "#f9f6f2", border: "1px solid #eee" }}
      >
        <div>
          <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "13px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px" }}>
            Atención al cliente
          </p>
          <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", color: "#666" }}>
            Lunes a viernes de 9 a 18 hs · Sábados de 9 a 13 hs
          </p>
        </div>
        <a
          href="https://wa.me/5491160055062?text=Hola%20Tropea%2C%20necesito%20ayuda"
          target="_blank"
          rel="noreferrer"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#fff",
            backgroundColor: "#1a1a1a",
            textDecoration: "none",
            padding: "12px 24px",
            display: "inline-block",
            flexShrink: 0,
          }}
        >
          Escribinos por WhatsApp
        </a>
      </div>

      {/* Redes */}
      <div className="mb-12">
        <h2
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "10px",
            fontWeight: 700,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#999",
            marginBottom: "16px",
            paddingBottom: "10px",
            borderBottom: "1px solid #eee",
          }}
        >
          Redes Sociales
        </h2>
        <div className="flex gap-6">
          <a
            href="https://www.instagram.com/tropeaoficial/"
            target="_blank"
            rel="noreferrer"
            style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", color: "#1a1a1a", textDecoration: "none", fontWeight: 600 }}
            className="hover:opacity-60 transition-opacity"
          >
            @tropeaoficial
          </a>
          <a
            href="https://www.facebook.com/TropeaSitioOficial"
            target="_blank"
            rel="noreferrer"
            style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", color: "#1a1a1a", textDecoration: "none", fontWeight: 600 }}
            className="hover:opacity-60 transition-opacity"
          >
            Facebook
          </a>
        </div>
      </div>

      {/* Sucursales */}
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
        Nuestras Sucursales
      </h2>
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
        {SUCURSALES.map((s) => (
          <div
            key={s.nombre}
            className="p-5"
            style={{ border: "1px solid #eee" }}
          >
            <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", fontWeight: 700, color: "#1a1a1a", marginBottom: "4px", letterSpacing: "0.05em" }}>
              {s.nombre}
            </p>
            <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", color: "#666", marginBottom: "10px" }}>
              {s.direccion}
            </p>
            <div className="flex flex-col gap-1">
              {s.tel && (
                <a
                  href={`tel:${s.tel}`}
                  style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", color: "#888", textDecoration: "none" }}
                >
                  📞 {s.tel}
                </a>
              )}
              <a
                href={`https://wa.me/${s.wp}`}
                target="_blank"
                rel="noreferrer"
                style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", color: "#1a7a1a", textDecoration: "none", fontWeight: 600 }}
              >
                💬 {s.wpLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
