import HeroSlider from "@modules/home/components/hero-slider"

const BENEFITS = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.02 4.18 2 2 0 012 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
      </svg>
    ),
    title: "Contactanos",
    sub: "Envianos un WhatsApp",
    href: "https://wa.me/5491160055062",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
    title: "Hacemos Envíos",
    sub: "Consultanos por tu zona",
    href: "https://wa.me/5491160055062",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
      </svg>
    ),
    title: "Descuento en Efectivo",
    sub: "10% OFF pagando al contado",
    href: undefined,
  },
]

const Hero = () => {
  return (
    <div className="w-full">
      {/* Slider principal */}
      <HeroSlider />

      {/* Barra de beneficios */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e8e8e8" }}>
        <div className="content-container">
          <div className="grid grid-cols-1 small:grid-cols-3 divide-y small:divide-y-0 small:divide-x divide-[#ebebeb]">
            {BENEFITS.map((b) => {
              const content = (
                <div className="flex items-center gap-4 py-5 px-4 justify-center">
                  <span style={{ color: "#555" }}>{b.icon}</span>
                  <div>
                    <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#1a1a1a" }}>
                      {b.title}
                    </p>
                    <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", color: "#888", letterSpacing: "0.03em" }}>
                      {b.sub}
                    </p>
                  </div>
                </div>
              )
              return b.href ? (
                <a key={b.title} href={b.href} target="_blank" rel="noreferrer" className="hover:bg-white transition-colors duration-200 no-underline">
                  {content}
                </a>
              ) : (
                <div key={b.title}>{content}</div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Hero
