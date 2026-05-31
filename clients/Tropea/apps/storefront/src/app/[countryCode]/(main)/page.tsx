import React from "react"
import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import CategorySection from "@modules/home/components/category-section"
import HomeBanner from "@modules/home/components/home-banner"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getHomePageSections, getHomeBanners } from "@lib/data/page-config"

export const metadata: Metadata = {
  title: "TROPEA",
  description: "Tienda oficial Tropea — Carteras, accesorios y calzado.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const [{ collections }, sections, banners] = await Promise.all([
    listCollections({ fields: "id, handle, title" }),
    getHomePageSections(),
    getHomeBanners(),
  ])

  if (!collections || !region) {
    return null
  }

  const enabledSections = sections.filter((s) => s.enabled !== false)
  const enabledBanners = banners.filter((b) => b.enabled !== false)

  // Banners que van al inicio (afterSection = "top" o sin afterSection y posición 0)
  const topBanners = enabledBanners.filter((b) => b.afterSection === "top")

  return (
    <>
      <Hero />
      {topBanners.map((b) => (
        <HomeBanner key={b.id} imageUrl={b.imageUrl} href={b.href} />
      ))}
      <div>
        {enabledSections.map((config) => {
          const collection = collections.find(
            (c) => c.handle === config.collectionHandle
          )
          if (!collection) return null

          // Banners que van después de esta sección
          const afterBanners = enabledBanners.filter(
            (b) => b.afterSection === config.collectionHandle
          )

          return (
            <React.Fragment key={config.collectionHandle}>
              <CategorySection
                config={config}
                collection={collection}
                region={region}
                countryCode={countryCode}
              />
              {afterBanners.map((b) => (
                <HomeBanner key={b.id} imageUrl={b.imageUrl} href={b.href} />
              ))}
            </React.Fragment>
          )
        })}
      </div>
    </>
  )
}
