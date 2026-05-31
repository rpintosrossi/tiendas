import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sucursales — Tropea",
  description: "Encontrá tu sucursal Tropea más cercana en Buenos Aires.",
}

const SUCURSALES = [
  {
    nombre: "Sucursal Padua",
    direccion: "Noguera 11, S.A de Padua, Buenos Aires",
    wp: "+54 9 11 6005-5062",
    wpNumber: "5491160055062",
    tel: "0220-486-6630",
    mapsQuery: "Noguera+11,+San+Antonio+de+Padua,+Buenos+Aires,+Argentina",
    mapsEmbed: "https://www.google.com/maps?q=Noguera+11,+San+Antonio+de+Padua,+Buenos+Aires,+Argentina&output=embed",
  },
  {
    nombre: "Sucursal Ituzaingó",
    direccion: "Las Heras 189, Ituzaingó, Buenos Aires",
    wp: "+54 9 11 6518-9304",
    wpNumber: "5491165189304",
    tel: "4624-0396",
    mapsQuery: "Las+Heras+189,+Ituzaingo,+Buenos+Aires,+Argentina",
    mapsEmbed: "https://www.google.com/maps?q=Las+Heras+189,+Ituzaingo,+Buenos+Aires,+Argentina&output=embed",
  },
  {
    nombre: "Sucursal Luján",
    direccion: "San Martín 460, Luján, Buenos Aires",
    wp: "+54 9 11 6139-3584",
    wpNumber: "5491161393584",
    tel: "0232-342-1306",
    mapsQuery: "San+Martín+460,+Lujan,+Buenos+Aires,+Argentina",
    mapsEmbed: "https://www.google.com/maps?q=San+Martin+460,+Lujan,+Buenos+Aires,+Argentina&output=embed",
  },
  {
    nombre: "Sucursal Ciudad Jardín",
    direccion: "Blvd. San Martín 2943, Ciudad Jardín, Buenos Aires",
    wp: "+54 9 11 4069-8540",
    wpNumber: "5491140698540",
    tel: "4758-6041",
    mapsQuery: "Boulevard+San+Martin+2943,+Ciudad+Jardin,+Buenos+Aires,+Argentina",
    mapsEmbed: "https://www.google.com/maps?q=Boulevard+San+Martin+2943,+Ciudad+Jardin,+Buenos+Aires,+Argentina&output=embed",
  },
  {
    nombre: "Sucursal Hurlingham",
    direccion: "Arturo Jauretche 1049, Hurlingham, Buenos Aires",
    wp: "+54 9 11 3441-2078",
    wpNumber: "5491134412078",
    tel: null,
    mapsQuery: "Arturo+Jauretche+1049,+Hurlingham,+Buenos+Aires,+Argentina",
    mapsEmbed: "https://www.google.com/maps?q=Arturo+Jauretche+1049,+Hurlingham,+Buenos+Aires,+Argentina&output=embed",
  },
]

export default function SucursalesPage() {
  return (
    <div style={{ backgroundColor: "#faf8f5", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e8e0d8" }} className="py-14 text-center">
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "#999", marginBottom: "12px" }}>
          Encontranos
        </p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 300, letterSpacing: "0.18em", textTransform: "uppercase", color: "#1a1a1a" }}>
          Nuestras Sucursales
        </h1>
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", color: "#888", marginTop: "12px", letterSpacing: "0.05em" }}>
          Buenos Aires · Argentina
        </p>
      </div>

      {/* Grid de sucursales */}
      <div className="content-container py-16">
        <div className="grid grid-cols-1 small:grid-cols-2 gap-8">
          {SUCURSALES.map((s) => (
            <div
              key={s.nombre}
              style={{
                backgroundColor: "#fff",
                border: "1px solid #e8e0d8",
                overflow: "hidden",
              }}
            >
              {/* Mapa embebido */}
              <div style={{ width: "100%", height: "220px", backgroundColor: "#e8e0d8" }}>
                <iframe
                  title={`Mapa ${s.nombre}`}
                  src={s.mapsEmbed}
                  width="100%"
                  height="220"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Info */}
              <div className="p-6">
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "22px", fontWeight: 400, letterSpacing: "0.12em", textTransform: "uppercase", color: "#1a1a1a", marginBottom: "8px" }}>
                  {s.nombre}
                </h2>

                {/* Dirección */}
                <div className="flex items-start gap-3 mb-4">
                  <svg style={{ marginTop: "2px", flexShrink: 0, color: "#7a6a5a" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <div>
                    <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "13px", color: "#444", lineHeight: 1.5 }}>
                      {s.direccion}
                    </p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${s.mapsQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.1em", color: "#7a6a5a", textDecoration: "underline" }}
                    >
                      Ver en Google Maps
                    </a>
                  </div>
                </div>

                {/* Contacto */}
                <div className="flex flex-col gap-3">
                  {/* WhatsApp */}
                  <a
                    href={`https://wa.me/${s.wpNumber}?text=${encodeURIComponent("Hola! Consulto desde la web de Tropea.")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 hover:opacity-70 transition-opacity"
                    style={{ textDecoration: "none" }}
                  >
                    <span
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        backgroundColor: "#25D366",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.557 4.126 1.528 5.856L0 24l6.335-1.508A11.934 11.934 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.652-.498-5.188-1.367l-.372-.22-3.762.896.952-3.67-.242-.38A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                      </svg>
                    </span>
                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "13px", color: "#25D366", fontWeight: 500 }}>
                      {s.wp}
                    </span>
                  </a>

                  {/* Teléfono */}
                  {s.tel && (
                    <a
                      href={`tel:${s.tel.replace(/-/g, "")}`}
                      className="flex items-center gap-3 hover:opacity-70 transition-opacity"
                      style={{ textDecoration: "none" }}
                    >
                      <span
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: "#f0ebe5",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7a6a5a" strokeWidth="1.8">
                          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.02 4.18 2 2 0 012 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                        </svg>
                      </span>
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "13px", color: "#555" }}>
                        {s.tel}
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
