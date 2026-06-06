import LocalizedClientLink from "@modules/common/components/localized-client-link";

export default async function Footer() {
  return (
    <footer style={{ backgroundColor: "#111", color: "#ccc" }}>
      {/* Banda superior */}
      <div style={{ borderBottom: "1px solid #333" }} className="py-16">
        <div className="content-container grid grid-cols-1 small:grid-cols-4 gap-10">
          {/* Logo */}
          <div className="flex flex-col gap-y-4">
            <LocalizedClientLink href="/">
              <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "26px", fontWeight: 300, letterSpacing: "0.4em", textTransform: "uppercase", color: "#fff" }}>
                TROPEA
              </span>
            </LocalizedClientLink>
            <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.05em", lineHeight: 1.8, color: "#888" }}>
              Moda, estilo y elegancia.<br />
              Argentina.
            </p>
            {/* Redes sociales */}
            <div className="flex gap-x-4 mt-2">
              {[
                { label: "Facebook", href: "https://www.facebook.com/TropeaSitioOficial" },
                { label: "Instagram", href: "https://instagram.com/tropeaoficial/" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", textDecoration: "none" }}
                  className="hover:text-white transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Categorías */}
          <div className="flex flex-col gap-y-4">
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", color: "#fff", fontWeight: 600 }}>
              Productos
            </span>
            <ul className="flex flex-col gap-y-2">
              {[
                { label: "New Arrivals", href: "/collections/new-arrival" },
                { label: "Carteras", href: "/categories/carteras" },
                { label: "Billeteras", href: "/categories/billeteras" },
                { label: "Accesorios", href: "/categories/accesorios" },
                { label: "Calzados", href: "/categories/calzados" },
                { label: "Equipajes", href: "/categories/equipajes" },
                { label: "Sale", href: "/categories/sale" },
              ].map((link) => (
                <li key={link.href}>
                  <LocalizedClientLink
                    href={link.href}
                    style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.08em", color: "#888", textDecoration: "none" }}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Ayuda */}
          <div className="flex flex-col gap-y-4">
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", color: "#fff", fontWeight: 600 }}>
              Ayuda
            </span>
            <ul className="flex flex-col gap-y-2">
              {[
                { label: "Preguntas Frecuentes", href: "/faqs" },
                { label: "Medios de envío", href: "/como-comprar" },
                { label: "Cómo comprar", href: "/como-comprar" },
                { label: "Sucursales", href: "/sucursales" },
                { label: "Contacto", href: "/contacto" },
              ].map((link) => (
                <li key={link.label}>
                  <LocalizedClientLink
                    href={link.href}
                    style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.08em", color: "#888", textDecoration: "none" }}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Tropea */}
          <div className="flex flex-col gap-y-4">
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", color: "#fff", fontWeight: 600 }}>
              Tropea
            </span>
            <ul className="flex flex-col gap-y-2">
              {[
                { label: "Mi Cuenta", href: "/account" },
                { label: "Políticas de privacidad", href: "/politicas-de-privacidad" },
                { label: "Términos y condiciones", href: "/terminos-y-condiciones" },
                { label: "Franquicias y Mayoristas", href: "/franquicias" },
              ].map((link) => (
                <li key={link.label}>
                  <LocalizedClientLink
                    href={link.href}
                    style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.08em", color: "#888", textDecoration: "none" }}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Pie */}
      <div className="content-container py-6 flex flex-col small:flex-row items-center justify-between gap-4">
        <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.1em", color: "#555" }}>
          © {new Date().getFullYear()} Tropea. Todos los derechos reservados.
        </p>
        <div className="flex gap-x-6">
          {["MercadoPago", "Visa", "Mastercard"].map((m) => (
            <span key={m} style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "10px", letterSpacing: "0.1em", color: "#555" }}>
              {m}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
