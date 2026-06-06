import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"

const NAV_CATEGORIES = [
  { label: "New Arrivals", href: "/collections/new-arrival" },
  { label: "Carteras", href: "/categories/carteras" },
  { label: "Billeteras", href: "/categories/billeteras" },
  { label: "Accesorios", href: "/categories/accesorios" },
  { label: "Calzados", href: "/categories/calzados" },
  { label: "Equipajes", href: "/categories/equipajes" },
  { label: "Sale", href: "/categories/sale" },
]

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      {/* Barra superior promocional */}
      <div className="bg-black text-white text-center py-2" style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", letterSpacing: "0.15em" }}>
        S.A DE PADUA - CIUDAD JARDIN - ITUZAINGO - LUJAN - HURLINGHAM - LANUS
      </div>

      {/* Header principal */}
      <header className="bg-white border-b border-gray-200">
        <div className="content-container flex items-center justify-between h-16">
          {/* Izquierda: menú mobile */}
          <div className="flex items-center gap-x-4 flex-1">
            <div className="small:hidden">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
          </div>

          {/* Centro: Logo TROPEA */}
          <div className="flex items-center justify-center flex-1">
            <LocalizedClientLink
              href="/"
              data-testid="nav-store-link"
            >
              <span style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "28px",
                fontWeight: "300",
                letterSpacing: "0.4em",
                textTransform: "uppercase",
                color: "#000",
              }}>
                TROPEA
              </span>
            </LocalizedClientLink>
          </div>

          {/* Derecha: iconos */}
          <div className="flex items-center gap-x-5 flex-1 justify-end">
            {/* Sucursales */}
            <LocalizedClientLink
              href="/sucursales"
              className="hidden small:flex text-black hover:text-gray-500 transition-colors"
              aria-label="Sucursales"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </LocalizedClientLink>

            {/* Buscar */}
            <LocalizedClientLink
              href="/store"
              className="hidden small:flex text-black hover:text-gray-500 transition-colors"
              aria-label="Buscar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </LocalizedClientLink>

            {/* Cuenta */}
            <LocalizedClientLink
              href="/account"
              className="hidden small:flex text-black hover:text-gray-500 transition-colors"
              aria-label="Mi cuenta"
              data-testid="nav-account-link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </LocalizedClientLink>

            {/* Carrito */}
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="text-black hover:text-gray-500 transition-colors flex items-center"
                  href="/cart"
                  data-testid="nav-cart-link"
                  aria-label="Carrito"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 01-8 0"/>
                  </svg>
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </div>

        {/* Barra de categorías (desktop) */}
        <div className="hidden small:block border-t border-gray-100">
          <nav className="content-container flex items-center justify-center gap-x-8 h-10">
            {NAV_CATEGORIES.map((cat) => (
              <LocalizedClientLink
                key={cat.href}
                href={cat.href}
                className="tropea-nav-link text-black"
              >
                {cat.label}
              </LocalizedClientLink>
            ))}
          </nav>
        </div>
      </header>
    </div>
  )
}
