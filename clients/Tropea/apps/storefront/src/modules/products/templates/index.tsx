import React, { Suspense } from "react"

import { VariantGalleryProvider, VariantAwareGallery } from "@modules/products/components/variant-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import ProductActionsWrapper from "./product-actions-wrapper"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <div
        className="content-container py-8"
        data-testid="product-container"
      >
        <VariantGalleryProvider defaultImages={images}>
        {/* Fila principal: imágenes izq, info+acciones der */}
        <div className="grid grid-cols-1 small:grid-cols-[3fr_2fr] small:gap-x-14 items-start">
          {/* Galería — ocupa ~60% */}
          <div className="w-full small:sticky small:top-24">
            <VariantAwareGallery />
          </div>
          {/* Info + Acciones — ocupa ~40%, sticky */}
          <div className="flex flex-col w-full small:sticky small:top-24 py-8 small:py-0 gap-y-8">
            <ProductInfo product={product} />
            <ProductOnboardingCta />
            <Suspense
              fallback={
                <ProductActions
                  disabled={true}
                  product={product}
                  region={region}
                />
              }
            >
              <ProductActionsWrapper id={product.id} region={region} />
            </Suspense>
          </div>
        </div>
        </VariantGalleryProvider>
        {/* Descripción + Tabs — debajo */}
        <div className="mt-16 small:mt-20 max-w-2xl">
          {product.description && (
            <div className="mb-10">
              <p
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "#1a1a1a",
                  marginBottom: "12px",
                }}
              >
                Descripción
              </p>
              <p
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: "13px",
                  color: "#555",
                  lineHeight: 1.8,
                  whiteSpace: "pre-line",
                }}
                data-testid="product-description"
              >
                {product.description}
              </p>
            </div>
          )}
          <ProductTabs product={product} />
        </div>
      </div>
      <div
        className="content-container my-16 small:my-32"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
