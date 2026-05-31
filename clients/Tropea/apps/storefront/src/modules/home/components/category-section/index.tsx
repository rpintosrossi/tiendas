import { HttpTypes } from "@medusajs/types"
import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { HomeSectionConfig } from "@config/home-sections"
import CategoryCarousel, { CarouselProduct } from "./carousel"

type Props = {
  config: HomeSectionConfig
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
  countryCode: string
}

export default async function CategorySection({
  config,
  collection,
  region,
  countryCode,
}: Props) {
  if (config.enabled === false) return null

  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
      limit: String(config.maxProducts ?? 8),
      fields: "*variants.calculated_price",
    },
  })

  const carouselProducts: CarouselProduct[] = (products ?? []).map((p) => {
    const { cheapestPrice } = getProductPrice({ product: p })
    return {
      id: p.id!,
      title: p.title!,
      thumbnail: p.thumbnail ?? null,
      handle: p.handle!,
      price: cheapestPrice?.calculated_price ?? null,
      originalPrice: cheapestPrice?.original_price ?? null,
      isOnSale: cheapestPrice?.price_type === "sale",
    }
  })

  const title = config.title ?? collection.title
  const bannerImage =
    config.bannerImage ?? products[0]?.thumbnail ?? null
  const ctaText =
    config.ctaText ?? `VER ${title.toUpperCase()}`
  const ctaHref =
    config.ctaHref ?? `/collections/${collection.handle}`

  return (
    <CategoryCarousel
      title={title}
      bannerImage={bannerImage}
      ctaText={ctaText}
      ctaHref={ctaHref}
      products={carouselProducts}
      countryCode={countryCode}
    />
  )
}
