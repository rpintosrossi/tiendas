"use client"

import { createContext, useContext, useState, ReactNode } from "react"
import { HttpTypes } from "@medusajs/types"
import ImageGallery from "@modules/products/components/image-gallery"

type GalleryContextValue = {
  images: HttpTypes.StoreProductImage[]
  setImages: (images: HttpTypes.StoreProductImage[]) => void
  defaultImages: HttpTypes.StoreProductImage[]
}

const GalleryContext = createContext<GalleryContextValue | null>(null)

export function VariantGalleryProvider({
  children,
  defaultImages,
}: {
  children: ReactNode
  defaultImages: HttpTypes.StoreProductImage[]
}) {
  const [images, setImages] = useState<HttpTypes.StoreProductImage[]>(defaultImages)

  return (
    <GalleryContext.Provider value={{ images, setImages, defaultImages }}>
      {children}
    </GalleryContext.Provider>
  )
}

export function useVariantGallery() {
  return useContext(GalleryContext)
}

/** Galería que se actualiza automáticamente cuando cambia la variante seleccionada */
export function VariantAwareGallery() {
  const ctx = useVariantGallery()
  const images = ctx?.images ?? []
  return <ImageGallery images={images} />
}
