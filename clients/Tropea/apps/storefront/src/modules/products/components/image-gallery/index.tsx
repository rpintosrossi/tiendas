"use client"

import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  const [selected, setSelected] = useState(0)

  if (!images || images.length === 0) return null

  const current = images[selected]

  return (
    <div className="flex gap-x-3 w-full">
      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex flex-col gap-y-2 w-[72px] shrink-0">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setSelected(index)}
              className={`relative aspect-square w-full overflow-hidden rounded border-2 transition-colors ${
                index === selected
                  ? "border-gray-900"
                  : "border-transparent hover:border-gray-300"
              }`}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  alt={`Miniatura ${index + 1}`}
                  fill
                  sizes="72px"
                  style={{ objectFit: "contain" }}
                  className="p-0.5"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main image */}
      <div className="relative flex-1 aspect-square overflow-hidden rounded bg-ui-bg-subtle">
        {!!current?.url && (
          <Image
            src={current.url}
            alt={`Imagen ${selected + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 600px"
            style={{ objectFit: "contain" }}
          />
        )}

        {/* Arrow navigation */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => setSelected((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full w-8 h-8 flex items-center justify-center shadow text-gray-700 text-xl leading-none"
              aria-label="Anterior"
            >
              &#8249;
            </button>
            <button
              onClick={() => setSelected((i) => (i + 1) % images.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full w-8 h-8 flex items-center justify-center shadow text-gray-700 text-xl leading-none"
              aria-label="Siguiente"
            >
              &#8250;
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default ImageGallery
