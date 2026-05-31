"use client"

import { useState, useEffect, useCallback } from "react"

const SLIDES = [
  { src: "/images/slider-1.jpg", alt: "Nueva Colección Tropea" },
  { src: "/images/slider-2.jpg", alt: "Carteras Tropea" },
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)

  const next = useCallback(() => setCurrent((c) => (c + 1) % SLIDES.length), [])

  useEffect(() => {
    const timer = setInterval(next, 5000)
    return () => clearInterval(timer)
  }, [next])

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: "82vh", minHeight: "420px", backgroundColor: "#1a1a1a" }}
    >
      {/* Slides */}
      {SLIDES.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === current ? 1 : 0, pointerEvents: i === current ? "auto" : "none" }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('${slide.src}')` }}
          />
          <div className="absolute inset-0 bg-black/25" />
        </div>
      ))}

      {/* Contenido central */}
      <div
        className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-6"
      >
        <p style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: "11px",
          letterSpacing: "0.45em",
          textTransform: "uppercase",
          marginBottom: "18px",
          opacity: 0.85,
        }}>
        </p>
        <h1 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(52px, 9vw, 96px)",
          fontWeight: 300,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          lineHeight: 1.05,
          marginBottom: "36px",
        }}>
        </h1>
      </div>
    </div>
  )
}
