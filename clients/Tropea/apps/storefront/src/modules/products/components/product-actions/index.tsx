"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { VariantInventory } from "@lib/data/inventory"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { useVariantGallery } from "@modules/products/components/variant-gallery"
import { isEqual } from "lodash"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import { useRouter } from "next/navigation"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  inventory?: VariantInventory
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

export default function ProductActions({
  product,
  disabled,
  inventory = {},
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const galleryCtx = useVariantGallery()

  const [options, setOptions] = useState<Record<string, string | undefined>>(() => {
    // Inicializar con la primera variante para evitar "sin stock" al cargar
    if (product.variants && product.variants.length >= 1) {
      return optionsAsKeymap(product.variants[0].options) ?? {}
    }
    return {}
  })
  const [isAdding, setIsAdding] = useState(false)
  const countryCode = useParams().countryCode as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant])

  // Actualizar la galería al cambiar de variante
  useEffect(() => {
    if (!galleryCtx) return

    if (!selectedVariant) {
      galleryCtx.setImages(galleryCtx.defaultImages)
      return
    }

    // Prioridad 1: imágenes asignadas directamente a la variante en Medusa admin
    const variantImages = (selectedVariant as any).images as HttpTypes.StoreProductImage[] | undefined
    if (Array.isArray(variantImages) && variantImages.length > 0) {
      galleryCtx.setImages(variantImages)
      return
    }

    const meta = selectedVariant.metadata as Record<string, unknown> | null

    // Prioridad 2: gallery_images en metadata (array de URLs)
    const galleryUrls = meta?.gallery_images as string[] | undefined
    if (Array.isArray(galleryUrls) && galleryUrls.length > 0) {
      galleryCtx.setImages(
        galleryUrls.map((url, i) => ({ id: `vi-${i}`, url } as HttpTypes.StoreProductImage))
      )
      return
    }

    // Prioridad 3: image_url en metadata (imagen única del swatch)
    const singleUrl = meta?.image_url as string | undefined
    if (singleUrl) {
      galleryCtx.setImages([{ id: "vi-0", url: singleUrl } as HttpTypes.StoreProductImage])
      return
    }

    // Prioridad 4: índice de la variante → imagen del producto (1 imagen, automático)
    const variantIndex = product.variants?.findIndex((v) => v.id === selectedVariant.id) ?? -1
    const allImages = galleryCtx.defaultImages
    if (variantIndex >= 0 && allImages[variantIndex]) {
      galleryCtx.setImages([allImages[variantIndex]])
      return
    }

    // Fallback final: todas las imágenes del producto
    galleryCtx.setImages(allImages)
  }, [selectedVariant])

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    if (!selectedVariant) return false

    // Si no tiene sucursales/inventario definido, no se puede comprar
    const sucursales = inventory[selectedVariant.id]
    if (!sucursales || sucursales.length === 0) {
      return false
    }

    // Si ninguna sucursal tiene stock disponible, no se puede comprar
    const hasSomeStock = sucursales.some((s) => s.available > 0)
    if (!hasSomeStock) {
      return false
    }

    // If we allow back orders on the variant, we can add to cart
    if (selectedVariant.allow_backorder) {
      return true
    }

    return true
  }, [selectedVariant])

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // Mapa valor-de-opción → URL de imagen (lee metadata.image_url de cada variante)
  const swatchImagesByOption = useMemo(() => {
    const map: Record<string, Record<string, string>> = {}
    if (!product.options || !product.variants) return map
    product.options.forEach((opt) => {
      const valueImageMap: Record<string, string> = {}
      product.variants!.forEach((variant) => {
        const varOpt = variant.options?.find((o) => o.option_id === opt.id)
        if (!varOpt || valueImageMap[varOpt.value]) return

        // 1. metadata.image_url
        const metaUrl = (variant.metadata as Record<string, unknown>)?.image_url as string | undefined
        if (metaUrl) { valueImageMap[varOpt.value] = metaUrl; return }

        // 2. primera imagen asignada a la variante
        const varImages = (variant as any).images as Array<{ url: string }> | undefined
        if (varImages?.[0]?.url) { valueImageMap[varOpt.value] = varImages[0].url; return }

        // 3. thumbnail de la variante
        if (variant.thumbnail) { valueImageMap[varOpt.value] = variant.thumbnail; return }
      })
      map[opt.id] = valueImageMap
    })
    return map
  }, [product.options, product.variants])

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)

    try {
      // Resolver imagen de la variante para guardar en metadata
      const variantImgs = (selectedVariant as any).images as Array<{url:string}> | undefined
      const variantMeta = selectedVariant.metadata as Record<string,unknown> | undefined
      const variantImgUrl =
        variantMeta?.image_url as string ||
        variantImgs?.[0]?.url ||
        galleryCtx?.images?.[0]?.url

      await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
        ...(variantImgUrl ? { metadata: { image_url: variantImgUrl } } : {}),
      })
    } catch (e) {
      console.error("Error al agregar al carrito:", e)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-y-4" ref={actionsRef}>

        {/* 1. Precio */}
        <div className="mt-2">
          <ProductPrice product={product} variant={selectedVariant} />
        </div>

        {/* 2. Opciones (color swatches) */}
        <div className="mt-4">
          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4">
              {(product.options || []).map((option) => {
                return (
                  <div key={option.id}>
                    <OptionSelect
                      option={option}
                      current={options[option.id]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      data-testid="product-options"
                      disabled={!!disabled || isAdding}
                      swatchImages={swatchImagesByOption[option.id]}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={
            !inStock ||
            !selectedVariant ||
            !!disabled ||
            isAdding ||
            !isValidVariant
          }
          variant="primary"
          className="w-full h-12"
          style={{ letterSpacing: "0.12em", fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: "12px", textTransform: "uppercase" }}
          isLoading={isAdding}
          data-testid="add-product-button"
        >
          {!selectedVariant && !options
            ? "Seleccioná una variante"
            : !inStock || !isValidVariant
            ? "Sin stock"
            : "Agregar al carrito"}
        </Button>

        {/* Compra Protegida */}
        <div
          className="flex items-start gap-x-3 px-4 py-3 border border-gray-200"
          style={{ borderRadius: "2px" }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{ flexShrink: 0, marginTop: "1px" }}
          >
            <path
              d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.35C17.5 21.15 21 16.25 21 11V5l-9-3z"
              fill="#3b82f6"
              fillOpacity="0.15"
              stroke="#3b82f6"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M9 12l2 2 4-4"
              stroke="#3b82f6"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <p
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "11px",
                fontWeight: 600,
                color: "#1a1a1a",
                letterSpacing: "0.05em",
              }}
            >
              Compra Protegida
            </p>
            <p
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "11px",
                color: "#777",
                marginTop: "2px",
                lineHeight: 1.5,
              }}
            >
              Recibí el producto que esperabas o te devolvemos tu dinero
            </p>
          </div>
        </div>

        {/* Stock por sucursal */}
        {selectedVariant && isValidVariant && (() => {
          const sucursales = inventory[selectedVariant.id] ?? []
          if (!sucursales.length) return null
          return (
            <div className="mt-4">
              <Divider />
              <div className="mt-4">
                <p
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "11px",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "#999",
                    marginBottom: "10px",
                  }}
                >
                  Disponible para retiro
                </p>
                <div className="flex flex-col gap-y-2">
                  {sucursales.map((s) => (
                    <div
                      key={s.locationId}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-x-2">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#7a6a5a"
                          strokeWidth="1.8"
                          style={{ flexShrink: 0 }}
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span
                          style={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontSize: "12px",
                            color: "#444",
                          }}
                        >
                          {s.name}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: s.available > 0 ? "#3a7a3a" : "#c0392b",
                          letterSpacing: "0.03em",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {s.available > 0 ? "En stock" : (
                          <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                              <circle cx="12" cy="12" r="10" stroke="#c0392b" strokeWidth="2"/>
                              <path d="M12 7v5" stroke="#c0392b" strokeWidth="2" strokeLinecap="round"/>
                              <circle cx="12" cy="16.5" r="1" fill="#c0392b"/>
                            </svg>
                            Sin stock para retiro
                          </>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })()}

        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
