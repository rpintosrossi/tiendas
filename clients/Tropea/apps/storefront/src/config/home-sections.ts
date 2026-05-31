/**
 * Configuración de las secciones de la home.
 * Cada entrada corresponde a una colección de Medusa.
 * Modificá este archivo para cambiar el orden, agregar/ocultar secciones
 * o personalizar títulos, imágenes y botones.
 */

export type HomeSectionConfig = {
  /** Handle de la colección en Medusa (ej: "carteras", "equipajes") */
  collectionHandle: string

  /**
   * Imagen de banner para el lado izquierdo de la sección.
   * Ruta relativa a /public (ej: "/images/banners/carteras.jpg").
   * Si no se especifica, se usa la thumbnail del primer producto.
   */
  bannerImage?: string

  /** Título visible en pantalla. Por defecto usa el título de la colección. */
  title?: string

  /** Texto del botón CTA. Por defecto: "VER {TÍTULO}" */
  ctaText?: string

  /** URL del botón CTA. Por defecto: /collections/{handle} */
  ctaHref?: string

  /** Cantidad máxima de productos en el carrusel (default: 8) */
  maxProducts?: number

  /** Poner en false para ocultar la sección de la home sin borrarla */
  enabled?: boolean
}

export const HOME_SECTIONS: HomeSectionConfig[] = [
  {
    collectionHandle: "new-arrivals",
    // bannerImage: "/images/banners/new-arrivals.jpg",
    ctaText: "VER NEW ARRIVALS",
  },
  {
    collectionHandle: "carteras",
    // bannerImage: "/images/banners/carteras.jpg",
    ctaText: "VER CARTERAS",
  },
  {
    collectionHandle: "billeteras",
    // bannerImage: "/images/banners/billeteras.jpg",
    ctaText: "VER BILLETERAS",
  },
  {
    collectionHandle: "accesorios",
    // bannerImage: "/images/banners/accesorios.jpg",
    ctaText: "VER ACCESORIOS",
  },
  {
    collectionHandle: "calzados",
    // bannerImage: "/images/banners/calzados.jpg",
    ctaText: "VER CALZADOS",
  },
  {
    collectionHandle: "equipajes",
    // bannerImage: "/images/banners/equipajes.jpg",
    ctaText: "VER EQUIPAJES",
  },
]
