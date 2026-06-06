"use server"

import { sdk } from "@lib/config"
import { HOME_SECTIONS, HomeSectionConfig } from "@config/home-sections"

type DynamicSection = {
  collectionHandle: string
  enabled: boolean
  title?: string
  ctaText?: string
  ctaHref?: string
  bannerImage?: string
  maxProducts?: number
}

export type HomeBannerConfig = {
  id: string
  imageUrl: string
  href?: string
  enabled: boolean
  afterSection?: string  // handle de la sección después de la cual aparece, o "top" / "bottom"
}

export async function getHomePageSections(): Promise<HomeSectionConfig[]> {
  try {
    const data = await sdk.client.fetch<{ home?: { sections: DynamicSection[] } }>(
      "/store/page-config",
      { next: { revalidate: 30 } } as any
    )

    const sections = data?.home?.sections
    if (!sections?.length) return HOME_SECTIONS

    return sections.map((s): HomeSectionConfig => ({
      collectionHandle: s.collectionHandle,
      enabled: s.enabled,
      title:       s.title      || undefined,
      ctaText:     s.ctaText    || undefined,
      ctaHref:     s.ctaHref    || undefined,
      bannerImage: s.bannerImage || undefined,
      maxProducts: s.maxProducts,
    }))
  } catch {
    return HOME_SECTIONS
  }
}

export async function getHomeBanners(): Promise<HomeBannerConfig[]> {
  try {
    const data = await sdk.client.fetch<{ home?: { banners?: HomeBannerConfig[] } }>(
      "/store/page-config",
      { next: { revalidate: 30 } } as any
    )
    return data?.home?.banners ?? []
  } catch {
    return []
  }
}

export async function getReservationOnly(): Promise<boolean> {
  try {
    const data = await sdk.client.fetch<{ store?: { reservation_only?: boolean } }>(
      "/store/page-config",
      { next: { revalidate: 30 } } as any
    )
    return data?.store?.reservation_only ?? false
  } catch {
    return false
  }
}
