"use server"

import { sdk } from "@lib/config"
import { getCacheOptions } from "./cookies"

export type SucursalStock = {
  locationId: string
  name: string
  available: number
}

export type VariantInventory = Record<string, SucursalStock[]>

export async function getProductInventory(
  productId: string
): Promise<VariantInventory> {
  try {
    const next = await getCacheOptions("inventory")

    const data = await sdk.client.fetch<{ inventory: VariantInventory }>(
      `/store/products/${productId}/inventory`,
      {
        method: "GET",
        next,
        cache: "no-store",
      }
    )

    return data.inventory ?? {}
  } catch {
    return {}
  }
}
