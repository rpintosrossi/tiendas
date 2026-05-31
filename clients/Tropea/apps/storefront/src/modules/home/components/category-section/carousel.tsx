"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"

export type CarouselProduct = {
  id: string
  title: string
  thumbnail: string | null
  handle: string
  price: string | null
  originalPrice: string | null
  isOnSale: boolean
}

type Props = {
  title: string
  bannerImage: string | null
  ctaText: string
  ctaHref: string
  products: CarouselProduct[]
  countryCode: string
}

const VISIBLE = 4
const BANNER_W = "20%" // ancho del banner lateral

const arrowStyle = (enabled: boolean): React.CSSProperties => ({
  width: "32px",
  height: "32px",
  flexShrink: 0,
  background: "none",
  border: "none",
  cursor: enabled ? "pointer" : "default",
  opacity: enabled ? 0.6 : 0.15,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#1a1a1a",
  fontSize: "20px",
  transition: "opacity 0.2s",
  padding: 0,
})

export default function CategoryCarousel({
  title,
  bannerImage,
  ctaText,
  ctaHref,
  products,
  countryCode,
}: Props) {
  const [start, setStart] = useState(0)

  const total = products.length
  const visible = Math.min(VISIBLE, total)
  const canPrev = start > 0
  const canNext = start + visible < total
  const shown = products.slice(start, start + visible)

  const handlePrev = () => setStart((s) => Math.max(0, s - 1))
  const handleNext = () => setStart((s) => Math.min(total - visible, s + 1))

  return (
      <section style={{ width: "100%", background: "#fff" }}>
      <style>{`
        .carousel-product {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border-radius: 2px;
        }
        .carousel-product:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.10);
        }
        .carousel-cta {
          color: #1a1a1a;
          transition: background 0.2s ease, color 0.2s ease;
        }
        .carousel-cta:hover {
          background: #1a1a1a !important;
          color: #fff !important;
        }
      `}</style>
      <div style={{ display: "flex" }}>

        {/* ── Banner izquierdo ────────────────────────────────── */}
        {bannerImage && (
          <div
            style={{
              width: BANNER_W,
              flexShrink: 0,
              position: "relative",
              background: "#fff",
              minHeight: "100%",
              padding: "24px 12px",
            }}
          >
            <Image
              src={bannerImage}
              alt={title}
              fill
              style={{ objectFit: "contain", objectPosition: "center", padding: "24px 12px" }}
              sizes="18vw"
            />
          </div>
        )}

        {/* ── Contenido derecho ───────────────────────────────── */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            padding: "20px 20px 18px 24px",
          }}
        >
          {/* Título */}
          <div style={{ paddingBottom: "4px", marginBottom: "6px" }}>
            <span
              style={{
                fontFamily: "'Roboto', sans-serif",
                fontSize: "35px",
                fontWeight: 700,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                color: "#1a1a1a",
              }}
            >
              {title}
            </span>
          </div>

          {/* Flechas + productos */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
            {/* Flecha izquierda */}
            <button
              onClick={handlePrev}
              disabled={!canPrev}
              aria-label="Anterior"
              style={arrowStyle(canPrev)}
            >
              &#8249;
            </button>

            {/* Grid de productos */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: "grid",
                gridTemplateColumns: `repeat(${visible}, 1fr)`,
                gap: "10px",
                alignItems: "start",
              }}
            >
              {shown.map((product) => (
                <Link
                  key={product.id}
                  href={`/${countryCode}/products/${product.handle}`}
                  className="carousel-product"
                  style={{ textDecoration: "none", color: "inherit", display: "block" }}
                >
                  {/* Imagen con ratio portrait */}
                  <div
                    style={{
                      position: "relative",
                      paddingBottom: "120%",
                      background: "#ffffff",
                      overflow: "hidden",
                      marginBottom: "16px",
                    }}
                  >
                    {product.thumbnail && (
                      <Image
                        src={product.thumbnail}
                        alt={product.title}
                        fill
                        style={{ objectFit: "contain", objectPosition: "center", padding: "6px" }}
                        sizes="12vw"
                      />
                    )}
                  </div>

                  {/* Nombre */}
                  <p
                    style={{
                      fontFamily: "'Roboto', sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: "#1a1a1a",
                      marginBottom: "5px",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      textDecoration: "none",
                    }}
                  >
                    {product.title}
                  </p>

                  {/* Precio */}
                  {product.price && (
                    <p
                      style={{
                        fontFamily: "'Roboto', sans-serif",
                        fontSize: "20px",
                        fontWeight: 400,
                        color: product.isOnSale ? "#b94040" : "#1a1a1a",
                        textAlign: "center",
                        lineHeight: 1,
                        letterSpacing: "0.03em",
                      }}
                    >
                      {product.isOnSale && product.originalPrice && (
                        <span
                          style={{
                            textDecoration: "line-through",
                            marginRight: "6px",
                            color: "#aaa",
                            fontSize: "13px",
                          }}
                        >
                          {product.originalPrice}
                        </span>
                      )}
                      {product.price}
                    </p>
                  )}
                </Link>
              ))}
            </div>

            {/* Flecha derecha */}
            <button
              onClick={handleNext}
              disabled={!canNext}
              aria-label="Siguiente"
              style={arrowStyle(canNext)}
            >
              &#8250;
            </button>
          </div>

          {/* CTA */}
          <div style={{ marginTop: "14px" }}>
            <Link
              href={`/${countryCode}${ctaHref}`}
              className="carousel-cta"
              style={{
                display: "inline-block",
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "9px",
                fontWeight: 600,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                border: "1px solid #1a1a1a",
                padding: "9px 28px",
                textDecoration: "none",
              }}
            >
              {ctaText}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
